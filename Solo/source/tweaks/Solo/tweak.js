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
function makeRing(b){
 const p=b.superview(),[,,w,h]=b.bounds();
 if(!p||w<19||w>42||h>25||p.clipsToBounds()||b.isHidden())return;
 const view=cls('UIView').alloc().initWithFrame_([0,0,32,32]);
 view.setUserInteractionEnabled_(false);
 const r={view,b,stock:[],dots:[]};
 rings.push(r);
 const white=cls('UIColor').whiteColor();
 // Two mirrored arcs, open at the number and at the cellular dots.
 const scale=option('diameter',34,28,40)/32;
 view.setTransform_([scale,0,0,scale,0,0]);
 for(const side of [-1,1])for(let i=0;i<24;i++){
  const a=(120-79*i/23)*Math.PI/180;
  const dot=cls('UIView').alloc().initWithFrame_([14.85+side*14*Math.sin(a),14.85-14*Math.cos(a),2.3,2.3]);
  dot.layer().setCornerRadius_(1.15);view.addSubview_(dot);r.dots.push(dot);
 }
 const label=cls('UILabel').alloc().initWithFrame_([6,0,20,10]);
 label.setTextAlignment_(1);label.setFont_(cls('UIFont').systemFontOfSize_weight_(7.6,.5));label.setTextColor_(white);
 const bolt=cls('UILabel').alloc().initWithFrame_([-10,8,11,16]);
 bolt.setTextAlignment_(1);bolt.setFont_(cls('UIFont').systemFontOfSize_weight_(10,.5));bolt.setText_('⚡');bolt.setHidden_(true);
 view.addSubview_(bolt);r.bolt=bolt;
 view.addSubview_(label);r.label=label;
 view.setCenter_(b.center());p.addSubview_(view);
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
 for(const [radius,n,threshold] of [[8.6,12,2],[5.1,7,1]]){
  for(let j=0;j<=n;j++){
   const angle=1.52*(j/n-.5);
   fan.push([point(16+radius*Math.sin(angle),20-radius*Math.cos(angle),1.95),threshold]);
  }
 }
 fan.push([point(16,19.6,2.9),0]);
 r.fan=fan;r.cell=[-7.2,-2.4,2.4,7.2].map(x=>point(16+x,29.3-.044*x*x,2.95));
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
function drawSignals(r){
 const state=statusData(r.b);
 let charging=false;
 try{charging=!!state&&state.data.mainBatteryEntry().state()===1}catch(e){}
 r.bolt.setHidden_(!charging||!enabled('bolt'));
 if(!state||(state.wifi<0&&state.cell<0)){
  restore(r);
  if(r.fan){for(const [v] of r.fan)v.setHidden_(true);for(const v of r.cell)v.setHidden_(true)}
  r.label.setHidden_(false);return;
 }
 if(!r.fan)glyphs(r);
 let tint=cls('UIColor').whiteColor();
 try{tint=state.host.foregroundColor()||tint}catch(e){}
 r.label.setTextColor_(tint);
 r.label.setHidden_(!enabled('number'));
 for(const [v,min] of r.fan){
  v.setHidden_(state.wifi<0);v.setBackgroundColor_(tint);v.setAlpha_(state.wifi>=min?1:.25);
 }
 r.cell.forEach((v,i)=>{
  v.setHidden_(state.cell<0);v.setBackgroundColor_(tint);v.setAlpha_(state.cell>i?1:.25);
  const x=(i-1.5)*4.8;
  v.setCenter_([16+x,29.3-.044*x*x]);
 });
 try{hideStock(r,state)}catch(e){restore(r)}
}
function bar(){
 if(!enabled('bar'))return;
 for(const r of rings.slice())if(!r.b.window()||!r.view.superview()||!r.view.superview().isEqual_(r.b.superview())){
  clearRing(r);rings.splice(rings.indexOf(r),1);
 }
 for(const b of find('_UIBatteryView')){
  if(!b.window()||b.window().bounds()[2]>500)continue;
  let a=b.superview(),ok=false;
  for(let i=0;a&&i<12;i++,a=a.superview())if(String(a).includes('StatusBar')){ok=true;break}
  if(!ok)continue;
  const charge=b.chargePercent();
  if(typeof charge!=='number'||charge<0||charge>1)continue;
  const r=rings.find(t=>t.b.isEqual_(b))||makeRing(b);
  if(!r)continue;
  if(!same(r.view.center(),b.center()))r.view.setCenter_(b.center());
  drawSignals(r);
  const level=Math.round(charge*100);
  if(level===r.level)continue;
  r.level=level;r.label.setText_(String(level));
  const color=cls('UIColor').colorWithRed_green_blue_alpha_(level<=20?1:.14,level<=20?.26:.82,level<=20?.22:.32,1);
  r.dots.forEach((v,i)=>{v.setBackgroundColor_(color);v.setAlpha_((i%24)<Math.round(charge*24)?1:.22)});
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
onPrefs(()=>start(active));onSwitch(start);start(true);
})();
