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
 removeEdge();resetCorner();pageStart=null;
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
// Read the standalone panel on the same Home Screen. Never remove another package's view.
let externalHeight=0,appliedHeight=0;
function standaloneHeight(){
 if(!enabled('dock'))return 0;
 function measure(host){
  const panel=host&&host.viewWithTag_(7310339);
  if(!panel||panel.isHidden()||!panel.superview()||!panel.window())return 0;
  const h=Number(panel.bounds()[3]);
  return h>=40&&h<=160?Math.round(h):0;
 }
 const current=getSafe(()=>measure(rootHost),0);
 if(current)return current;
 for(const host of views('SBRootFolderView')){
  const h=getSafe(()=>measure(host),0);
  if(h){rootHost=host;return h}
 }
 return 0;
}
function fit(v,W,space,side){
 const [,,w,h]=v.bounds(),[ax,ay]=v.layer().anchorPoint();
 const base=Math.min((W-space-8)/W,(W-space-8)/w);
 const s=Math.min(base+10/W,base*option('gridScale',100,90,104)/100);
 const limit=Math.max(0,(1-s)*h/2-12);
 // A 120 pt card needs 48 pt at 104% on a 430 pt display. Do not add the manual offset twice.
 const dy=externalHeight?Math.min(limit,Math.max(0,externalHeight-72,option('gridY',0,-60,60))):enabled('carousel')?Math.min(limit,Math.max(44,Math.min(52,limit)+option('gridY',0,-60,60))):option('gridY',0,-limit,limit);
 return [s,0,0,s,-side*space/2+(1-s)*w*(.5-ax),dy+(1-s)*h*(.5-ay)];
}
let scroll=null,scrollSpace=0,scrollSide=1;
function selectedSide(){
 const value=String(pref('edge')||'').trim().normalize('NFC').toLowerCase();
 return value==='trái'||value==='trai'||value==='left'||value==='1'?-1:1;
}
function changeSide(side){
 if(scrollSide===side&&appliedHeight===externalHeight)return;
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
 scrollSide=side;appliedHeight=externalHeight;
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
  scroll=grid;scrollSpace=space;scrollSide=side;appliedHeight=externalHeight;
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

// Home-screen presentation only. Native layer animations end at the model position.
let edgeHandle=null,corner=null,swipeTarget=null,swipeReady=false;
let pageStart=null,lastBounce=0,lastReveal=0;
const dockItem=()=>layout.find(([,t])=>t[1]>0&&t[2]<0);
function motionAllowed(){
 if(!enabled('motion'))return false;
 try{if(cls('NSProcessInfo').processInfo().isLowPowerModeEnabled())return false}catch(e){}
 return true;
}
function animate(v,key,values,duration,id){
 const a=cls('CAKeyframeAnimation').animationWithKeyPath_(key);
 a.setValues_(values);a.setDuration_(duration);a.setAdditive_(true);
 v.layer().addAnimation_forKey_(a,'vn.solo.'+id);
}
function listen(name,method,handler){
 if(typeof hook!=='function'||!cls(name))return false;
 try{
  hook(name,method,(v,original,...args)=>{
   const result=original(...args);
   if(active)try{handler(v,...args)}catch(e){log('Solo '+method+' '+e)}
   return result;
  });return true;
 }catch(e){return false}
}
function pageBegin(v,grid){
 if(scroll&&grid&&grid.isEqual_(scroll))pageStart=grid.contentOffset()[0];
}
function pageEnd(v,grid){
 if(!grid||!scroll||!grid.isEqual_(scroll)||centered)return;
 const start=pageStart;pageStart=null;
 const n=option('bounceSize',6,0,14),now=Date.now();
 if(!n||start===null||now-lastBounce<200||!motionAllowed())return;
 const dx=grid.contentOffset()[0]-start;
 if(Math.abs(dx)<grid.bounds()[2]*.18)return;
 lastBounce=now;
 const delta=dx>0?-n:n;
 animate(grid,'transform.translation.x',[0,delta,delta*.46,-delta*.22,0],.24,'page');
}
for(const name of ['SBFolderView','SBRootFolderView']){
 listen(name,'scrollViewWillBeginDragging:',pageBegin);
 listen(name,'scrollViewDidEndDecelerating:',pageEnd);
 listen(name,'scrollViewDidEndDragging:willDecelerate:',(v,g,decel)=>{if(!decel)pageEnd(v,g)});
}
// Animate only the visible Home Screen, after the system cover sheet disappears.
listen('CSCoverSheetViewController','viewDidDisappear:',()=>{
 if(!enabled('reveal')||!scroll||!scroll.window()||centered||!motionAllowed())return;
 const now=Date.now();if(now-lastReveal<600)return;
 lastReveal=now;
 const speed=option('revealTime',36,20,60)/100;
 animate(scroll,'transform.translation.y',[16,8,2,-1,0],speed,'reveal');
 animate(scroll,'opacity',[-.28,-.09,0],speed*.8,'fade');
});
function removeEdge(){
 const h=edgeHandle;edgeHandle=null;
 if(!h)return;
 try{if(h.away&&h.d.isHidden())h.d.setHidden_(false)}catch(e){}
 try{h.pad.removeFromSuperview()}catch(e){}
}
function flipDock(){
 const h=edgeHandle;
 if(!h||!h.pad.window()||!h.d.window()||centered||!enabled('edgeSwipe'))return;
 if(!h.away&&h.d.isHidden())return;

 h.away=!h.away;h.d.setHidden_(h.away);
 h.line.setAlpha_(h.away?.95:.45);
 if(!h.away&&motionAllowed())try{
  animate(h.d,'opacity',[-1,0],.17,'dockFade');
 }catch(e){}
}
// Use a dedicated, unattached control as the gesture's target. All other
// refresh controls always retain their system action.
if(typeof hook==='function'&&cls('UIRefreshControl')&&cls('UISwipeGestureRecognizer')){
 try{
  swipeTarget=cls('UIRefreshControl').alloc().init();
  if(swipeTarget){
   hook('UIRefreshControl','beginRefreshing',(v,original)=>{
    const index=deck?deck.actions.findIndex(t=>t&&v.isEqual_(t)):-1;
    if(index>=0){if(active)getSafe(()=>transport(index));return}
    if(!v.isEqual_(swipeTarget))return original();
    if(active)try{flipDock()}catch(e){removeEdge()}
   });swipeReady=true;
  }
 }catch(e){swipeReady=false}
}
function updateEdge(){
 const item=dockItem();
 if(!item||!swipeReady||!enabled('edgeSwipe')){removeEdge();return}
 const d=item[0],host=d.superview();
 if(!host||!d.window()){removeEdge();return}
 const [,,w,h]=host.bounds();
 if(edgeHandle&&edgeHandle.d.isEqual_(d)&&edgeHandle.side===scrollSide&&edgeHandle.pad.window()&&edgeHandle.pad.superview().isEqual_(host))return;
 removeEdge();
 const pad=cls('UIView').alloc().initWithFrame_([scrollSide>0?w-26:0,Math.min(h-128,h/2+d.bounds()[2]*item[1][1]/2+10),26,88]);
 const line=cls('UIView').alloc().initWithFrame_([scrollSide>0?17:5,21,4,46]);
 line.layer().setCornerRadius_(2);line.setBackgroundColor_(cls('UIColor').whiteColor());line.setAlpha_(.45);
 pad.addSubview_(line);
 for(const direction of [4,8]){
  const gesture=cls('UISwipeGestureRecognizer').alloc().initWithTarget_action_(swipeTarget,'beginRefreshing');
  gesture.setDirection_(direction);pad.addGestureRecognizer_(gesture);
 }
 edgeHandle={d,pad,line,side:scrollSide,away:false,old:1};
 whenGone(pad,'setHidden:',1);whenGone(d,'setHidden:',0);
 host.addSubview_(pad);
}
function resetCorner(){
 if(!corner)return;
 try{if(same(corner.v.transform(),corner.t))corner.v.setTransform_(I)}catch(e){}
 corner=null;
}
function updateCorner(){
 if(!corner&&ticks%4!==0)return;
 if(!enabled('cornerSearch')||!layout.length){resetCorner();return}
 if(corner&&corner.v.window()&&corner.side===scrollSide&&same(corner.v.transform(),corner.t))return;
 resetCorner();
 for(const name of ['SBIconListPageControl','SBHSearchPillView','SBSearchPillView']){
  for(const v of find(name)){
   const win=v.window(),p=v.superview();
   if(!p||!win||!scroll||!win.isEqual_(scroll.window())||v.isHidden()||!same(v.transform(),I))continue;
   const [,,W,H]=win.bounds(),[,,w,h]=v.bounds();
   if(w<38||w>W*.48||h<16||h>80||W>=H)continue;
   const at=p.convertPoint_toView_(v.center(),win);
   if(!at||at[1]<H*.62)continue;
   const target=win.convertPoint_toView_([scrollSide>0?18+w/2:W-18-w/2,H-70],p);
   const [x,y,pw,ph]=p.bounds();
   if(target[0]<x+w/2||target[0]>x+pw-w/2||target[1]<y+h/2||target[1]>y+ph-h/2)continue;
   const t=[1,0,0,1,target[0]-v.center()[0],target[1]-v.center()[1]];
   if(!t.every(Number.isFinite))continue;
   v.setTransform_(t);corner={v,t,side:scrollSide};return;
  }
 }
}

// Four local Home Screen pages. No network requests or saved listening history.
let deck=null,rootHost=null;
const getSafe=(fn,fallback=null)=>{try{const v=fn();return v==null?fallback:v}catch(e){return fallback}};
const two=n=>String(n).padStart(2,'0');
const weekdays=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
function greeting(h){return h<5?'Chúc ngủ ngon':h<11?'Chào buổi sáng':h<14?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối'}
function dropDeck(){
 if(deck)try{deck.panel.removeFromSuperview()}catch(e){}
 deck=null;
}
function player(){return getSafe(()=>cls('SBMediaController').sharedInstance())}
function transport(index){
 const m=player();if(!m)return;
 const list=index===1?[['togglePlayPauseForEventSource:',0],['togglePlayPause']]:
 [['changeTrack:eventSource:',index-1,0],['changeTrack:',index-1]];
 for(const [name,...args] of list){
  if(!getSafe(()=>m.respondsToSelector_(name)))continue;
  m.call(name,...args);
  const old=deck;
  after(.4,()=>{if(old&&old===deck&&active)getSafe(()=>updateMedia(old,new Date()))});
  return;
 }
}
function component(name,parent,rect){
 const v=cls(name).alloc().initWithFrame_(rect);
 if(parent)parent.addSubview_(v);return v;
}
function buildDeck(host,W,H,side){
 const w=Math.floor(W*.735),h=Math.min(124,Math.max(90,Math.round(H*.132)));
 const top=Math.min(65,Math.max(45,Number(getSafe(()=>host.safeAreaInsets()[0],0))|| (H>=852?59:44)))+6;
 const inset=Math.round(W*.04);
 const panel=component('UIView',null,[side>0?inset:W-inset-w,top,w,h]);
 const s={host,W,H,side,panel,actions:[],cities:[],days:[],lastWeather:0};
 const color=(r,g,b,a=1)=>cls('UIColor').colorWithRed_green_blue_alpha_(r,g,b,a);
 const white=cls('UIColor').whiteColor(),dim=color(.77,.82,.89),ice=color(.56,.86,1);
 panel.layer().setCornerRadius_(22);panel.setClipsToBounds_(true);
 panel.setBackgroundColor_(color(.07,.08,.105,.89));
 const pager=component('UIScrollView',panel,[0,0,w,h]);s.pager=pager;
 pager.setPagingEnabled_(true);pager.setShowsHorizontalScrollIndicator_(false);
 pager.setContentInsetAdjustmentBehavior_(2);pager.setContentSize_([w*4,h]);pager.setDirectionalLockEnabled_(true);
 const [music,clock,sky,week]=[0,1,2,3].map(i=>component('UIView',pager,[w*i,0,w,h]));
 function label(p,x,y,width,height,text,size,weight=.3,fg=white,align=1){
  const v=component('UILabel',p,[x,y,width,height]);v.setText_(text);v.setTextColor_(fg);v.setTextAlignment_(align);
  v.setFont_(cls('UIFont').systemFontOfSize_weight_(size,weight));v.setAdjustsFontSizeToFitWidth_(true);v.setMinimumScaleFactor_(.58);return v;
 }
 const art=Math.min(86,h-34,Math.floor(w*.29)),col=art+27;
 s.note=label(music,14,(h-12-art)/2,art,art,'♫',32,.35,ice);
 s.note.setBackgroundColor_(color(.13,.23,.35));s.note.layer().setCornerRadius_(15);s.note.setClipsToBounds_(true);
 s.cover=component('UIImageView',music,[14,(h-12-art)/2,art,art]);
 s.cover.setContentMode_(2);s.cover.setClipsToBounds_(true);s.cover.layer().setCornerRadius_(15);
 s.title=label(music,col,7,w-col-12,24,greeting(new Date().getHours()),17,.55,white,0);
 s.subtitle=label(music,col,29,w-col-12,16,'',12,.15,dim,0);
 const width=(w-col-10)/3;
 for(let i=0;i<3;i++){
  try{
  const btn=component('UIButton',music,[col+width*i,h-54,width,42]);
  const target=cls('UIRefreshControl').alloc().init();s.actions[i]=target;
  btn.setTintColor_(white);btn.setAccessibilityLabel_(['Bài trước','Phát hoặc tạm dừng','Bài sau'][i]);
  btn.setImage_forState_(cls('UIImage').systemImageNamed_(['backward.fill','play.fill','forward.fill'][i]),0);
  if(swipeReady)btn.addTarget_action_forControlEvents_(target,'beginRefreshing',64);
  if(i===1)s.toggle=btn;
  }catch(e){s.actions[i]=null;log('Solo 0.3.5 • nút '+i+' '+e)}
 }
 const cities=[['Cupertino','America/Los_Angeles'],['Tokyo','Asia/Tokyo'],['Sydney','Australia/Sydney'],['Paris','Europe/Paris']];
 const slot=(w-18)/4,diam=Math.min(47,slot-9,h-55);
 cities.forEach(([name,zone],i)=>{
  const x=9+i*slot;
  const face=component('UIView',clock,[x+(slot-diam)/2,(h-diam-43)/2,diam,diam]);
  face.layer().setCornerRadius_(diam/2);
  const marks=[];
  for(let n=0;n<12;n++){
   const a=n*Math.PI/6,rad=diam*.398,d=n%3?1.1:2.3;
   const dot=component('UIView',face,[diam/2+Math.sin(a)*rad-d/2,diam/2-Math.cos(a)*rad-d/2,d,d]);
   dot.layer().setCornerRadius_(d/2);marks.push(dot);
  }
  const hands=[.25,.36].map((part,j)=>{
   const length=diam*part,thick=j?1.3:2;
   const shaft=component('UIView',face,[0,0,diam,diam]);
   const arm=component('UIView',shaft,[(diam-thick)/2,diam/2-length,thick,length+1]);
   arm.layer().setCornerRadius_(thick/2);return {shaft,arm};
  });
  const pin=component('UIView',face,[diam/2-1.6,diam/2-1.6,3.2,3.2]);pin.layer().setCornerRadius_(1.6);pin.setBackgroundColor_(color(1,.6,.12));
  const y=(h+diam-43)/2+2;
  label(clock,x,y,slot,14,name,10,.35);
  const sub=label(clock,x,y+14,slot,13,'',10,.15,dim);
  s.cities.push({zone,face,marks,hands,sub,white,ink:color(.11,.12,.16)});
 });
 label(sky,14,8,w-28,18,'THỜI TIẾT',11,.5,ice);
 s.temp=label(sky,14,26,w-28,h-61,'—',29,.5);
 s.city=label(sky,12,h-36,w-24,17,'',12,.2,dim);
 s.month=label(week,10,7,w-20,23,'',16,.45);
 const step=(w-20)/7;
 for(let i=0;i<7;i++){
  const x=10+i*step;
  label(week,x,31,step,14,['T2','T3','T4','T5','T6','T7','CN'][i],11,.25,dim);
  const size=Math.min(step-2,h-63,30);
  const day=label(week,x+(step-size)/2,47,size,size,'',14,.42);
  day.layer().setCornerRadius_(size/2);day.setClipsToBounds_(true);s.days.push(day);
 }
 for(let i=0;i<4;i++){
  const dot=component('UIView',pager,[i*w+w/2-14,h-12,28,5]);
  for(let j=0;j<4;j++){
   const m=component('UIView',dot,[j*8,0,4,4]);m.layer().setCornerRadius_(2);m.setBackgroundColor_(j===i?white:color(1,1,1,.25));
  }
 }
 whenGone(panel,'setHidden:',1);host.addSubview_(panel);return s;
}
function updateMedia(s,now){
 const m=player(),playing=!!getSafe(()=>m.isPlaying(),false);
 if(s.simple){
  const info=playing?getSafe(()=>m.nowPlayingInfo()):null;
  const text=playing?((info&&info.title)||(info&&info.kMRMediaRemoteNowPlayingInfoTitle)||'Đang phát'):greeting(now.getHours());
  const line=two(now.getHours())+':'+two(now.getMinutes())+'   ·   '+String(text);
  if(s.line!==line){s.panel.setText_(line);s.line=line}
  return;
 }
 let info=null,title='',artist='';
 if(playing){
  info=getSafe(()=>m.nowPlayingInfo())||getSafe(()=>cls('MPNowPlayingInfoCenter').defaultCenter().nowPlayingInfo())||{};
  title=info.title||info.kMRMediaRemoteNowPlayingInfoTitle||getSafe(()=>m.nowPlayingTitle())||'Đang phát';
  artist=info.artist||info.kMRMediaRemoteNowPlayingInfoArtist||getSafe(()=>m.nowPlayingArtist())||'';
 }else{
  title=greeting(now.getHours());artist=weekdays[now.getDay()]+', '+two(now.getDate())+'/'+two(now.getMonth()+1);
 }
 const key=JSON.stringify([playing,String(title),String(artist)]);
 if(s.mediaKey!==key){
  s.title.setText_(String(title));s.subtitle.setText_(String(artist));
  s.note.setText_(playing?'♫':now.getHours()>=18||now.getHours()<5?'☾':'☀');
  if(s.toggle)getSafe(()=>s.toggle.setImage_forState_(cls('UIImage').systemImageNamed_(playing?'pause.fill':'play.fill'),0));
  s.cover.setImage_(null);s.hasArt=false;s.mediaKey=key;
 }
 if(playing&&!s.hasArt){
  const art=info.artwork||info.kMRMediaRemoteNowPlayingInfoArtworkData||getSafe(()=>m.nowPlayingArtwork());
  let img=null;
  if(art){
   if(getSafe(()=>art.isKindOfClass_(cls('UIImage'))))img=art;
   else if(getSafe(()=>art.isKindOfClass_(cls('NSData'))))img=getSafe(()=>cls('UIImage').imageWithData_(art));
   else img=getSafe(()=>art.imageWithSize_([180,180]));
  }
  if(img){s.cover.setImage_(img);s.hasArt=true}
 }
}
function updateDates(s,now){
 const minute=Math.floor(now.getTime()/60000);
 if(s.minute===minute)return;
 const stamp=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
 for(const c of s.cities){
  const seconds=getSafe(()=>cls('NSTimeZone').timeZoneWithName_(c.zone).secondsFromGMT());
  let hh,mm;
  if(Number.isFinite(seconds)){
   const d=new Date(now.getTime()+seconds*1000);hh=d.getUTCHours();mm=d.getUTCMinutes();
  }else{
   const t=Intl.DateTimeFormat('en-GB',{timeZone:c.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
   [hh,mm]=t.split(':').map(Number);
  }
  const daylight=hh>=6&&hh<18,ink=daylight?c.ink:c.white;
  if(c.light!==daylight){
   c.face.setBackgroundColor_(daylight?c.white:c.ink);
   for(const v of c.marks)v.setBackgroundColor_(ink);
   for(const item of c.hands)item.arm.setBackgroundColor_(ink);
   c.light=daylight;
  }
  c.hands.forEach(({shaft},j)=>{
   const a=(j?mm/60:(hh+mm/60)/12)*2*Math.PI,co=Math.cos(a),si=Math.sin(a);
   shaft.setTransform_([co,si,-si,co,0,0]);
  });
  c.sub.setText_(two(hh)+':'+two(mm));
 }
 if(s.today!==stamp(now)){
  s.month.setText_('Tháng '+(now.getMonth()+1)+' • '+now.getFullYear());
  const idx=(now.getDay()+6)%7;
  s.days.forEach((v,i)=>{
   const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i-idx);
   v.setText_(String(d.getDate()));v.setBackgroundColor_(cls('UIColor').colorWithRed_green_blue_alpha_(.12,.47,.94,i===idx?1:0));
  });
  s.today=stamp(now);
 }
 s.minute=minute;
}
function updateSky(s,now){
 if(now.getTime()-s.lastWeather<120000)return;
 const prefs=getSafe(()=>cls('WeatherPreferences').sharedPreferences());
 const city=getSafe(()=>prefs.localWeatherCity())||getSafe(()=>prefs.savedCities()[0]);
 const c=getSafe(()=>city.temperature().celsius());
 const ok=Number.isFinite(c)&&c>=-100&&c<=65;
 s.temp.setText_(ok?Math.round(c)+'°C':'Chưa có dữ liệu');
 s.city.setText_(ok?String(getSafe(()=>city.name(),'Thời tiết trên máy')):'Mở ứng dụng Thời tiết để kiểm tra');
 s.lastWeather=now.getTime();
}
// Attach to the Home Screen, independently of the lifetime of SBDockView.
function homeHost(){
 const viable=v=>getSafe(()=>v.window()&&!v.isHidden()&&v.alpha()>.01&&v.bounds()[2]>=320&&v.bounds()[3]>v.bounds()[2]*1.45,false);
 if(rootHost&&viable(rootHost))return rootHost;
 rootHost=find('SBRootFolderView').find(viable)||null;
 if(rootHost)return rootHost;
 const d=dockItem(),alt=d&&d[0].superview();
 return alt&&viable(alt)?alt:null;
}
function basicCard(host,W,H,side){
 const top=H>=852?65:49;
 const panel=component('UILabel',null,[18,top,W-36,56]);
 panel.setText_(greeting(new Date().getHours()));panel.setTextAlignment_(1);
 panel.setTextColor_(cls('UIColor').whiteColor());
 panel.setBackgroundColor_(cls('UIColor').colorWithRed_green_blue_alpha_(.06,.1,.16,.88));
 panel.layer().setCornerRadius_(19);panel.setClipsToBounds_(true);
 whenGone(panel,'setHidden:',1);host.addSubview_(panel);
 return {host,W,H,side,panel,simple:true,actions:[]};
}
function showDeck(){
 if(externalHeight||!enabled('carousel')||!active||!enabled('dock')){dropDeck();return}
 const host=homeHost();
 if(!host){dropDeck();return}
 const [,,W,H]=host.bounds(),side=selectedSide();
 if(H<W*1.45||W>500||W<320){dropDeck();return}
 if(deck&&(!deck.host.isEqual_(host)||deck.W!==W||deck.H!==H||deck.side!==side||!deck.panel.superview()))dropDeck();
 const compact=!dockItem();
 if(deck&&deck.waiting!==compact)dropDeck();
 if(!deck){
  try{deck=compact?basicCard(host,W,H,side):buildDeck(host,W,H,side)}
  catch(e){log('Solo 0.3.5 • thẻ dự phòng '+e);deck=basicCard(host,W,H,side)}
  deck.waiting=compact;
  log('Solo 0.3.5 • '+(deck.simple?'gọn':'đủ')+' '+W+'x'+H);
 }
 const now=new Date();
 if(deck.panel.isHidden())deck.panel.setHidden_(false);
 if(!centered&&ticks%2===0){
  const list=host.subviews();
  if(list.length&&!list[list.length-1].isEqual_(deck.panel))host.bringSubviewToFront_(deck.panel);
 }
 for(const render of (deck.simple?[updateMedia]:[updateMedia,updateDates,updateSky])){
  try{render(deck,now)}catch(e){if(!deck.warned){log('Thẻ Solo: '+e);deck.warned=true}}
 }
}
let ticks=0;
function run(){
 externalHeight=getSafe(standaloneHeight,0);
 if(externalHeight&&deck)dropDeck();
 try{dock()}catch(e){reset(layout);log('Dock: '+e)}
 try{updateEdge()}catch(e){removeEdge();log('Vuốt Dock: '+e)}
 try{updateCorner()}catch(e){resetCorner();log('Nút tìm kiếm: '+e)}
 try{checkFolder()}catch(e){undoFolder();log('Thư mục: '+e)}
 try{showDeck()}catch(e){log('Thẻ Solo: '+e)}
 try{bar(null,ticks++%4===0)}catch(e){rings.forEach(clearRing);rings=[];log('DuoBar: '+e)}
}
let active=true,generation=0,dockPrefs;
function start(on){
 active=!!on;rootHost=null;if(!active||!enabled('carousel')||!enabled('dock'))dropDeck();generation++;folderTicket++;folderPending=false;folderTarget=null;
 if(!active||!enabled('centerFolder')||!enabled('dock'))undoFolder();
 pending=false;latest=null;if(timer){timer();timer=null}
 const next=['dock','glass','gridScale','gridY','carousel'].map(k=>String(pref(k))).join('/');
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
