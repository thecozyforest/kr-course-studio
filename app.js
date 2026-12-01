'use strict';
const el=id=>document.getElementById(id);
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=value=>JSON.parse(JSON.stringify(value));
let toastTimer;
function say(message){el('toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el('toast').textContent='',4400)}
function fileActions(type,name,read,validate,load) {
  el('save').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({type,version:1,data:read()},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);say('작업 파일을 저장했습니다.')};
  el('open').onclick=()=>el('file').click();
  el('file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>4000000)throw Error();const v=JSON.parse((await file.text()).replace(/^\uFEFF/,''));if(v.type!==type||v.version!==1||!validate(v.data))throw Error();if(confirm('현재 작업을 이 파일의 내용으로 바꿀까요?')){load(v.data);say('작업 파일을 열었습니다.')}}catch{say('이 앱에서 저장한 작업 파일을 선택해 주세요.')}finally{e.target.value=''}};
}
document.addEventListener('submit',e=>e.preventDefault());
window.addEventListener('pagehide',()=>{document.documentElement.style.visibility='hidden';document.querySelectorAll('input:not([type=checkbox]),textarea').forEach(f=>f.value='')});
window.addEventListener('pageshow',e=>{if(e.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward')location.reload()});
const choices={
'문학과 영상':{course:'문학과 영상',grade:'고2',minutes:50,limits:'촬영 기기 모둠당 1대, 수업 중에만 작업',product:'한 장면을 옮긴 6컷 스토리보드와 연출 메모',question:'원작의 어떤 단서를 화면이나 소리로 옮겼나요?',goal:'소설 속 인물의 관계를 해석하고 영상의 표현 방법으로 옮긴다.',weeks:[['준비',2,'같은 장면을 두 시점으로 읽고 인물 사이의 거리와 긴장을 표시한다.','근거 구절 두 곳과 선택 이유'],['연습',2,'같은 사건을 가까이·멀리 찍은 가상 구도로 비교하고 3컷을 그린다.','두 구도의 차이를 적은 연출 메모'],['완성',2,'6컷 스토리보드를 교환해 읽고 의도와 다르게 읽힌 한 컷을 고친다.','최종 스토리보드와 고친 이유']]},
'주제 탐구 독서':{course:'주제 탐구 독서',grade:'고2',minutes:50,limits:'도서관 이용 1회, 나머지 시간 교실',product:'하나의 질문을 두 자료로 탐구한 설명 카드',question:'두 자료의 관점이 어디에서 갈리고, 내 답은 왜 달라졌나요?',goal:'탐구 질문과 관련된 자료를 비교하고 근거를 들어 자신의 답을 쓴다.',weeks:[['준비',2,'관심사를 질문으로 바꾸고 범위를 좁혀 짝에게 설명한다.','답을 찾을 수 있는 범위의 탐구 질문'],['연습',2,'두 자료에서 같은 질문에 답하는 대목을 찾아 출처와 함께 대조한다.','출처와 근거가 적힌 자료 비교표'],['완성',2,'처음 답과 자료를 읽은 뒤의 답을 비교해 한 장의 설명 카드로 정리한다.','설명 카드와 바뀐 생각 한 줄']]},
'독서 토론과 글쓰기':{course:'독서 토론과 글쓰기',grade:'고2',minutes:50,limits:'4인 모둠, 글은 개별 작성',product:'토론에서 받은 반론을 반영한 주장 글 한 편',question:'상대방의 어떤 말 때문에 내 주장을 다듬었나요?',goal:'읽은 근거를 토론에서 검토하고 반론을 반영하여 주장을 다시 쓴다.',weeks:[['준비',2,'공통 제재를 읽고 의견이 갈릴 대목에 책갈피를 놓는다.','쟁점 한 개와 근거 구절'],['연습',2,'모둠 안에서 짧게 발언하고 서로에게 확인 질문을 건넨다.','처음 주장과 받은 반론 한 쌍'],['완성',2,'반론 하나를 골라 주장을 고쳐 쓰고 달라진 문장을 표시한다.','수정한 주장 글과 수정 이유']]}};
let s=clone(choices['문학과 영상']),selected=2;
const keys=['course','grade','minutes','limits','product','question','goal'], labels=['준비','연습','완성'];
function isInteger(v,min,max){return (typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isInteger(Number(v))&&Number(v)>=min&&Number(v)<=max}
function valid(v){return v&&keys.every(k=>k==='minutes'?isInteger(v[k],1,240):typeof v[k]==='string')&&Array.isArray(v.weeks)&&v.weeks.length===3&&v.weeks.every(row=>Array.isArray(row)&&row.length===4&&isInteger(row[1],0,30)&&[0,2,3].every(k=>typeof row[k]==='string'))}
function draw(){const total=s.weeks.reduce((t,w)=>t+Number(w[1]),0);el('courseInfo').textContent=(s.course||'새 과목')+' · '+(s.grade||'학년 미정')+' · '+total+'차시';el('clock').textContent='세 주 합계 '+total+'차시 · 차시당 '+s.minutes+'분 · 전체 '+total*Number(s.minutes)+'분';el('stages').innerHTML=[2,1,0].map(i=>'<button data-stage="'+i+'" aria-pressed="'+(i===selected)+'"><small>'+ (i+1)+'주차 · '+safe(s.weeks[i][1])+'차시</small><strong>'+labels[i]+'</strong></button>').join('');
 el('paper').innerHTML='<p>역순 · 첫 단원 수업안</p><h1>'+safe(s.course||'새 과목')+'</h1><p>'+safe(s.grade)+' · '+total+'차시 · 총 '+total*Number(s.minutes)+'분</p><div class="plan-brief">'+[['수업 목표',s.goal],['운영 조건',s.limits],['학생 결과물',s.product],['확인 질문',s.question]].map(([k,v])=>'<p class="text"><b>'+k+'</b>　'+safe(v||'미정')+'</p>').join('')+'</div>'+s.weeks.map((w,i)=>'<section class="unit stanza"><h2>'+(i+1)+'주차 · '+labels[i]+' ('+safe(w[1])+'차시)</h2><p class="text">'+safe(w[2]||'활동 미정')+'</p><p class="text"><b>이 주에 남길 것</b>　'+safe(w[3]||'미정')+'</p></section>').join('');}
function week(){const w=s.weeks[selected];el('editorTitle').textContent=(selected+1)+'주차 · '+labels[selected];el('hours').value=w[1];el('activity').value=w[2];el('evidence').value=w[3];draw()}
function load(v){s=clone(v);selected=2;keys.forEach(k=>el(k).value=s[k]);week()}
function checkHours(){if(!isInteger(el('hours').value,0,30)){el('hours').reportValidity();el('hours').focus();say('차시 수를 0~30 안에서 입력하세요.');return false}return true}
el('stages').onclick=e=>{const b=e.target.closest('[data-stage]');if(b&&checkHours()){selected=Number(b.dataset.stage);week()}};
for(const k of keys)el(k).oninput=()=>{const f=el(k);if(k==='minutes'&&!isInteger(f.value,1,240))return;s[k]=k==='minutes'?Number(f.value):f.value;draw()};
for(const [id,col] of [['hours',1],['activity',2],['evidence',3]])el(id).oninput=()=>{const val=el(id).value;if(id==='hours'&&!isInteger(val,0,30))return;s.weeks[selected][col]=id==='hours'?Number(val):val;draw()};
el('setup').onclick=()=>el('settings').showModal();el('done').onclick=()=>{if(!isInteger(el('minutes').value,1,240)){el('minutes').focus();say('한 차시 시간을 1~240분 안에서 입력하세요.');return}el('settings').close()};
el('settings').addEventListener('close',()=>{el('minutes').value=s.minutes});
el('apply').onclick=()=>{if(confirm('현재 내용을 선택한 사례로 바꿀까요?'))load(choices[el('preset').value])};
el('blank').onclick=()=>{if(confirm('현재 내용을 비우고 새 단원을 설계할까요?')){load({course:'',grade:'',minutes:50,limits:'',goal:'',product:'',question:'',weeks:labels.map(l=>[l,1,'',''])});el('product').focus()}};
el('print').onclick=()=>{if(checkHours())window.print()};
fileActions('gk26.newcourse.v1','역순_첫단원',()=>s,valid,load);
el('save').addEventListener('click',e=>{if(!checkHours()){e.preventDefault();e.stopImmediatePropagation()}},true);load(s);