'use strict';
const $=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];
const media=JSON.parse($('media').textContent);
const occasion=media.event;
const selector=$('occasion');
if(selector)selector.onchange=()=>selector.form.requestSubmit();
const tracks={
 A:{point:'0:21.75',title:'Blue Small Happiness',description:'A clipped guitar rhythm, a steady low bass line and short keyboard phrases.',take:'The bass keeps moving while the keyboard leaves gaps. Try this if people are still talking across the table.',next:'Keep that bass pulse for the next song. Give the tables another few minutes before a big vocal comes in.'},
 B:{point:'1:33.32',title:'Aqua Ignite',description:'A firm beat under bright, rolling percussion. A high melody comes forward.',take:'The beat comes in straight away. Try this if guests are already moving towards the dance floor.',next:'Have a second track with a clear beat ready. Check that the changeover keeps the floor moving.'},
 C:{point:'0:31.06',title:'Burning Glow',description:'A rounded saxophone line stretches over a soft, swaying beat.',take:'The saxophone has a line of its own. Try giving it the room once the host has finished speaking.',next:'Let the melody finish before the next announcement. Try a quieter instrumental underneath the host.'}
};
let selected='A',mode='zero',page='start',ctx,version=0,frame=0,playing=false;
const decoded={},played=new Set(),nodes=[];
function announce(text){$('announcement').textContent=text}
function show(key){
 page=key;
 for(const el of all('.page'))el.hidden=el.id!==key;
 $('site').dataset.stage=key;
 window.scrollTo(0,0);
 $({start:'go',listen:'listenTitle',result:'reveal'}[key]).focus({preventScroll:true});
}
function revealInfo(title,paragraphs){
 $('modalTitle').textContent=title;
 $('modalText').replaceChildren(...paragraphs.map(t=>{const p=document.createElement('p');p.textContent=t;return p}));
 $('modal').showModal();
}
$('help').onclick=()=>revealInfo('How it works',occasion ? [
 'Listen to three tracks at the same volume. We hide the titles until you choose.',
 'Three glass tones mark the count-in. Start right on cue or leave five seconds to rehearse the handoff. The pause is a practice aid. Follow the agreed signal on the day.',
 occasion.test,
 'Save the cue sheet for your team. Arrange the full track on the venue system before the event.'
] : [
 'Play three possible openings for midnight. We’ve matched the volume and hidden the titles so your team can choose by ear.',
 'On zero, the toast is already over. Switch to “After a toast” to try five seconds of speech after midnight instead. We don’t use your microphone.',
 'Choose an opening and save your own cue sheet. The player is for rehearsal. Arrange the full track on your venue’s music system before the event.'
]);
$('credits').onclick=()=>revealInfo('Music & artwork',[
 'Three Beat Breeze catalogue excerpts, selected for this BMAsia listening test. The song title appears when you choose an opening.',
 'Each rehearsal includes twelve seconds of music and three synthesised glass tones. The artwork was created with AI.',
 'For preview only. This page does not play music in your venue or change a schedule.'
]);
function cueText(){return occasion ? (mode==='toast'?'Wait 5 sec':'On cue') : (mode==='toast'?'After a toast':'On zero')}
function buttons(){
 for(const b of all('[data-song]')){
  const c=b.dataset.song;
  b.setAttribute('aria-pressed',String(c===selected));
  b.querySelector('span').textContent=played.has(c)?'Replay':'Play';
  b.setAttribute('aria-label','Play opening '+c+', 12 seconds');
 }
 for(const b of all('[data-cue]'))b.setAttribute('aria-pressed',String(b.dataset.cue===mode));
 $('toggle').classList.toggle('playing',playing);
 $('toggle').setAttribute('aria-label',playing?'Stop audio':'Replay '+selected);
 $('pick').innerHTML='Choose '+selected+' <span aria-hidden="true">↗</span>';
 $('pick').disabled=!played.has(selected);
 $('site').classList.toggle('running',playing);
}
function setState(num,caption){
 if($('number').textContent!==num)$('number').textContent=num;
 if($('state').textContent!==caption)$('state').textContent=caption;
}
function setWave(){
 $('wave').replaceChildren(...media.waves[selected].map(n=>{
  const line=document.createElement('i');line.style.height=n+'%';return line
 }));
 $('time').textContent='0:00';
}
function end(){
 version++;
 cancelAnimationFrame(frame);
 for(const pair of nodes.splice(0)){
  const [src,g]=pair,t=ctx.currentTime;
  g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.009);
  try{src.stop(t+.045)}catch{}
 }
 playing=false;buttons();setState(selected,'Ready');
}
function decode(key){
 if(!decoded[key]){
  decoded[key]=fetch('/music-lab/'+key+'.mp3')
   .then(res=>{if(!res.ok)throw new Error('Audio unavailable');return res.arrayBuffer()})
   .then(bytes=>ctx.decodeAudioData(bytes));
 }
 return decoded[key];
}
function launch(buffer,when){
 const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buffer;
 src.connect(g);g.connect(ctx.destination);src.start(when);nodes.push([src,g]);
}
function hint(){
 if(occasion){
  $('guide').textContent=occasion.listen;
  $('hint').textContent=mode==='zero'?'Three glass tones, then music. '+occasion.signal:'Try five seconds of space. '+occasion.wait;
  return;
 }
 $('hint').textContent=mode==='zero'?'Finish the toast before the countdown. The song starts on zero.':'Five seconds for the toast, then the music. Try it out loud.';
 $('guide').textContent=mode==='zero'?'Which opening would you want to hear as the glasses meet?':'Try saying “Happy New Year. Thank you for spending it with us.”';
}
async function play(key){
 end();selected=key;
 const v=version;
 setWave();hint();playing=true;buttons();setState('3','Countdown');
 if(!$('access').hidden){$('access').textContent=key+' · '+tracks[key].description;played.add(key);buttons()}
 try{
  if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
  const [_,cue,song]=await Promise.all([ctx.resume(),decode('cue'),decode(key)]);
  if(v!==version)return;
  const start=ctx.currentTime+.045,wait=mode==='toast'?5:0,begin=start+3+wait;
  launch(cue,start);launch(song,begin);
  announce('Opening '+key+'. Countdown. '+(wait?'Five seconds before the music.':'Music on zero.'));
  const bars=[...$('wave').children];
  let first=true;
  function update(){
   if(version!==v)return;
   const t=ctx.currentTime-start,m=ctx.currentTime-begin;
   if(t<3)setState(String(Math.min(3,Math.ceil(3-t))),'Countdown');
   else if(m<0)setState(String(Math.ceil(-m)),occasion?'Pause':'Toast');
   else{
    if(first){first=false;played.add(key);buttons();announce('Playing '+key)}
    setState(key,'Playing');
    $('time').textContent='0:'+String(Math.min(12,Math.floor(m))).padStart(2,'0');
    bars.forEach((e,i)=>e.classList.toggle('lit',i<=m/12*bars.length));
   }
   if(m>=11.99){
    playing=false;nodes.length=0;buttons();setState(key,'Replay');
    $('time').textContent='0:12';
    $('hint').textContent=played.size===3?'You’ve heard all three. Replay a favourite or choose it below.':'Try another opening or choose this one for your cue sheet.';
    announce('Opening '+key+' finished.');return;
   }
   frame=requestAnimationFrame(update);
  }
  update();
 } catch(e){
  if(v!==version)return;
  delete decoded[key];delete decoded.cue;end();
  $('hint').textContent='Audio couldn’t start. Check your connection and press play again.';
  announce($('hint').textContent);
 }
}
$('go').onclick=()=>{show('listen');play('A')};
for(const b of all('[data-song]'))b.onclick=()=>play(b.dataset.song);
for(const b of all('[data-cue]'))b.onclick=()=>{
 if(mode===b.dataset.cue)return;
 mode=b.dataset.cue;buttons();
 if(page==='listen')play(selected);
 else if(page==='result')drawSheet();
};
$('toggle').onclick=()=>{if(playing){end();setWave();hint()}else play(selected)};
function home(){end();show('start');checkEdition()}
// Never discard a host’s in-progress cue sheet. Refresh an idle countdown
// when midnight passes, including pages restored from the back-forward cache.
let expiryTimer;
function checkEdition(){
 clearTimeout(expiryTimer);
 if(occasion||page!=='start')return;
 const remaining=media.changeover-Date.now();
 if(remaining<=0)location.replace('/en/first-song/?event=toast');
 else expiryTimer=setTimeout(checkEdition,Math.min(remaining,60000));
}
window.addEventListener('pageshow',checkEdition);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkEdition()});
$('brand').onclick=home;$('home').onclick=home;
$('transcript').onclick=()=>{
 const e=$('access');e.hidden=!e.hidden;$('transcript').textContent=e.hidden?'Read sound descriptions':'Hide description';
 e.textContent=selected+' · '+tracks[selected].description;
 if(!e.hidden){played.add(selected);buttons()}
};
$('retry').onclick=()=>{show('listen');setWave();buttons();hint()};
$('pick').onclick=()=>{
 if(!played.has(selected))return;
 end();
 $('choice').textContent='Opening '+selected+' · Beat Breeze';
 $('reveal').textContent=tracks[selected].title;
 $('detail').textContent=(occasion?tracks[selected].description:tracks[selected].take)+' Our excerpt starts at '+tracks[selected].point+'.';
 show('result');drawSheet();document.fonts.ready.then(drawSheet);
 for(const id of ['art','printLogo'])if(!$(id).complete)$(id).onload=drawSheet;
};
for(const name of ['place','operator'])$(name).oninput=drawSheet;
document.addEventListener('visibilitychange',()=>{if(document.hidden && playing){end();setWave();hint()}});
window.addEventListener('pagehide',end);
function drawSheet(){
 const t=tracks[selected],can=$('sheet'),c=can.getContext('2d');
 const place=$('place').value.trim()||occasion?.name||'New Year’s Eve',who=$('operator').value.trim()||'Assign a playback lead';
 const blue='#071271',paper='#fffdf5',sun='#ffe071',ink='#111934';
 const cue=occasion ? (mode==='toast'?'After the pause':'On the signal') : mode==='toast'?'After the host lowers the mic':'On the last count';
 const plan=occasion ? (mode==='toast'?occasion.wait:occasion.signal) : mode==='toast'?'Wait for the host to lower the microphone. If the toast runs long, hold the music until that signal.':'Start the agreed track on zero. Finish the host’s last sentence before the countdown starts.';
 const items=occasion ? [
  ['CHECK','Soundcheck',occasion.test],
  ['READY','Stand by','Find the starting point above on your recording. Agree on a backup signal in case you lose sight of each other.'],
  ['PLAY',cue,plan],
  ['NEXT','Listen again',occasion.listen],
 ] : [['23:55','Soundcheck','Play the chosen section on the venue system. Stand at the furthest table and check that the host is clear.'],
 ['23:59','Stand by','Match the cue above by ear on your copy. Agree on a signal with the host.'],
 ['00:00',cue,plan],['NEXT','Second song',t.next]];
 function line(str,x,y,size,weight=500,color=ink,width=1064,family='Geist'){
  c.fillStyle=color;c.font=weight+' '+size+'px '+family+',sans-serif';
  while(c.measureText(str).width>width&&size>18){size--;c.font=weight+' '+size+'px '+family+',sans-serif'}
  c.fillText(str,x,y,width);
 }
 function para(str,x,y,width){
  c.fillStyle=ink;c.font='420 32px Geist,sans-serif';let row='';
  for(const part of str.split(' ')){
   if(c.measureText(row+' '+part).width>width){c.fillText(row,x,y);row='';y+=41}
   row+=(row?' ':'')+part;
  }c.fillText(row,x,y);
 }
 c.textAlign='left';c.fillStyle=paper;c.fillRect(0,0,1200,1560);
 c.fillStyle=blue;c.fillRect(0,0,1200,454);
 const art=$('art');if(art.naturalWidth)c.drawImage(art,836,0,364,454);
 line(occasion ? occasion.name.toUpperCase()+'    /    CUE SHEET' : '31 DEC 2026    /    MIDNIGHT CUE SHEET',66,78,26,500,sun,710,'Space');
 line(place,62,173,61,500,paper,730);
 line((occasion?'THE FIRST SONG':'FIRST SONG OF 2027')+'    /    '+selected,66,276,24,500,sun,700,'Space');
 line(t.title,62,357,68,550,paper,734);
 line('Beat Breeze   ·   Cue '+t.point+'   ·   '+cueText(),67,411,30,420,paper,730);
 line('PLAYBACK',65,543,25,500,blue,197,'Space');line(who,282,544,40,550,ink,848);
 items.forEach(([time,head,body],i)=>{
  const y=596+199*i;c.fillStyle='#c4c9cf';c.fillRect(65,y,1070,2);
  line(time,65,y+64,40,500,blue,185,'Space');line(head,282,y+64,38,570,ink,855);
  para(body,282,y+117,846);
 });
 c.fillStyle=blue;c.fillRect(66,1400,1068,3);
 if($('printLogo').naturalWidth)c.drawImage($('printLogo'),66,1443,174,174*208/512);
 line('Use the full recording cleared for your venue.',290,1473,28,480,ink,830);
 line('The listening test uses excerpts. Artwork created with AI.',290,1513,25,410,ink,830);
 $('summary').textContent=[place,who,t.title,...items.flat()].join('. ');
}
// Paint synchronously in the click gesture. Never wait for a background
// image request before giving a team its sheet.
$('download').onclick=()=>{
 drawSheet();
 const name='First-song-'+(occasion?.key||'2027')+'-'+selected+'.png';
 $('sheet').toBlob(blob=>{
  if(!blob){window.print();return}
  const a=document.createElement('a'),uri=URL.createObjectURL(blob);
  a.download=name;a.href=uri;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(uri),30000);announce('Cue sheet ready.');
 },'image/png');
};
$('print').onclick=()=>{drawSheet();window.print()};
buttons();
