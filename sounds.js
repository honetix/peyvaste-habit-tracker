/* Peyvaste 8.6.4 — fourteen synthesized sound sets (Web Audio, fully offline, no files).
   kind: 'next' | 'prev' | 'done' | 'tap' | 'inhale' | 'hold' | 'exhale' | 'finish' */
(function(){
  'use strict';
  const SETS=[
    ['chime','زنگ بلورین','🔔'],
    ['wood','چوب نرم','🪵'],
    ['glass','شیشه','🥂'],
    ['paper','ورق کاغذ','📄'],
    ['bubble','حباب','🫧'],
    ['marimba','ماریمبا','🎶'],
    ['click','کلیک مینیمال','🖱️'],
    ['santur','سنتور','🎼'],
    ['kalimba','کالیمبا','🎐'],
    ['harp','چنگ','🪕'],
    ['drop','قطرهٔ آب','💧'],
    ['bowl','کاسهٔ آوازخوان','🪷'],
    ['daf','دف نرم','🥁'],
    ['nay','نی','🌬️']
  ];
  const IDS=SETS.map(s=>s[0]);
  let noiseBuf=null;
  function noise(ctx){
    if(noiseBuf && noiseBuf.sampleRate===ctx.sampleRate) return noiseBuf;
    const len=Math.floor(ctx.sampleRate*0.6), b=ctx.createBuffer(1,len,ctx.sampleRate), d=b.getChannelData(0);
    let s=1234567; for(let i=0;i<len;i++){ s=(s*16807)%2147483647; d[i]=(s/2147483647)*2-1; }
    return noiseBuf=b;
  }
  function env(ctx,g,t0,peak,att,len){
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak),t0+att);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+len);
  }
  function tone(ctx,out,{f,t0,peak,len,type='sine',att=0.005,glide=0,glideT=0.08}){
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(f,t0);
    if(glide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f*glide),t0+glideT);
    env(ctx,g,t0,peak,att,len);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0+len+0.03);
  }
  function hiss(ctx,out,{t0,len,peak,from,to,q=1.2,type='bandpass'}){
    const src=ctx.createBufferSource(); src.buffer=noise(ctx);
    const bp=ctx.createBiquadFilter(); bp.type=type; bp.Q.setValueAtTime(q,t0);
    bp.frequency.setValueAtTime(from,t0); bp.frequency.exponentialRampToValueAtTime(to,t0+len);
    const g=ctx.createGain(); env(ctx,g,t0,peak,Math.min(0.03,len*0.3),len);
    src.connect(bp); bp.connect(g); g.connect(out); src.start(t0); src.stop(t0+len+0.03);
  }
  // one "voice" per set; dir: 1 next, -1 prev, 0 done
  const V={
    chime(ctx,o,t,dir,k){
      const bell=(f,t0,p,len)=>{ tone(ctx,o,{f,t0,peak:p,len}); tone(ctx,o,{f:f*2.76,t0,peak:p*.32,len:len*.28,att:.004}); tone(ctx,o,{f:f*4.07,t0,peak:p*.12,len:len*.55,att:.01}); };
      const pr=dir>0?[659.25,987.77]:dir<0?[987.77,739.99]:[783.99,1174.66];
      bell(pr[0]*k,t,.030,.30); bell(pr[1]*k,t+.075,.024,dir===0?.55:.42);
    },
    wood(ctx,o,t,dir,k){
      const knock=(f,t0,p)=>{ tone(ctx,o,{f,t0,peak:p,len:.11,att:.002,glide:.82,glideT:.06}); tone(ctx,o,{f:f*3.1,t0,peak:p*.25,len:.035,att:.001}); hiss(ctx,o,{t0,len:.02,peak:p*.35,from:2400,to:1800,q:2}); };
      const pr=dir>0?[392,523]:dir<0?[523,370]:[392,587];
      knock(pr[0]*k,t,.055); knock(pr[1]*k,t+.09,.045);
    },
    glass(ctx,o,t,dir,k){
      const ping=(f,t0,p,len)=>{ tone(ctx,o,{f,t0,peak:p,len,att:.003}); tone(ctx,o,{f:f*2.41,t0,peak:p*.38,len:len*.7,att:.003}); tone(ctx,o,{f:f*5.27,t0,peak:p*.14,len:len*.4,att:.002}); };
      const pr=dir>0?[1567.98,2093]:dir<0?[2093,1760]:[1567.98,2349.3];
      ping(pr[0]*k,t,.018,.55); ping(pr[1]*k,t+.06,.014,dir===0?.9:.65);
    },
    paper(ctx,o,t,dir,k){
      const a=dir<0?[4200,1300]:[1300,4200];
      hiss(ctx,o,{t0:t,len:.16,peak:.06,from:a[0]*k,to:a[1]*k,q:.9});
      hiss(ctx,o,{t0:t+.02,len:.09,peak:.025,from:6000,to:3500,q:.7,type:'highpass'});
      tone(ctx,o,{f:180*k,t0:t+.13,peak:.02,len:.06,att:.003,glide:.7});
      if(dir===0) hiss(ctx,o,{t0:t+.17,len:.14,peak:.045,from:1500,to:4800,q:.9});
    },
    bubble(ctx,o,t,dir,k){
      const pop=(f,t0,up,p)=>tone(ctx,o,{f,t0,peak:p,len:.12,att:.004,glide:up,glideT:.07});
      if(dir>0){ pop(380*k,t,2.4,.05); pop(520*k,t+.08,2.2,.035); }
      else if(dir<0){ pop(900*k,t,.45,.05); pop(700*k,t+.08,.5,.035); }
      else { pop(420*k,t,2.5,.05); pop(560*k,t+.07,2.4,.04); pop(760*k,t+.14,2.2,.035); }
    },
    marimba(ctx,o,t,dir,k){
      const bar=(f,t0,p,len)=>{ tone(ctx,o,{f,t0,peak:p,len,att:.003}); tone(ctx,o,{f:f*3.93,t0,peak:p*.3,len:len*.25,att:.002}); tone(ctx,o,{f:f*10.0,t0,peak:p*.05,len:.03,att:.001}); };
      const ns=dir>0?[523.25,659.25]:dir<0?[659.25,523.25]:[523.25,659.25,783.99];
      ns.forEach((f,i)=>bar(f*k,t+i*.085,.05-i*.006,.5));
    },
    click(ctx,o,t,dir,k){
      const f=(dir>0?2000:dir<0?1600:2400)*k;
      tone(ctx,o,{f,t0:t,peak:.03,len:.025,att:.001,type:'triangle'});
      if(dir===0) tone(ctx,o,{f:f*1.5,t0:t+.06,peak:.022,len:.03,att:.001,type:'triangle'});
    },
    // 8.6.4 additions
    santur(ctx,o,t,dir,k){
      const str=(f,t0,p)=>{ tone(ctx,o,{f,t0,peak:p,len:.7,att:.002,type:'triangle'}); tone(ctx,o,{f:f*1.004,t0,peak:p*.7,len:.6,att:.002}); tone(ctx,o,{f:f*2,t0,peak:p*.25,len:.25,att:.002}); hiss(ctx,o,{t0,len:.012,peak:p*.4,from:3000,to:2500,q:3}); };
      const ns=dir>0?[293.66,349.23]:dir<0?[349.23,261.63]:[293.66,311.13*1.012,392];
      ns.forEach((f,i)=>str(f*k,t+i*.09,.03-i*.004));
    },
    kalimba(ctx,o,t,dir,k){
      const tine=(f,t0,p)=>{ tone(ctx,o,{f,t0,peak:p,len:.55,att:.002}); tone(ctx,o,{f:f*5.4,t0,peak:p*.18,len:.06,att:.001}); };
      const ns=dir>0?[587.33,739.99]:dir<0?[739.99,493.88]:[587.33,739.99,880];
      ns.forEach((f,i)=>tine(f*k,t+i*.1,.045-i*.005));
    },
    harp(ctx,o,t,dir,k){
      const pl=(f,t0,p)=>{ tone(ctx,o,{f,t0,peak:p,len:.9,att:.004,type:'triangle'}); tone(ctx,o,{f:f*2,t0,peak:p*.3,len:.4,att:.004}); };
      const ns=dir>0?[392,493.88,587.33]:dir<0?[587.33,493.88,392]:[392,493.88,587.33,783.99];
      ns.forEach((f,i)=>pl(f*k,t+i*.055,.03));
    },
    drop(ctx,o,t,dir,k){
      const d=(f,t0,p,up)=>tone(ctx,o,{f,t0,peak:p,len:.09,att:.002,glide:up,glideT:.05});
      if(dir>0){ d(900*k,t,.05,1.9); }
      else if(dir<0){ d(1300*k,t,.05,.6); }
      else { d(800*k,t,.05,1.8); d(1100*k,t+.12,.04,1.9); d(1500*k,t+.22,.03,1.8); }
    },
    bowl(ctx,o,t,dir,k){
      const b=(f,t0,p,len)=>{ tone(ctx,o,{f,t0,peak:p,len,att:.02}); tone(ctx,o,{f:f*1.006,t0,peak:p*.8,len,att:.02}); tone(ctx,o,{f:f*2.71,t0,peak:p*.3,len:len*.6,att:.02}); tone(ctx,o,{f:f*5.15,t0,peak:p*.08,len:len*.3,att:.02}); };
      const f=(dir>0?440:dir<0?392:330)*k; b(f,t,dir===0?.04:.026,dir===0?2.2:1.1);
    },
    daf(ctx,o,t,dir,k){
      const hit=(t0,p,low)=>{ tone(ctx,o,{f:(low?95:160)*k,t0,peak:p,len:low?.28:.12,att:.002,glide:.7,glideT:.12}); hiss(ctx,o,{t0,len:.05,peak:p*.5,from:low?900:2600,to:low?500:1800,q:1.4}); };
      if(dir>0){ hit(t,.07,true); hit(t+.12,.04,false); }
      else if(dir<0){ hit(t,.05,false); hit(t+.1,.06,true); }
      else { hit(t,.07,true); hit(t+.14,.04,false); hit(t+.24,.04,false); hit(t+.36,.07,true); }
    },
    nay(ctx,o,t,dir,k){
      const blow=(f,t0,p,len)=>{ const os=ctx.createOscillator(), g=ctx.createGain(), v=ctx.createOscillator(), vg=ctx.createGain();
        os.type='sine'; os.frequency.setValueAtTime(f,t0); v.frequency.setValueAtTime(5.2,t0); vg.gain.setValueAtTime(f*.008,t0); v.connect(vg); vg.connect(os.frequency);
        g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(p,t0+.08); g.gain.exponentialRampToValueAtTime(.0001,t0+len);
        os.connect(g); g.connect(o); os.start(t0); v.start(t0); os.stop(t0+len+.05); v.stop(t0+len+.05);
        hiss(ctx,o,{t0,len:len*.8,peak:p*.25,from:f*2,to:f*2.2,q:4}); };
      const ns=dir>0?[440,523.25]:dir<0?[523.25,392]:[440,523.25,587.33];
      ns.forEach((f,i)=>blow(f*k,t+i*.16,.03,.32));
    }
  };
  // a softer, single-hit version used for ordinary button presses
  const TAP={
    chime:(c,o,t,k)=>{tone(c,o,{f:1318*k,t0:t,peak:.012,len:.12});tone(c,o,{f:1318*2.76*k,t0:t,peak:.004,len:.04});},
    wood:(c,o,t,k)=>{tone(c,o,{f:520*k,t0:t,peak:.035,len:.06,att:.002,glide:.8,glideT:.04});hiss(c,o,{t0:t,len:.015,peak:.02,from:2600,to:2000,q:2});},
    glass:(c,o,t,k)=>{tone(c,o,{f:2637*k,t0:t,peak:.009,len:.18,att:.002});tone(c,o,{f:2637*2.41*k,t0:t,peak:.003,len:.08});},
    paper:(c,o,t,k)=>{hiss(c,o,{t0:t,len:.05,peak:.03,from:2500*k,to:3800*k,q:1});},
    bubble:(c,o,t,k)=>{tone(c,o,{f:600*k,t0:t,peak:.03,len:.07,att:.003,glide:2,glideT:.05});},
    marimba:(c,o,t,k)=>{tone(c,o,{f:880*k,t0:t,peak:.028,len:.2,att:.002});tone(c,o,{f:880*3.93*k,t0:t,peak:.008,len:.04});},
    click:(c,o,t,k)=>{tone(c,o,{f:2200*k,t0:t,peak:.018,len:.015,att:.001,type:'triangle'});},
    santur:(c,o,t,k)=>{tone(c,o,{f:587*k,t0:t,peak:.02,len:.25,att:.002,type:'triangle'});tone(c,o,{f:589.5*k,t0:t,peak:.012,len:.2});},
    kalimba:(c,o,t,k)=>{tone(c,o,{f:1174*k,t0:t,peak:.022,len:.2,att:.002});tone(c,o,{f:1174*5.4*k,t0:t,peak:.004,len:.03});},
    harp:(c,o,t,k)=>{tone(c,o,{f:784*k,t0:t,peak:.02,len:.3,att:.004,type:'triangle'});},
    drop:(c,o,t,k)=>{tone(c,o,{f:1000*k,t0:t,peak:.03,len:.07,att:.002,glide:1.8,glideT:.04});},
    bowl:(c,o,t,k)=>{tone(c,o,{f:880*k,t0:t,peak:.012,len:.5,att:.01});tone(c,o,{f:885*k,t0:t,peak:.01,len:.5,att:.01});},
    daf:(c,o,t,k)=>{tone(c,o,{f:150*k,t0:t,peak:.05,len:.1,att:.002,glide:.7,glideT:.08});hiss(c,o,{t0:t,len:.03,peak:.02,from:2400,to:1800,q:1.4});},
    nay:(c,o,t,k)=>{tone(c,o,{f:660*k,t0:t,peak:.016,len:.18,att:.03});}
  };
  // breathing cues: long, very soft swells in the set's character
  function breath(ctx,o,t,set,kind){
    const base={chime:523.25,wood:261.63,glass:1046.5,paper:0,bubble:392,marimba:392,click:0,santur:293.66,kalimba:587.33,harp:392,drop:0,bowl:220,daf:0,nay:349.23}[set]??440;
    if(kind==='hold'){ return (TAP[set]||TAP.chime)(ctx,o,t,1); }
    if(!base){ hiss(ctx,o,{t0:t,len:1.1,peak:.03,from:kind==='inhale'?400:2400,to:kind==='inhale'?2400:400,q:.6}); return; }
    const f=kind==='inhale'?base:base*1.5, g=ctx.createGain(), os=ctx.createOscillator();
    os.type='sine'; os.frequency.setValueAtTime(f,t);
    os.frequency.linearRampToValueAtTime(kind==='inhale'?f*1.5:f/1.5,t+1.2);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(.02,t+.35); g.gain.exponentialRampToValueAtTime(0.0001,t+1.3);
    os.connect(g); g.connect(o); os.start(t); os.stop(t+1.35);
  }
  function play(ctx,set,kind){
    if(!ctx || ctx.state!=='running') return;
    if(!IDS.includes(set)) set='chime';
    const t=(ctx.currentTime||0)+0.005;
    const k=Math.pow(2,((Math.random()*2-1)*14)/1200);
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.setValueAtTime(set==='paper'?9000:5200,t); lp.Q.setValueAtTime(.4,t);
    const master=ctx.createGain(); master.gain.setValueAtTime(.9,t);
    lp.connect(master); master.connect(ctx.destination);
    try{
      if(kind==='tap') TAP[set](ctx,lp,t,k);
      else if(kind==='finish'){ [1,1.26,1.5].forEach((m,i)=>V[set](ctx,lp,t+i*.34,0,k*m)); }
      else if(kind==='inhale'||kind==='exhale'||kind==='hold') breath(ctx,lp,t,set,kind);
      else V[set](ctx,lp,t,kind==='next'?1:kind==='prev'?-1:0,k);
    }catch(e){}
    setTimeout(()=>{try{master.disconnect();}catch(e){}},(kind==='finish'||set==='bowl')?3600:1800);
  }
  window.PeyvasteSounds={SETS,IDS,play};
})();
