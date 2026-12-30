// Full-screen celebrations from the family-approved lab, outside the game redraw loop.
import { isMuted } from './sound.js';
import { playRecordedCelebration } from './celebration-audio.js';

const palette=['#ff596e','#ffb941','#f8e657','#55e394','#5ab9ff','#b081ff','#ff82cd'];
const configs={red:{name:'Redzee',label:'Red Flush',points:35,colors:['#ff5268','#ff91a4','#f92f4c','#ffd4b9','#ffd36a'],wash:'#b31f37b8'},blue:{name:'Bluezee',label:'Blue Flush',points:35,colors:['#5285ff','#75c9ff','#474fef','#c6ebff','#ffd36a'],wash:'#1544b9b8'},green:{name:'Greenzee',label:'Green Flush',points:35,colors:['#28cf79','#a0f6ac','#159f58','#e4ffb9','#ffd36a'],wash:'#087743b8'},five:{name:'Fivezee',label:'5 of a Kind',points:50,colors:palette,wash:'#251655c0'},straight:{name:'Large Straight',label:'Lg Straight',points:40,colors:['#ffc34d','#fff2b4','#f8a347','#fff9e7','#ffd98a'],wash:'#67451fb8'},bonus:{name:'Upper Bonus',label:'Upper Bonus',points:35,colors:['#ffe179','#fff6cb','#3ae5a1','#8af0be','#ffb644'],wash:'#175d39b8'}};
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=x=>1-Math.pow(1-clamp(x,0,1),3),pick=a=>a[Math.floor(Math.random()*a.length)];
let active=null,ctx,raf,started,w,h,calm,particles,bursts,finish;
const durations={red:4800,blue:4800,green:4800,five:6200,straight:4800,bonus:5200};

// Each cue finishes (or is skipped) before the game accepts another roll or passes the device.
export function showCelebration(kind,{bonus=null,reduced=false}={}){
  if(active)end();
  if(kind==='house'||kind==='colorHouse'){
    const duration=isMuted()?850:kind==='house'?2400:1650;
    const toast=document.createElement('div');
    toast.className='house-cue';toast.setAttribute('role','status');
    toast.textContent=kind==='house'?'Full House · 25 points available':'Color Full House · 15 points available';
    document.body.append(toast);
    const stop=playRecordedCelebration(kind,null,duration);
    return new Promise(resolve=>setTimeout(()=>{stop();toast.remove();resolve()},duration));
  }
  return new Promise(resolve=>{
    const el=document.createElement('div');
    const config=configs[kind];
    active={...config,kind,direction:kind==='five'?'marquee':'parade',duration:durations[kind],step:.19,bonus};
    calm=reduced;particles=[];bursts=[];
    el.className='rattle-celebration '+kind;
    el.style.setProperty('--wash',config.wash);
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
    const description=bonus?`Upper Bonus! +35 points. Upper subtotal ${bonus.total}, ${bonus.total-63} above the target of 63.`:`${config.name}! ${config.label}, ${config.points} points available.`;
    el.setAttribute('aria-label',description);
    el.innerHTML='<canvas aria-hidden="true"></canvas><button class="celebration-skip" type="button">Skip ✕</button><div class="celebration-caption"></div>';
    el.querySelector('.celebration-caption').textContent=bonus?'+35 points · Upper Bonus':`${config.points} points available · ${config.label==='Lg Straight'?'Large Straight':config.label}`;
    const app=document.getElementById('app'),layer=document.getElementById('layer'),previous=document.activeElement;
    const oldApp=app.inert,oldLayer=layer.inert;
    app.inert=true;layer.inert=true;document.body.append(el);
    const canvas=el.querySelector('canvas'),skip=el.querySelector('button');
    ctx=canvas.getContext('2d');
    function resize(){if(!ctx)return;const d=Math.min(devicePixelRatio||1,2);w=el.clientWidth;h=el.clientHeight;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}
    const keys=e=>{if(e.key==='Escape'){e.preventDefault();end()}else if(e.key==='Tab'){e.preventDefault();skip.focus()}};
    let stop=()=>{},timer;
    finish=()=>{clearTimeout(timer);stop();removeEventListener('resize',resize);document.removeEventListener('keydown',keys);el.remove();app.inert=oldApp;layer.inert=oldLayer;if(previous?.isConnected)previous.focus({preventScroll:true});resolve()};
    skip.addEventListener('click',end);document.addEventListener('keydown',keys);skip.focus({preventScroll:true});
    resize();addEventListener('resize',resize);
    stop=playRecordedCelebration(kind,bonus,active.duration);started=performance.now()+35;
    // A timeout also releases play if a background tab stops animation frames.
    timer=setTimeout(end,active.duration+100);
    if(ctx)raf=requestAnimationFrame(frame);
  });
}
function end(){if(!active)return;cancelAnimationFrame(raf);active=null;finish();}

function spark(x,y,now,color){let count=active.kind==='five'?58:42;for(let i=0;i<count;i++){let a=2*Math.PI*i/count+rand(-.07,.07),v=rand(55,215)*Math.min(1.5,Math.max(.65,w/650));particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:now,life:rand(.65,1.25),color:i%4===0?'#fff5d7':color,sz:rand(1.2,3.1),spark:true})}}
function confetti(now){for(let i=0;i<(active.kind==='five'?140:95);i++){let side=i%2?-1:1;particles.push({x:side===1?-8:w+8,y:h*rand(.48,.86),vx:side*rand(45,w*.72),vy:-rand(h*.22,h*.85),age:now+rand(0,.55),life:rand(1.7,3.8),color:pick(active.colors),sz:rand(4,9),rot:rand(0,6),spin:rand(-9,9)})}}
function disco(t){const r=Math.min(w,h)*.095,x=w/2,y=h*.16;ctx.save();ctx.globalAlpha=.26;for(let i=0;i<9;i++){ctx.save();ctx.translate(x,y);ctx.rotate(i*Math.PI*2/9+t*.23);const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,palette[i%7]);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-w*.18,h);ctx.lineTo(w*.18,h);ctx.closePath();ctx.fill();ctx.restore()}ctx.restore();ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.clip();ctx.fillStyle='#aeb8d7';ctx.fillRect(-r,-r,2*r,2*r);const s=r/5;for(let j=-5;j<5;j++)for(let i=-5;i<5;i++){let a=(i+j+t*.65)*1.2;ctx.fillStyle=`hsl(${(i*24+j*17+t*40+360)%360} 55% ${47+20*Math.sin(a)}%)`;ctx.fillRect(i*s,j*s,s-1,s-1)}ctx.restore();ctx.strokeStyle='#f8eeff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,y-r);ctx.stroke()}
function letters(t){const word=active.name.toUpperCase()+'!',n=word.length,marquee=active.direction==='marquee';let size=Math.min(h*.30,w*.22,250),font=()=>`1000 ${size}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;ctx.font=font();let widths=[...word].map(c=>ctx.measureText(c).width),total=widths.reduce((a,b)=>a+b,0)+size*.015*(n-1);const target=w*.90;if(total>target){size*=target/total;ctx.font=font();widths=[...word].map(c=>ctx.measureText(c).width);total=widths.reduce((a,b)=>a+b,0)+size*.015*(n-1)}let left=(w-total)/2,arch=Math.min(h*.13,w*.12),baseline=h*(active.kind==='five'?.52:.48)+size*.12;
for(let i=0;i<n;i++){let x=left+widths[i]/2;left+=widths[i]+size*.015;let nx=(x-w/2)/(total/2),y=baseline+arch*nx*nx;let age=(t-.20-i*active.step)/.46;if(!calm&&age<0)continue;let p=calm?1:ease(age),bounce=calm?1:1+Math.sin(clamp(age,0,1)*Math.PI)*.19;let color=active.kind==='five'?palette[i%palette.length]:active.colors[0];ctx.save();ctx.globalAlpha=calm?1:clamp(age*3,0,1)*Math.min(1,(active.duration/1000-t)/.6);ctx.translate(x,y+(1-p)*h*.15);ctx.rotate(nx*.27+(1-p)*.22);ctx.scale(p*bounce,p*bounce);ctx.font=font();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.shadowColor='#08051c';ctx.shadowBlur=size*.09;ctx.shadowOffsetY=size*.045;ctx.lineWidth=Math.max(3,size*.065);ctx.strokeStyle=marquee?'#120c35':'#3d203a';ctx.strokeText(word[i],0,0);ctx.shadowBlur=0;ctx.shadowOffsetY=0;if(marquee){ctx.lineWidth=Math.max(2,size*.032);ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=size*.13;ctx.strokeText(word[i],0,0);ctx.shadowBlur=0;ctx.fillStyle=active.kind==='five'?color:active.colors[1]}else{let g=ctx.createLinearGradient(0,-size*.55,0,size*.48);g.addColorStop(0,active.kind==='five'?color:active.colors[1]);g.addColorStop(.4,color);g.addColorStop(1,active.kind==='five'?color:active.colors[2]);ctx.lineWidth=Math.max(2,size*.025);ctx.strokeStyle='#ffefb4';ctx.strokeText(word[i],0,0);ctx.fillStyle=g}ctx.fillText(word[i],0,0);ctx.restore()}}
function straightTitle(t){
  const alpha=calm?1:clamp((active.duration/1000-t)/.58,0,1);
  const font=size=>`1000 ${size}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
  function fit(word,initial,width){ctx.font=font(initial);return initial*Math.min(1,width/ctx.measureText(word).width)}
  const big=fit('LARGE',Math.min(h*.32,260),w*.88);
  const lower=fit('Straight!',Math.min(h*.26,200),w*.87);
  const upperY=h*.37, lowerY=h*.64;
  function drawText(word,x,y,size,scale,fill,opacity=1,italic=false){
    ctx.save();ctx.globalAlpha=alpha*opacity;ctx.translate(x,y);ctx.scale(scale,scale);
    if(italic)ctx.transform(1,0,-.12,1,0,0);
    ctx.font=font(size);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.strokeStyle='#33210b';ctx.lineWidth=Math.max(3,size*.07);ctx.shadowColor='#0f0806';ctx.shadowBlur=size*.08;ctx.shadowOffsetY=size*.05;
    ctx.strokeText(word,0,0);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    const grad=ctx.createLinearGradient(0,-size*.55,0,size*.5);grad.addColorStop(0,'#fff9dd');grad.addColorStop(.42,fill);grad.addColorStop(1,'#f2ab43');
    ctx.fillStyle=grad;ctx.fillText(word,0,0);ctx.restore();
  }
  // Begins at half of the final size. Reaching 1.0 doubles both dimensions.
  const grow=calm?1:ease((t-.10)/.83);
  drawText('LARGE',w/2,upperY,big,.5+.5*grow,'#ffd05b',calm?1:clamp(t/.12,0,1));
  ctx.font=font(lower);
  const textW=ctx.measureText('Straight').width, bangW=ctx.measureText('!').width;
  const groupW=textW+bangW, left=(w-groupW)/2, dest=left+textW/2, bangX=left+textW+bangW/2;
  const slide=calm?1:ease((t-.94)/.61);
  if(calm||t>=.94){
    const x=-textW*.65+(dest+textW*.65)*slide;
    if(!calm&&slide<.999){
      ctx.save();ctx.globalAlpha=alpha*(1-slide)*.85;ctx.fillStyle='#ffd278';
      for(let i=0;i<6;i++){const len=(w*.16+i*7)*(1-slide)+15;ctx.fillRect(x-textW*.5-len-i*12,lowerY+(i-2.5)*lower*.11,len,Math.max(2,lower*.028))}
      ctx.restore();
      ctx.save();ctx.globalAlpha=alpha*(1-slide)*.93;ctx.fillStyle='#ffc34d';
      const tip=x+textW*.51+lower*.19, head=lower*.24;ctx.beginPath();ctx.moveTo(tip,lowerY);ctx.lineTo(tip-head,lowerY-head*.7);ctx.lineTo(tip-head,lowerY+head*.7);ctx.closePath();ctx.fill();ctx.restore();
    }
    drawText('Straight',x,lowerY,lower,1,'#fff1c6',1,true);
  }
  if(calm||t>=2.06){
    const fall=calm?1:clamp((t-2.06)/.66,0,1), morph=calm?1:ease((t-2.57)/.15);
    // Arrow shaft shrinks to the exclamation stem and arrowhead becomes its dot.
    const y=-lower+((lowerY+lower)*1)*fall*fall;
    const stemW=lower*.105, stemH=lower*(.72-.29*morph), head=lower*(.19-.10*morph);
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(bangX,y);
    if(!calm&&fall<1){ctx.fillStyle='#ffdc89';ctx.globalAlpha=alpha*.22;ctx.fillRect(-stemW/2,-lower*1.3,stemW,lower*.8);ctx.globalAlpha=alpha}
    ctx.fillStyle='#ffd45c';ctx.strokeStyle='#4c310f';ctx.lineWidth=Math.max(2,lower*.035);ctx.lineJoin='round';
    ctx.beginPath();ctx.roundRect(-stemW/2,-lower*.38,stemW,stemH,stemW*.35);ctx.stroke();ctx.fill();
    if(morph<.999){ctx.globalAlpha=alpha*(1-morph);ctx.beginPath();ctx.moveTo(-head,lower*.08);ctx.lineTo(head,lower*.08);ctx.lineTo(0,lower*.31);ctx.closePath();ctx.stroke();ctx.fill()}
    if(morph>0){ctx.globalAlpha=alpha*morph;ctx.beginPath();ctx.arc(0,lower*.235,lower*.072,0,Math.PI*2);ctx.stroke();ctx.fill()}
    ctx.restore();
  }
}
function bonusTitle(t){
  const alpha=calm?1:clamp((active.duration/1000-t)/.55,0,1);
  const font=size=>`1000 ${size}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
  function fit(word,initial,width){ctx.font=font(initial);return initial*Math.min(1,width/ctx.measureText(word).width)}
  function title(word,x,y,size,fill,scale=1){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.font=font(size);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.globalAlpha=alpha;
    ctx.strokeStyle='#16362a';ctx.lineWidth=Math.max(3,size*.07);ctx.shadowColor='#052113';ctx.shadowBlur=size*.09;ctx.shadowOffsetY=size*.04;ctx.strokeText(word,0,0);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    let g=ctx.createLinearGradient(0,-size*.5,0,size*.5);g.addColorStop(0,'#fff9d8');g.addColorStop(.5,fill);g.addColorStop(1,'#f6b742');ctx.fillStyle=g;ctx.fillText(word,0,0);ctx.restore();
  }
  const {before,total}=active.bonus, p=calm?1:clamp((t-.20)/1.55,0,1), reached=calm||t>=1.84;
  const value=Math.round(before+(total-before)*p), meterW=Math.min(w*.86,h*1.60,690), meterH=Math.max(10,Math.min(h*.037,24));
  const y=h*(calm?.18:.51-.33*ease((t-1.42)/.42)), left=w/2-meterW/2, top=y+meterH*.55, marker=left+meterW*63/105, end=left+meterW*value/105;
  ctx.save();ctx.globalAlpha=alpha;
  const small=fit('UPPER SECTION',Math.min(h*.047,28),w*.78);
  ctx.font=font(small);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#d9ffe9';ctx.fillText('UPPER SECTION',w/2,y-meterH-small*1.15);
  const number=fit('105 POINTS',Math.min(h*.085,44),w*.78);
  ctx.font=font(number);ctx.fillStyle='#fff1a7';ctx.fillText(value+' POINTS',w/2,y-meterH*.8);
  ctx.fillStyle='#092c24';ctx.beginPath();ctx.roundRect(left,top,meterW,meterH,meterH/2);ctx.fill();
  ctx.save();ctx.clip();ctx.fillStyle='#48dc96';ctx.fillRect(left,top,Math.min(end,marker)-left,meterH);
  if(value>63){ctx.fillStyle='#ffe16b';ctx.fillRect(marker,top,end-marker,meterH)}ctx.restore();
  ctx.strokeStyle='#fff3b6';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='#fff8d8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(marker,top-5);ctx.lineTo(marker,top+meterH+5);ctx.stroke();
  const tick=Math.max(10,Math.min(h*.033,w*.035,19));ctx.font=font(tick);ctx.textBaseline='top';ctx.fillStyle='#e2fbed';
  ctx.textAlign='left';ctx.fillText('0',left,top+meterH+7);ctx.textAlign='right';ctx.fillText('105',left+meterW,top+meterH+7);
  ctx.textAlign='center';ctx.fillText('63 TARGET',marker,top+meterH+7);
  const over=value-63, verdict=over>0?'+'+over+' ABOVE TARGET':over===0?'TARGET REACHED':' '+(-over)+' TO GO';
  ctx.font=font(fit(verdict,Math.min(h*.038,24),w*.83));ctx.fillStyle=over>=0?'#ffe16b':'#d9ffe9';ctx.fillText(verdict,w/2,top+meterH+tick+11);
  ctx.restore();
  if(reached){
    const age=calm?1:clamp((t-1.84)/.47,0,1), scale=calm?1:.55+.45*ease(age)+.10*Math.sin(age*Math.PI);
    const big=fit('+35',Math.min(h*.31,235),w*.88), lower=fit('BONUS!',Math.min(h*.20,150),w*.88);
    title('+35',w/2,h*.52,big,'#ffdf69',scale);
    title('BONUS!',w/2,h*.77,lower,'#fff2be',scale);
  }
}
function frame(now){if(!active)return;let t=Math.max(0,(now-started)/1000);if(t>active.duration/1000){end();return}ctx.clearRect(0,0,w,h);let alpha=calm?1:Math.min(1,(active.duration/1000-t)/.6);ctx.globalAlpha=alpha;if(!calm){if(active.kind==='five')disco(t);const final=active.kind==='straight'?2.72:active.kind==='bonus'?1.84:.20+(active.name.length-(active.step===.19?0:1))*active.step;if(t>final&&!bursts.includes(-1)){bursts.push(-1);confetti(t)}for(let i=0;i<(active.kind==='five'?8:5);i++){let at=final+.1+i*.43;if(t>=at&&!bursts.includes(i)){bursts.push(i);spark(w*[.17,.79,.42,.88,.11,.64,.31,.91][i],h*[.22,.25,.13,.56,.63,.12,.69,.35][i],t,pick(active.colors))}}for(const p of particles){let a=t-p.age;if(a<0||a>p.life)continue;let x=p.x+p.vx*a,y=p.y+p.vy*a+(p.spark?80:110)*a*a;ctx.save();ctx.globalAlpha=alpha*Math.min(1,(p.life-a)*2);ctx.fillStyle=p.color;if(p.spark){ctx.shadowColor=p.color;ctx.shadowBlur=6;ctx.strokeStyle=p.color;ctx.lineWidth=p.sz;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-p.vx*.035,y-p.vy*.035);ctx.stroke()}else{ctx.translate(x,y);ctx.rotate(p.rot+a*p.spin);ctx.fillRect(-p.sz/2,-p.sz*.37,p.sz,p.sz*.72*Math.cos(a*8))}ctx.restore()}}if(active.kind==='straight')straightTitle(t);else if(active.kind==='bonus')bonusTitle(t);else letters(t);ctx.globalAlpha=1;raf=requestAnimationFrame(frame)}
