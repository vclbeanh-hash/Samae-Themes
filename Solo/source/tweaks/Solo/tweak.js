// Solo Viet Duo – transient UIKit layout only
(function(){
'use strict';
const I=[1,0,0,1,0,0], enabled=k=>![false,0,'0','false'].includes(pref(k));
const find=n=>cls(n)?views(n):[];
const same=(a,b)=>a&&a.length===b.length&&b.every((x,i)=>Math.abs(x-a[i])<.001);
let layout=[], rings=[], timer;
function reset(list){
 for(const [v,t] of list.reverse())try{if(same(v.transform(),t))v.setTransform_(I)}catch(e){}
 list.length=0;
}
function move(list,v,t){list.push([v,t]);v.setTransform_(t)}
function inside(v,p){for(let a=v.superview(),i=0;a&&i<16;a=a.superview(),i++)if(a.isEqual_(p))return true;return false}
function dock(){
 if(!enabled('dock'))return;
 if(layout.length){
  if(layout.every(([v,t])=>v.window()&&same(v.transform(),t))&&layout[0][0].window().bounds()[2]<layout[0][0].window().bounds()[3])return;
  reset(layout);
 }
 for(const d of find('SBDockView')){
  if(!d.window()||d.isHidden()||!same(d.transform(),I))continue;
  const p=d.superview(),[,,W,H]=p.bounds(),[,,w,h]=d.bounds(),[x,y]=d.center();
  if(W<320||W>500||H<W*1.4||w<W*.7||h<65||h>155)continue;
  const icons=find('SBIconView').filter(v=>inside(v,d)&&!v.isHidden());
  const grid=['SBIconScrollView','SBHIconScrollView'].flatMap(find).find(v=>v.window()&&v.window().isEqual_(d.window())&&!inside(v,d)&&Math.abs(v.bounds()[2]-W)<5&&v.bounds()[3]>H*.55);
  if(!grid||icons.length!==4||![grid,...icons].every(v=>same(v.transform(),I)))continue;
  const side=pref('edge')==='Trái'?-1:1,k=Math.min(.82,83/h),space=h*k+6,s=(W-space)/W;
  const target=side>0?W-space/2:space/2;
  move(layout,grid,[s,0,0,s,-side*space/2,0]);
  for(const v of icons)move(layout,v,[0,-1,1,0,0,0]);
  move(layout,d,[0,k,-k,0,target-x,H/2-y]);
  break;
 }
}
function clearRing(r){
 try{r.view.removeFromSuperview()}catch(e){}
 try{r.b.setHidden_(false)}catch(e){}
 reset(r.parts);
}
function makeRing(b){
 const p=b.superview(),[,,w,h]=b.bounds();
 if(!p||w<19||w>42||h>25||p.clipsToBounds()||b.isHidden())return;
 const view=cls('UIView').alloc().initWithFrame_([0,0,28,28]);
 view.setUserInteractionEnabled_(false);
 const r={view,b,parts:[],dots:[]};
 rings.push(r);
 const white=cls('UIColor').whiteColor();
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24, dot=cls('UIView').alloc().initWithFrame_([12.9+12.7*Math.sin(a),12.9-12.7*Math.cos(a),2.2,2.2]);
  dot.layer().setCornerRadius_(1.1);dot.setBackgroundColor_(white);view.addSubview_(dot);r.dots.push(dot);
 }
 const label=cls('UILabel').alloc().initWithFrame_([1,1,26,26]);
 label.setTextAlignment_(1);label.setFont_(cls('UIFont').systemFontOfSize_weight_(11,.55));label.setTextColor_(white);
 view.addSubview_(label);r.label=label;
 view.setCenter_(b.center());p.addSubview_(view);
 whenGone(view,'setHidden:',1);whenGone(b,'setHidden:',0);
 b.setHidden_(true);
 return r;
}
function combine(r){
 const b=r.b;
 function pick(name){
  return find(name).find(v=>v.window()&&v.window().isEqual_(b.window())&&!v.isHidden()&&v.alpha()>.5&&same(v.transform(),I)&&!v.superview().clipsToBounds()&&v.bounds()[2]>8);
 }
 const wifi=pick('_UIStatusBarWifiSignalView'),cell=pick('_UIStatusBarCellularSignalView');
 if(!wifi||!cell)return;
 const plans=[wifi,cell].map((v,i)=>{
  const target=b.superview().convertPoint_toView_(b.center(),v.superview()),[x,y]=v.center();
  const s=Math.min(15/v.bounds()[2],8/v.bounds()[3]);
  return [v,[s,0,0,s,target[0]-x,target[1]-y+(i?4.5:-4.5)]];
 });
 if(plans.some(([v,t])=>Math.abs(t[4])>105||Math.abs(t[5])>14))return;
 for(const [v,t] of plans)move(r.parts,v,t);
 r.label.setHidden_(true);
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
  if(r.parts.some(([v,t])=>!v.window()||v.isHidden()||v.alpha()<.5||!same(v.transform(),t))){
   reset(r.parts);r.label.setHidden_(false);
  }
  if(!r.parts.length)try{combine(r)}catch(e){reset(r.parts);r.label.setHidden_(false)}
  const level=Math.round(charge*100);
  if(level===r.level)continue;
  r.level=level;r.label.setText_(String(level));
  const color=cls('UIColor').colorWithRed_green_blue_alpha_(level<=20?1:.49,level<=20?.3:.89,level<=20?.27:1,1);
  r.dots.forEach((v,i)=>{v.setBackgroundColor_(color);v.setAlpha_(i<Math.round(charge*48)?1:.22)});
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
