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
 releaseLocks();removeEdge();resetCorner();pageStart=null;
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
// A launch transition can temporarily detach a page or animate one icon.
// Never tear down sibling views in response to a transient transform.
let writing=false;
function atomic(fn){
 if(writing)return;
 writing=true;
 let tx,started=false;
 try{
  try{tx=cls('CATransaction');tx.begin();started=true;tx.setDisableActions_(true)}catch(e){}
  fn();
 }finally{try{if(started)tx.commit()}finally{writing=false}}
}
function repair(entry){
 const [v,t]=entry;
 if(v.window()&&same(v.transform(),I))v.setTransform_(t);
}
function repairDock(item){
 repair(item);
 for(const entry of layout)if(entry[1][1]<0&&inside(entry[0],item[0]))repair(entry);
}
function dock(){if(enabled('dock'))atomic(syncLayout)}
function syncLayout(){
 if(!enabled('dock'))return;
 if(layout.length){
  const item=dockItem(),win=scroll&&scroll.window();
  if(item&&win&&item[0].window()&&win.isEqual_(item[0].window())){
   const [,,W,H]=win.bounds();
   if(W<H){
    try{if(scroll.isDragging()||scroll.isDecelerating())return}catch(e){}
    if(editing||settling)refreshIcons(item);
    repairDock(item);if(editing)pinIcons();
    const current=pages(scroll,W,H);
    if(!current.length)return;
    for(let i=layout.length-1;i>=0;i--){
     const [v,t]=layout[i];
     if(t[0]>0&&!v.window()){
      if(same(v.transform(),t))v.setTransform_(I);
      layout.splice(i,1);
     }
    }
    for(const v of current){
     const entry=layout.find(([a])=>v.isEqual_(a));
     if(entry)repair(entry);
     else if(same(v.transform(),I))move(layout,v,fit(v,W,scrollSpace,scrollSide));
    }
    if(scrollSide!==selectedSide()&&layout.every(([v,t])=>same(v.transform(),t))){
     removeEdge();changeSide(selectedSide());
    }
    return;
   }
  }else{
   // Wait for reattachment unless a replacement hierarchy is already live.
   if(!find('SBDockView').some(v=>v.window()&&!v.isHidden()&&
    ['SBIconScrollView','SBHIconScrollView'].flatMap(find).some(g=>g.window()&&g.window().isEqual_(v.window())&&
     (!scroll||!g.isEqual_(scroll)||!item||!v.isEqual_(item[0]))&&g.bounds()[3]>g.window().bounds()[3]*.55)))return;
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
  sample=icons[0];scroll=grid;scrollSpace=space;scrollSide=side;
  for(const v of lists)move(layout,v,fit(v,W,space,side));
  for(const v of icons)move(layout,v,[0,-1,1,0,0,0]);
  move(layout,d,[0,k,-k,0,target-x,H/2-y]);
  if(editing)pinIcons();
  break;
 }
}
// Solo 0.4 — static settings are resolved once per preferences update.
const palette={"Trắng": [255, 255, 255], "Đen": [0, 0, 0], "Đỏ": [255, 59, 48], "Cam": [255, 149, 0], "Vàng": [255, 204, 0], "Chanh": [181, 237, 53], "Xanh lá": [52, 199, 89], "Bạc hà": [99, 230, 190], "Ngọc lam": [0, 185, 172], "Xanh lơ": [66, 215, 255], "Xanh biển": [0, 138, 255], "Lam đậm": [20, 81, 232], "Chàm": [88, 86, 214], "Tím": [175, 82, 222], "Tím nhạt": [210, 180, 255], "Hồng": [255, 120, 191], "Hồng đậm": [255, 45, 85], "San hô": [255, 113, 100], "Đào": [255, 179, 133], "Kem": [255, 241, 207], "Vàng kim": [255, 195, 77], "Đồng": [205, 128, 80], "Nâu": [153, 102, 68], "Bạc": [199, 199, 204], "Xám": [142, 142, 147], "Xám đậm": [72, 72, 74]};
let style,stopPulse=null;
function choose(k,choices,d){
 const x=pref(k);
 if(choices.includes(x))return x;
 if(x!=null&&String(x).trim()!==''&&Number.isInteger(+x)&&choices[+x])return choices[+x];
 return d;
}
function hsv(h,s,v){
 h=((h%360)+360)%360/60;
 return [5,3,1].map(n=>{
  const x=(n+h)%6;
  return Math.round(255*v*(1-s*Math.max(0,Math.min(x,4-x,1))));
 });
}
function color(rgb){return cls('UIColor').colorWithRed_green_blue_alpha_(rgb[0]/255,rgb[1]/255,rgb[2]/255,1)}
const schemes={"Cầu vồng": [], "Pastel": [], "Cyberpunk": [[0, 234, 255], [239, 0, 255], [85, 51, 255]], "Cyberpunk 2077": [[250, 255, 5], [0, 239, 255], [255, 34, 78]], "Hoàng hôn": [[255, 177, 78], [255, 82, 125], [152, 86, 232]], "Đại dương": [[0, 255, 213], [30, 159, 255], [77, 94, 255]], "Lửa": [[255, 39, 0], [255, 136, 0], [255, 241, 134]], "Cực quang": [[25, 255, 156], [33, 188, 255], [185, 92, 255]], "Kẹo bông": [[255, 153, 220], [182, 165, 255], [143, 243, 255]], "Matrix": [[0, 255, 84], [10, 145, 54], [170, 255, 153]], "Vàng kim": [[255, 175, 27], [255, 241, 184], [223, 144, 48]], "Màu chính": []};
function getStyle(){
 const names=Object.keys(palette),base=['HSB',...names];
 const custom=hsv(option('hue',205,0,360),option('sat',80,0,100)/100,option('bright',100,0,100)/100);
 const rgb=n=>n==='HSB'?custom:palette[n];
 const main=choose('mainTone',['Theo iOS',...base],'Theo iOS');
 const tone=k=>{
  let n=choose(k,['Màu chính','Theo iOS',...base],'Màu chính');
  if(n==='Màu chính')n=main;
  return n==='Theo iOS'?null:rgb(n);
 };
 return {scheme:choose('scheme',Object.keys(schemes),'Cầu vồng'),
  main:main==='Theo iOS'?null:rgb(main),
  sync:{ring:enabled('syncRing'),number:enabled('syncNumber'),wifi:enabled('syncWifi'),dots:enabled('syncDots'),bolt:enabled('syncBolt')},
  ring:tone('ringTone'),number:tone('numTone'),wifi:tone('wifiTone'),dots:tone('dotTone'),bolt:tone('boltTone'),
  auto:enabled('powerTint'),dotsOn:enabled('cellDots'),plane:enabled('plane'),
  x:option('shiftX',0,-20,20),y:option('shiftY',0,-10,10),
  loop:[1,true,'1','true'].includes(pref('rgb')),speed:option('cycle',10,3,30),
  effect:choose('effect',['Cầu vồng','Hai màu'],'Cầu vồng'),
  a:rgb(choose('fadeA',base,'Xanh biển')),b:rgb(choose('fadeB',base,'Hồng'))};
}
// One clock, one UIColor for every active element and status bar.
function frameRGB(ms){
 const phase=(ms%(1000*style.speed))/(1000*style.speed);
 const f=(1-Math.cos(2*Math.PI*phase))/2;
 const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
 if(style.effect==='Hai màu')return mix(style.a,style.b,f);
 if(style.scheme==='Màu chính')return mix(style.main||[80,170,255],[255,255,255],.55*f);
 const colors=schemes[style.scheme];
 if(!colors.length)return hsv(360*phase,style.scheme==='Pastel' ? .38 : .88,1);
 const x=phase*colors.length,i=Math.floor(x);
 return mix(colors[i],colors[(i+1)%colors.length],x-i);
}
function paintFrame(r,ink){
 const sync=style.sync;
 if(sync.ring)for(const p of r.dots)if(p.filled&&!p.skip)p.dot.setBackgroundColor_(ink);
 if(sync.number&&r.show)r.label.setTextColor_(ink);
 if(sync.bolt&&r.boltOn)r.bolt.setTextColor_(ink);
 if(sync.wifi){
  if(r.airplane)r.plane.setTextColor_(ink);
  else if(r.wifi>=0)for(const [v] of r.fan)v.setBackgroundColor_(ink);
 }
 if(sync.dots&&style.dotsOn&&r.hasData)for(const v of r.cell)v.setBackgroundColor_(ink);
}
function pulse(token){
 if(!active||generation!==token||!style.loop||Date.now()<quietUntil)return;
 let ink;
 for(const r of rings){
  if(!r.pulsing)continue;
  try{
   if(!r.view.window()||!r.view.superview()||r.view.isHidden()||r.status.isHidden())continue;
   if(!ink)ink=color(frameRGB(Date.now()));
   paintFrame(r,ink);
  }catch(e){r.pulsing=false;r.theme=null}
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
 bolt.setTextAlignment_(1);bolt.setFont_(cls('UIFont').systemFontOfSize_weight_(10,.5));bolt.setText_('⚡︎');bolt.setHidden_(true);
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
 r.fan=fan;
 const plane=cls('UILabel').alloc().initWithFrame_([8,9,16,15]);
 plane.setTextAlignment_(1);plane.setFont_(cls('UIFont').systemFontOfSize_weight_(11,.4));
 plane.setText_('✈︎');plane.setHidden_(true);r.view.addSubview_(plane);r.plane=plane;
 r.cell=[[-94,131],[-35,161],[35,161],[94,131]].map(([x,y])=>point(16+x*unit,16+y*unit,36*unit));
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
 const mode=!style.auto?'normal':plugged?'green':low?'yellow':level<=20?'red':green?'green':'normal';
 const gap=show?(level===100?39:34):0;
 const bolt=plugged&&enabled('bolt');
 if(r.boltOn!==bolt){r.bolt.setHidden_(!bolt);r.boltOn=bolt}
 if(r.level!==level)r.label.setText_(String(level));
 if(r.shade!==shade)r.label.setTextColor_(tint);
 if(r.show!==show)r.label.setHidden_(!show);
 const pulsing=style.loop&&!low;
 const changed=r.shade!==shade||r.theme!==style||r.pulsing!==pulsing;
 const recolor=changed||r.mode!==mode||r.pulsing!==pulsing;
 if(changed){
  const ink=x=>x?color(x):tint;
  r.label.setTextColor_(ink(style.number));r.bolt.setTextColor_(ink(style.bolt));
  r.wifiInk=ink(style.wifi);r.dotInk=ink(style.dots);
 }
 r.pulsing=pulsing;r.theme=style;
 if(recolor||r.level!==level||r.gap!==gap){
  const rgb=(a,b,c)=>cls('UIColor').colorWithRed_green_blue_alpha_(a/255,b/255,c/255,1);
  const paint=mode==='green'?rgb(52,199,89):mode==='yellow'?rgb(255,204,0):mode==='red'?rgb(255,59,48):style.ring?color(style.ring):tint;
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
 let airplane=false;
 if(style.plane&&state&&wifi<0){
  for(const key of ['airplaneModeEntry','airplaneEntry'])try{
   const entry=state.data[key]();
   if(entry){airplane=!!entry.isEnabled();break}
  }catch(e){}
 }
 if(changed)r.plane.setTextColor_(r.wifiInk);
 if(airplane!==r.airplane){r.plane.setHidden_(!airplane);r.airplane=airplane}
 if(r.wifi!==wifi||changed)for(const [v,min] of r.fan){
  if(r.wifi===undefined||(r.wifi<0)!==(wifi<0))v.setHidden_(wifi<0);
  if(changed)v.setBackgroundColor_(r.wifiInk);
  if(r.shade!==shade||(r.wifi>=min)!==(wifi>=min))v.setAlpha_(wifi>=min?1:faint);
 }
 if(r.cellBars!==cell||changed||r.hasData!==!!state)r.cell.forEach((v,i)=>{
  if(changed||r.hasData!==!!state)v.setHidden_(!state||!style.dotsOn);
  if(changed)v.setBackgroundColor_(r.dotInk);
  if(r.shade!==shade||(r.cellBars>i)!==(cell>i))v.setAlpha_(cell>i?1:faint);
 });
 const refresh=full||r.hasData!==!!state||(r.wifi<0)!==(wifi<0)||(r.cellBars<0)!==(cell<0);
 Object.assign(r,{level,shade,mode,gap,show,wifi,cellBars:cell,hasData:!!state});
 if(pulsing)paintFrame(r,color(frameRGB(Date.now())));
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
 return {parent,point:[point[0]+style.x,point[1]+style.y],status};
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
// Keep the native icon views, their hit targets, badges and edit controls together.
let editing=false,settling=false,editToken=0,sample=null;
const lockKey='vn.solo.editAngle';
function unlock(entry){
 if(!entry[2])return;
 try{entry[0].layer().removeAnimationForKey_(lockKey)}catch(e){}
 entry[2]=false;
}
function releaseLocks(){for(const entry of layout)unlock(entry)}
function refreshIcons(item){
 const d=item[0];
 for(let i=layout.length-1;i>=0;i--){
  const entry=layout[i], [v,t]=entry;
  if(t[1]>=0||inside(v,d))continue;
  unlock(entry);
  if(same(v.transform(),t))v.setTransform_(I);
  layout.splice(i,1);
 }
 const current=find('SBIconView').filter(v=>inside(v,d)&&!v.isHidden());
 if(current.length>4)return;
 for(const v of current){
  if(!layout.some(([a])=>a.isEqual_(v))&&same(v.transform(),I))
   move(layout,v,[0,-1,1,0,0,0]);
 }
}
function pinIcons(force=false){
 const item=dockItem();
 if(!item)return;
 for(const entry of layout){
  const [v,t]=entry;
  if(t[1]>=0||!v.window()||!inside(v,item[0]))continue;
  repair(entry);
  // UIKit may supply an absolute rotation animation for jiggle. Set just
  // the presentation angle, retaining native scale and position animations.
  try{
   const layer=v.layer();
   if(!force&&entry[2]&&layer.animationForKey_(lockKey))continue;
   const a=cls('CAKeyframeAnimation').animationWithKeyPath_('transform.rotation.z');
   a.setValues_([-Math.PI/2,-Math.PI/2]);a.setAdditive_(false);
   a.setDuration_(3600);layer.addAnimation_forKey_(a,lockKey);entry[2]=true;
  }catch(e){}
 }
}
function readEditing(){
 let state=null;
 try{
  const value=cls('SBIconController').sharedInstance().isEditing();
  if(value===true||value===1)return true;
  if(value===false||value===0)state=false;
 }catch(e){}
 if(sample)try{
  if(!sample.window())sample=null;
 }catch(e){sample=null}
 if(!sample&&(editing||settling||!layout.length)){
  try{sample=find('SBIconView').find(v=>v.window()&&!v.isHidden())}catch(e){}
 }
 if(sample){
  for(const key of ['isEditing','isJittering','isShowingCloseBox']){
   try{
    const value=sample[key]();
    if(value===true||value===1)return true;
    if(value===false||value===0)state=false;
   }catch(e){}
  }
 }
 // Look for a visible icon removal control if private getters are absent.
 for(const name of ['SBIconCloseBoxView','SBIconViewRemovalButton','SBIconDeleteButton']){
  try{
   for(const button of find(name)){
    if(!button.window()||button.isHidden()||button.alpha()<.1)continue;
    let v=button.superview();
    for(let i=0;v&&i<6;i++,v=v.superview()){
     if(v.isHidden()||v.alpha()<.1)break;
     if(/IconView[ :;>]/.test(String(v)))return true;
    }
   }
  }catch(e){}
 }
 return state;
}
function editMode(on){
 if(on===editing)return;
 editing=on;
 const token=++editToken;
 settling=!on;
 if(on){
  atomic(()=>pinIcons(true));
  // Coalesce the per-icon callbacks and run after native jiggle setup.
  after(.08,()=>{
   if(!active||token!==editToken||!editing||!enabled('dock'))return;
   atomic(()=>pinIcons(true));
  });
  return;
 }
 after(.35,()=>{
  if(token!==editToken||!active)return;
  if(readEditing()===true){editMode(true);return}
  const item=dockItem();
  try{atomic(()=>{
   if(item){refreshIcons(item);repairDock(item)}
  })}finally{releaseLocks();settling=false}
  if(enabled('dock'))run();
 });
}
if(typeof hook==='function'){
 for(const [owner,methods] of [
  ['SBIconController',['setIsEditing:','setIsEditing:animated:','setEditing:','setEditing:animated:']],
  ['SBRootFolderController',['setEditing:animated:','setEditing:']],
  ['SBIconView',['setIsEditing:animated:','setEditing:animated:','setIsJittering:','setJittering:','setShowsCloseBox:animated:']]
 ])for(const method of methods){
  try{
   hook(owner,method,(v,original,...args)=>{
    const on=args[0]===true||args[0]===1;
    if(active&&on&&!editing&&enabled('dock'))try{if(owner==='SBIconView')sample=v;editMode(true)}catch(e){log('Solo edit '+e)}
    const result=original(...args);
    if(active&&!on&&editing)editMode(false);
    return result;
   });
  }catch(e){}
 }
}
function pageBegin(v,grid){
 if(systemMotion)return;
 if(scroll&&grid&&grid.isEqual_(scroll))pageStart=grid.contentOffset()[0];
}
function pageEnd(v,grid){
 if(systemMotion)return;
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
 if(systemMotion||!enabled('reveal')||!scroll||!scroll.window()||centered||!motionAllowed())return;
 const now=Date.now();if(now-lastReveal<600)return;
 lastReveal=now;
 const speed=option('revealTime',36,20,60)/100;
 animate(scroll,'transform.translation.y',[16,8,2,-1,0],speed,'reveal');
 animate(scroll,'opacity',[-.28,-.09,0],speed*.8,'fade');
});
// Keep the 90 degree Dock rotation and its inverse on icons constant.
// Only translate the parent. A named additive animation settles at zero.
function slide(h,away,motion){
 const item=dockItem();
 if(!item||!item[0].isEqual_(h.d))return;
 const old=item[1],next=old.slice();
 next[4]=h.homeX+(away?h.side*(scrollSpace+12):0);
 if(!same(h.d.transform(),old)&&!same(h.d.transform(),I))return;
 let delta=old[4]-next[4];
 const layer=h.d.layer();
 try{
  const live=layer.presentationLayer();
  if(live&&layer.animationForKey_('vn.solo.slide'))
   delta+=live.position()[0]-layer.position()[0];
 }catch(e){}
 try{layer.removeAnimationForKey_('vn.solo.slide')}catch(e){}
 h.d.setTransform_(next);item[1]=next;h.away=away;
 h.line.setAlpha_(away?.95:.45);
 if(motion&&motionAllowed())try{
  animate(h.d,'position.x',[delta,delta*.56,delta*.25,delta*.08,0],.19,'slide');
 }catch(e){}
}
function removeEdge(){
 const h=edgeHandle;edgeHandle=null;
 if(!h)return;
 try{if(h.away)slide(h,false,false);
  h.d.layer().removeAnimationForKey_('vn.solo.slide')}catch(e){}
 try{h.pad.removeFromSuperview()}catch(e){}
}
function flipDock(){
 const h=edgeHandle;
 if(!h||!h.pad.window()||!h.d.window()||centered||!enabled('edgeSwipe')||h.d.isHidden())return;
 atomic(()=>slide(h,!h.away,true));
}
// Use a dedicated, unattached control as the gesture's target. All other
// refresh controls always retain their system action.
if(typeof hook==='function'&&cls('UIRefreshControl')&&cls('UISwipeGestureRecognizer')){
 try{
  swipeTarget=cls('UIRefreshControl').alloc().init();
  if(swipeTarget){
   hook('UIRefreshControl','beginRefreshing',(v,original)=>{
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
 edgeHandle={d,pad,line,side:scrollSide,away:false,homeX:item[1][4]};
 whenGone(pad,'setHidden:',1);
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

// Do not write Home Screen geometry during a system zoom. A status bar
// handoff also covers transitions whose animations live on a snapshot.
let ticks=0,systemMotion=true,quietUntil=0;
function transitioning(){
 if(!systemMotion||!scroll||!layout.length||editing||settling)return false;
 if(Date.now()<quietUntil)return true;
 try{if(scroll.isDragging()||scroll.isDecelerating())return true}catch(e){}
 const item=dockItem();
 for(const v of [scroll,scroll.window(),item&&item[0]]){
  if(!v)continue;
  try{
   const keys=v.layer().animationKeys();
   if(keys&&keys.some(k=>/transform|position|bounds|opacity|zoom|scale/i.test(String(k))))return true;
  }catch(e){}
 }
 for(const [v,t] of layout){
  if(t[0]<=0)continue;
  try{
   const current=v.transform();
   if(!same(current,t)&&!same(current,I))return true;
   const keys=v.layer().animationKeys();
   if(keys&&keys.some(k=>/transform|position|bounds|opacity|zoom|scale/i.test(String(k))))return true;
  }catch(e){}
 }
 return false;
}
let skipped=0;
function periodic(){
 if(!active)return;
 let busy=false;
 try{busy=transitioning()}catch(e){}
 if(busy){
  if(++skipped>=2){
   skipped=0;
   try{bar(null,false)}catch(e){log('DuoBar: '+e)}
  }
  return;
 }
 skipped=0;run();
}
function run(){
 if(enabled('dock')){
  const state=readEditing();
  if(state!==null)editMode(state);
  // syncLayout refreshes the icon set before pinning.
 }
 try{dock()}catch(e){log('Dock: '+e)}
 try{updateEdge()}catch(e){removeEdge();log('Vuốt Dock: '+e)}
 try{updateCorner()}catch(e){resetCorner();log('Nút tìm kiếm: '+e)}
 try{checkFolder()}catch(e){undoFolder();log('Thư mục: '+e)}
 try{bar(null,ticks++%4===0)}catch(e){rings.forEach(clearRing);rings=[];log('DuoBar: '+e)}
}
let active=true,generation=0,dockPrefs;
function start(on){
 if(stopPulse){stopPulse();stopPulse=null}
 style=getStyle();
 systemMotion=enabled('systemMotion');
 quietUntil=0;skipped=0;pageStart=null;
 if(systemMotion&&scroll){
  for(const id of ['page','reveal','fade'])try{scroll.layer().removeAnimationForKey_('vn.solo.'+id)}catch(e){}
 }
 active=!!on;generation++;if(!active||!enabled('dock')){sample=null;editToken++;editing=false;settling=false}folderTicket++;folderPending=false;folderTarget=null;
 if(!active||!enabled('centerFolder')||!enabled('dock'))undoFolder();
 pending=false;latest=null;lastStatus=null;if(timer){timer();timer=null}
 const next=['dock','glass','gridScale','gridY'].map(k=>String(pref(k))).join('/');
 if(!active||next!==dockPrefs)atomic(()=>{undoFolder();reset(layout);scroll=null});
 dockPrefs=next;
 if(!active||!enabled('bar')){rings.forEach(clearRing);rings=[]}
 else{
  const k=option('diameter',34,28,40)/32;
  for(const r of rings)try{if(!same(r.view.transform(),[k,0,0,k,0,0]))r.view.setTransform_([k,0,0,k,0,0])}catch(e){}
 }
 ticks=0;
 if(active&&(enabled('bar')||enabled('dock'))){run();timer=every(3,periodic)}
 if(active&&enabled('bar')&&style.loop){
  const token=generation;
  stopPulse=every(.125,()=>{
   try{pulse(token)}catch(e){
    if(token===generation){style.loop=false;log('Tạm dừng RGB: '+e)}
   }
  });
 }
}
// Let UIKit finish laying out its active status bar before updating the ring.
let pending=false,latest=null,lastStatus=null;
if(typeof hook==='function'&&cls('STUIStatusBar'))try{
 hook('STUIStatusBar','layoutSubviews',(status,original)=>{
  original();
  if(!active)return;
  if(systemMotion&&(!lastStatus||!lastStatus.isEqual_(status))){
   quietUntil=Date.now()+600;lastStatus=status;
  }
  latest=status;
  if(pending)return;
  pending=true;const token=generation;
  after(systemMotion ? .7 : .55,()=>{
   if(token!==generation)return;
   const current=latest;latest=null;
   try{if(active&&enabled('bar'))bar(current)}catch(e){log('DuoBar: '+e)}finally{pending=false}
  });
 });
}catch(e){log('DuoBar: '+e)}
onPrefs(()=>{
 start(active);
 const token=generation;
 if(active&&enabled('dock')&&scrollSide!==selectedSide())after(.45,()=>{
  if(active&&token===generation&&enabled('dock')&&(!layout.length||scrollSide!==selectedSide())){
   try{dock()}catch(e){log('Dock: '+e)}
  }
 });
});onSwitch(start);start(true);
})();
