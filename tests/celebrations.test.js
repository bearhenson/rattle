import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { LIVE } from '../src/ui/celebration-samples.js';

test('approved cues schedule recorded buffers only, preserve native sample rate and respect mute', () => {
  let events=[], muted=false;
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
  const node=()=>({connect(){return this}});
  const audio={
    currentTime:0,destination:node(),
    createBuffer(_,n,rate){return {duration:n/rate,getChannelData:()=>new Float32Array(n)}},
    createGain(){return {...node(),gain:param()}},
    createDynamicsCompressor(){return {...node(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()}},
    createStereoPanner(){return {...node(),pan:param()}},
    createBufferSource(){const src={...node(),playbackRate:{value:1},start(time){events.push({time,rate:src.playbackRate.value,buffer:src.buffer})},stop(){}};return src},
    createOscillator(){assert.fail('Unexpected synthesized celebration')},
  };
  const source=readFileSync(new URL('../src/ui/celebration-audio.js',import.meta.url),'utf8')
    .replace(/^import .*;$/gm,'').replace('export function','function');
  const ctx=vm.createContext({LIVE,atob,Uint8Array,DataView,Math,console:{warn(...err){assert.fail(String(err))}},audioContext:()=>audio,isMuted:()=>muted});
  vm.runInContext(source+'\nthis.play=playRecordedCelebration;',ctx);
  const tracer=(Buffer.from(LIVE.firework1,'base64').length-44)/2/44100;
  for(const [kind,ms] of Object.entries({red:4800,blue:4800,green:4800,five:6200,straight:4800,bonus:5200,house:2400,colorHouse:1650})){
    events=[];const stop=ctx.play(kind,{before:57,total:87},ms);
    assert(events.length>0,kind);
    assert(events.every(e=>e.buffer&&e.rate===1&&e.time<ms/1000),kind);
    if(['red','blue','green','five'].includes(kind))assert.equal(events.filter(e=>e.buffer.duration===tracer).length,1,kind+' whistles once');
    if(kind==='house'||kind==='colorHouse')assert.equal(events.length,1);
    stop();
  }
  assert.notEqual(LIVE.doorDingDong,LIVE.doorSmall);
  muted=true;events=[];ctx.play('five',null,6200)();assert.equal(events.length,0);
});
