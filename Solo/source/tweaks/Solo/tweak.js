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
let scroll=null,scrollSpace=0,scrollSide=1;
function selectedSide(){
 const value=String(pref('edge')||'').trim().normalize('NFC').toLowerCase();
 return value==='trái'||value==='trai'||value==='left'||value==='1'?-1:1;
}
function changeSide(side){
 if(scrollSide===side)return;
 const dockEntry=layout.find(([,t])=>t[1]>0&&t[2]<0);
 if(!dockEntry)return;
 const d=dockEntry[0],W=d.superview().bounds()[2];
 const tx=(side>0?W-scrollSpace/2:scrollSpace/2)-d.center()[0];
 const edits=[];
 for(const entry of layout){
  const [v,t]=entry;
  if(entry===dockEntry){
   const next=t.slice();next[4]=tx;edits.push([entry,next]);
  }else if(t[0]>0&&t[3]>0){
   edits.push([entry,fit(v,W,scrollSpace,side)]);
  }
 }
 undoFolder();
 for(const [entry,t] of edits){entry[0].setTransform_(t);entry[1]=t}
 scrollSide=side;
}
function dock(){
 if(!enabled('dock'))return;
 if(layout.length){
  try{if(scroll&&scroll.window()&&(scroll.isDragging()||scroll.isDecelerating()))return}catch(e){}
  if(scroll&&scroll.window()&&layout.every(([v,t])=>v.window()&&same(v.transform(),t))&&layout[0][0].window().bounds()[2]<layout[0][0].window().bounds()[3]){
   changeSide(selectedSide());
   const [,,W,H]=scroll.window().bounds(), current=pages(scroll,W,H);
   if(current.length){
    const added=current.filter(v=>!layout.some(([a])=>v.isEqual_(a)));
    if(!added.length)return;
    if(added.every(v=>same(v.transform(),I))){
     for(const v of added)move(layout,v,fit(v,W,scrollSpace,scrollSide));
     return;
    }
   }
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
  const side=selectedSide(),k=Math.min(.82,83/h),space=h*k+8;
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
  scroll=grid;scrollSpace=space;scrollSide=side;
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
function drawSignals(r,charge,full){
 const state=statusData(r.b),level=Math.round(charge*100);
 let plugged=false,low=false,tint=cls('UIColor').whiteColor();
 try{const power=state.data.mainBatteryEntry(),n=power.state();plugged=n===1||n===2;low=!!power.saverModeActive()}catch(e){}
 try{low=low||!!cls('NSProcessInfo').processInfo().isLowPowerModeEnabled()}catch(e){}
 try{tint=state.host.foregroundColor()||tint}catch(e){}
 const show=enabled('number')||!state,shade=String(tint);
 const faint=/WhiteColorSpace 0 |RGBColorSpace 0 0 0 /.test(shade)?56/255:85/255;
 const green=[true,1,'1','true'].includes(pref('green'));
 const mode=plugged?'green':low?'yellow':level<=20?'red':green?'green':'normal';
 const gap=show?(level===100?39:34):0;
 const bolt=plugged&&enabled('bolt');
 if(r.boltOn!==bolt){r.bolt.setHidden_(!bolt);r.boltOn=bolt}
 if(r.level!==level)r.label.setText_(String(level));
 if(r.shade!==shade)r.label.setTextColor_(tint);
 if(r.show!==show)r.label.setHidden_(!show);
 const recolor=r.shade!==shade||r.mode!==mode;
 if(recolor||r.level!==level||r.gap!==gap){
  const rgb=(a,b,c)=>cls('UIColor').colorWithRed_green_blue_alpha_(a/255,b/255,c/255,1);
  const paint=mode==='green'?rgb(52,199,89):mode==='yellow'?rgb(255,204,0):mode==='red'?rgb(255,59,48):tint;
  for(const part of r.dots){
   const {dot,angle}=part,skip=Math.abs(angle-270)<gap;
   if(part.skip!==skip){dot.setHidden_(skip);part.skip=skip}
   const filled=level>0&&angle<=151.5+237*level/100;
   if(!skip&&(recolor||filled!==part.filled)){
    dot.setBackgroundColor_(filled?paint:tint);dot.setAlpha_(filled?1:faint);
   }
   part.filled=skip?null:filled;
  }
 }
 if(!r.fan)glyphs(r);
 const wifi=state?state.wifi:-1,cell=state?state.cell:-1;
 if(r.wifi!==wifi||r.shade!==shade)for(const [v,min] of r.fan){
  if(r.wifi===undefined||(r.wifi<0)!==(wifi<0))v.setHidden_(wifi<0);
  if(r.shade!==shade)v.setBackgroundColor_(tint);
  if(r.shade!==shade||(r.wifi>=min)!==(wifi>=min))v.setAlpha_(wifi>=min?1:faint);
 }
 if(r.cellBars!==cell||r.shade!==shade||r.hasData!==!!state)r.cell.forEach((v,i)=>{
  if(r.hasData!==!!state)v.setHidden_(!state);
  if(r.shade!==shade)v.setBackgroundColor_(tint);
  if(r.shade!==shade||(r.cellBars>i)!==(cell>i))v.setAlpha_(cell>i?1:faint);
 });
 const refresh=full||r.hasData!==!!state||(r.wifi<0)!==(wifi<0)||(r.cellBars<0)!==(cell<0);
 Object.assign(r,{level,shade,mode,gap,show,wifi,cellBars:cell,hasData:!!state});
 if(!state){if(r.stock.length)restore(r);return}
 try{
  if(refresh||!r.stock.length||r.stock.some(v=>!v.window()||!inside(v,state.host)))hideStock(r,state);
  else for(const v of r.stock)if(!v.isHidden())v.setHidden_(true);
 }catch(e){restore(r)}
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
function bar(extra,full=false){
 if(!enabled('bar'))return;
 for(const r of rings.slice()){
  let keep=false;
  try{keep=r.b.window()&&r.b.superview()&&r.view.superview()&&inside(r.b,r.host)&&r.view.superview().isEqual_(r.host)}catch(e){}
  if(!keep){clearRing(r);rings.splice(rings.indexOf(r),1)}
 }
 const items=full||(!extra&&!rings.length)?find('_UIBatteryView').slice():[];
 // During transitions the new status bar may not be in the window list yet.
 if(extra&&extra.window()&&!rings.some(r=>r.status.isEqual_(extra))){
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
 for(const r of rings)if((!extra||r.status.isEqual_(extra))&&!items.some(b=>r.b.isEqual_(b)))items.push(r.b);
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
   drawSignals(r,charge,full);
   const siblings=r.host.subviews();
   if(siblings.length&&!siblings[siblings.length-1].isEqual_(r.view))r.host.bringSubviewToFront_(r.view);
  }catch(e){
   const failed=r||rings.find(t=>t.b.isEqual_(b));
   if(failed){clearRing(failed);rings.splice(rings.indexOf(failed),1)}
   log('DuoBar: '+e);
  }
 }
}
// Keep the folder adjustment separate from Dock and icon page transforms.
let folderHooked=false,centered=null,folderPending=false,folderTicket=0,folderTarget=null;
const folderTypes=['SBFloatyFolderView','SBHFloatyFolderView'];
function undoFolder(){
 const old=centered;centered=null;
 if(old)try{if(same(old.v.transform(),old.t))old.v.setTransform_(I)}catch(e){}
}
function readyFolder(){
 return active&&layout.length&&enabled('dock')&&enabled('centerFolder');
}
function alignFolder(v){
 if(!readyFolder()||!v||!v.window()||v.isHidden()||v.alpha()<.1){
  if(centered&&(!v||centered.v.isEqual_(v)))undoFolder();
  return;
 }
 const win=v.window(),parent=v.superview(),[x,,width,height]=win.bounds();
 if(!parent||width>=height||width>500||width<300){undoFolder();return}
 if(centered&&!centered.v.isEqual_(v))undoFolder();
 const transform=v.transform();
 if(centered&&!same(transform,centered.t))centered=null;
 if(!centered&&!same(transform,I))return;
 const [l,t,w,h]=v.bounds();
 if(w<width*.52||h<height*.22)return;
 // A fullscreen folder may contain a narrower panel. Measure its fixed viewport,
 // never a moving page, individual icon or text label.
 let panel=v;
 if(w>width*.91){
  const children=v.subviews();
  const candidate=children.find(c=>{
   const [,,cw,ch]=c.bounds();
   return !c.isHidden()&&cw>=width*.55&&cw<=width*.9&&ch>=height*.25&&ch<=height*.78;
  });
  if(candidate)panel=candidate;
 }
 const [px,py,pw,ph]=panel.bounds();
 const mid=panel.convertPoint_toView_([px+pw/2,py+ph/2],win);
 if(!mid||!mid.every(Number.isFinite))return;
 const delta=x+width/2-mid[0];
 if(Math.abs(delta)<.6)return;
 const a=win.convertPoint_toView_(mid,parent);
 const b=win.convertPoint_toView_([x+width/2,mid[1]],parent);
 const dx=transform[4]+b[0]-a[0];
 if(!Number.isFinite(dx)||Math.abs(dx)>width*.23||Math.abs(b[1]-a[1])>1)return;
 if(Math.abs(dx)<.6){undoFolder();return}
 const next=[1,0,0,1,dx,0];
 v.setTransform_(next);centered={v,t:next};
}
function queueFolder(v){
 if(!readyFolder())return;
 folderTarget=v;
 if(folderPending)return;
 folderPending=true;
 const ticket=folderTicket;
 after(.08,()=>{
  if(ticket!==folderTicket)return;
  const target=folderTarget;folderTarget=null;
  try{alignFolder(target)}catch(e){undoFolder();log('Thư mục: '+e)}
  finally{folderPending=false}
 });
}
function checkFolder(){
 if(!readyFolder()){undoFolder();return}
 if(centered&&(!centered.v.window()||centered.v.isHidden()))undoFolder();
 if(!centered&&!folderPending&&(!folderHooked||ticks===0)){
  for(const name of folderTypes){
   const v=find(name).find(f=>f.window()&&!f.isHidden()&&f.alpha()>.1);
   if(v){queueFolder(v);break}
  }
 }
}
if(typeof hook==='function')for(const name of folderTypes){
 if(!cls(name))continue;
 try{
  hook(name,'layoutSubviews',(v,original)=>{original();queueFolder(v)});
  folderHooked=true;
  hook(name,'didMoveToWindow',(v,original)=>{
   original();
   if(v.window())queueFolder(v);
   else{
    if(folderTarget&&folderTarget.isEqual_(v)){folderTarget=null;folderTicket++;folderPending=false}
    if(centered&&centered.v.isEqual_(v))undoFolder();
   }
  });
  break;
 }catch(e){log('Thư mục: '+e)}
}

let ticks=0;
function run(){
 try{dock()}catch(e){reset(layout);log('Dock: '+e)}
 try{checkFolder()}catch(e){undoFolder();log('Thư mục: '+e)}
 try{bar(null,ticks++%4===0)}catch(e){rings.forEach(clearRing);rings=[];log('DuoBar: '+e)}
}
let active=true,generation=0,dockPrefs;
function start(on){
 active=!!on;generation++;folderTicket++;folderPending=false;folderTarget=null;
 if(!active||!enabled('centerFolder')||!enabled('dock'))undoFolder();
 pending=false;latest=null;if(timer){timer();timer=null}
 const next=['dock','glass','gridScale','gridY'].map(k=>String(pref(k))).join('/');
 if(!active||next!==dockPrefs){undoFolder();reset(layout);scroll=null}
 dockPrefs=next;
 if(!active||!enabled('bar')){rings.forEach(clearRing);rings=[]}
 else{
  const k=option('diameter',34,28,40)/32;
  for(const r of rings)try{if(!same(r.view.transform(),[k,0,0,k,0,0]))r.view.setTransform_([k,0,0,k,0,0])}catch(e){}
 }
 ticks=0;
 if(active&&(enabled('bar')||enabled('dock'))){run();timer=every(3,run)}
}
// Let UIKit finish laying out its active status bar before updating the ring.
let pending=false,latest=null;
if(typeof hook==='function'&&cls('STUIStatusBar'))try{
 hook('STUIStatusBar','layoutSubviews',(status,original)=>{
  original();
  if(!active||!enabled('bar'))return;
  latest=status;
  if(pending)return;
  pending=true;const token=generation;
  after(.15,()=>{
   if(token!==generation)return;
   const current=latest;latest=null;
   try{if(active)bar(current)}catch(e){log('DuoBar: '+e)}finally{pending=false}
  });
 });
}catch(e){log('DuoBar: '+e)}
onPrefs(()=>{
 start(active);
 const token=generation;
 if(active&&enabled('dock')&&scrollSide!==selectedSide())after(.45,()=>{
  if(active&&token===generation&&enabled('dock')&&(!layout.length||scrollSide!==selectedSide())){
   try{dock()}catch(e){reset(layout);log('Dock: '+e)}
  }
 });
});onSwitch(start);start(true);
})();
