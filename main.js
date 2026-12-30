'use strict';
const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const head = $('#head');
const menu = $('#menuBtn');
const nav = $('#nav');
const info = $('#info');
const hero = $('#heroVideo');
const motionPref = matchMedia('(prefers-reduced-motion:reduce)');
const small = matchMedia('(max-width:740px),(max-width:950px) and (min-aspect-ratio:1/2) and (max-aspect-ratio:4/5)');
const compact = matchMedia('(max-width:930px)');
const elIcon = (node,name) => node.querySelector('use').setAttribute('href','#'+name);
const consentKey = 'oxy.consent.1';
const playbackKey = 'oxy.autoplay.1';
const storage = {
  get:(key) => {try{return localStorage.getItem(key)}catch{return null}},
  set:(key,value) => {try{localStorage.setItem(key,value);return true}catch{return false}},
  remove:(key) => {try{localStorage.removeItem(key);return true}catch{return false}}
};
let permission = storage.get(consentKey);
let playPref = permission==='yes' ? storage.get(playbackKey) : null;
const banner = $('#banner');
banner.hidden = ['yes','no'].includes(permission);


const themeKey='oxy.theme.1';
const themeButton=$('#themeButton');
function applyTheme(theme){
  document.documentElement.dataset.theme=theme;
  const next=theme==='light'?'dark':'light';
  const action='Switch to '+next+' theme';
  themeButton.setAttribute('aria-label',action);
  themeButton.title=action;
  $('meta[name="theme-color"]').content=theme==='dark'?'#08090a':'#fefefe';
}
applyTheme(document.documentElement.dataset.theme);
themeButton.addEventListener('click',() => {
  const choice=document.documentElement.dataset.theme==='light'?'dark':'light';
  applyTheme(choice);
  if(permission==='yes')storage.set(themeKey,choice);
});

function setNav(open){
  head.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  elIcon(menu,open?'close':'menu');
  if(open) nav.querySelector('a').focus({preventScroll:true});
}
menu.addEventListener('click',() => setNav(!head.classList.contains('open')));
compact.addEventListener('change',() => setNav(false));
head.addEventListener('focusout',(e) => {
  if(head.classList.contains('open') && !head.contains(e.relatedTarget)) setNav(false);
});
document.addEventListener('pointerdown',(e) => {
  if(head.classList.contains('open')&&!head.contains(e.target)) setNav(false);
});
document.addEventListener('keydown',(e) => {
  if(e.key==='Escape'&&head.classList.contains('open')){setNav(false);menu.focus()}
});
let currentView = 'players';
function updateNav(){
  head.classList.toggle('fixed',scrollY>24);
  const active = ['overview','pod','audience','stats','demo','faq'].filter((id) => $('#'+id).getBoundingClientRect().top <= innerHeight*.35).pop();
  const hash = '#'+(active==='audience'?currentView:active);
  all('#nav a,.navdemo').forEach((link) => {
    if(link.hash===hash) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);
updateNav();

// The hero loops in the current orientation and honours reduced motion and pause choices.
let isVisible = true;
let fallback = false;
let frameId = 0;
const format = hero.canPlayType('video/mp4; codecs="avc1.64002A"')?'mp4':'webm';
const source = () => {
  const base = small.matches?'assets/podmobile':'assets/pod';
  const codec = fallback?(format==='mp4'?'webm':'mp4'):format;
  return {video:base+'.'+codec+'?v=r01',poster:base+'.jpg?v=r01'};
};
function frameShot(){
  const t=hero.currentTime;
  // Reframe the wide studio shot and the macro shots separately at their cuts.
  const wide=t>=2.375&&t<4.625;
  const macro=t>=4.625&&t<8.375;
  const shot=wide?'wide':macro?'detail':'pod';
  if(hero.dataset.shot!==shot)hero.dataset.shot=shot;
}
function paint(){
  frameShot();
  if(!hero.paused)frameId=requestAnimationFrame(paint);
}
function sync(){
  if(!motionPref.matches && playPref!=='off' && isVisible && !document.hidden && !info.open){
    // If autoplay is restricted, leave the poster or current frame visible.
    if(hero.paused)hero.play().catch(() => {});
  }else if(!hero.paused)hero.pause();
}
function mountVideo(time=0){
  const {video,poster}=source();
  hero.muted=true;
  hero.loop=true;
  hero.poster=poster;
  hero.src=video;
  if(time>0)hero.currentTime=time;
  sync();
}
hero.addEventListener('play',() => {cancelAnimationFrame(frameId);paint()});
hero.addEventListener('pause',() => {cancelAnimationFrame(frameId);frameShot()});
hero.addEventListener('seeked',frameShot);
hero.addEventListener('error',() => {
  if(!fallback){fallback=true;mountVideo();return}
  hero.removeAttribute('src');hero.load();
});
document.addEventListener('visibilitychange',sync);
motionPref.addEventListener('change',sync);
small.addEventListener('change',() => mountVideo(hero.currentTime));
new IntersectionObserver(([entry]) => {isVisible=entry.isIntersecting;sync()},{threshold:.1}).observe($('.stage'));
mountVideo();
all('[data-close]').forEach((btn) => btn.addEventListener('click',() => btn.closest('dialog').close()));
all('dialog').forEach((dialog) => dialog.addEventListener('click',(e) => {
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
}));

all('.feature').forEach((btn) => btn.addEventListener('click',() => {
  const mode=btn.getAttribute('aria-controls').replace('Text','');
  $('.product').dataset.mode=mode;
  $('.wearer').setAttribute('aria-hidden',String(mode!=='heart'));
  const wasOpen=btn.getAttribute('aria-expanded')==='true';
  all('.feature').forEach((other) => {
    const expanded=other===btn&&!wasOpen;
    other.setAttribute('aria-expanded',String(expanded));
    $('#'+other.getAttribute('aria-controls')).hidden=!expanded;
  });
}));

// All figures below are illustrative. No coordinates or data come from visitors.
const heartRates={
  wing:[152,160],
  mid:[158,166],
  back:[155,149]
};
const sessions={
  wing:[
    [9.64,31.8,22,'The winger covered 200 metres less in the second half, yet average heart rate rose from 152 to 160 bpm.',[[150,325,98,56],[304,317,158,75],[432,332,130,64],[507,262,111,94],[548,212,57,57]]],
    [4.92,31.8,13,'The winger stayed close to the touchline and made 13 sprints before the break.',[[142,321,110,53],[274,356,127,62],[375,310,97,67],[472,340,119,58]]],
    [4.72,30.2,9,'The winger cut inside more often and spent longer near the penalty area.',[[283,304,119,66],[400,319,120,60],[483,264,92,88],[545,213,75,63]]]
  ],
  mid:[
    [10.82,28.6,16,'The midfielder covered the most ground of the three players, mainly through the centre.',[[175,191,94,82],[294,210,140,114],[360,115,81,87],[446,197,129,97],[376,294,115,83]]],
    [5.24,27.9,7,'The midfielder spent most of the first half on the defensive side of the centre circle.',[[168,225,121,121],[239,123,91,76],[288,205,118,90],[307,294,104,75]]],
    [5.58,28.6,9,'After the break the midfielder moved further forward and covered an extra 340 metres.',[[335,181,89,116],[380,264,129,114],[410,136,110,83],[485,217,72,68]]]
  ],
  back:[
    [8.76,30.4,18,'The left back split time between covering the defensive channel and overlapping out wide.',[[103,127,85,86],[177,82,119,65],[288,64,144,64],[385,99,110,65],[474,55,112,51]]],
    [4.56,30.4,11,'The left back pushed high up the wing and reached top speed before the interval.',[[146,104,100,84],[256,70,100,63],[373,89,125,58],[463,52,125,62]]],
    [4.20,29.7,7,'Most of the second half was spent deeper in the left channel, closer to goal.',[[92,147,67,76],[166,100,106,76],[230,69,92,69],[353,87,118,64]]]
  ]
};
function drawZones(layer,spots){
  layer.replaceChildren();
  for(const [x,y,rx,ry] of spots){
    const blob=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
    for(const [k,v] of Object.entries({cx:x,cy:y,rx,ry,fill:'url(#heat)'}))blob.setAttribute(k,v);
    layer.append(blob);
  }
}

// Use the winger's sample match for the small pitch in the guide.
drawZones($('#guideSpots'),sessions.wing[0][4]);

function setupStatSlider(){
  const track=$('#statTrack');
  const cards=all('.statCard');
  const labels=cards.map((card) => card.querySelector('h3').textContent);
  const steps=$('#statSteps');
  const status=$('#statStatus');
  const progress=$('.progressLine i');
  let page=0;
  let stride=0;
  let mouse=null;
  let scrollFrame=0;
  let requested=null;
  function updatePosition(){
    if(!stride)return;
    page=Math.max(0,Math.min(Math.round(track.scrollLeft/stride),cards.length-1));
    if(requested===page)requested=null;
    Array.from(steps.children).forEach((button,i) => {
      if(i===page)button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
      cards[i].setAttribute('aria-hidden',String(i!==page));
    });
    progress.style.transform='translateX('+(page*100)+'%)';
    if(status.textContent!==labels[page])status.textContent=labels[page];
  }

  function moveTo(index,instant=false){
    const target=(index+cards.length)%cards.length;
    requested=target;
    track.scrollTo({left:target*stride,behavior:instant||motionPref.matches?'instant':'smooth'});
    if(instant||motionPref.matches)updatePosition();
  }
  function measure(){
    stride=cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left;
    moveTo(page,true);
  }

  cards.forEach((card,i) => {
    const button=document.createElement('button');
    const text=document.createElement('span');
    text.textContent=labels[i];
    button.type='button';
    button.setAttribute('aria-label','Show '+labels[i]);
    button.setAttribute('aria-controls',track.id);
    button.append(card.querySelector('.statBody > svg:not(.contours)'),text);
    button.addEventListener('click',() => moveTo(i));
    steps.append(button);
  });
  steps.addEventListener('keydown',(e) => {
    const i=Array.from(steps.children).indexOf(e.target);
    const target={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:cards.length-1};
    if(e.altKey||e.metaKey||e.ctrlKey||!Object.hasOwn(target,e.key))return;
    e.preventDefault();
    const index=(target[e.key]+cards.length)%cards.length;
    steps.children[index].focus({preventScroll:true});
    moveTo(index);
  });
  $('#statPrev').addEventListener('click',() => moveTo((requested??page)-1));
  $('#statNext').addEventListener('click',() => moveTo((requested??page)+1));
  track.addEventListener('scrollend',() => { requested=null;updatePosition() });
  track.addEventListener('wheel',() => {requested=null},{passive:true});
  track.addEventListener('touchstart',() => {requested=null},{passive:true});

  track.addEventListener('scroll',() => {
    if(!scrollFrame)scrollFrame=requestAnimationFrame(() => {scrollFrame=0;updatePosition()});
  },{passive:true});
  track.addEventListener('keydown',(event) => {
    if(event.altKey||event.metaKey||event.ctrlKey)return;
    const destinations={ArrowLeft:page-1,ArrowRight:page+1,Home:0,End:cards.length-visible};
    if(!Object.hasOwn(destinations,event.key))return;
    event.preventDefault();
    moveTo(destinations[event.key]);
  });

  // Touch and trackpad scrolling use the browser's native momentum and snap.
  track.addEventListener('pointerdown',(event) => {
    if(event.pointerType!=='mouse'||event.button!==0)return;
    mouse={x:event.clientX,scroll:track.scrollLeft,start:page};
    track.setPointerCapture(event.pointerId);
    track.classList.add('isDragging');
  });
  track.addEventListener('pointermove',(event) => {
    if(mouse)track.scrollLeft=mouse.scroll+mouse.x-event.clientX;
  });
  function release(){
    if(!mouse)return;
    const delta=track.scrollLeft-mouse.scroll;
    const skip=Math.abs(delta)>stride*.16?Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta)/stride)):0;
    const end=Math.max(0,Math.min(cards.length-visible,mouse.start+skip));
    mouse=null;
    track.classList.remove('isDragging');
    moveTo(end);
  }
  track.addEventListener('lostpointercapture',release);
  new ResizeObserver(measure).observe(track);
  measure();
}
setupStatSlider();

const position=$('#position');
let period=0;
function showStats(){
  const [km,speed,sprints,desc,spots]=sessions[position.value][period];
  $('#distance').textContent=km.toFixed(2);
  $('#speed').textContent=speed.toFixed(1);
  $('#sprints').textContent=sprints;
  const halves=heartRates[position.value];
  $('#bpm').textContent=period===0 ? (halves[0]+halves[1])/2 : halves[period-1];
  $('#analysis').textContent=desc;
  all('[data-period]').forEach((btn) => btn.setAttribute('aria-pressed',String(+btn.dataset.period===period)));
  $('#mapDesc').textContent=position.selectedOptions[0].textContent+'. '+desc;
  drawZones($('#heatzones'),spots);
  if(!motionPref.matches){
    [$('#readout'),$('#heatzones')].forEach((el) => el.animate([{opacity:.25},{opacity:1}],{duration:320,easing:'ease-out'}));
  }
}
position.addEventListener('change',showStats);
all('[data-period]').forEach((btn) => btn.addEventListener('click',() => {period=+btn.dataset.period;showStats()}));
showStats();

function viewAudience(view){
  currentView=view;
  const team=view==='teams';
  all('[data-view]').forEach((btn) => btn.setAttribute('aria-pressed',String(btn.dataset.view===view)));
  $('#individual').hidden=team;
  $('#squad').hidden=!team;
  $('#audTitle').innerHTML=team?'One match<span>.</span><br>Different roles<span>.</span>':'What happens<br>off the ball<span>?</span>';
  $('#audDesc').textContent=team?'Compare the runs your players make in different positions. Use the differences to plan your next training session.':'Check where you spent each half. See when you stayed wide, when you cut inside and how much ground you covered.';
  $('#audCta').textContent=team?'Compare positions':'See a player session';
  updateNav();
}
function readHash(){
  const id=location.hash.slice(1);
  if(['players','teams'].includes(id)){
    viewAudience(id);
    $('#audience').scrollIntoView({behavior:'instant'});
  }
}
all('a[href^="#"]').forEach((a) => a.addEventListener('click',(event) => {
  const id=a.hash.slice(1);
  const audience=['players','teams'].includes(id);
  const target=document.getElementById(audience?'audience':id);
  if(!target||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();setNav(false);
  if(audience)viewAudience(id);
  if(a.id==='audCta'){position.value=currentView==='teams'?'mid':'wing';period=0;showStats()}
  if(location.hash!==a.hash)history.pushState({},'',a.hash);
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView();
}));
all('[data-view]').forEach((btn) => btn.addEventListener('click',() => {
  viewAudience(btn.dataset.view);history.replaceState({},'','#'+currentView);
}));
window.addEventListener('hashchange',readHash);
if(['#players','#teams'].includes(location.hash))window.addEventListener('load',readHash);

const docs={
  privacy:['Privacy policy',`
    <p>OXY in Abuja, Nigeria operates this product preview. No account is needed to browse it.</p>
    <h3>What this site uses</h3>
    <p>OXY does not ask for names, contact information, age, location or fitness records. All player data in the demo is fictional. Your position and match selections last only while the page is open.</p>
    <p>The site host processes connection details such as your IP address to deliver and secure the site. Private preview access may also require the host to verify your login. OXY does not run advertising or analytics trackers.</p>
    <h3>Device preferences</h3>
    <p>We store your consent choice in this browser. With permission we also remember your theme and whether you want the animation to play automatically. The choice stays until you change it or clear site data.</p>
    <h3>Younger visitors</h3>
    <p>Children can view the demo without creating a profile. This site has no form for submitting a child’s details. Parents and coaches should keep real player records out of the demo.</p>
    <h3>Your controls</h3>
    <p>You can review your choice, withdraw permission or remove OXY preferences below. This only affects this browser. For records held by the hosting service, use its privacy controls.</p>
    <p><button class="line" data-doc="settings">Cookie settings</button></p><p><button class="line" data-doc="delete">Delete my data</button></p>`],
  terms:['Terms of service',`
    <p>This site is a free preview of OXY football tracking technology from Abuja, Nigeria.</p>
    <h3>Product status</h3>
    <p>Pod A is in development. The video and images illustrate the prototype design. The finished product may change. The match demo uses examples, not measurements from real players.</p>
    <h3>Using this site</h3>
    <p>Explore the pod and try the demo for personal or team evaluation. Do not interfere with the service or present the demo as verified player data. The illustrations are not medical or training advice.</p>
    <h3>Content</h3>
    <p>The OXY name, product designs and video belong to their respective owners. The football scenes are illustrative and do not imply endorsement. Sora is used under the SIL Open Font License.</p>
    <h3>Sales</h3>
    <p>This site offers no checkout, paid membership or subscription. Nothing here limits any consumer rights that apply to you.</p>
    <button class="line" data-doc="business">Business details</button>`],
  refund:['Refund policy',`
    <p>OXY does not take payments, deposits or orders on this site. The video and the match demo are free. There are no recurring charges or cancellation fees.</p>
    <h3>Purchases elsewhere</h3>
    <p>If a different seller charged you, check the merchant on your receipt and contact that seller or your payment provider. This site has no access to those transactions.</p>
    <p>Any future purchase terms will be shown before payment. This policy does not limit rights you may have by law.</p>`],
  cookies:['Cookie policy',`
    <p>OXY uses browser storage for your choices. The page itself sets no advertising or tracking cookies. The hosting service may use essential cookies for access and security.</p>
    <h3>Essential choice</h3>
    <p>We save your answer to the preference prompt on this device so we can respect it on your next visit. If you leave the prompt unanswered, optional storage stays off.</p>
    <h3>Theme and playback</h3>
    <p>Choose Allow to save your light or dark theme and video playback choice on this device. Choose Decline to remove those saved preferences. You can still switch themes during your visit. Either choice gives you the same content. The site also respects your device setting for reduced motion.</p>
    <p>Your settings remain here until you change or delete them. If your browser blocks storage, they last only until you leave the page.</p>
    <button class="line" data-doc="settings">Change my choice</button>`],
  business:['Business details',`
    <h3>OXY</h3><p>Abuja, Nigeria<br><a class="contactEmail" href="mailto:info@poweredbyoxy.com">info@poweredbyoxy.com</a></p>
    <p>OXY is developing wearable football tracking technology for players, clubs and academies. Pod A is a GPS and motion tracker designed to fit in the back of a training vest.</p>
    <h3>Product preview</h3><p>This site is for exploring the prototype. It does not take orders, accept payments or collect mailing list details.</p>
    <button class="line" data-doc="privacy">Privacy policy</button>`],
  delete:['Delete my data',`
    <p>Request immediate deletion of your OXY preferences in this browser. This clears your consent choice, theme and playback setting, then resets the sample match. The preference prompt will appear again.</p>
    <p>There is no OXY account or player record on this site. This action cannot clear other browsers or the hosting service’s security records.</p>
    <div class="answers"><button class="choice" data-cancel>Cancel</button><button class="choice" data-clear>Delete data</button></div>`]
};
function openDoc(key){
  if(key==='settings'){
    const state=permission==='yes'?'Allowed':permission==='no'?'Declined':'No choice saved';
    const pref='<label class="playbackPref"><input type="checkbox" id="autoPlayPref" '+(playPref==='off'?'':'checked')+'>Play the pod video automatically</label>';
    docs.settings=['Cookie settings',`<p>May OXY save your theme and video preferences in this browser? Your choice does not change access to the site.</p><h3>Optional storage</h3><p>${state}</p><h3>Playback</h3>${pref}<p><button class="line" data-doc="cookies">Cookie policy</button></p><div class="answers"><button class="choice" data-answer="no">Decline</button><button class="choice" data-answer="yes">Allow</button></div>`];
  }
  $('#infoTitle').textContent=docs[key][0];
  $('#infoContent').innerHTML=docs[key][1];
  if(!info.open)info.showModal();
  sync();info.scrollTop=0;$('#infoTitle').focus({preventScroll:true});
}
info.addEventListener('close',sync);
info.addEventListener('change',(event) => {
  if(event.target.id!=='autoPlayPref')return;
  playPref=event.target.checked?'on':'off';
  if(permission==='yes')storage.set(playbackKey,playPref);
});
function verifyChoice(answer){
  permission=answer;
  let ok=storage.set(consentKey,answer);
  if(answer==='no'){
    ok=[playbackKey,themeKey].map(storage.remove).every(Boolean)&&ok;
    playPref=null;
  }else{
    ok=storage.set(themeKey,document.documentElement.dataset.theme)&&ok;
    if(playPref)ok=storage.set(playbackKey,playPref)&&ok;
  }
  if(info.open)info.close();
  sync();
  if(banner.contains(document.activeElement))$('.intro .pill').focus({preventScroll:true});
  banner.hidden=true;
  const msg=answer==='yes'?'Theme and video preferences allowed':'Optional storage declined';
  if(ok)$('#notice').textContent=msg;
  else{
    docs.storage=['Browser storage', '<p>Your choice applies to this visit. Storage is unavailable, so check your browser settings to manage saved data.</p>'];
    openDoc('storage');
  }
}
document.addEventListener('click',(event) => {
  const btn=event.target.closest('button');
  if(!btn)return;
  if(btn.dataset.doc)openDoc(btn.dataset.doc);
  if(btn.dataset.answer)verifyChoice(btn.dataset.answer);
  if(btn.hasAttribute('data-cancel'))info.close();
  if(btn.hasAttribute('data-clear')){
    const removed=[consentKey,playbackKey,themeKey].map(storage.remove).every(Boolean);
    permission=playPref=null;
    applyTheme('dark');
    position.value='wing';period=0;showStats();banner.hidden=false;
    docs.done=removed?['Data cleared','<p>Your OXY preferences have been deleted from this browser. Optional storage is off.</p>']:['Check your browser','<p>Storage is blocked. Clear the site data in your browser settings to finish removing any saved preferences.</p>'];
    openDoc('done');
  }
});
