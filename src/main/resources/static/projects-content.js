(function(){
'use strict';
var B='wp-content/uploads/2026/projects/';
var arrow='<svg viewBox="0 0 24 24" fill="none"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
var app=document.getElementById('pj-app');
if(!app)return;
var t=function(k){return(window.TT_I18N&&window.TT_I18N.t(k))||k;};

// ═══ HERO ═══
app.innerHTML='\
<section class="pj-hero">\
<div class="pj-hero-bg"><img src="'+B+'hero-bg.png" alt="" loading="eager"></div>\
<div class="pj-hero-samurai"><img src="wp-content/uploads/2026/process/samurai-hero.png" alt=""></div>\
<div class="pj-hero-yaka"><img src="wp-content/uploads/2026/process/yaka-hero.png" alt=""></div>\
<div class="pj-hero-fog"></div>\
<div class="pj-hero-grid"></div>\
<div class="pj-hero-particles" id="pj-hero-particles"></div>\
<div class="pj-glow-orb pj-glow-orb--cyan" style="top:15%;left:8%"></div>\
<div class="pj-glow-orb pj-glow-orb--purple" style="top:55%;right:5%"></div>\
<div class="pj-glow-orb pj-glow-orb--red" style="bottom:10%;left:30%"></div>\
<div class="pj-neon-line" style="top:0"></div>\
<div class="pj-neon-line pj-neon-line--bot"></div>\
<div class="pj-scan-line"></div>\
<div class="pj-jp-vertical pj-jp-left">武士道・精密・革新</div>\
<div class="pj-jp-vertical pj-jp-right">力・伝統・技術</div>\
<div class="pj-float-line" style="top:30%;left:5%;width:120px"><span></span></div>\
<div class="pj-float-line" style="top:65%;right:8%;width:100px"><span></span></div>\
<div class="pj-hero-content tt-reveal">\
<p class="pj-hero-eyebrow">'+t('projects.eyebrow')+'</p>\
<h1 class="pj-hero-title">'+t('projects.heroTitle')+'</h1>\
<p class="pj-hero-sub">'+t('projects.heroSub')+'</p>\
<div class="pj-hero-features">\
<div class="pj-hero-feat"><div class="pj-hero-feat-icon"><svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg></div><h4>'+t('projects.feat1Title')+'</h4><p>'+t('projects.feat1Text')+'</p></div>\
<div class="pj-hero-feat"><div class="pj-hero-feat-icon"><svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg></div><h4>'+t('projects.feat2Title')+'</h4><p>'+t('projects.feat2Text')+'</p></div>\
<div class="pj-hero-feat"><div class="pj-hero-feat-icon"><svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><h4>'+t('projects.feat3Title')+'</h4><p>'+t('projects.feat3Text')+'</p></div>\
<div class="pj-hero-feat"><div class="pj-hero-feat-icon"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div><h4>'+t('projects.feat4Title')+'</h4><p>'+t('projects.feat4Text')+'</p></div>\
</div>\
</div>\
</section>';

// Templates catalogue removed (Mission 04) — public Templates section is no longer offered.

// ═══ PROJECTS SECTION ═══
var projCats=['All Projects','Web Application Development','E-commerce Solutions','POS & Inventory Systems','AI Automation Solutions','Business Management Systems'];
var projects=[
{img:B+'project-nijo.png',title:'Nijo Tours Japan',desc:'Travel & tourism booking platform for Japanese market.',cat:'Web Application Development',tag:'Web Application Development',live:true,url:'https://www.nijotours.com/'},
{img:B+'project-dragon.png',title:'Dragon Sha POS',desc:'Advanced restaurant POS system for billing & inventory.',cat:'POS & Inventory Systems',tag:'POS & Inventory Systems',live:true,url:'https://dragonshaa.lk/'}
];

var projTabs='';
projCats.forEach(function(c,i){projTabs+='<button class="pj-filter-tab'+(i===0?' active':'')+'" data-filter="'+c+'">'+c+'</button>'});
var projCards='';
projects.forEach(function(p,i){
var liveTag=p.live?'<span class="pj-project-live">'+t('projects.liveTag')+'</span>':'';
var cta=p.url?'<a href="'+p.url+'" target="_blank" rel="noopener" class="pj-project-cta">'+t('projects.visitLive')+' '+arrow+'</a>':'';
var imgSrc=p.img;
projCards+='<div class="pj-project-card tt-reveal delay-'+(i%4+1)+'" data-cat="'+p.cat+'">\
<div class="pj-project-img"><img src="'+imgSrc+'" alt="'+p.title+'" loading="lazy">\
<span class="pj-project-tag">'+p.tag+'</span>'+liveTag+'</div>\
<div class="pj-project-body"><h3>'+p.title+'</h3><p>'+p.desc+'</p>'+cta+'</div></div>'});

app.innerHTML+='\
<section class="pj-section pj-section--dark">\
<div class="tt-grid-bg"></div><div class="tt-ambient-glow"></div>\
<div class="pj-energy-lines" id="pj-energy2"></div>\
<div class="pj-section-inner">\
<div class="tt-section-header tt-reveal"><span class="tt-section-eyebrow">'+t('projects.projectsEyebrow')+'</span>\
<h2 class="tt-section-title">'+t('projects.projectsTitle')+'</h2>\
<p class="tt-section-sub">'+t('projects.projectsSub')+'</p>\
<div class="tt-divider"></div></div>\
<div class="pj-filter-tabs" id="pj-proj-tabs">'+projTabs+'</div>\
<div class="pj-projects-grid" id="pj-proj-grid">'+projCards+'</div>\
</div></section>';

// ═══ STATS SECTION ═══
app.innerHTML+='\
<section class="pj-section pj-section--alt">\
<div class="pj-gradient-bg"></div>\
<div class="tt-grid-bg"></div><div class="tt-ambient-glow"></div>\
<div class="pj-section-inner">\
<div class="pj-stats-grid" id="pj-verified-stats" aria-live="polite">\
<div class="pj-stat-card tt-reveal delay-1" data-stat-key="projects_delivered" hidden><div class="pj-stat-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg></div><div class="pj-stat-number" data-target="0">0</div><div class="pj-stat-label">'+t('stats.projectsDelivered')+'</div></div>\
<div class="pj-stat-card tt-reveal delay-2" data-stat-key="happy_clients" hidden><div class="pj-stat-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div><div class="pj-stat-number" data-target="0">0</div><div class="pj-stat-label">'+t('stats.happyClients')+'</div></div>\
<div class="pj-stat-card tt-reveal delay-3" data-stat-key="countries_served" hidden><div class="pj-stat-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></div><div class="pj-stat-number" data-target="0">0</div><div class="pj-stat-label">'+t('stats.countriesServed')+'</div></div>\
</div></div></section>';

// ═══ CTA SECTION ═══
app.innerHTML+='\
<section class="pj-cta">\
<div class="pj-cta-bg"><div class="pj-cta-samurai"><img src="wp-content/uploads/2026/contact/samurai-hero.png" alt=""></div>\
<div class="pj-cta-yaka"><img src="wp-content/uploads/2026/contact/yaka-hero.png" alt=""></div></div>\
<div class="pj-cta-glow"></div>\
<div class="pj-cta-particles" id="pj-cta-particles"></div>\
<div class="pj-neon-line" style="top:0"></div>\
<div class="pj-neon-line pj-neon-line--bot"></div>\
<div class="pj-cta-content tt-reveal">\
<span class="pj-cta-eyebrow">'+t('projects.ctaEyebrow')+'</span>\
<h2>'+t('projects.ctaTitle')+'</h2>\
<p>'+t('projects.ctaSub')+'</p>\
<div class="pj-cta-actions">\
<a href="contact.html" class="tt-btn tt-btn--primary">'+t('projects.ctaBtn')+' '+arrow+'</a>\
<a href="process.html" class="tt-btn tt-btn--outline">'+t('projects.viewProcess')+' '+arrow+'</a>\
</div></div></section>';

// ═══ PARTICLES ═══
function spawnP(id,count){
var c=document.getElementById(id);if(!c)return;
var cols=['#00e5ff','#7b2fff','#00b4ff','#a855f7','#00e5c8'];
for(var i=0;i<count;i++){var s=document.createElement('span');var sz=Math.random()*3+2;
s.style.cssText='width:'+sz+'px;height:'+sz+'px;left:'+Math.random()*100+'%;top:'+(50+Math.random()*45)+'%;background:'+cols[i%5]+';animation-duration:'+(Math.random()*14+8)+'s;animation-delay:'+(Math.random()*8)+'s';
c.appendChild(s)}}
spawnP('pj-hero-particles',20);spawnP('pj-cta-particles',15);

// ═══ ENERGY LINES ═══
function spawnE(id){
var c=document.getElementById(id);if(!c)return;
for(var i=0;i<6;i++){var s=document.createElement('span');
s.style.cssText='top:'+Math.random()*100+'%;width:'+(Math.random()*300+100)+'px;animation-duration:'+(Math.random()*12+8)+'s;animation-delay:'+(Math.random()*6)+'s';
c.appendChild(s)}}
spawnE('pj-energy2');

// ═══ FILTER TABS ═══
function initFilter(tabsId,gridId){
var tabs=document.getElementById(tabsId);
var grid=document.getElementById(gridId);
if(!tabs||!grid)return;
tabs.addEventListener('click',function(e){
var btn=e.target.closest('.pj-filter-tab');if(!btn)return;
tabs.querySelectorAll('.pj-filter-tab').forEach(function(b){b.classList.remove('active')});
btn.classList.add('active');
var f=btn.getAttribute('data-filter');
var cards=grid.children;
for(var i=0;i<cards.length;i++){
var card=cards[i];var cat=card.getAttribute('data-cat');
if(f.indexOf('All')===0||cat===f){card.style.display='';card.style.opacity='1';card.style.transform=''}
else{card.style.display='none'}}
})}
function escHtml(s){if(s==null)return'';return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
function hydrateProjectsFromApi(cb){
var tabsEl=document.getElementById('pj-proj-tabs'),gridEl=document.getElementById('pj-proj-grid');
if(!tabsEl||!gridEl){if(cb)cb();return;}
fetch('/api/projects?t='+Date.now(),{credentials:'same-origin',cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(list){
if(!list||!list.length){if(cb)cb();return;}
var cats=['All Projects'];
list.forEach(function(p){var c=(p.category||'More').toString().trim();if(c&&cats.indexOf(c)<0)cats.push(c)});
var tabsHtml=cats.map(function(c,i){return '<button class="pj-filter-tab'+(i===0?' active':'')+'" data-filter="'+escHtml(c)+'">'+escHtml(c)+'</button>'}).join('');
var cardsHtml=list.map(function(p,i){
var cat=(p.category||'More').toString().trim();
var isLive=p.live===true||p.isLive===true;
var liveTag=isLive?'<span class="pj-project-live">'+t('projects.liveTag')+'</span>':'';
var url=(p.liveUrl||'').toString().trim();
var cta=url?'<a href="'+escHtml(url)+'" target="_blank" rel="noopener" class="pj-project-cta">'+t('projects.visitLive')+' '+arrow+'</a>':'';
var img=(p.imageUrl||'').toString().trim();
var imgPart=img?'<img src="'+escHtml(img)+'" alt="'+escHtml(p.title||'')+'" loading="lazy">':'';
return '<div class="pj-project-card tt-reveal delay-'+(i%4+1)+'" data-cat="'+escHtml(cat)+'"><div class="pj-project-img">'+imgPart+'<span class="pj-project-tag">'+escHtml(cat)+'</span>'+liveTag+'</div><div class="pj-project-body"><h3>'+escHtml(p.title||'')+'</h3><p>'+escHtml(p.description||'')+'</p>'+cta+'</div></div>';
}).join('');
tabsEl.innerHTML=tabsHtml;gridEl.innerHTML=cardsHtml;
console.info('[CMS] Projects grid hydrated from /api/projects ('+list.length+' items).');
bindRevealObserver(gridEl);
if(cb)cb();
}).catch(function(err){console.warn('[CMS] projects hydrate skipped:',err&&err.message);if(cb)cb()});
}
hydrateProjectsFromApi(function(){initFilter('pj-proj-tabs','pj-proj-grid')});

// ═══ STAT COUNTER ═══
var counted=false;
function animateCounters(){
if(counted)return;
var nums=document.querySelectorAll('.pj-stat-number');
var inView=false;
nums.forEach(function(n){var r=n.getBoundingClientRect();if(r.top<window.innerHeight&&r.bottom>0)inView=true});
if(!inView)return;counted=true;
nums.forEach(function(n){
var target=parseFloat(n.getAttribute('data-target'));
if(isNaN(target))target=0;
var suffix=n.textContent.replace(/[0-9.]/g,'');
var dur=2000;var start=0;var startTime=null;
function step(ts){
if(!startTime)startTime=ts;
var p=Math.min((ts-startTime)/dur,1);
var eased=1-Math.pow(1-p,3);
n.textContent=Math.floor(eased*target)+suffix;
if(p<1)requestAnimationFrame(step)}
requestAnimationFrame(step)})}
window.addEventListener('scroll',animateCounters);
animateCounters();

// ═══ RE-INIT REVEALS ═══
function bindRevealObserver(root){
var scope=root||document;
var els=scope.querySelectorAll('.tt-reveal:not(.is-visible)');
if(!els.length)return;
var obs=new IntersectionObserver(function(entries){
entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-visible');obs.unobserve(e.target)}})
},{threshold:0.08,rootMargin:'0px 0px -40px 0px'});
els.forEach(function(el){obs.observe(el)});
}
setTimeout(function(){bindRevealObserver(document);},100);

window.__ttResetPjStatCounters=function(){counted=false;};
window.__ttAnimatePjStatCounters=function(){animateCounters();};

})();
