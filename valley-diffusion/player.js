class Player extends (globalThis.AudioWorkletProcessor||class{}){
 constructor(opts){
  super();
  const {tracks,scores,levels}=opts.processorOptions;
  this.step=44100/sampleRate;
  this.layers=tracks.map((pcm,f)=>({pcm,seq:scores[f],pos:0,next:null,goal:levels[f],level:0,x:0,prev:-1,
   code:scores[f][0]%8,hop:4410*scores[f][1],pan:scores[f][2]/100-1,wait:scores[f][3]*sampleRate}));
  this.port.onmessage=({data:m})=>{
   if(m.levels)this.layers.forEach((l,i)=>l.goal=m.levels[i]);
   if(m.seq)this.layers[m.f].next=m.seq
  }
 }
 advance(l,f){
  l.pos+=4;
  if(l.pos===l.seq.length-2000)this.port.postMessage({more:f,last:[l.seq[l.seq.length-8],l.seq[l.seq.length-4]]});
  if(l.pos===l.seq.length){l.seq=l.next||l.seq;l.next=null;l.pos=0}
  l.code=l.seq[l.pos]%8;l.hop=4410*l.seq[l.pos+1];l.pan=l.seq[l.pos+2]/100-1
 }
 process(_,outputs){
  const [left,right]=outputs[0];
  for(let f=0;f<this.layers.length;f++){
   const l=this.layers[f],pcm=l.pcm;
   if(l.level<.000001&&!l.goal){if(f>=5&&l.x>0){l.x=0;l.wait=l.seq[l.pos+3]*sampleRate}continue}
   for(let j=0;j<left.length;j++){
    if(f<5&&l.x>=l.hop){
     l.prev=l.code;l.oldHop=l.hop;l.x-=l.hop;
     this.advance(l,f)
    }
    if(f>=5){
     if(l.wait>0){l.wait--;continue}
     if(l.x>=220499){
      l.wait=(l.seq[l.pos+1]-5)*sampleRate;l.x=0;this.advance(l,f);
      this.port.postMessage({ended:f});continue
     }
     if(l.x===0)this.port.postMessage({event:f})
    }
    const i=l.x|0,t=l.x-i,k=l.code*220500+i;
    let v=pcm[k]*(1-t)+pcm[k+1]*t;
    if(f>=5)v*=Math.min(1,l.x/11025,(220499-l.x)/44099);
    else if(l.prev<0)v*=Math.min(1,l.x/66150);
    else if(l.x<220499-l.oldHop){
     const m=l.prev*220500+l.oldHop+i,q=l.x/(220499-l.oldHop)*Math.PI*.5;
     v=v*Math.sin(q)+(pcm[m]*(1-t)+pcm[m+1]*t)*Math.cos(q)
    }
    l.x+=this.step;
    l.level+=(l.goal-l.level)*(f>=5?12:.85)/sampleRate;
    const s=v*l.level*.36;
    left[j]+=s*(1-l.pan);right[j]+=s*(1+l.pan)
   }
  }
  return true
 }
}
registerProcessor('player', Player);
