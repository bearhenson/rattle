import { audioContext, isMuted } from './sound.js';
import { LIVE } from './celebration-samples.js';

const liveDecoded={};
function getLive(audio,name){
  if(liveDecoded[name])return liveDecoded[name];
  const raw=atob(LIVE[name]),view=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer);
  if(view.getUint32(0,false)!==0x52494646 || view.getUint32(36,false)!==0x64617461)throw Error('Invalid recorded instrument: '+name);
  const n=view.getUint32(40,true)/2;
  const b=audio.createBuffer(1,n,44100),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=view.getInt16(44+i*2,true)/32768;
  return liveDecoded[name]=b;
}
export function playRecordedCelebration(kind,bonus,duration){
  if(isMuted())return () => {};
  const audio=audioContext();
  if(!audio)return () => {};
  let bus;
  try{
    // Decode before anchoring the musical clock, as in the approved lab.
    const names=kind==='house'?['doorDingDong']:kind==='colorHouse'?['doorSmall']:Object.keys(LIVE);
    names.forEach(name=>getLive(audio,name));
    bus=audio.createGain();bus.gain.value=.76;
    const comp=audio.createDynamicsCompressor();
    comp.threshold.value=-12;comp.knee.value=18;comp.ratio.value=3;comp.attack.value=.007;comp.release.value=.14;
    bus.connect(comp).connect(audio.destination);
    const t=audio.currentTime+.035;
    const disco=kind==='five',step=.19;
    function hit(name,at,vol,pan=0,duration=null){
      const src=audio.createBufferSource(),g=audio.createGain(),start=t+at;
      src.buffer=getLive(audio,name); // playbackRate stays exactly 1: native recorded pitch.
      const full=src.buffer.duration,len=Math.min(full,duration??full),fade=Math.min(.065,len*.25);
      g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(vol,start+.003);
      if(len<full-.001){g.gain.setValueAtTime(vol,start+len-fade);g.gain.linearRampToValueAtTime(0,start+len)}
      src.connect(g);
      if(audio.createStereoPanner){const p=audio.createStereoPanner();p.pan.value=pan;g.connect(p).connect(bus)}else g.connect(bus);
      src.start(start);src.stop(start+len);
    }
    if(kind==='house'||kind==='colorHouse'){
      hit(kind==='house'?'doorDingDong':'doorSmall',.03,kind==='house'?.48:.31);
      return stop;
    }
    if(kind==='bonus'){
      // A light, syncopated recorded glockenspiel reward; no brass or whistles.
      const {before,total}=bonus;
      const cross=.20+1.55*(63-before)/(total-before);
      const rise=['glockG5','glockG5','glockC6','glockG5','glockC6','glockC6'];
      rise.forEach((name,i)=>{
        const at=.20+i*.24;
        hit(name,at,.12+i*.013,-.22+i*.07,.44);
        hit(i%2?'snare2':'snare',at+.025,.035,.12,.18);
      });
      hit('bassf2',.20,.15,0,.28);
      hit('bassf2b',.92,.16,0,.31);
      hit('glockC7',cross,.26,.05,.62);
      hit('kick2',cross,.19,0,.40);
      const win=1.84;
      hit('glockC6',win,.26,-.30,1.02);hit('glockC7',win+.055,.25,.24,1.35);
      hit('bassf2b',win,.23,0,.55);hit('kick',win,.23,0,.48);hit('crash',win,.15,.20,.9);
      hit('glockG5',2.34,.18,-.2,.34);hit('glockC6',2.55,.22,.1,.47);
      hit('bassf2',2.34,.17,0,.31);hit('snare2',2.55,.10,.13,.24);
      hit('glockG5',2.9,.18,-.2,.35);hit('glockC6',3.10,.22,.08,.80);hit('glockC7',3.15,.26,.25,1.35);
      hit('bassf2b',3.10,.22,0,.6);hit('kick2',3.1,.18,0,.5);
      {hit('country1',win+.10,.16,-.42);hit('country3',3.18,.15,.30)}
      return stop;
    }
    if(kind==='straight'){
      // LARGE grows on a rising brass call. The two arrows have recorded cymbal swells,
      // with a fanfare hit on the horizontal landing and the final punctuation.
      const rise=['trF3','trG','trD4','trF4'];
      rise.forEach((name,i)=>{
        hit(name,.12+i*.22,.19+i*.04,-.15+i*.07,.42);
        hit(i%2?'snare2':'snare',.12+i*.22,.07+i*.025,.15,.28);
      });
      hit('hornG',.34,.12,-.32,.52);
      hit('hornD',.56,.14,.32,.40);
      hit('kick',.12,.20,0,.58);
      hit('bassf2',.12,.20,0,.78);
      hit('cymbalWhoosh',.91,.43,-.25,.72);
      hit('trA',1.53,.24,-.21,.65);
      hit('trC',1.55,.27,.22,.68);
      hit('trF4',1.55,.19,0,.62);
      hit('kick2',1.54,.23,0,.58);
      hit('snare2',1.54,.17,.14,.48);
      hit('trom',1.55,.22,0,.75);
      hit('cymbalWhoosh',2.00,.40,.12,.72);
      const impact=2.72;
      hit('trom',impact,.29,0,1.33);
      hit('trS',impact+.02,.24,-.34,1.32);
      hit('trAS',impact+.035,.25,.34,1.32);
      hit('trF4',impact,.25,.03,.78);
      hit('bassf2',impact,.25,0,.82);
      hit('kick2',impact,.24,0,.61);
      hit('snare',impact,.18,.17,.62);
      hit('crash',impact,.20,.25,1.75);
      {
        hit('country1',impact+.04,.24,-.40);
        hit('country3',impact+.58,.22,.42);
      }
      return stop;
    }
    const phrases={
      red:['trF3','trG','trF3','trD4','trF4','trA','trC'],
      blue:['trC3','trF3','trG','trD4','trF4','trD4','trA','trC'],
      green:['trF3','trG','trC3','trF3','trD4','trF4','trD4','trA','trC'],
      five:['trC3','trF3','trG','trD4','trF4','trD4','trA','trC']
    };
    const notes=phrases[kind],final=.20+(notes.length-1)*step;
    // Performed accents rather than a rigid string of identical hits.
    notes.forEach((n,i)=>{
      const at=.20+i*step, accents=[.73,.87,.81,.98,.84,1.04,.91,1.10,1.20];
      hit(n,at,.25*accents[i],-.14+((i%2)*.17),i===notes.length-1?.62:.43);
      if(n==='trD4')hit('hornD',at+.014,.12,.32,.40);
      if(n==='trG')hit('hornG',at+.016,.10,-.32,.40);
      if(i===0)hit('kick',at+.012,.17,0,.60);
      if(i%2===1&&i<notes.length-1)hit(i%4===1?'snare2':'snare',at+.008,.12+.015*i,.12,.38);
    });
    // A little room between the lead and ensemble, with a natural recorded sustain.
    function fullChord(at,level=1){
      hit('trom',at+.015,.26*level,.02,1.3);
      hit('trS',at+.021,.21*level,-.38,1.3);
      hit('trAS',at+.032,.22*level,.31,1.25);
      hit('trF4',at,.20*level,.05,.76);
      hit('kick2',at,.22*level,0,.65);
      hit('crash',at+.022,.18*level,.28,1.9);
    }
    fullChord(final+.035);
    // Accents from a genuine fireworks field recording, aligned with visible bursts.
    {
      const events=kind==='five'?[[0,'firework1',.31],[2,'firework2',.25],[4,'firework4',.28],[7,'country3',.33]]
        :[[0,'country1',.29],[2,'country2',.24],[4,'country3',.30]];
      for(const [i,name,level] of events){
        const at=final+step+.10+i*.43-.06;
        hit(name,at,level,[-.46,.42,0,.52,-.4,.32,-.25,.45][i]);
      }
    }

    if(disco){
      // Short original F-based dance groove, performed on recorded bass and live kit.
      const beat=.41, start=final+.53, count=kind==='five'?8:5;
      const riff=['bassf2','bassf2b','bassc3','basseb2','bassf2','bassbb2','bassc3','bassf2b','bassf2'];
      for(let i=0;i<count;i++){
        const at=start+i*beat, accent=i%4===0;
        hit(i%2===0?'kick':'kick2',at,.24,0,.56);
        hit(i%2===0?'hat':'hat2',at+.009,.10,-.35,.24);
        hit(i%2===0?'hat2':'openhat',at+beat*.51,.065,.32,.24);
        if(i%2===1)hit(i%4===1?'snare':'snare2',at+.013,.25,.08,.55);
        hit(riff[i],at+(i%2===0?.012:.034),accent?.30:.24,0,beat*.82);
        if(i%4===2&&i<count-1)hit('bassf2b',at+beat*.52,.17,0,.20);
        if(i===1||i===5){
          // A real two-trumpet answer; alt voicing on the second call.
          hit(i===1?'trF3':'trG',at+beat*.54,.20,-.22,.36);
          hit(i===1?'trA':'trD4',at+beat*.56,.15,.30,.36);
        }
      }
      const finish=start+count*beat;
      // Last chord and crash ring out instead of an artificial sound effect.
      if(finish<duration/1000-.5) fullChord(finish,.79);
    }else{
      hit('snare2',final+.67,.11,.12,.38);
      hit('snare',final+.84,.16,.12,.44);
      hit('trF4',final+1.02,.19,-.18,.5);
      hit('trA',final+1.025,.16,.24,.5);
      hit('trom',final+1.04,.16,.02,.78);
      hit('crash',final+1.05,.12,.31,1.8);
    }
    return stop;
  }catch(e){console.warn('Recorded celebration unavailable',e); return stop;}
  function stop(){if(bus) { bus.gain.cancelScheduledValues(audio.currentTime); bus.gain.setValueAtTime(0,audio.currentTime); }}
}
