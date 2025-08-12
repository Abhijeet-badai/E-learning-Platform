// script.js - CodTech unified

/* ---------------- UI (sidebar, overlay, dark) ---------------- */
const menuBtn = document.getElementById('menuBtn');
const sidebar = document.getElementById('sidebar') || document.querySelector('.sidebar');
const overlay = document.getElementById('overlay') || document.querySelector('.overlay');
const darkToggle = document.getElementById('darkToggle') || document.querySelector('.dark-toggle');

if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('active');
    overlay.classList.toggle('show');
  });
}
if (overlay) {
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('active');
    overlay.classList.remove('show');
  });
}
if (darkToggle) {
  if (localStorage.getItem('codtech_theme') === 'dark') document.body.classList.add('dark');
  darkToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('codtech_theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  });
}

/* ---------------- Typing effect ---------------- */
(function typingEffect(){
  const el = document.getElementById('typing');
  if (!el) return;
  const words = ["Learn with Videos", "Track Your Progress", "Earn Certificates"];
  let i=0, j=0, del=false;
  function run(){
    const w = words[i];
    if(!del){
      j++; el.textContent = w.slice(0,j);
      if(j===w.length){ del=true; setTimeout(run,1200); return; }
      setTimeout(run,120);
    } else {
      j--; el.textContent = w.slice(0,j);
      if(j===0){ del=false; i=(i+1)%words.length; setTimeout(run,200); return; }
      setTimeout(run,60);
    }
  }
  run();
})();

/* ---------------- Course Data (8 courses, 3 videos each) ---------------- */
const COURSES = [
  { id:'html', title:'HTML Basics', desc:'Structure of the web – headings, tags, forms, semantic HTML.', thumb:'https://i.ytimg.com/vi/pQN-pnXPaVg/maxresdefault.jpg', videos:['pQN-pnXPaVg','UB1O30fR-EE','kJQP7kiw5Fk'] },
  { id:'css', title:'CSS Styling', desc:'Layouts, Flexbox, Grid and modern responsive CSS patterns.', thumb:'https://i.ytimg.com/vi/yfoY53QXEnI/maxresdefault.jpg', videos:['yfoY53QXEnI','ieTHC78giGQ','g6qYz6u3m7I'] },
  { id:'js', title:'JavaScript Fundamentals', desc:'Variables, functions, DOM, events and async basics.', thumb:'https://i.ytimg.com/vi/hdI2bqOjy3c/maxresdefault.jpg', videos:['hdI2bqOjy3c','PkZNo7MFNFg','upDLs1sn7g4'] },
  { id:'python', title:'Python Programming', desc:'Syntax, data types, control flow and small projects.', thumb:'https://i.ytimg.com/vi/_uQrJ0TkZlc/maxresdefault.jpg', videos:['_uQrJ0TkZlc','rfscVS0vtbw','kqtD5dpn9C8'] },
  { id:'webdesign', title:'Web Design Principles', desc:'Color, typography, UI/UX basics, and design systems.', thumb:'https://i.ytimg.com/vi/jf2ckuQvE4c/maxresdefault.jpg', videos:['jf2ckuQvE4c','mK6Qw3wX6F0','9bX9C0w2N4U'] },
  { id:'responsive', title:'Responsive Design', desc:'Mobile-first, Flexbox & Grid layouts that scale.', thumb:'https://i.ytimg.com/vi/J35Q6m2udQo/maxresdefault.jpg', videos:['J35Q6m2udQo','d2cG7lX5vwQ','4xJ3v0rFf3I'] },
  { id:'git', title:'Git & GitHub', desc:'Source control, branching, PRs and deployments.', thumb:'https://i.ytimg.com/vi/USjZcfj8yxE/maxresdefault.jpg', videos:['USjZcfj8yxE','WufGk8Mw6X0','HkdAHXoRtos'] },
  { id:'react', title:'React.js for Beginners', desc:'Components, state, props and basic hooks.', thumb:'https://i.ytimg.com/vi/Ke90Tje7VS0/maxresdefault.jpg', videos:['Ke90Tje7VS0','dpw9EHDh2bM','NfaL0xO3k2A'] }
];

/* ---------------- localStorage keys ---------------- */
const keyProgress = id => `progress_course_${id}`;
const keyLessons = id => `course_${id}_lessons`;

/* ---------------- Helper getQueryParam ---------------- */
function getQueryParam(name){
  const u = new URL(window.location.href);
  return u.searchParams.get(name);
}

/* ---------------- Render course cards (courses.html) ---------------- */
function renderCourseCards(){
  const list = document.getElementById('courseList');
  if(!list) return;
  list.innerHTML = '';
  COURSES.forEach(course=>{
    const prog = Number(localStorage.getItem(keyProgress(course.id)) || 0);
    const card = document.createElement('div');
    card.className = 'card course-card';
    card.innerHTML = `
      <img src="${course.thumb}" alt="${course.title}">
      <div class="card-content">
        <h3>${course.title}</h3>
        <p>${course.desc}</p>
        <div class="progress-bar"><div style="width:${prog}%"></div></div>
        <p class="progress-text">${prog}% completed</p>
        <div class="card-actions">
          <a class="btn" href="course-detail.html?id=${course.id}">Open Course</a>
          <button class="btn secondary mark-100" data-id="${course.id}">Mark 100%</button>
        </div>
      </div>
    `;
    list.appendChild(card);
  });
}

/* quick demo mark 100 */
document.addEventListener('click', e=>{
  if(e.target.matches('.mark-100')){
    const id = e.target.dataset.id;
    const obj = {};
    COURSES.find(c=>c.id===id).videos.forEach(v=> obj[v]=true);
    localStorage.setItem(keyLessons(id), JSON.stringify(obj));
    localStorage.setItem(keyProgress(id), '100');
    renderCourseCards();
  }
});

/* ---------------- YouTube players & course-detail logic ---------------- */
let ytPlayers = [], ytReady = false, pendingCreate = [];

function loadYouTubeAPI(callback){
  if (window.YT && window.YT.Player) { ytReady = true; callback && callback(); return; }
  if (document.getElementById('youtube-api')) { pendingCreate.push(callback); return; }
  const tag = document.createElement('script'); tag.id = 'youtube-api';
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
  window.onYouTubeIframeAPIReady = function(){
    ytReady = true;
    callback && callback();
    pendingCreate.forEach(fn=>fn && fn()); pendingCreate = [];
  };
}

function createPlayer(domId, videoId, onEnd){
  if(!ytReady){ pendingCreate.push(()=>createPlayer(domId, videoId, onEnd)); return; }
  const player = new YT.Player(domId, {
    videoId: videoId,
    playerVars: { rel:0, modestbranding:1 },
    events: {
      onStateChange: function(e){
        if(e.data === YT.PlayerState.ENDED){
          onEnd && onEnd();
        }
      }
    }
  });
  ytPlayers.push(player);
  return player;
}

function markVideoWatched(courseId, videoId){
  const obj = JSON.parse(localStorage.getItem(keyLessons(courseId)) || '{}');
  obj[videoId] = true;
  localStorage.setItem(keyLessons(courseId), JSON.stringify(obj));
}

function computeProgressFromLessons(courseId, videoIds){
  const stored = JSON.parse(localStorage.getItem(keyLessons(courseId)) || '{}');
  let watched = 0;
  videoIds.forEach(v => { if (stored[v]) watched++; });
  return Math.round((watched / videoIds.length) * 100);
}

function setOverallProgress(courseId, percent){
  localStorage.setItem(keyProgress(courseId), String(percent));
}

/* Render course detail page */
function renderCourseDetailPage(){
  const container = document.getElementById('courseContainer');
  if(!container) return;
  const id = getQueryParam('id') || COURSES[0].id;
  const course = COURSES.find(c=>c.id===id);
  if(!course){ container.innerHTML = '<p>Course not found.</p>'; return; }

  const storedProg = Number(localStorage.getItem(keyProgress(id)) || computeProgressFromLessons(id, course.videos));
  container.innerHTML = `
    <h1>${course.title}</h1>
    <div class="course-top">
      <div class="video-left">
        <div id="player-0" class="player-wrap" style="margin-bottom:12px"></div>
        <div id="player-1" class="player-wrap" style="margin-bottom:12px"></div>
        <div id="player-2" class="player-wrap"></div>
      </div>
      <div class="course-meta glass">
        <p>${course.desc}</p>
        <div class="progress-bar"><div style="width:${storedProg}%"></div></div>
        <p class="progress-text" id="overallProgress">${storedProg}% completed</p>
        <button id="certBtn" class="btn" disabled>Get Certificate</button>
      </div>
    </div>

    <div class="tabs" id="tabs">
      <button class="tab-btn" data-tab="overview" aria-selected="true">Overview</button>
      <button class="tab-btn" data-tab="lessons">Lessons</button>
      <button class="tab-btn" data-tab="resources">Resources</button>
    </div>
    <div class="tab-content" id="tabContent"></div>
  `;

  const certBtn = document.getElementById('certBtn');
  function updateCertUI(){
    const prog = computeProgressFromLessons(id, course.videos);
    document.querySelector('.course-meta .progress-bar > div').style.width = prog + '%';
    document.getElementById('overallProgress').textContent = prog + '% completed';
    setOverallProgress(id, prog);
    if (prog >= 100) {
      certBtn.disabled = false;
      certBtn.onclick = ()=> {
        localStorage.setItem('cert_name', localStorage.getItem('profile_name') || 'Student Name');
        localStorage.setItem('cert_course', course.title);
        localStorage.setItem('cert_date', new Date().toLocaleDateString());
        window.location.href = 'certificate.html';
      };
    } else {
      certBtn.disabled = true;
      certBtn.onclick = null;
    }
  }

  // Load YouTube API and create players
  loadYouTubeAPI(()=> {
    ytPlayers = [];
    for (let i=0;i<3;i++){
      const domId = 'player-' + i;
      const vid = course.videos[i];
      createPlayer(domId, vid, ()=>{
        markVideoWatched(course.id, vid);
        updateCertUI();
      });
    }
    updateCertUI();
  });

  // Tabs content
  const tabContent = document.getElementById('tabContent');
  function renderTab(tab){
    if(tab === 'overview') {
      tabContent.innerHTML = `<div class="part-overview"><p>${course.desc}</p></div>`;
    } else if (tab === 'lessons') {
      const completed = JSON.parse(localStorage.getItem(keyLessons(id))||'{}');
      tabContent.innerHTML = `<div class="lessons-list">
        ${course.videos.map((v,idx)=>`
          <div class="lesson">
            <label>
              <input type="checkbox" data-vid="${v}" ${completed[v] ? 'checked' : ''}>
              <span class="lesson-title">Part ${idx+1}</span>
              <span class="lesson-duration">Video</span>
            </label>
          </div>
        `).join('')}
      </div>`;
      document.querySelectorAll('input[data-vid]').forEach(cb=>{
        cb.addEventListener('change', (e)=>{
          const vid = e.target.dataset.vid;
          if (e.target.checked) markVideoWatched(id, vid);
          else {
            const st = JSON.parse(localStorage.getItem(keyLessons(id))||'{}'); delete st[vid]; localStorage.setItem(keyLessons(id), JSON.stringify(st));
          }
          updateCertUI();
        });
      });
    } else {
      tabContent.innerHTML = `<div class="part-resources"><ul><li>Slides & notes</li><li>Code samples</li></ul></div>`;
    }
  }
  renderTab('overview');
  document.querySelectorAll('.tab-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{ document.querySelectorAll('.tab-btn').forEach(b=>b.removeAttribute('aria-selected')); btn.setAttribute('aria-selected','true'); renderTab(btn.dataset.tab); });
  });
}

/* ---------------- DOM READY: initialize pages ---------------- */
document.addEventListener('DOMContentLoaded', ()=>{
  // render courses page
  if (document.getElementById('courseList')) renderCourseCards();

  // render course detail page
  if (document.getElementById('courseContainer')) renderCourseDetailPage();

  // load certificate page data
  if (document.getElementById('certName')) {
    document.getElementById('certName').textContent = localStorage.getItem('cert_name') || (localStorage.getItem('profile_name') || 'Student Name');
    document.getElementById('certCourse').textContent = localStorage.getItem('cert_course') || 'Course Title';
    document.getElementById('certDate').textContent = localStorage.getItem('cert_date') || new Date().toLocaleDateString();
  }

  // profile edit
  const editBtn = document.getElementById('editProfileBtn');
  if(editBtn){
    editBtn.addEventListener('click', ()=>{
      const currentName = document.getElementById('profileName').textContent;
      const currentBio = document.getElementById('profileBio').textContent;
      const name = prompt('Enter your name', currentName);
      const bio = prompt('Short bio', currentBio);
      if(name){
        document.getElementById('profileName').textContent = name;
        localStorage.setItem('profile_name', name);
      }
      if(bio){
        document.getElementById('profileBio').textContent = bio;
        localStorage.setItem('profile_bio', bio);
      }
    });
    // load stored
    const pn = localStorage.getItem('profile_name');
    const pb = localStorage.getItem('profile_bio');
    if(pn) document.getElementById('profileName').textContent = pn;
    if(pb) document.getElementById('profileBio').textContent = pb;
  }

  // auto highlight nav links
  try {
    const links = document.querySelectorAll('.sidebar nav a');
    links.forEach(a=>{
      const href = a.getAttribute('href');
      if (!href) return;
      const path = window.location.pathname.split('/').pop();
      if (path === a.getAttribute('href')) a.classList.add('active');
    });
  } catch(e){}
});