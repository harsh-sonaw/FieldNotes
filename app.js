(() => {
  'use strict';
  const DATA = window.SYLLABUS_DATA;
  const app = document.getElementById('app');
  const nav = document.getElementById('mainNav');
  const moreBtn = document.getElementById('moreBtn');
  const moreMenu = document.getElementById('moreMenu');
  const menuToggle = document.getElementById('menuToggle');
  const doneKey = 'fieldnotes-topic-progress-v1';
  const weekKey = 'fieldnotes-week-progress-v1';
  let done = readStore(doneKey, {});
  let weeksDone = readStore(weekKey, {});
  let cylinderRotation = 0;
  let lastRoute = 'home';

  function readStore(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } }
  function saveStore(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
  function esc(str='') { return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function section(n) { return DATA.sections.find(s => s.number === n); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
  function sectionStats(s) {
    const items = (s.groups || []).reduce((sum,g)=>sum+g.items.length,0);
    const checked = (s.groups || []).reduce((sum,g,gi)=>sum+g.items.filter((_,ii)=>done[`${s.number}-${gi}-${ii}`]).length,0);
    return {groups:s.groups.length,items,checked,pct:items?Math.round(checked/items*100):0};
  }
  function updateNav(route) {
    document.querySelectorAll('.main-nav [data-route]').forEach(a=>a.classList.toggle('active',a.dataset.route===route));
    if (['practice','roadmap','resources'].includes(route)) moreBtn.classList.add('more-active');
    else moreBtn.classList.remove('more-active');
  }
  function go(route) {
    if (!route) route='home';
    lastRoute = route;
    const render = route==='home' ? renderHome :
      route==='exterior' ? () => renderTopic(1) :
      route==='interior' ? () => renderTopic(2) :
      route==='bye-laws' ? () => renderTopic(3) :
      route==='sustainable' ? () => renderTopic(4) :
      route==='strategies' ? () => renderTopic(5) :
      route==='practice' ? renderPractice :
      route==='roadmap' ? renderRoadmap :
      route==='resources' ? renderResources : renderHome;
    app.classList.remove('page-fly');
    app.innerHTML = '';
    render();
    requestAnimationFrame(()=>app.classList.add('page-fly'));
    updateNav(route);
    nav.classList.remove('open');
    document.body.classList.remove('menu-open');
    menuToggle?.setAttribute('aria-expanded','false');
    moreMenu.hidden=true; moreBtn.setAttribute('aria-expanded','false');
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    initReveals();
    if(route==='home') initHome();
    if(route==='roadmap') initPlanner();
    if(route==='resources') initResources();
    initTopicControls();
    drawTrace();
  }
  function navigate(route) { location.hash = route; if (location.hash === '#'+route) go(route); }
  window.addEventListener('hashchange',()=>go(location.hash.replace('#','')||'home'));
  document.addEventListener('click', e => {
    const a=e.target.closest('a[href^="#"]');
    if(a){
      window.__lastClick={x:e.clientX,y:e.clientY};
      const r=a.dataset.route || a.getAttribute('href').slice(1);
      if(r){ e.preventDefault(); navigate(r); }
    }
  });
  moreBtn.addEventListener('click',()=>{const open=moreMenu.hidden;moreMenu.hidden=!open;moreBtn.setAttribute('aria-expanded',String(open));});
  menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});

  function renderHome() {
    const core=[1,2,3,4,5].map(section);
    app.innerHTML=`
      <section class="hero" id="top">
        <canvas class="tunnel-canvas" id="tunnelCanvas" aria-hidden="true"></canvas>
        <div class="hero-copy">
          <div class="hero-kicker">A STUDY STUDIO FOR THE BUILT WORLD</div>
          <h1>Design with<br><em>intention.</em><br>Build with insight.</h1>
          <p>A structured learning space for architecture, interiors, building regulations and climate-responsive design. Learn the principles, test the details and connect every decision to the way buildings work.</p>
          <div class="hero-buttons"><a class="button-dark" href="#exterior" data-route="exterior">Explore the syllabus <span>↗</span></a><a class="button-ghost" href="#roadmap" data-route="roadmap">Build a study path <span>→</span></a></div>
          <div class="hero-note"><b>09</b> LEARNING CHAPTERS <span></span> DRAWING-LED. PRACTICE-READY.</div>
        </div>
        <div class="hero-art" id="heroArt" aria-label="Abstract architectural massing study">
          <div class="architecture-object" id="architectureObject">
            <div class="arch-plane arch-shadow"></div><div class="arch-plane arch-ground"></div><div class="arch-plane arch-side"></div><div class="arch-plane arch-volume"></div><div class="arch-plane arch-roof"></div><div class="arch-plane arch-cut"></div><div class="arch-plane arch-stilt"></div><div class="arch-plane arch-window"></div>
          </div>
          <div class="floating-chip chip-one"><span></span> SITE / CONTEXT</div><div class="floating-chip chip-two"><span></span> MATERIAL / LIGHT</div><div class="floating-chip chip-three"><span></span> CLIMATE / RESPONSE</div>
        </div>
        <div class="hero-index"><b>01</b> / 09 — THE STUDY STUDIO</div>
      </section>

      <section class="section-band band-dark" id="curriculum">
        <div class="curriculum-intro">THE CORE CURRICULUM · ROTATE TO EXPLORE</div>
        <div class="section-top"><h2>Five lenses.<br>One connected practice.</h2><p>Explore the core disciplines as a connected system. Each subject opens into topic checklists, practical applications and a path to deeper study.</p></div>
        <div class="cylinder-wrap"><div class="cylinder" id="cylinder">${core.map((s,i)=>`<article class="cylinder-card" data-goto="${['exterior','interior','bye-laws','sustainable','strategies'][i]}" style="transform:rotateY(${i*72}deg) translateZ(225px)"><span class="num">0${s.number} / FIELD</span><h3>${esc(s.title)}</h3><div class="card-bottom"><span>${s.groups.length} STUDY MODULES</span><b>↗</b></div></article>`).join('')}</div></div>
        <div class="cylinder-controls"><button class="circle-arrow" id="cylPrev" aria-label="Previous subject">←</button><span class="cylinder-count" id="cylCount">01 / 05</span><button class="circle-arrow" id="cylNext" aria-label="Next subject">→</button></div>
      </section>

      <section class="section-band" id="method">
        <div class="section-top reveal"><div><span class="eyebrow">THE METHOD</span><h2>From first sketch<br>to site-ready thinking.</h2></div><p>Build a repeatable design habit: research the place, understand the people, test the idea and resolve the technical layers.</p></div>
        <div class="feature-grid">
          <article class="feature-card reveal"><span class="tiny">01 — OBSERVE</span><span class="corner">↗</span><h3>Read the place</h3><p>Site, climate, context, users, movement, views and constraints become the starting point for every design decision.</p></article>
          <article class="feature-card reveal"><span class="tiny">02 — DRAW</span><span class="corner">↗</span><h3>Make it legible</h3><p>Translate concepts into plans, sections, elevations, details, schedules and coordinated working information.</p></article>
          <article class="feature-card reveal"><span class="tiny">03 — VERIFY</span><span class="corner">↗</span><h3>Test the outcome</h3><p>Check code compliance, material performance, comfort, cost, execution and long-term maintenance.</p></article>
        </div>
      </section>

      <section class="section-band band-sand" id="next-steps">
        <div class="section-top reveal"><div><span class="eyebrow">STUDY PATHWAYS</span><h2>Choose where to<br>go deeper.</h2></div><p>Move through individual chapters or follow the 12-week learning sequence to build a complete residential design project.</p></div>
        <div class="feature-grid">
          <a class="feature-card reveal" href="#practice" data-route="practice"><span class="tiny">CHAPTER 06 + 07</span><span class="corner">↗</span><h3>Technical practice & projects</h3><p>Drawing coordination, digital workflows, estimation, execution and portfolio-building exercises.</p></a>
          <a class="feature-card reveal" href="#roadmap" data-route="roadmap"><span class="tiny">CHAPTER 08</span><span class="corner">↗</span><h3>The 12-week roadmap</h3><p>Follow a staged sequence with weekly outcomes, plus a study-path builder that prioritises your interests.</p></a>
          <a class="feature-card reveal" href="#resources" data-route="resources"><span class="tiny">CHAPTER 09</span><span class="corner">↗</span><h3>References & research</h3><p>Find the right source, record clauses and document the evidence behind your design decisions.</p></a>
        </div>
      </section>

      <section class="section-band band-dark">
        <div class="section-top reveal"><div><span class="eyebrow">A NOTE ON PRACTICE</span><h2>Good design is<br>more than an image.</h2></div><p>It is a connected understanding of people, place, climate, materials, rules, construction, cost and long-term performance.</p></div>
        <div class="hero-buttons reveal"><a href="#roadmap" data-route="roadmap" class="button-rust">Build your learning path <span>↗</span></a><a href="#resources" data-route="resources" class="button-ghost" style="color:var(--paper);border-color:rgba(255,255,255,.28)">Explore reference guide <span>→</span></a></div>
      </section>`;
  }

  function topicGroupHTML(s,g,gi,opts={}) {
    const letter=(g.title.match(/^([A-Z])\./)||[])[1] || String(gi+1).padStart(2,'0');
    const title=g.title.replace(/^[A-Z]\.\s*/,'');
    const isOpen=opts.openFirst && gi===0 ? 'open' : '';
    const gid=`group-${s.number}-${gi}`;
    return `<details class="topic-group reveal" id="${gid}" ${isOpen}><summary class="group-head"><div class="group-head-main"><span class="group-letter">${esc(letter)}</span><h3>${esc(title)}</h3></div><span class="count">${g.items.length} TOPICS</span><span class="group-toggle">＋</span></summary><div class="topic-list">${g.items.map((item,ii)=>{const id=`${s.number}-${gi}-${ii}`;return `<label class="topic-item ${done[id]?'done':''}"><input type="checkbox" data-topic="${id}" ${done[id]?'checked':''}><span>${esc(item)}</span><small class="topic-index">${String(ii+1).padStart(2,'0')}</small></label>`;}).join('')}</div></details>`;
  }
  function renderTopic(n) {
    const s=section(n); const st=sectionStats(s); const route={1:'exterior',2:'interior',3:'bye-laws',4:'sustainable',5:'strategies'}[n];
    app.innerHTML=`
      <section class="page-hero" data-index="0${n}">
        <div class="breadcrumbs"><a href="#home" data-route="home">FIELDNOTES</a><i>/</i> <span>CHAPTER 0${n}</span></div>
        <div class="page-kicker">CHAPTER 0${n} · ${n===1?'FORM & CONTEXT':n===2?'SPACE & MATERIAL':'DESIGN KNOWLEDGE'}</div>
        <h1>${esc(s.title)}</h1><p>${esc(s.intro || s.shortIntro)}</p>
        <div class="page-meta"><div class="meta-item"><b>${st.groups}</b><span>Study modules</span></div><div class="meta-item"><b>${st.items}</b><span>Learning topics</span></div><div class="meta-item"><b>${st.pct}%</b><span>Your progress</span></div></div>
      </section>
      <section class="topic-layout">
        <aside class="topic-sidebar"><div class="sidebar-title">IN THIS CHAPTER</div><div class="sidebar-list">${s.groups.map((g,i)=>`<a href="#group-${n}-${i}" data-scrollgroup="group-${n}-${i}">${esc(g.title.replace(/^[A-Z]\.\s*/,''))}</a>`).join('')}</div><div class="progress-card"><div class="progress-label"><span>CHAPTER PROGRESS</span><b id="progressText">${st.checked} / ${st.items}</b></div><div class="progress-line"><span id="progressFill" style="width:${st.pct}%"></span></div></div></aside>
        <div class="topic-content"><div class="topic-toolbar"><p>Work through each module and tick topics as you study them. Your progress is saved in this browser.</p><div class="topic-toolbar-actions"><button class="text-button" data-open-all>Expand all</button><button class="text-button" data-close-all>Collapse all</button></div></div>
        ${s.groups.map((g,i)=>topicGroupHTML(s,g,i,{openFirst:true})).join('')}
        ${n===3?`<div class="section-endnote"><b>Regulatory note:</b> ${esc(DATA.importantNote)}</div>`:''}
        </div>
      </section>`;
    wireSidebar();
  }

  function renderPractice() {
    const s=section(6), p=section(7), st=sectionStats(s);
    app.innerHTML=`<section class="page-hero" data-index="06"><div class="breadcrumbs"><a href="#home" data-route="home">FIELDNOTES</a><i>/</i><span>CHAPTERS 06–07</span></div><div class="page-kicker">CHAPTERS 06 + 07 · FROM DRAWING TO DELIVERY</div><h1>Technical practice<br>& portfolio.</h1><p>${esc(s.intro)} ${esc(p.intro)}</p><div class="page-meta"><div class="meta-item"><b>${st.groups}</b><span>Practice modules</span></div><div class="meta-item"><b>${p.groups.length-1}</b><span>Design projects</span></div><div class="meta-item"><b>01</b><span>Portfolio checklist</span></div></div></section>
      <section class="topic-layout"><aside class="topic-sidebar"><div class="sidebar-title">TECHNICAL PRACTICE</div><div class="sidebar-list">${s.groups.map((g,i)=>`<a href="#group-6-${i}" data-scrollgroup="group-6-${i}">${esc(g.title.replace(/^[A-Z]\.\s*/,''))}</a>`).join('')}<a href="#project-work">Portfolio projects</a></div><div class="progress-card"><div class="progress-label"><span>TOPIC PROGRESS</span><b>${st.checked} / ${st.items}</b></div><div class="progress-line"><span style="width:${st.pct}%"></span></div></div></aside><div class="topic-content"><div class="topic-toolbar"><p>Technical knowledge makes design buildable. Track the skills you have studied.</p><div class="topic-toolbar-actions"><button class="text-button" data-open-all>Expand all</button><button class="text-button" data-close-all>Collapse all</button></div></div>${s.groups.map((g,i)=>topicGroupHTML(s,g,i,{openFirst:true})).join('')}</div></section>
      <section class="section-band band-sand" id="project-work"><div class="section-top reveal"><div><span class="eyebrow">CHAPTER 07 · APPLY THE LEARNING</span><h2>Portfolio projects<br>with real design intent.</h2></div><p>Each brief connects concept development with drawings, material decisions, sustainability, regulatory checks and cost awareness.</p></div>
      <div class="project-grid" style="padding:0">${p.groups.filter(g=>g.title!=='Portfolio checklist').map((g,i)=>{const title=g.title.replace(/^Project\s+\d+\s*[–-]\s*/,''), items=g.items;return `<article class="project-card reveal"><span class="tag">PROJECT 0${i+1} · ${['ARCHITECTURE','INTERIORS','COMMERCIAL','PERFORMANCE','REGULATORY'][i]||'DESIGN'}</span><div><h3>${esc(title)}</h3><p>${esc(items.join(' '))}</p></div><div class="project-foot"><span>${items.length} DESIGN TASKS</span><b>↗</b></div></article>`;}).join('')}</div>
      <div class="section-endnote" style="margin-top:25px"><b>Portfolio checklist:</b> ${esc((p.groups.find(g=>g.title==='Portfolio checklist')?.items||[]).join(' · '))}</div></section>`;
    wireSidebar();
  }

  function renderRoadmap() {
    const r=section(8);
    app.innerHTML=`<section class="page-hero" data-index="08"><div class="breadcrumbs"><a href="#home" data-route="home">FIELDNOTES</a><i>/</i><span>CHAPTER 08</span></div><div class="page-kicker">CHAPTER 08 · STRUCTURED LEARNING</div><h1>Build your own<br>study sequence.</h1><p>${esc(r.intro)} Choose the focus that matches your goals and let the pathway builder prioritise the syllabus topics for you.</p><div class="page-meta"><div class="meta-item"><b>12</b><span>Learning weeks</span></div><div class="meta-item"><b>05</b><span>Focus pathways</span></div><div class="meta-item"><b>01</b><span>Integrated outcome</span></div></div></section>
    <section class="roadmap-intro"><div class="reveal"><span class="eyebrow">A FLEXIBLE STUDY RHYTHM</span><h2>Learn the concept.<br>Make something with it.</h2><p>The roadmap is a guide, not a deadline. Each week pairs a study focus with a tangible output so the learning becomes visible in drawings, diagrams, schedules and design decisions.</p><p class="muted">Suggested rhythm: read and research · study built precedents · draw or model · review and refine.</p></div>
      <div class="planner-card reveal"><span class="eyebrow" style="color:var(--sage)">ADAPTIVE STUDY PATH BUILDER</span><h3>Set your learning direction.</h3><label for="focusSelect">Your primary focus</label><select id="focusSelect"><option value="complete">Complete architecture foundation</option><option value="interiors">Residential interiors</option><option value="small-practice">Small practice: bungalow / farmhouse</option><option value="codes-sustainability">Building rules + sustainability</option><option value="climate">Climate-responsive design</option></select><label for="levelSelect">Current level</label><select id="levelSelect"><option value="intermediate">Intermediate — know the basics</option><option value="beginner">Beginner — start from fundamentals</option><option value="advanced">Advanced — focus on technical depth</option></select><label for="hoursSelect">Study time per week</label><select id="hoursSelect"><option value="3">3–4 hours</option><option value="5" selected>5–6 hours</option><option value="8">7–8 hours</option><option value="10">9+ hours</option></select><button class="button-rust" id="buildPath">Build my study path <span>↗</span></button><div class="planner-result" id="plannerResult" aria-live="polite"></div></div></section>
    <section class="section-band band-sand" style="padding-top:50px"><div class="section-top reveal"><div><span class="eyebrow">THE 12-WEEK ROADMAP</span><h2>One week. One tangible output.</h2></div><p>Mark each week complete as you finish the learning and practical exercise. Progress is saved on this device.</p></div></section>
    <section class="roadmap-grid">${DATA.roadmap.map(w=>`<article class="week-card reveal"><span class="week-no">WEEK ${String(w.week).padStart(2,'0')}</span><button class="week-check ${weeksDone[w.week]?'done':''}" data-week="${w.week}" aria-label="Mark week ${w.week} complete"></button><h3>${esc(w.focus)}</h3><p><b>Output:</b> ${esc(w.output)}</p></article>`).join('')}</section>`;
  }

  function renderResources() {
    const s=section(9);
    app.innerHTML=`<section class="page-hero" data-index="09"><div class="breadcrumbs"><a href="#home" data-route="home">FIELDNOTES</a><i>/</i><span>CHAPTER 09</span></div><div class="page-kicker">CHAPTER 09 · LEARN WITH EVIDENCE</div><h1>References, research<br>& reliable decisions.</h1><p>${esc(s.intro)} Use authoritative and current sources. For building regulations, always prefer the official authority publication and its latest amendments over third-party summaries.</p><div class="page-meta"><div class="meta-item"><b>06</b><span>Code & regulatory pointers</span></div><div class="meta-item"><b>04</b><span>Learning references</span></div><div class="meta-item"><b>05</b><span>Research record fields</span></div></div></section>
    <section class="topic-layout"><aside class="topic-sidebar"><div class="sidebar-title">REFERENCE GUIDE</div><div class="sidebar-list">${s.groups.map((g,i)=>`<a href="#group-9-${i}" data-scrollgroup="group-9-${i}">${esc(g.title)}</a>`).join('')}<a href="#learning-cycle">Learning cycle</a></div><div class="section-endnote">${esc(DATA.importantNote)}</div></aside><div class="topic-content"><div class="topic-toolbar"><p>Use these references as a starting point. Always confirm the applicable edition, amendment and local adoption.</p></div>${s.groups.map((g,i)=>topicGroupHTML(s,g,i,{openFirst:true})).join('')}</div></section>
    <section class="section-band band-sand" id="learning-cycle"><div class="section-top reveal"><div><span class="eyebrow">A REPEATABLE LEARNING CYCLE</span><h2>Research with a purpose.</h2></div><p>For every subject, keep a record of what you learned, how it applies and what you need to verify before using it in a project.</p></div><div class="learning-cycle">${DATA.learningCycle.map((c,i)=>`<article class="cycle-step reveal"><span class="cycle-n">0${i+1}</span><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p></article>`).join('')}</div><div class="section-endnote reveal"><b>Final reminder:</b> A strong designer understands people, place, climate, materials, regulations, construction, cost and long-term performance—and can communicate those decisions clearly.</div></section>`;
    wireSidebar();
  }

  function initTopicControls() {
    document.querySelectorAll('[data-topic]').forEach(el=>el.addEventListener('change',()=>{
      const id=el.dataset.topic; if(el.checked) done[id]=true; else delete done[id]; saveStore(doneKey,done);
      el.closest('.topic-item').classList.toggle('done',el.checked); updateTopicProgress();
    }));
    document.querySelectorAll('[data-open-all]').forEach(b=>b.addEventListener('click',()=>document.querySelectorAll('.topic-group').forEach(d=>d.open=true)));
    document.querySelectorAll('[data-close-all]').forEach(b=>b.addEventListener('click',()=>document.querySelectorAll('.topic-group').forEach(d=>d.open=false)));
  }
  function updateTopicProgress() {
    const checked=document.querySelectorAll('[data-topic]:checked').length;
    const total=document.querySelectorAll('[data-topic]').length;
    const fill=document.getElementById('progressFill'), txt=document.getElementById('progressText');
    if(fill) fill.style.width=(total?checked/total*100:0)+'%'; if(txt) txt.textContent=`${checked} / ${total}`;
    const n=Number((location.hash.match(/(exterior|interior|bye-laws|sustainable|strategies)/)||[])[1] ? ({exterior:1,interior:2,'bye-laws':3,sustainable:4,strategies:5}[location.hash.slice(1)]) : 0);
    if(n){const meta=document.querySelector('.page-meta .meta-item:nth-child(3) b');if(meta)meta.textContent=(total?Math.round(checked/total*100):0)+'%';}
  }
  function wireSidebar(){document.querySelectorAll('[data-scrollgroup]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();document.getElementById(a.dataset.scrollgroup)?.scrollIntoView({behavior:'smooth',block:'start'});}));}

  function initHome() {
    const cylinder=document.getElementById('cylinder');
    const count=document.getElementById('cylCount');
    const cards=[...document.querySelectorAll('.cylinder-card')];
    const setCyl=(idx)=>{cylinderRotation=idx; cylinder.style.transform=`rotateY(${-idx*72}deg)`;count.textContent=`${String((idx%5+5)%5+1).padStart(2,'0')} / 05`;};
    document.getElementById('cylPrev')?.addEventListener('click',()=>setCyl(cylinderRotation-1));
    document.getElementById('cylNext')?.addEventListener('click',()=>setCyl(cylinderRotation+1));
    cards.forEach((card,i)=>card.addEventListener('click',()=>{setCyl(i);setTimeout(()=>navigate(card.dataset.goto),230);}));
    // Click momentum: responsive 3D tilt on the architecture model and carousel cards.
    const art=document.getElementById('heroArt'), obj=document.getElementById('architectureObject');
    if(art&&obj){art.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;obj.style.transform=`translate(${-48+x*3}%,${-49+y*3}%) rotateY(${-17+x*14}deg) rotateX(${4-y*9}deg) translateZ(12px)`;});art.addEventListener('pointerleave',()=>obj.style.transform='translate(-48%,-49%) rotateY(-17deg) rotateX(4deg)');}
    initTunnel();
  }

  function initPlanner(){
    const btn=document.getElementById('buildPath'); if(!btn)return;
    btn.addEventListener('click',()=>{
      const focus=document.getElementById('focusSelect').value;
      const level=document.getElementById('levelSelect').value;
      const hours=Number(document.getElementById('hoursSelect').value);
      const plans={
        complete:[1,2,3,4,5,6,7,8,9,10,11,12],
        interiors:[3,4,5,6,12,1,2,9],
        'small-practice':[1,2,7,8,9,10,11,6,12],
        'codes-sustainability':[7,8,9,10,11,1,2,6,12],
        climate:[1,2,9,10,11,5,6,12]
      };
      const focusNames={complete:'Complete architecture foundation',interiors:'Residential interiors', 'small-practice':'Small practice: bungalow / farmhouse','codes-sustainability':'Building rules + sustainability',climate:'Climate-responsive design'};
      let list=plans[focus].map(w=>DATA.roadmap[w-1]);
      if(level==='beginner') list=list.slice(0,Math.min(6,list.length));
      if(level==='advanced') list=[...list].reverse();
      const pace=hours<=3?'Allow roughly 2 weeks for each priority block.':hours<=5?'Work through one priority block per week, with a lighter review week.':hours<=8?'Follow the sequence weekly and reserve time for drawing practice.':'Pair research with a second practical output each week.';
      const html=`<h4>YOUR PATH · ${esc(focusNames[focus]).toUpperCase()}</h4><p>${list.length} focus blocks · ${hours} study hours per week · ${level==='beginner'?'foundation-first':level==='advanced'?'technical-depth':'balanced progression'}</p><p>${esc(pace)}</p><ol>${list.map(w=>`<li>${esc(w.focus)} <small>— ${esc(w.output)}</small></li>`).join('')}</ol><p class="planner-note">This is a local, rule-based planner using the syllabus roadmap. You can adjust the order and pace at any time.</p>`;
      const result=document.getElementById('plannerResult');result.innerHTML=html;result.classList.add('active');
    });
  }
  function initResources(){/* section is primarily navigable reference content */}

  function initReveals(){
    const els=document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in-view'));return;}
    const ob=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');ob.unobserve(entry.target);}}),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
    els.forEach(e=>ob.observe(e));
  }

  // Hyperspace tunnel: lightweight canvas stars expand from a vanishing point.
  let tunnelRAF=0;
  function initTunnel(){
    const canvas=document.getElementById('tunnelCanvas');if(!canvas)return;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    cancelAnimationFrame(tunnelRAF);
    let w=0,h=0,dpr=1,stars=[];const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function resize(){const rect=canvas.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,1.5);w=rect.width;h=rect.height;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:115},()=>({x:(Math.random()-.5)*w*1.8,y:(Math.random()-.5)*h*1.8,z:Math.random()*1,px:0,py:0}));}
    resize();window.addEventListener('resize',resize,{passive:true});
    let frame=0;
    function draw(){ctx.clearRect(0,0,w,h);const cx=w*.53,cy=h*.48;for(const s of stars){s.z-=reduced?0.0004:0.0032;if(s.z<=.025){s.x=(Math.random()-.5)*w*1.8;s.y=(Math.random()-.5)*h*1.8;s.z=1;s.px=0;s.py=0;}const k=1/s.z;const x=cx+s.x*k*.12,y=cy+s.y*k*.12;const px=cx+s.x/(s.z+.025)*.12,py=cy+s.y/(s.z+.025)*.12;const alpha=Math.min(.33,(1-s.z)*.45);ctx.strokeStyle=`rgba(129,148,125,${alpha})`;ctx.lineWidth=(1-s.z)*1.1;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke();}frame++;if(!reduced)tunnelRAF=requestAnimationFrame(draw);}
    draw();
  }

  // A drawn path follows a user's navigation click toward the incoming page title.
  function drawTrace(){
    const svg=document.getElementById('clickTrace'),path=document.getElementById('tracePath'),dot=document.getElementById('traceDot');
    const fromX=window.__lastClick?.x ?? window.innerWidth*.5, fromY=window.__lastClick?.y ?? 90;
    const toX=window.innerWidth*.5,toY=150;
    const cX=(fromX+toX)/2+(toY-fromY)*.18,cY=(fromY+toY)/2-55;
    path.setAttribute('d',`M ${fromX} ${fromY} Q ${cX} ${cY} ${toX} ${toY}`);
    const length=path.getTotalLength();path.style.strokeDasharray=length;path.style.strokeDashoffset=length;
    dot.setAttribute('cx',fromX);dot.setAttribute('cy',fromY);dot.style.opacity='1';
    path.animate([{strokeDashoffset:length,opacity:.9},{strokeDashoffset:0,opacity:0}],{duration:680,easing:'cubic-bezier(.2,.75,.25,1)'});
    dot.animate([{transform:`translate(0px,0px)`,opacity:1},{transform:`translate(${toX-fromX}px,${toY-fromY}px)`,opacity:0}],{duration:680,easing:'cubic-bezier(.2,.75,.25,1)'});
    window.__lastClick=null;
  }
  document.addEventListener('click',e=>{const a=e.target.closest('a,button,.cylinder-card');if(a)window.__lastClick={x:e.clientX,y:e.clientY};});

  // Liquid cursor reveal. Disabled on touch and reduced-motion devices.
  if(matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const aura=document.querySelector('.cursor-aura'),core=document.querySelector('.cursor-core');let mx=0,my=0,ax=0,ay=0,raf=0;
    document.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;document.body.classList.add('cursor-active');},{passive:true});
    document.addEventListener('pointerleave',()=>document.body.classList.remove('cursor-active'));
    function tick(){ax+=(mx-ax)*.16;ay+=(my-ay)*.16;aura.style.left=ax+'px';aura.style.top=ay+'px';core.style.left=mx+'px';core.style.top=my+'px';raf=requestAnimationFrame(tick);}tick();
  }

  // Global topic search.
  const searchLayer=document.getElementById('searchLayer'),searchOpen=document.getElementById('searchOpen'),searchClose=document.getElementById('searchClose'),searchInput=document.getElementById('globalSearch'),searchResults=document.getElementById('searchResults');
  const allItems=[];
  DATA.sections.forEach(s=>s.groups.forEach((g,gi)=>g.items.forEach((item,ii)=>allItems.push({title:item,group:g.title.replace(/^[A-Z]\.\s*/,''),section:s.title,route:({1:'exterior',2:'interior',3:'bye-laws',4:'sustainable',5:'strategies',6:'practice',7:'practice',9:'resources'})[s.number]||'roadmap',id:`${s.number}-${gi}-${ii}`}))));
  DATA.roadmap.forEach((w)=>allItems.push({title:w.focus,group:`Week ${w.week}`,section:'12-Week Roadmap',route:'roadmap',id:`week-${w.week}`}));
  function openSearch(){searchLayer.hidden=false;document.body.style.overflow='hidden';searchInput.value='';searchResults.innerHTML='<p class="muted">Search across all learning topics, project exercises and references.</p>';setTimeout(()=>searchInput.focus(),20);}
  function closeSearch(){searchLayer.hidden=true;document.body.style.overflow='';searchOpen.focus();}
  searchOpen.addEventListener('click',openSearch);searchClose.addEventListener('click',closeSearch);searchLayer.addEventListener('click',e=>{if(e.target===searchLayer)closeSearch();});
  searchInput.addEventListener('input',()=>{const q=searchInput.value.trim().toLowerCase();if(!q){searchResults.innerHTML='<p class="muted">Search across all learning topics, project exercises and references.</p>';return;}const res=allItems.filter(x=>(x.title+' '+x.group+' '+x.section).toLowerCase().includes(q)).slice(0,40);searchResults.innerHTML=res.length?res.map(x=>`<div class="search-result" data-search-route="${x.route}" data-search-id="${x.id}"><div><strong>${esc(x.title)}</strong><small>${esc(x.group)} · ${esc(x.section)}</small></div><em>OPEN ↗</em></div>`).join(''):'<p class="muted">No matching topics. Try a broader phrase or a different keyword.</p>';});
  searchResults.addEventListener('click',e=>{const r=e.target.closest('[data-search-route]');if(!r)return;const route=r.dataset.searchRoute,id=r.dataset.searchId;closeSearch();navigate(route);setTimeout(()=>{if(id.startsWith('week-'))document.querySelector(`[data-week="${id.split('-')[1]}"]`)?.closest('.week-card')?.scrollIntoView({behavior:'smooth'});else{const [s,g]=id.split('-');const el=document.getElementById(`group-${s}-${g}`);el?.scrollIntoView({behavior:'smooth',block:'center'});if(el&&el.tagName==='DETAILS')el.open=true;}},220);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!searchLayer.hidden)closeSearch();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}});

  // Progress tracker for roadmap cards.
  document.addEventListener('click',e=>{const btn=e.target.closest('[data-week]');if(!btn)return;const w=btn.dataset.week;if(weeksDone[w])delete weeksDone[w];else weeksDone[w]=true;saveStore(weekKey,weeksDone);btn.classList.toggle('done',!!weeksDone[w]);});
  window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-window.innerHeight;document.getElementById('pageProgress').style.width=(max>0?window.scrollY/max*100:0)+'%';},{passive:true});

  go(location.hash.replace('#','')||'home');
})();
