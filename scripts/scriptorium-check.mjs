// The Scriptorium's listening and pattern bytes, with made-up voices (npm run check:scriptorium).
import { createRequire } from 'node:module';
import { mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const tmp = join(mkdtempSync(join(tmpdir(), 'scr-')), 'core.cjs');                       // (the site's package is "type": "module")
copyFileSync(new URL('../public/js/scriptorium-core.js', import.meta.url), tmp);
const C = createRequire(import.meta.url)(tmp);
const sr=16000;let bad=0;const ck=(n,o,x='')=>{console.log((o?'ok   ':'FAIL ')+n,x);if(!o)bad++};
// a sung voice: harmonics through vowel bumps, scoop into the note, vibrato, a 'd' closure, room noise
function sing(list,{bpm=84,det=0,noise=.004,vib=.25,scoop=.8,gap=.035,leg=false,late=0,base=55}={}){const st=15/bpm,T=list.reduce((m,n)=>Math.max(m,n[0]+n[1]),0)*st+1+late;const x=new Float32Array(T*sr);
 let ph=0;for(const [s,l,m] of list){const a=(s*st+late+(Math.random()-.5)*.03),b=a+l*st-(leg?0:gap);for(let i=Math.max(0,a*sr|0);i<b*sr&&i<x.length;i++){const u=i/sr-a;const p=base+m+det-(scoop*Math.exp(-u/.02))+vib*Math.sin(2*Math.PI*5.5*u)*Math.min(1,u/.3);const f=440*2**((p-69)/12);ph+=f/sr;let v=0;for(let h=1;h<14&&h*f<7000;h++){const F=h*f,g=1/(1+((F-650)/180)**2)+.6/(1+((F-1100)/220)**2)+.15/h;v+=g*Math.sin(2*Math.PI*ph*h+h)}
  const e=Math.min(1,u/.02)*Math.min(1,(b-i/sr)/.03);x[i]+=.12*v*e}}
 for(let i=0;i<x.length;i++)x[i]+=noise*(Math.random()*2-1);return x}
const tune=[[0,3,7],[3,1,8],[4,4,7],[8,3,3],[11,1,5],[12,4,2],[16,3,0],[19,1,2],[20,4,3],[24,2,5],[26,2,3],[28,4,2]];
function run(name,o,want=1){const x=sing(o.tune||tune,o);const t0=Date.now();const h=C.hearNotes(x,!!o.leg);const ms=Date.now()-t0;const ev=C.toEvents(C.toSteps(C.fitNotes(h),o.bpm||84,true).map(n=>({...n,m:n.fit})));
 const exp=(o.tune||tune).map(n=>n[0]+':'+(n[2]+(o.base||55)));const got=ev.map(e=>e.s+':'+e.notes[0].m);const hit=exp.filter(e=>got.includes(e)).length;ck(name,hit/exp.length>=want&&got.length<=exp.length+ (want<1?2:0),`${hit}/${exp.length} right, ${got.length} heard, ${ms}ms`+(hit<exp.length||got.length!=exp.length?' '+got.join(' '):''));return{h,ev}}
run('clean da da da',{});run('a third of a key flat',{det:-.35});run('strong vibrato',{vib:.5},.9);run('legato, no gaps, on Quick notes',{leg:true},.9);run('noisy room',{noise:.02});run('slow',{bpm:60});run('fast',{bpm:120},.9);run('low voice',{base:43});run('high voice',{base:67});run('0.07 s late (headphones)',{late:.07});
run('one note repeated',{tune:[0,2,4,6,8,10,12,14].map(s=>[s,2,4])});
run('repeated, longer shut',{tune:[0,2,4,6,8,10,12,14].map(s=>[s,2,4]),gap:.06});run('repeated, fast',{bpm:110,tune:[0,2,4,6,8,10,12,14].map(s=>[s,2,4]),gap:.05});run('repeated, barely shut',{tune:[0,2,4,6,8,10,12,14].map(s=>[s,2,4]),gap:.02},.7);
{const x=sing(tune,{});const h=C.hearNotes(x);ck('guess the speed',Math.abs(C.guessBpm(h)-84)<=2,C.guessBpm(h));}
ck('silence hears nothing',C.hearNotes(sing([],{noise:.004})).length===0);{const n=new Float32Array(48000).map(()=>.05*(Math.random()-.5));ck('hiss hears nothing',C.hearNotes(n).length===0)}
const ev=[{s:0,l:4,nudge:0,vel:96,notes:[{m:60}]},{s:5,l:64,nudge:0,vel:96,notes:[{m:72}]}];const s1=C.section(ev,1);ck('a note over the edge begins again',s1.length===1&&s1[0].s===0&&s1[0].l===5);
let tr=C.place([],4,60);tr=C.stretch(tr,4,9,64);tr=C.place(tr,7,62);ck('editing: a new note cuts a held one',tr[0].l===3&&tr[1].s===7);tr=C.place(tr,4,64);ck('  a chord',tr[0].notes.length===2);tr=C.remove(tr,5,60);ck('  taken away by its tail',tr[0].notes.length===1&&tr[0].notes[0].m===64);
const full=[0,1,2,3].map(()=>Array.from({length:64},(_,s)=>({s,l:1,nudge:-3,vel:99,notes:[60,63,67,70].map(m=>({m}))})));const pk=C.packPattern(full,64,true);ck('the fullest pattern fits',(pk[0]|pk[1]<<8)<=1920,pk[0]|pk[1]<<8);
console.log(bad?bad+' FAILED':'all good');
if (bad) process.exit(1);
