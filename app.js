(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = "nexora_learning_studio_v1";
  const subjects = [
    {id:"thai",name:"ภาษาไทย",icon:"ก",desc:"อ่าน เขียน สื่อสาร"},
    {id:"math",name:"คณิตศาสตร์",icon:"∑",desc:"คิดคำนวณและแก้ปัญหา"},
    {id:"science",name:"วิทยาศาสตร์และเทคโนโลยี",icon:"⚛",desc:"ทดลองและค้นพบ"},
    {id:"social",name:"สังคมศึกษา",icon:"⌂",desc:"สังคม ประวัติศาสตร์"},
    {id:"health",name:"สุขศึกษาและพลศึกษา",icon:"♡",desc:"สุขภาพและการเคลื่อนไหว"},
    {id:"arts",name:"ศิลปะ",icon:"✦",desc:"สร้างสรรค์และจินตนาการ"},
    {id:"career",name:"การงานอาชีพ",icon:"⌘",desc:"ทักษะชีวิตและอาชีพ"},
    {id:"language",name:"ภาษาต่างประเทศ",icon:"文",desc:"ภาษาและวัฒนธรรม"}
  ];
  const topics = {
    thai:["การอ่านจับใจความ","ชนิดของคำและหน้าที่","การเขียนย่อความ","การใช้ภาษาให้เหมาะสม","วรรณคดีและวรรณกรรม"],
    math:["จำนวนและการดำเนินการ","เศษส่วน ทศนิยม และร้อยละ","สมการและการแก้ปัญหา","เรขาคณิตและการวัด","สถิติและความน่าจะเป็น"],
    science:["ทักษะกระบวนการทางวิทยาศาสตร์","สารและสมบัติของสาร","แรง พลังงาน และการเคลื่อนที่","สิ่งมีชีวิตและระบบนิเวศ","โลก ดาราศาสตร์ และเทคโนโลยี"],
    social:["หน้าที่พลเมืองและกฎหมายใกล้ตัว","เศรษฐศาสตร์ในชีวิตประจำวัน","ภูมิศาสตร์และสิ่งแวดล้อม","ประวัติศาสตร์ไทย","ศาสนา คุณธรรม และวัฒนธรรม"],
    health:["การดูแลสุขภาพตนเอง","โภชนาการและการเจริญเติบโต","การป้องกันอุบัติเหตุ","การออกกำลังกาย","ทักษะชีวิตและความปลอดภัย"],
    arts:["องค์ประกอบศิลป์","ทัศนศิลป์และการออกแบบ","ดนตรีและจังหวะ","นาฏศิลป์และการแสดง","ศิลปะกับวัฒนธรรม"],
    career:["การวางแผนงาน","การจัดการทรัพยากร","งานบ้านและงานประดิษฐ์","การออกแบบและเทคโนโลยี","การเป็นผู้ประกอบการเบื้องต้น"],
    language:["คำศัพท์และสำนวนพื้นฐาน","ไวยากรณ์และโครงสร้างประโยค","การอ่านเพื่อความเข้าใจ","การฟังและการสนทนา","การเขียนสื่อสาร"]
  };
  const descriptions = {
    thai:"ฝึกทำความเข้าใจภาษาไทยผ่านการอ่าน การเขียน และการสื่อสารอย่างมีเหตุผล",
    math:"ทำความเข้าใจแนวคิดทางคณิตศาสตร์ พร้อมฝึกใช้เหตุผลและแก้โจทย์เป็นขั้นตอน",
    science:"เรียนรู้จากการตั้งคำถาม สังเกต ทดลอง และอธิบายสิ่งที่เกิดขึ้นด้วยหลักฐาน",
    social:"เชื่อมโยงผู้คน สังคม เศรษฐกิจ ประวัติศาสตร์ และสิ่งแวดล้อมเข้ากับชีวิตประจำวัน",
    health:"เรียนรู้การดูแลสุขภาพ ความปลอดภัย และการสร้างพฤติกรรมที่เหมาะสม",
    arts:"สำรวจแนวคิดและองค์ประกอบศิลปะ พร้อมฝึกการสังเกตและสร้างสรรค์ผลงาน",
    career:"ฝึกวางแผน ทำงานอย่างเป็นระบบ ใช้ทรัพยากรคุ้มค่า และรู้จักทักษะอาชีพ",
    language:"พัฒนาคลังคำศัพท์ การอ่าน การเขียน และการสื่อสารในภาษาต่างประเทศ"
  };
  const gradeNames = ["","ม.1","ม.2","ม.3","ม.4","ม.5","ม.6"];
  const quiz = [
    {q:"25% ของ 80 มีค่าเท่าใด?",a:["10","20","25","40"],correct:1,hint:"25% เท่ากับ 25 ใน 100 หรือ 1 ใน 4",explain:"25% = 25 ÷ 100 = 0.25 ดังนั้น 0.25 × 80 = 20"},
    {q:"ถ้าวัตถุเคลื่อนที่ได้ 120 เมตร ใน 30 วินาที ความเร็วเฉลี่ยเท่าใด?",a:["2 m/s","3 m/s","4 m/s","5 m/s"],correct:2,hint:"ใช้สูตร ความเร็วเฉลี่ย = ระยะทาง ÷ เวลา",explain:"ความเร็วเฉลี่ย = 120 ÷ 30 = 4 เมตรต่อวินาที"},
    {q:"มวล 60 กรัม มีปริมาตร 20 ลูกบาศก์เซนติเมตร ความหนาแน่นเท่าใด?",a:["2 g/cm³","3 g/cm³","4 g/cm³","6 g/cm³"],correct:1,hint:"ความหนาแน่น = มวล ÷ ปริมาตร",explain:"60 ÷ 20 = 3 กรัมต่อลูกบาศก์เซนติเมตร"}
  ];
  const safeDefault = () => ({completed:[],score:0,days:[],lastVisit:"",quizBest:0});
  let state = loadState();
  let activeSubject = null;
  let questionIndex = 0;
  let selectedAnswer = null;
  let answered = false;
  let quizScore = 0;
  let toastTimer = null;

  function loadState(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return safeDefault();
      const parsed = JSON.parse(raw);
      return {...safeDefault(),...parsed,
        completed:Array.isArray(parsed.completed)?parsed.completed:[],
        days:Array.isArray(parsed.days)?parsed.days:[]
      };
    } catch (_) { return safeDefault(); }
  }
  function saveState(){
    try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
    catch (_) { showToast("ไม่สามารถบันทึกได้ในอุปกรณ์นี้ แต่ยังใช้งานต่อได้"); }
  }
  function showToast(message){
    const el=$("#toast"); if(!el) return;
    el.textContent=message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2600);
  }
  function todayKey(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
  function markVisit(){
    const today=todayKey();
    if(!state.days.includes(today)){state.days.push(today);if(state.days.length>365)state.days=state.days.slice(-365);}
    state.lastVisit=today;saveState();
  }
  function renderStats(){
    $("#statLessons").textContent=state.completed.length;
    $("#statScore").textContent=state.score;
    $("#statStreak").textContent=calculateStreak();
    $("#progressSummary").textContent=state.completed.length
      ? `คุณเรียนจบแล้ว ${state.completed.length} บท และสะสม ${state.score} คะแนน เก่งขึ้นอีกก้าวแล้ว!`
      : "เริ่มเรียนบทแรกเพื่อสร้างสถิติของคุณ";
  }
  function calculateStreak(){
    if(!state.days.length)return 0;
    const set=new Set(state.days);let d=new Date();let key=todayKey();
    if(!set.has(key)){d.setDate(d.getDate()-1);key=todayKeyFrom(d);if(!set.has(key))return 0;}
    let count=0;
    while(set.has(key)){count++;d.setDate(d.getDate()-1);key=todayKeyFrom(d);}
    return count;
  }
  function todayKeyFrom(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
  function renderSubjects(){
    const grid=$("#subjectGrid");grid.replaceChildren();
    subjects.forEach(s=>{
      const card=document.createElement("button");card.type="button";card.className="subject-card"+(activeSubject===s.id?" active":"");card.dataset.subject=s.id;
      const icon=document.createElement("span");icon.className="subject-emoji";icon.textContent=s.icon;
      const title=document.createElement("strong");title.textContent=s.name;
      const desc=document.createElement("small");desc.textContent=s.desc;
      card.append(icon,title,desc);grid.append(card);
    });
  }
  function renderLessons(subjectId){
    activeSubject=subjectId;renderSubjects();
    const subject=subjects.find(s=>s.id===subjectId);if(!subject)return;
    const grade=Number($("#gradeSelect").value);
    $("#lessonTitle").textContent=`${subject.name} · ${gradeNames[grade]}`;
    $("#lessonCount").textContent="5 หัวข้อเริ่มต้น";
    const list=$("#lessonList");list.replaceChildren();
    topics[subjectId].forEach((topic,index)=>{
      const key=`${grade}-${subjectId}-${index}`;
      const item=document.createElement("article");item.className="lesson-item";
      const info=document.createElement("div");
      const title=document.createElement("strong");title.textContent=topic;
      const desc=document.createElement("small");desc.textContent=`${gradeNames[grade]} · ${state.completed.includes(key)?"เรียนจบแล้ว":"บทเรียนแนะนำ"}`;
      info.append(title,desc);
      const button=document.createElement("button");button.className="btn "+(state.completed.includes(key)?"ghost":"primary");button.type="button";button.dataset.lesson=key;button.dataset.subject=subjectId;button.dataset.topic=topic;button.dataset.grade=String(grade);button.textContent=state.completed.includes(key)?"ทบทวน":"เปิดบทเรียน";
      item.append(info,button);list.append(item);
    });
  }
  function openLesson(key,subjectId,topic,grade){
    const index=topics[subjectId].indexOf(topic);
    const detail=`${descriptions[subjectId]}\n\nแนวทางเรียนรู้:\n1. อ่านหัวข้อและจดคำสำคัญ\n2. ลองยกตัวอย่างจากชีวิตประจำวัน\n3. อธิบายสิ่งที่เข้าใจด้วยภาษาของตนเอง\n4. ทบทวนและค้นคว้าเพิ่มเติมจากหนังสือเรียนหรือครูผู้สอน\n\nคำถามชวนคิด: คุณจะนำเรื่อง “${topic}” ไปใช้ในชีวิตประจำวันได้อย่างไร?`;
    const modal=document.createElement("div");modal.className="lesson-modal";
    modal.innerHTML=`<div class="modal-backdrop" data-close="true"></div><section class="modal-content" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><button class="modal-close" type="button" aria-label="ปิด">×</button><div class="eyebrow">LESSON · ${gradeNames[Number(grade)]}</div><h2 id="modalTitle"></h2><p class="modal-body"></p><div class="modal-note">เนื้อหานี้เป็นแนวทางเริ่มต้น ควรเทียบกับบทเรียนและตัวชี้วัดของโรงเรียน</div><button class="btn primary complete-btn" type="button">ทำเครื่องหมายว่าเรียนจบแล้ว ✓</button></section>`;
    modal.querySelector("#modalTitle").textContent=topic;
    modal.querySelector(".modal-body").textContent=detail;
    const close=()=>modal.remove();
    modal.querySelector(".modal-close").addEventListener("click",close);
    modal.querySelector(".modal-backdrop").addEventListener("click",close);
    modal.querySelector(".complete-btn").addEventListener("click",()=>{
      if(!state.completed.includes(key)){state.completed.push(key);state.score+=10;saveState();}
      renderStats();renderLessons(subjectId);close();showToast("บันทึกบทเรียนแล้ว +10 คะแนน");
    });
    document.body.append(modal);
  }
  function calculateTools(){
    const p=Number($("#percentValue").value),r=Number($("#percentRate").value);
    const validP=Number.isFinite(p)&&Number.isFinite(r);
    const pct=validP?p*r/100:NaN;
    $("#percentResult").textContent=Number.isFinite(pct)?formatNum(pct):"—";
    $("#percentExplain").textContent=validP?`${formatNum(r)}% ของ ${formatNum(p)} เท่ากับ ${formatNum(pct)}`:"กรุณากรอกตัวเลข";
    const d=Number($("#distanceValue").value),t=Number($("#timeValue").value),speed=d/t;
    $("#speedResult").textContent=Number.isFinite(speed)&&t>0?`${formatNum(speed)} m/s`:"—";
    $("#speedExplain").textContent=Number.isFinite(speed)&&t>0?`${formatNum(d)} ÷ ${formatNum(t)} = ${formatNum(speed)} เมตร/วินาที`:"เวลา ต้องมากกว่า 0";
    const mass=Number($("#massRange").value),vol=Number($("#volumeRange").value),density=mass/vol;
    $("#massLabel").textContent=`${mass} g`;$("#volumeLabel").textContent=`${vol} cm³`;
    $("#densityResult").textContent=formatNum(density,2);
    $("#densityBar").style.width=`${Math.min(100,density/10*100)}%`;
  }
  function formatNum(n,digits=2){return Number(n.toFixed(digits)).toString();}
  function renderQuestion(){
    const q=quiz[questionIndex];selectedAnswer=null;answered=false;
    $("#questionText").textContent=q.q;$("#questionProgress").textContent=`คำถาม ${questionIndex+1} / ${quiz.length}`;
    $("#quizProgressBar").style.width=`${(questionIndex+1)/quiz.length*100}%`;
    $("#quizFeedback").textContent="";$("#quizFeedback").className="feedback";
    $("#hintBtn").disabled=false;$("#nextQuestionBtn").disabled=true;
    $("#nextQuestionBtn").textContent=questionIndex===quiz.length-1?"ดูผลคะแนน":"ข้อต่อไป →";
    const grid=$("#answerGrid");grid.replaceChildren();
    q.a.forEach((answer,index)=>{
      const btn=document.createElement("button");btn.type="button";btn.className="answer-option";btn.dataset.answer=String(index);btn.textContent=`${String.fromCharCode(65+index)}. ${answer}`;grid.append(btn);
    });
  }
  function chooseAnswer(index){
    if(answered)return;selectedAnswer=index;
    const q=quiz[questionIndex];answered=true;
    $$(".answer-option").forEach((btn,i)=>{btn.disabled=true;if(i===q.correct)btn.classList.add("correct");if(i===index&&i!==q.correct)btn.classList.add("wrong");});
    const feedback=$("#quizFeedback");
    if(index===q.correct){quizScore++;feedback.textContent=`ถูกต้อง! ${q.explain}`;feedback.className="feedback good";}
    else{feedback.textContent=`ยังไม่ถูกนะ คำตอบที่ถูกคือ ${q.a[q.correct]} · ${q.explain}`;feedback.className="feedback bad";}
    $("#hintBtn").disabled=true;$("#nextQuestionBtn").disabled=false;
  }
  function nextQuestion(){
    if(!answered)return;
    if(questionIndex<quiz.length-1){questionIndex++;renderQuestion();return;}
    const earned=quizScore*5;state.score+=earned;state.quizBest=Math.max(state.quizBest,quizScore);saveState();renderStats();
    $("#questionText").textContent=`คุณทำได้ ${quizScore} / ${quiz.length} ข้อ`;
    $("#answerGrid").replaceChildren();
    $("#quizFeedback").textContent=`ได้รับ ${earned} คะแนนสะสม · ${quizScore===quiz.length?"ยอดเยี่ยมมาก!":"ฝึกต่ออีกนิด คุณทำได้แน่นอน"}`;
    $("#quizFeedback").className="feedback good";$("#questionProgress").textContent="สรุปผล";$("#quizProgressBar").style.width="100%";
    $("#hintBtn").disabled=true;$("#nextQuestionBtn").disabled=false;$("#nextQuestionBtn").textContent="ลองทำอีกครั้ง";
    $("#nextQuestionBtn").dataset.restart="true";
  }
  function restartQuiz(){questionIndex=0;quizScore=0;$("#nextQuestionBtn").dataset.restart="false";renderQuestion();}
  function exportData(){
    const blob=new Blob([JSON.stringify({app:"NEXORA Learning Studio",exportedAt:new Date().toISOString(),data:state},null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="nexora-progress.json";document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);showToast("ส่งออกข้อมูลเรียบร้อย");
  }
  function resetData(){
    if(!window.confirm("ต้องการล้างคะแนนและประวัติการเรียนในอุปกรณ์นี้หรือไม่? การกระทำนี้ย้อนกลับไม่ได้"))return;
    state=safeDefault();markVisit();renderStats();if(activeSubject)renderLessons(activeSubject);showToast("ล้างข้อมูลเรียบร้อย");
  }
  function init(){
    markVisit();renderStats();renderSubjects();renderQuestion();calculateTools();
    $("#gradeSelect").addEventListener("change",()=>{if(activeSubject)renderLessons(activeSubject);});
    $("#subjectGrid").addEventListener("click",e=>{const card=e.target.closest("[data-subject]");if(card)renderLessons(card.dataset.subject);});
    $("#lessonList").addEventListener("click",e=>{const btn=e.target.closest("[data-lesson]");if(btn)openLesson(btn.dataset.lesson,btn.dataset.subject,btn.dataset.topic,btn.dataset.grade);});
    ["percentValue","percentRate","distanceValue","timeValue","massRange","volumeRange"].forEach(id=>$("#"+id).addEventListener("input",calculateTools));
    $("#answerGrid").addEventListener("click",e=>{const btn=e.target.closest("[data-answer]");if(btn)chooseAnswer(Number(btn.dataset.answer));});
    $("#hintBtn").addEventListener("click",()=>{if(!answered)showToast(`คำใบ้: ${quiz[questionIndex].hint}`);});
    $("#nextQuestionBtn").addEventListener("click",()=>{if($("#nextQuestionBtn").dataset.restart==="true")restartQuiz();else nextQuestion();});
    $("#exportBtn").addEventListener("click",exportData);$("#resetBtn").addEventListener("click",resetData);
    $("#themeBtn").addEventListener("click",()=>{document.body.classList.toggle("light");try{localStorage.setItem("nexora_theme",document.body.classList.contains("light")?"light":"dark");}catch(_){}});
    try{if(localStorage.getItem("nexora_theme")==="light")document.body.classList.add("light");}catch(_){}
    $$("[data-go]").forEach(btn=>btn.addEventListener("click",()=>{const target=document.getElementById(btn.dataset.go);if(target)target.scrollIntoView({behavior:"smooth"});}));
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
