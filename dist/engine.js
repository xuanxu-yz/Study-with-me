(function(global){
'use strict';
const PEOPLE=['jennifer','qing','minato'];
const MINUTE=60000;
const clamp=(x,min,max)=>Math.max(min,Math.min(max,Number(x)||min));
const emptyMood=()=>({until:0,reason:'',happyUntil:0,idle:'idle-a',idleUntil:0,manual:null,manualUntil:0});
const DEFAULTS={version:1,scene:'qing',view:'interior',period:'day',weather:'sunny',action:'writing',groupAction:'listening',todos:[],moods:Object.fromEntries(PEOPLE.map(p=>[p,emptyMood()])),pom:null,volume:.45,timelines:{},environmentStartedAt:0,periodStartedAt:0,travelStartedAt:0,windDirection:1};
class CompanionState{
 constructor({storage,now=()=>Date.now(),random=Math.random,idleSince}={}){
  this.storage=storage;this.now=now;this.random=random;let saved;
  try{saved=JSON.parse(storage?.getItem('study-with-me-v1')||'null');}catch{}
  this.state=JSON.parse(JSON.stringify(DEFAULTS));
  if(saved&&saved.version===1){Object.assign(this.state,saved);this.state.todos=Array.isArray(saved.todos)?saved.todos.filter(t=>t&&typeof t.text==='string').slice(0,500):[];this.state.moods=Object.fromEntries(PEOPLE.map(p=>[p,{...emptyMood(),...(saved.moods?.[p]||{})}]))}
  if(![...PEOPLE,'together'].includes(this.state.scene))this.state.scene='qing';
  if(!['interior','exterior'].includes(this.state.view))this.state.view='interior';
  if(!['day','dusk','night'].includes(this.state.period))this.state.period='day';
  if(!['sunny','rainy','snowy'].includes(this.state.weather))this.state.weather='sunny';
  this.state.timelines=this.state.timelines&&typeof this.state.timelines==='object'?this.state.timelines:{};
  for(const k of ['environmentStartedAt','periodStartedAt','travelStartedAt'])if(!Number.isFinite(this.state[k])||this.state[k]<=0)this.state[k]=this.now();
  this.idleSince=Number.isFinite(idleSince)?idleSince:this.now();this.pokes={};this.events=[];this.tick();
 }
 save(){try{this.storage?.setItem('study-with-me-v1',JSON.stringify(this.state));}catch{}}
 emit(type,data={}){this.events.push({type,...data});}
 drainEvents(){const events=this.events;this.events=[];return events;}
 isLocked(){return !!this.state.pom?.active;}
 setScene(scene){if(![...PEOPLE,'together'].includes(scene))return false;if(this.isLocked()&&scene!==this.state.scene)return false;this.state.scene=scene;this.save();return true;}
 set(key,value){if(this.state[key]!==value){if(key==='weather')this.state.environmentStartedAt=this.now();if(key==='period')this.state.periodStartedAt=this.now();}this.state[key]=value;this.save();}
 setAction(action){if(this.state.scene==='together'){if(['listening','watching','resting'].includes(action))this.state.groupAction=action;}
  else if(['writing','reading','typing'].includes(action)){this.state.action=action;let mood=this.state.moods[this.state.scene];mood.manual=action;mood.manualUntil=this.now()+5*MINUTE;}
  this.save();}
 startPom({focus=25,rest=10,rounds=1}={}){
  const time=this.now();focus=clamp(focus,1,180);rest=clamp(rest,0,90);rounds=Math.round(clamp(rounds,1,99));
  this.state.pom={active:true,paused:false,phase:'focus',focus,rest,rounds,round:1,deadline:time+focus*MINUTE,remaining:focus*MINUTE,startedAt:time,scene:this.state.scene};
  for(const id of PEOPLE){const m=this.state.moods[id];m.until=0;m.reason='';m.happyUntil=0;}this.pokes={};this.state.action=['writing','reading','typing'][Math.floor(this.random()*3)];this.idleSince=time;this.emit('pom-start');this.save();
 }
 remaining(){const p=this.state.pom;if(!p?.active)return 0;return p.paused?p.remaining:Math.max(0,p.deadline-this.now());}
 togglePause(){this.tick();const p=this.state.pom;if(!p?.active)return;if(p.paused){p.paused=false;p.deadline=this.now()+p.remaining;}else{p.remaining=this.remaining();p.paused=true;p.deadline=null;}this.save();}
 closePom(){const p=this.state.pom;if(!p?.active)return false;const scene=p.scene||this.state.scene;this.state.pom=null;this.idleSince=this.now();if(scene!=='together')this.anger(scene,'interrupted',5*MINUTE);this.emit('pom-closed');this.save();return true;}
 anger(id,reason,duration){if(this.state.pom?.active)return;const m=this.state.moods[id];if(!m)return;const until=this.now()+duration;if(m.until>until)return;m.until=until;m.reason=reason;m.happyUntil=0;this.save();}
 poke(id){if(!PEOPLE.includes(id))return;const time=this.now();this.pokes[id]=(this.pokes[id]||[]).filter(t=>time-t<2200);this.pokes[id].push(time);if(this.pokes[id].length>=5){this.anger(id,'poked',5000);this.pokes[id]=[];}else{const m=this.state.moods[id];if(m.until<=time)m.happyUntil=time+2600;}this.save();}
 effectiveAction(id=this.state.scene){
  if(id==='together')return this.state.groupAction;
  const m=this.state.moods[id],time=this.now();if(!m)return 'writing';
  if(m.until>time&&!this.state.pom?.active)return 'angry';if(m.happyUntil>time)return 'happy';
  if(this.state.pom?.active&&this.state.pom.phase==='focus')return this.state.action;
  if(m.manualUntil>time&&m.manual)return m.manual;
  if(id==='qing')return 'idle-b';
  if(m.idleUntil<=time){m.idle=this.random()<.5?'idle-a':'idle-b';m.idleUntil=time+(90+this.random()*210)*1000;this.save();}
  return m.idle;
 }
 moodReason(id=this.state.scene){if(this.state.pom?.active)return '';const m=this.state.moods[id];return m&&m.until>this.now()?m.reason:'';}
 visualState(id=this.state.scene,reviewAction=null){
  const requested=(this.state.pom?.active&&reviewAction==='angry'?null:reviewAction)||this.effectiveAction(id),action=id==='qing'&&requested==='idle-a'?'idle-b':requested,time=this.now();let timeline=this.state.timelines[id];
  if(!timeline||timeline.action!==action){timeline=this.state.timelines[id]={action,startedAt:time};this.save();}
  const elapsed=Math.max(0,time-timeline.startedAt),cycleMs=action==='happy'?1200:action==='idle-a'&&id==='jennifer'?1200:action==='writing'?3200:action==='typing'?1200:4000;
  return {scene:id,action,startedAt:timeline.startedAt,elapsed,cycleMs,progress:(elapsed%cycleMs)/cycleMs,frameIndex:Math.min(3,Math.floor((elapsed%cycleMs)/cycleMs*4)),outfit:id,prop:action==='typing'?'laptop':action==='writing'?'notebook':action==='reading'?'book':action==='idle-a'&&id==='jennifer'?'guitar':null,windowOpen:0,weather:this.state.weather,period:this.state.period,windDirection:this.state.windDirection,weatherElapsed:Math.max(0,time-this.state.environmentStartedAt),periodElapsed:Math.max(0,time-this.state.periodStartedAt),sunsetProgress:this.state.period==='dusk'?Math.min(1,Math.max(0,time-this.state.periodStartedAt)/180000):0,travelElapsed:Math.max(0,time-this.state.travelStartedAt)};
 }
 tick(){
  const time=this.now();let changed=false;const p=this.state.pom;
  if(p?.active&&!p.paused){let guard=0;while(p.active&&time>=p.deadline&&guard++<205){const at=p.deadline;
    if(p.phase==='focus'&&p.rest>0){p.phase='break';p.deadline=at+p.rest*MINUTE;p.remaining=p.rest*MINUTE;this.emit('break-start',{round:p.round});}
    else if(p.round<p.rounds){p.round++;p.phase='focus';p.deadline=at+p.focus*MINUTE;p.remaining=p.focus*MINUTE;this.state.action=['writing','reading','typing'][Math.floor(this.random()*3)];this.emit('focus-start',{round:p.round});}
    else{p.active=false;this.state.pom=null;this.idleSince=at;this.emit('pom-complete');}
    changed=true;
   }}
  if(!this.state.pom?.active&&time-this.idleSince>=15*MINUTE){PEOPLE.forEach(id=>this.anger(id,'idle',5*MINUTE));this.idleSince=time;this.emit('idle-reminder');changed=true;}
  for(const id of PEOPLE){const m=this.state.moods[id];if(m.until&&m.until<=time){m.until=0;m.reason='';changed=true;}}
  if(changed)this.save();return changed;
 }
 addTodo(text){text=String(text).trim().slice(0,300);if(!text)return null;const todo={id:this.now().toString(36)+'-'+Math.floor(this.random()*1e9).toString(36),text,done:false};this.state.todos.push(todo);this.save();return todo;}
 toggleTodo(id){const t=this.state.todos.find(t=>t.id===id);if(t){t.done=!t.done;this.save();}}
 editTodo(id,text){const t=this.state.todos.find(t=>t.id===id);text=String(text).trim().slice(0,300);if(t&&text){t.text=text;this.save();}}
 deleteTodo(id){this.state.todos=this.state.todos.filter(t=>t.id!==id);this.save();}
}
global.CompanionState=CompanionState;
if(typeof module!=='undefined')module.exports={CompanionState,MINUTE};
})(typeof window!=='undefined'?window:globalThis);
