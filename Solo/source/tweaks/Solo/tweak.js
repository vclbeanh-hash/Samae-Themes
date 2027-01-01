// Solo Viet Duo – transient UIKit layout only
(function(){
'use strict';
const I=[1,0,0,1,0,0], enabled=k=>![false,0,'0','false'].includes(pref(k));
const find=n=>cls(n)?views(n):[];
const same=(a,b)=>a&&a.length===b.length&&b.every((x,i)=>Math.abs(x-a[i])<.001);
let layout=[], rings=[], timer, glass;
function option(k,d,min,max){
 const v=pref(k);return v==null||!Number.isFinite(Number(v))?d:Math.min(max,Math.max(min,Number(v)));
}
function reset(list){
 if(glass){try{glass.removeFromSuperview()}catch(e){}glass=null}
 for(const [v,t] of list.reverse())try{if(same(v.transform(),t))v.setTransform_(I)}catch(e){}
 list.length=0;
}
function move(list,v,t){list.push([v,t]);v.setTransform_(t)}
function inside(v,p){for(let a=v.superview(),i=0;a&&i<16;a=a.superview(),i++)if(a.isEqual_(p))return true;return false}
// Keep native scroll bounds and paging stride intact. Resize only individual home pages.
function pages(grid,W,H){
 const candidates=['SBRootIconListView','SBIconListView','SBHIconListView'].flatMap(find);
 return candidates.filter((v,i)=>{
  if(candidates.slice(0,i).some(a=>a.isEqual_(v))||!inside(v,grid))return false;
  const [,,w,h]=v.bounds();
  return w>=W*.88&&w<=W*1.08&&h>H*.52&&h<=H*1.05;
 }).filter((v,i,all)=>!all.some(a=>!a.isEqual_(v)&&inside(v,a)));
}
function fit(v,W,space,side){
 const [,,w,h]=v.bounds(),[ax,ay]=v.layer().anchorPoint();
 const base=Math.min((W-space-8)/W,(W-space-8)/w);
 const s=Math.min(base+10/W,base*option('gridScale',100,90,104)/100);
 const limit=Math.max(0,(1-s)*h/2-12);
 const dy=option('gridY',0,-limit,limit);
 return [s,0,0,s,-side*space/2+(1-s)*w*(.5-ax),dy+(1-s)*h*(.5-ay)];
}
let scroll=null;
function dock(){
 if(!enabled('dock'))return;
 if(layout.length){
  if(scroll&&scroll.window()&&layout.every(([v,t])=>v.window()&&same(v.transform(),t))&&layout[0][0].window().bounds()[2]<layout[0][0].window().bounds()[3]){
   const [,,W,H]=scroll.window().bounds(), current=pages(scroll,W,H);
   if(current.length&&current.every(v=>layout.some(([a])=>v.isEqual_(a))))return;
  }
  reset(layout);
 }
 for(const d of find('SBDockView')){
  if(!d.window()||d.isHidden()||!same(d.transform(),I))continue;
  const p=d.superview(),[,,W,H]=p.bounds(),[,,w,h]=d.bounds(),[x,y]=d.center();
  if(W<320||W>500||H<W*1.4||w<W*.7||h<65||h>155)continue;
  const icons=find('SBIconView').filter(v=>inside(v,d)&&!v.isHidden());
  const grid=['SBIconScrollView','SBHIconScrollView'].flatMap(find).find(v=>v.window()&&v.window().isEqual_(d.window())&&!inside(v,d)&&Math.abs(v.bounds()[2]-W)<5&&v.bounds()[3]>H*.55);
  if(!grid||icons.length!==4||![grid,...icons].every(v=>same(v.transform(),I)))continue;
  const lists=pages(grid,W,H);
  if(!lists.length||!lists.every(v=>same(v.transform(),I)))continue;
  const side=pref('edge')==='Trái'?-1:1,k=Math.min(.82,83/h),space=h*k+8;
  const target=side>0?W-space/2:space/2;
  if([true,1,'1','true'].includes(pref('glass'))){
   try{
    const effect=cls('UIBlurEffect').effectWithStyle_(2);
    glass=cls('UIVisualEffectView').alloc().initWithEffect_(effect);
    glass.setFrame_([3,3,w-6,h-6]);glass.layer().setCornerRadius_(Math.min(37,(h-6)/2));
    glass.setClipsToBounds_(true);glass.setUserInteractionEnabled_(false);
    d.insertSubview_atIndex_(glass,0);whenGone(glass,'setHidden:',1);
   }catch(e){log('Nền kính: '+e)}
  }
  scroll=grid;
  for(const v of lists)move(layout,v,fit(v,W,space,side));
  for(const v of icons)move(layout,v,[0,-1,1,0,0,0]);
  move(layout,d,[0,k,-k,0,target-x,H/2-y]);
  break;
 }
}
function clearRing(r){
 try{r.view.removeFromSuperview()}catch(e){}
 try{r.b.setHidden_(false)}catch(e){}
 restore(r);
}
// Design measurements from 34306/DuoBar (DuoBarView.m), after O.status.
// JinSB uses individual UIKit views. The 32 pt canvas is scaled by the user.
const unit=32/436;
function makeRing(b,pos){
 const p=pos.parent,[,,w,h]=b.bounds();
 if(!p||w<19||w>42||h>25||b.isHidden())return;
 const view=cls('UIView').alloc().initWithFrame_([0,0,32,32]);
 view.setUserInteractionEnabled_(false);
 const r={view,b,host:p,status:pos.status,stock:[],dots:[]};
 rings.push(r);
 const white=cls('UIColor').whiteColor();
 const scale=option('diameter',34,28,40)/32;
 view.setTransform_([scale,0,0,scale,0,0]);
 for(let i=0;i<48;i++){
  const angle=151.5+237*i/47, t=angle*Math.PI/180;
  const radius=163*unit, half=13*unit;
  const dot=cls('UIView').alloc().initWithFrame_([16+radius*Math.cos(t)-half,16+radius*Math.sin(t)-half,2*half,2*half]);
  dot.layer().setCornerRadius_(half);view.addSubview_(dot);r.dots.push({dot,angle});
 }
 const label=cls('UILabel').alloc().initWithFrame_([6,11-151*unit,20,10]);
 label.setTextAlignment_(1);label.setFont_(cls('UIFont').systemFontOfSize_weight_(92*unit,.4));label.setTextColor_(white);
 const bolt=cls('UILabel').alloc().initWithFrame_([-10,8,11,16]);
 bolt.setTextAlignment_(1);bolt.setFont_(cls('UIFont').systemFontOfSize_weight_(10,.5));bolt.setText_('⚡');bolt.setHidden_(true);
 view.addSubview_(bolt);r.bolt=bolt;
 view.addSubview_(label);r.label=label;
 view.setCenter_(pos.point);p.addSubview_(view);
 whenGone(view,'setHidden:',1);whenGone(b,'setHidden:',0);
 b.setHidden_(true);
 return r;
}
// Read only the displayed signal levels of this status bar.
function statusData(b){
 for(let a=b.superview(),i=0;a&&i<16;a=a.superview(),i++){
  if(!/StatusBar[ :;>]/.test(String(a)))continue;
  try{
   const data=a.currentData()||a.currentAggregatedData();
   if(!data)continue;
   const read=e=>!e||!e.isEnabled()?-1:e.displayValue();
   const wifi=read(data.wifiEntry()),cell=read(data.cellularEntry());
   if(Number.isFinite(wifi)&&Number.isFinite(cell))return {host:a,wifi,cell,data};
  }catch(e){}
 }
 return null;
}
function glyphs(r){
 function point(x,y,d){
  const v=cls('UIView').alloc().initWithFrame_([x-d/2,y-d/2,d,d]);
  v.layer().setCornerRadius_(d/2);v.setUserInteractionEnabled_(false);
  r.view.addSubview_(v);return v;
 }
 const fan=[];
 // Sample the two cubic Wi-Fi strokes, then taper the centre mark.
 for(const [x0,x1,x2,x3,y,h,n,min] of [[171,205,269,304,194,34,12,2],[199,220,256,277,224,21,7,1]]){
  for(let i=0;i<=n;i++){
   const t=i/n,u=1-t,x=u*u*u*x0+3*u*t*(u*x1+t*x2)+t*t*t*x3;
   fan.push([point(16+(x-237)*unit,16+(y-3*u*t*h-211)*unit,21*unit),min]);
  }
 }
 for(const [dy,d] of [[46,39],[57,26],[64,15]])fan.push([point(16,16+dy*unit,d*unit),0]);
 r.fan=fan;r.cell=[[-94,131],[-35,161],[35,161],[94,131]].map(([x,y])=>point(16+x*unit,16+y*unit,36*unit));
}
function restore(r){
 for(const v of r.stock||[])try{v.setHidden_(false)}catch(e){}
 r.stock=[];
}
function hideStock(r,state){
 const keep=[];
 function walk(parent,depth){
  if(depth>12)return;
  for(const v of parent.subviews()){
   if(v.isEqual_(r.view)||v.isEqual_(r.b))continue;
   const name=String(v).split(/[ :;]/)[0];
   const wifi=/StatusBar.*Wifi.*View/i.test(name);
   const cellular=/StatusBar.*(Cellular|Mobile).*Signal.*View/i.test(name);
   if((wifi&&state.wifi>=0)||(cellular&&state.cell>=0)){
    const owned=r.stock.some(a=>a.isEqual_(v));
    if(!owned&&(v.isHidden()||v.alpha()<.1))continue;
    const [,,w,h]=v.bounds();
    if(w<6||w>45||h>30)continue;
    if(!owned){whenGone(v,'setHidden:',0);r.stock.push(v)}
    if(!v.isHidden())v.setHidden_(true);
    keep.push(v);
   }else if(!v.isHidden())walk(v,depth+1);
  }
 }
 walk(state.host,0);
 for(const v of r.stock)if(!keep.some(a=>a.isEqual_(v)))v.setHidden_(false);
 r.stock=keep;
}
function drawSignals(r,charge){
 const state=statusData(r.b),level=Math.round(charge*100);
 let plugged=false,low=false,tint=cls('UIColor').whiteColor();
 try{const power=state.data.mainBatteryEntry(),n=power.state();plugged=n===1||n===2;low=!!power.saverModeActive()}catch(e){}
 try{low=low||!!cls('NSProcessInfo').processInfo().isLowPowerModeEnabled()}catch(e){}
 try{tint=state.host.foregroundColor()||tint}catch(e){}
 const show=enabled('number')||!state;
 const key=[level,plugged,low,show,String(tint),state&&state.wifi,state&&state.cell].join('/');
 if(key!==r.key){
  const rgb=(a,b,c)=>cls('UIColor').colorWithRed_green_blue_alpha_(a/255,b/255,c/255,1);
  const paint=plugged?rgb(52,199,89):low?rgb(255,204,0):level<=20?rgb(255,59,48):tint;
  const faint=/WhiteColorSpace 0 |RGBColorSpace 0 0 0 /.test(String(tint))?56/255:85/255;
  r.bolt.setHidden_(!plugged||!enabled('bolt'));
  r.label.setText_(String(level));r.label.setTextColor_(tint);r.label.setHidden_(!show);
  const gap=level===100?39:34;
  for(const {dot,angle} of r.dots){
   const skip=show&&Math.abs(angle-270)<gap;
   dot.setHidden_(skip);if(skip)continue;
   const filled=charge>0&&angle<=151.5+237*charge;
   dot.setBackgroundColor_(filled?paint:tint);dot.setAlpha_(filled?1:faint);
  }
  if(!r.fan)glyphs(r);
  for(const [v,min] of r.fan){
   v.setHidden_(!state||state.wifi<0);v.setBackgroundColor_(tint);v.setAlpha_(state&&state.wifi>=min?1:faint);
  }
  r.cell.forEach((v,i)=>{
   v.setHidden_(!state);v.setBackgroundColor_(tint);v.setAlpha_(state&&state.cell>i?1:faint);
  });
  r.key=key;
 }
 if(state){try{hideStock(r,state)}catch(e){restore(r)}}else restore(r);
}
function anchor(b){
 const p=b.superview();
 if(!p)return null;
 let status=null;
 for(let a=p,i=0;a&&i<16;a=a.superview(),i++){
  if(/StatusBar[ :;>]/.test(String(a))){status=a;break}
 }
 if(!status)return null;
 let parent=p;
 try{
  const front=status.foregroundView();
  if(front&&inside(b,front))parent=front;
 }catch(e){}
 const point=parent.isEqual_(p)?b.center():p.convertPoint_toView_(b.center(),parent);
 if(!point||!point.every(Number.isFinite))return null;
 return {parent,point,status};
}
function bar(extra){
 if(!enabled('bar'))return;
 for(const r of rings.slice()){
  let keep=false;
  try{keep=r.b.window()&&r.b.superview()&&r.view.superview()&&inside(r.b,r.host)&&r.view.superview().isEqual_(r.host)}catch(e){}
  if(!keep){clearRing(r);rings.splice(rings.indexOf(r),1)}
 }
 const items=find('_UIBatteryView').slice();
 // During transitions the new status bar may not be in the window list yet.
 if(extra&&extra.window()){
  function collect(parent,n){
   if(n>10)return;
   for(const v of parent.subviews()){
    if(rings.some(r=>r.view.isEqual_(v)))continue;
    if(/BatteryView[ :;>]/.test(String(v))){
     if(!items.some(x=>x.isEqual_(v)))items.push(v);
    }else if(!v.isHidden())collect(v,n+1);
   }
  }
  try{collect(extra,0)}catch(e){}
 }
 for(const r of rings)if(!items.some(b=>r.b.isEqual_(b)))items.push(r.b);
 for(const b of items){
  let r=rings.find(t=>t.b.isEqual_(b));
  try{
   if(!b.window()||b.window().bounds()[2]>500)continue;
   const pos=anchor(b);
   if(!pos)continue;
   const charge=b.chargePercent();
   if(!Number.isFinite(charge)||charge<0||charge>1)continue;
   if(r&&!r.host.isEqual_(pos.parent)){
    clearRing(r);rings.splice(rings.indexOf(r),1);r=null;
   }
   if(!r){
    if(b.isHidden())continue;
    const previous=rings.find(t=>t.status.isEqual_(pos.status));
    if(previous){clearRing(previous);rings.splice(rings.indexOf(previous),1)}
    r=makeRing(b,pos);
   }
   if(!r)continue;
   if(!same(r.view.center(),pos.point))r.view.setCenter_(pos.point);
   if(r.view.isHidden())r.view.setHidden_(false);
   if(!b.isHidden())b.setHidden_(true);
   drawSignals(r,charge);
   const siblings=r.host.subviews();
   if(siblings.length&&!siblings[siblings.length-1].isEqual_(r.view))r.host.bringSubviewToFront_(r.view);
  }catch(e){
   const failed=r||rings.find(t=>t.b.isEqual_(b));
   if(failed){clearRing(failed);rings.splice(rings.indexOf(failed),1)}
   log('DuoBar: '+e);
  }
 }
}
function run(){
 try{dock()}catch(e){reset(layout);log('Dock: '+e)}
 try{bar()}catch(e){rings.forEach(clearRing);rings=[];log('DuoBar: '+e)}
}
let active=true;
function start(on){
 active=!!on;if(timer){timer();timer=null}
 reset(layout);rings.forEach(clearRing);rings=[];
 if(active){run();timer=every(3,run)}
}
// Let UIKit finish laying out its active status bar before updating the ring.
let pending=false,latest=null;
if(typeof hook==='function'&&cls('STUIStatusBar'))try{
 hook('STUIStatusBar','layoutSubviews',(status,original)=>{
  original();
  if(!active||!enabled('bar'))return;
  latest=status;
  if(pending)return;
  pending=true;
  after(.15,()=>{
   const current=latest;latest=null;
   try{if(active)bar(current)}catch(e){log('DuoBar: '+e)}finally{pending=false}
  });
 });
}catch(e){log('DuoBar: '+e)}
onPrefs(()=>start(active));onSwitch(start);start(true);
})();
