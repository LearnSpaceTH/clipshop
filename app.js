(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = "nexora_learning_studio_v1";
  const THEME_KEY = "nexora_theme";
  const MAX_STORAGE_BYTES = 65536;
  const MAX_SCORE = 1000000;
  const MAX_DAYS = 365;
  const MIN_GRADE = 1;
  const MAX_GRADE = 6;
  const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const utf8Encoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;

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

  const VALID_SUBJECT_IDS = new Set(subjects.map(s => s.id));
  const VALID_LESSON_KEYS = new Set();
  for (let g = MIN_GRADE; g <= MAX_GRADE; g++) {
    subjects.forEach(s => {
      const list = topics[s.id] || [];
      for (let i = 0; i < list.length; i++) {
        VALID_LESSON_KEYS.add(`${g}-${s.id}-${i}`);
      }
    });
  }

  const safeDefault = () => ({completed:[],score:0,days:[],lastVisit:"",quizBest:0});
  let storageOversizedOnLoad = false;
  let state = loadState();
  let activeSubject = null;
  let questionIndex = 0;
  let selectedAnswer = null;
  let answered = false;
  let quizScore = 0;
  let toastTimer = null;

  function getByteLength(str){
    if(typeof str!=="string")return 0;
    if(utf8Encoder)return utf8Encoder.encode(str).byteLength;
    if(typeof Blob!=="undefined")return new Blob([str]).size;
    return str.length*3;
  }

  function todayKeyFrom(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
  function todayKey(){return todayKeyFrom(new Date());}

  function isValidDateKey(value){
    if(typeof value!=="string"||!DATE_KEY_RE.test(value))return false;
    const parts=value.split("-");
    const y=Number(parts[0]),m=Number(parts[1]),day=Number(parts[2]);
    if(!Number.isInteger(y)||!Number.isInteger(m)||!Number.isInteger(day))return false;
    const dt=new Date(y,m-1,day);
    if(dt.getFullYear()!==y||dt.getMonth()!==m-1||dt.getDate()!==day)return false;
    return value<=todayKey();
  }

  function sanitizeScore(value){
    if(typeof value!=="number"||!Number.isFinite(value))return 0;
    return Math.min(MAX_SCORE,Math.max(0,Math.floor(value)));
  }

  function sanitizeQuizBest(value){
    if(typeof value!=="number"||!Number.isFinite(value))return 0;
    return Math.min(quiz.length,Math.max(0,Math.floor(value)));
  }

  function sanitizeState(parsed){
    if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return safeDefault();
    const completedSet=new Set();
    if(Array.isArray(parsed.completed)){
      for(const item of parsed.completed){
        if(typeof item==="string"&&VALID_LESSON_KEYS.has(item)){
          completedSet.add(item);
          if(completedSet.size>=VALID_LESSON_KEYS.size)break;
        }
      }
    }
    const daysSet=new Set();
    if(Array.isArray(parsed.days)){
      for(const item of parsed.days){
        if(isValidDateKey(item))daysSet.add(item);
      }
    }
    const sortedDays=[...daysSet].sort().slice(-MAX_DAYS);
    const lastVisit=isValidDateKey(parsed.lastVisit)?parsed.lastVisit:"";
    return {
      completed:[...completedSet],
      score:sanitizeScore(parsed.score),
      days:sortedDays,
      lastVisit,
      quizBest:sanitizeQuizBest(parsed.quizBest)
    };
  }

  function loadState(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if(typeof raw!=="string"||raw.length===0) return safeDefault();
      if(getByteLength(raw)>MAX_STORAGE_BYTES){
        storageOversizedOnLoad = true;
        return safeDefault();
      }
      const parsed = JSON.parse(raw);
      return sanitizeState(parsed);
    } catch (_) { return safeDefault(); }
  }

  function saveState(){
    try {
      const nextState = sanitizeState(state);
      const serialized = JSON.stringify(nextState);
      if(getByteLength(serialized)>MAX_STORAGE_BYTES){
        showToast("ข้อมูลมีขนาดเกินกำหนด (64 KB) จึงไม่บันทึกทับข้อมูลเดิม");
        return false;
      }
      state = nextState;
      localStorage.setItem(STORAGE_KEY,serialized);
      storageOversizedOnLoad = false;
      return true;
    } catch (_) {
      showToast("ไม่สามารถบันทึกได้ในอุปกรณ์นี้ แต่ยังใช้งานต่อได้");
      return false;
    }
  }

  function showToast(message){
    const el=$("#toast"); if(!el) return;
    el.textContent=String(message); el.classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2600);
  }

  function markVisit(skipSaveIfOversized = false){
    const today=todayKey();
    if(!state.days.includes(today)){state.days.push(today);if(state.days.length>MAX_DAYS)state.days=state.days.slice(-MAX_DAYS);}
    state.lastVisit=today;
    if(!skipSaveIfOversized)saveState();
  }

  function renderStats(){
    $("#statLessons").textContent=String(state.completed.length);
    $("#statScore").textContent=String(state.score);
    $("#statStreak").textContent=String(calculateStreak());
    $("#progressSummary").textContent=state.completed.length
      ? `คุณเรียนจบแล้ว ${state.completed.length} บท และสะสม ${state.score} คะแนน (บันทึกในอุปกรณ์นี้เท่านั้น)`
      : "เริ่มเรียนบทแรกเพื่อสร้างสถิติของคุณ";
  }

  function calculateStreak(){
    if(!state.days.length)return 0;
    const set=new Set(state.days);let d=new Date();let key=todayKey();
    if(!set.has(key)){d.setDate(d.getDate()-1);key=todayKeyFrom(d);if(!set.has(key))return 0;}
    let count=0;
    while(set.has(key)&&count<MAX_DAYS){count++;d.setDate(d.getDate()-1);key=todayKeyFrom(d);}
    return count;
  }

  function getValidGrade(){
    const el=$("#gradeSelect");
    const val=el?Number(el.value):MIN_GRADE;
    if(Number.isInteger(val)&&val>=MIN_GRADE&&val<=MAX_GRADE)return val;
    return MIN_GRADE;
  }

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
    if(!VALID_SUBJECT_IDS.has(subjectId))return;
    activeSubject=subjectId;renderSubjects();
    const subject=subjects.find(s=>s.id===subjectId);if(!subject)return;
    const grade=getValidGrade();
    $("#lessonTitle").textContent=`${subject.name} · ${gradeNames[grade]}`;
    $("#lessonCount").textContent="5 หัวข้อเริ่มต้น";
    const list=$("#lessonList");list.replaceChildren();
    topics[subjectId].forEach((topic,index)=>{
      const key=`${grade}-${subjectId}-${index}`;
      const isDone=state.completed.includes(key);
      const item=document.createElement("article");item.className="lesson-item";
      const info=document.createElement("div");
      const title=document.createElement("strong");title.textContent=topic;
      const desc=document.createElement("small");desc.textContent=`${gradeNames[grade]} · ${isDone?"เรียนจบแล้ว":"บทเรียนแนะนำ"}`;
      info.append(title,desc);
      const button=document.createElement("button");button.className="btn "+(isDone?"ghost":"primary");button.type="button";button.dataset.lesson=key;button.dataset.subject=subjectId;button.dataset.topic=topic;button.dataset.grade=String(grade);button.textContent=isDone?"ทบทวน":"เปิดบทเรียน";
      item.append(info,button);list.append(item);
    });
  }

  function openLesson(key,subjectId,topic,grade){
    if(!VALID_SUBJECT_IDS.has(subjectId))return;
    const gradeNum=Number(grade);
    if(!Number.isInteger(gradeNum)||gradeNum<MIN_GRADE||gradeNum>MAX_GRADE)return;
    const subjectTopics=topics[subjectId];
    if(!Array.isArray(subjectTopics))return;
    const topicIndex=subjectTopics.indexOf(topic);
    if(topicIndex<0)return;
    const canonicalKey=`${gradeNum}-${subjectId}-${topicIndex}`;
    if(!VALID_LESSON_KEYS.has(canonicalKey))return;

    $$(".lesson-modal").forEach(existing=>existing.remove());

    const detail=`${descriptions[subjectId]}\n\nแนวทางเรียนรู้:\n1. อ่านหัวข้อและจดคำสำคัญ\n2. ลองยกตัวอย่างจากชีวิตประจำวัน\n3. อธิบายสิ่งที่เข้าใจด้วยภาษาของตนเอง\n4. ทบทวนและค้นคว้าเพิ่มเติมจากหนังสือเรียนหรือครูผู้สอน\n\nคำถามชวนคิด: คุณจะนำเรื่อง “${topic}” ไปใช้ในชีวิตประจำวันได้อย่างไร?`;

    const modal=document.createElement("div");modal.className="lesson-modal";
    const backdrop=document.createElement("div");backdrop.className="modal-backdrop";backdrop.dataset.close="true";
    const section=document.createElement("section");section.className="modal-content";section.setAttribute("role","dialog");section.setAttribute("aria-modal","true");section.setAttribute("aria-labelledby","modalTitle");
    const closeBtn=document.createElement("button");closeBtn.className="modal-close";closeBtn.type="button";closeBtn.setAttribute("aria-label","ปิด");closeBtn.textContent="×";
    const eyebrow=document.createElement("div");eyebrow.className="eyebrow";eyebrow.textContent=`LESSON · ${gradeNames[gradeNum]}`;
    const titleEl=document.createElement("h2");titleEl.id="modalTitle";titleEl.textContent=topic;
    const bodyEl=document.createElement("p");bodyEl.className="modal-body";bodyEl.textContent=detail;
    const noteEl=document.createElement("div");noteEl.className="modal-note";noteEl.textContent="เนื้อหานี้เป็นแนวทางเริ่มต้น ควรเทียบกับบทเรียนและตัวชี้วัดของโรงเรียน";
    const completeBtn=document.createElement("button");completeBtn.className="btn primary complete-btn";completeBtn.type="button";completeBtn.textContent="ทำเครื่องหมายว่าเรียนจบแล้ว ✓";

    section.append(closeBtn,eyebrow,titleEl,bodyEl,noteEl,completeBtn);
    modal.append(backdrop,section);

    const onKeyDown=(e)=>{if(e.key==="Escape")close();};
    const close=()=>{
      document.removeEventListener("keydown",onKeyDown);
      modal.remove();
    };
    document.addEventListener("keydown",onKeyDown);
    closeBtn.addEventListener("click",close);
    backdrop.addEventListener("click",close);
    completeBtn.addEventListener("click",()=>{
      if(!state.completed.includes(canonicalKey)){
        state.completed.push(canonicalKey);
        state.score=sanitizeScore(state.score+10);
        saveState();
      }
      renderStats();renderLessons(subjectId);close();showToast("บันทึกบทเรียนแล้ว +10 คะแนน");
    });
    document.body.append(modal);
  }

  function calculateTools(){
    const p=Number($("#percentValue").value),r=Number($("#percentRate").value);
    const validP=Number.isFinite(p)&&Number.isFinite(r);
    const pct=validP?p*r/100:NaN;
    $("#percentResult").textContent=Number.isFinite(pct)?formatNum(pct):"—";
    $("#percentExplain").textContent=validP&&Number.isFinite(pct)?`${formatNum(r)}% ของ ${formatNum(p)} เท่ากับ ${formatNum(pct)}`:"กรุณากรอกตัวเลข";

    const d=Number($("#distanceValue").value),t=Number($("#timeValue").value),speed=t>0?d/t:NaN;
    const validSpeed=Number.isFinite(d)&&Number.isFinite(t)&&t>0&&Number.isFinite(speed);
    $("#speedResult").textContent=validSpeed?`${formatNum(speed)} m/s`:"—";
    $("#speedExplain").textContent=validSpeed?`${formatNum(d)} ÷ ${formatNum(t)} = ${formatNum(speed)} เมตร/วินาที`:"เวลา ต้องมากกว่า 0";

    const mass=Number($("#massRange").value),vol=Number($("#volumeRange").value);
    const validDensity=Number.isFinite(mass)&&Number.isFinite(vol)&&vol>0;
    const density=validDensity?mass/vol:NaN;
    $("#massLabel").textContent=Number.isFinite(mass)?`${mass} g`:"—";
    $("#volumeLabel").textContent=Number.isFinite(vol)?`${vol} cm³`:"—";
    $("#densityResult").textContent=validDensity&&Number.isFinite(density)?formatNum(density,2):"—";
    $("#densityBar").style.width=validDensity&&Number.isFinite(density)?`${Math.max(0,Math.min(100,density/10*100))}%`:"0%";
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
    if(answered)return;
    const q=quiz[questionIndex];
    if(!Number.isInteger(index)||index<0||index>=q.a.length)return;
    selectedAnswer=index;
    answered=true;
    $$(".answer-option").forEach((btn,i)=>{btn.disabled=true;if(i===q.correct)btn.classList.add("correct");if(i===index&&i!==q.correct)btn.classList.add("wrong");});
    const feedback=$("#quizFeedback");
    if(index===q.correct){quizScore++;feedback.textContent=`ถูกต้อง! ${q.explain}`;feedback.className="feedback good";}
    else{feedback.textContent=`ยังไม่ถูกนะ คำตอบที่ถูกคือ ${q.a[q.correct]} · ${q.explain}`;feedback.className="feedback bad";}
    $("#hintBtn").disabled=true;$("#nextQuestionBtn").disabled=false;
  }

  function nextQuestion(){
    if(!answered)return;
    if(questionIndex<quiz.length-1){questionIndex++;renderQuestion();return;}
    const earned=quizScore*5;
    state.score=sanitizeScore(state.score+earned);
    state.quizBest=sanitizeQuizBest(Math.max(state.quizBest,quizScore));
    saveState();renderStats();
    $("#questionText").textContent=`คุณทำได้ ${quizScore} / ${quiz.length} ข้อ`;
    $("#answerGrid").replaceChildren();
    $("#quizFeedback").textContent=`ได้รับ ${earned} คะแนนสะสม · ${quizScore===quiz.length?"ยอดเยี่ยมมาก!":"ฝึกต่ออีกนิด คุณทำได้แน่นอน"}`;
    $("#quizFeedback").className="feedback good";$("#questionProgress").textContent="สรุปผล";$("#quizProgressBar").style.width="100%";
    $("#hintBtn").disabled=true;$("#nextQuestionBtn").disabled=false;$("#nextQuestionBtn").textContent="ลองทำอีกครั้ง";
    $("#nextQuestionBtn").dataset.restart="true";
  }

  function restartQuiz(){questionIndex=0;quizScore=0;$("#nextQuestionBtn").dataset.restart="false";renderQuestion();}

  function exportData(){
    let url=null;
    let a=null;
    try {
      const payload=JSON.stringify({app:"NEXORA Learning Studio",exportedAt:new Date().toISOString(),data:sanitizeState(state)},null,2);
      const blob=new Blob([payload],{type:"application/json;charset=utf-8"});
      url=URL.createObjectURL(blob);
      a=document.createElement("a");
      a.href=url;
      a.download="nexora-progress.json";
      a.rel="noopener";
      a.style.display="none";
      document.body.append(a);
      a.click();
      showToast("ส่งออกข้อมูลเรียบร้อย");
    } catch (_) {
      showToast("ไม่สามารถส่งออกข้อมูลได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      if(a&&a.parentNode)a.remove();
      if(url){
        const revokeTarget=url;
        setTimeout(()=>{try{URL.revokeObjectURL(revokeTarget);}catch(_){}},1500);
      }
    }
  }

  function resetData(){
    if(!window.confirm("ต้องการล้างคะแนนและประวัติการเรียนในอุปกรณ์นี้หรือไม่? การกระทำนี้ย้อนกลับไม่ได้"))return;
    state=safeDefault();storageOversizedOnLoad=false;markVisit(false);renderStats();if(activeSubject)renderLessons(activeSubject);showToast("ล้างข้อมูลเรียบร้อย");
  }

  function init(){
    markVisit(storageOversizedOnLoad);renderStats();renderSubjects();renderQuestion();calculateTools();
    if(storageOversizedOnLoad){
      showToast("ข้อมูลที่บันทึกไว้มีขนาดเกิน 64 KB จึงใช้ค่าเริ่มต้นชั่วคราวโดยยังไม่ลบข้อมูลเดิม");
    }
    $("#gradeSelect").addEventListener("change",()=>{if(activeSubject)renderLessons(activeSubject);});
    $("#subjectGrid").addEventListener("click",e=>{const card=e.target.closest("[data-subject]");if(card)renderLessons(card.dataset.subject);});
    $("#lessonList").addEventListener("click",e=>{const btn=e.target.closest("[data-lesson]");if(btn)openLesson(btn.dataset.lesson,btn.dataset.subject,btn.dataset.topic,btn.dataset.grade);});
    ["percentValue","percentRate","distanceValue","timeValue","massRange","volumeRange"].forEach(id=>$("#"+id).addEventListener("input",calculateTools));
    $("#answerGrid").addEventListener("click",e=>{const btn=e.target.closest("[data-answer]");if(btn)chooseAnswer(Number(btn.dataset.answer));});
    $("#hintBtn").addEventListener("click",()=>{if(!answered)showToast(`คำใบ้: ${quiz[questionIndex].hint}`);});
    $("#nextQuestionBtn").addEventListener("click",()=>{if($("#nextQuestionBtn").dataset.restart==="true")restartQuiz();else nextQuestion();});
    $("#exportBtn").addEventListener("click",exportData);$("#resetBtn").addEventListener("click",resetData);
    $("#themeBtn").addEventListener("click",()=>{document.body.classList.toggle("light");try{localStorage.setItem(THEME_KEY,document.body.classList.contains("light")?"light":"dark");}catch(_){}});
    try{if(localStorage.getItem(THEME_KEY)==="light")document.body.classList.add("light");}catch(_){}
    $$("[data-go]").forEach(btn=>btn.addEventListener("click",()=>{const target=document.getElementById(btn.dataset.go);if(target)target.scrollIntoView({behavior:"smooth"});}));
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
