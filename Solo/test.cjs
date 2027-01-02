const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs'),crypto=require('crypto');
const pack=require('./repo.json').packages[0],buf=fs.readFileSync(__dirname+'/'+pack.file);
assert.equal(crypto.createHash('sha256').update(buf).digest('hex'),pack.sha256);
const I=[1,0,0,1,0,0];
class V{
 bringSubviewToFront_(v){this.children=this.children.filter(x=>x!==v);this.children.push(v)}
 init(){return this}
 initWithTarget_action_(target,action){this.target=target;this.action=action;return this}
 setDirection_(v){this.direction=v}
 addGestureRecognizer_(v){(this.gestures??=[]).push(v)}
 animationForKey_(k){return this.animations?.[k]}
 removeAnimationForKey_(k){if(this.animations)delete this.animations[k]}
 addAnimation_forKey_(a,k){(this.animations??={})[k]=a}
 setValues_(v){this.values=v}setDuration_(v){this.time=v}setAdditive_(v){this.additive=v}
 contentOffset(){return [this.offset||0,0]}
 constructor(p,w=430,h=932,x=215,y=466){Object.assign(this,{p,w,h,x,y,t:I,hidden:false})}
 bounds(){return [0,0,this.w,this.h]}center(){return [this.x,this.y]}window(){return root}superview(){return this.p}isEqual_(v){return v===this}
 transform(){return this.t}setTransform_(t){this.t=Array.from(t)}isHidden(){return this.hidden}setHidden_(x){this.hidden=x}
 alpha(){return 1}clipsToBounds(){return false}toString(){return 'StatusBar'}chargePercent(){return level}
 anchorPoint(){return this.anchor||[.5,.5]}layer(){return this}initWithFrame_(){return this}addSubview_(v){v.p=this;(this.children??=[]).push(v)} subviews(){return this.children||[]}setCenter_([x,y]){this.x=x;this.y=y}
 convertPoint_toView_(p){return p}removeFromSuperview(){if(this.p)this.p.children=this.p.subviews().filter(v=>v!==this);this.p=null}
}
for(const method of ['CornerRadius','UserInteractionEnabled','BackgroundColor','TextAlignment','Font','TextColor','Text','Alpha'])V.prototype['set'+method+'_']=function(x){this[method]=x};
let root=new V(),d=new V(root,410,110,215,855),grid=new V(root,430,785),icons=Array.from({length:4},()=>new V(d)),b=new V(root,26,14,380,30),wifi=new V(root,20,14,350,30),cell=new V(root,22,14,320,30);
const pulses=new Set();let fakeTime=100000,air=false;let saving=false,charging=0,level=.72,strength=3,signal=2,available=true;
root.toString=()=>'<STUIStatusBar: mock>';root.children=[wifi,cell,b];
wifi.toString=()=>'<STUIStatusBarWifiSignalView: x>';cell.toString=()=>'<STUIStatusBarDualCellularSignalView: y>';
const entry=n=>({isEnabled:()=>n>=0,displayValue:()=>n});
root.currentData=()=>available?{airplaneModeEntry:()=>({isEnabled:()=>air}),mainBatteryEntry:()=>({state:()=>charging,saverModeActive:()=>saving}),wifiEntry:()=>entry(strength),cellularEntry:()=>entry(signal)}:null;
root.currentAggregatedData=()=>null;
const page=new V(grid,430,760),page2=new V(grid,430,760,645),pages=[page,page2];
page2.anchor=[0,0];
let editingState=null;let prefs={},sw,change,run,logs=[],map={SBRootIconListView:pages,SBIconListView:pages,SBIconScrollView:[grid],SBIconView:icons,SBDockView:[d],_UIBatteryView:[b],_UIStatusBarWifiSignalView:[wifi],_UIStatusBarCellularSignalView:[cell]};
let layoutBar,queue=[],hooks={};
vm.runInNewContext(JSON.parse(buf).script,{Date:{now:()=>fakeTime},hook:(c,m,f)=>{hooks[c+"."+m]=f;if(c==="STUIStatusBar")layoutBar=f},after:(s,f)=>queue.push(f),pref:k=>prefs[k],cls:()=>({sharedInstance:()=>({isEditing:()=>editingState}),animationWithKeyPath_:key=>Object.assign(new V(),{key}),alloc:()=>new V(),whiteColor(){return "white"},systemFontOfSize_weight_(){},colorWithRed_green_blue_alpha_(...args){return args.slice(0,3).map(x=>Math.round(x*255)).join(",")}}),views:n=>map[n]||[],log:x=>logs.push(x),onPrefs:f=>change=f,onSwitch:f=>sw=f,whenGone(){},every:(s,f)=>{if(s===.125){pulses.add(f);return ()=>pulses.delete(f)}run=f;return ()=>run=null}});
assert.deepEqual(logs,[]);assert(d.t[4]>0&&page.t[4]<0&&b.hidden&&wifi.hidden&&cell.hidden);run();
const ring=root.children.at(-1),check=()=>ring.children.slice(-4).map(v=>v.Alpha);
assert.deepEqual(check(),[1,1,1/3,1/3]);signal=4;strength=1;run();
assert.deepEqual(check(),[1,1,1,1]);assert.equal(ring.children[50].Alpha,1/3);
strength=-1;run();assert(!wifi.hidden&&cell.hidden&&ring.children[50].hidden);
available=false;run();assert(!cell.hidden&&!ring.children[49].hidden);
available=true;strength=2;run();assert(wifi.hidden&&cell.hidden);

assert.equal(ring.children[49].Text,'72');
assert(ring.children[48].hidden);
for(const pct of [0,1,20,50,99,100]){
 level=pct/100;charging=pct<100?1:0;run();
 assert.equal(ring.children[49].Text,String(pct));
 assert.equal(ring.children[48].hidden,pct===100);
 const dots=ring.children.slice(0,48);
 const visible=dots.filter(v=>!v.hidden);
 assert.equal(visible.length,pct===100?32:34);
 const progress=visible.map(v=>v.Alpha===1);
 assert.equal(progress.includes(true),pct>0);
 assert(!progress.slice(progress.indexOf(false)+1).includes(true)||!progress.includes(false));
 if(pct===50){assert.equal(progress.filter(Boolean).length,17);assert.equal(dots[0].BackgroundColor,"52,199,89")}
}
level=.19;run();assert.equal(ring.children[0].BackgroundColor,"255,59,48");
saving=true;run();assert.equal(ring.children[0].BackgroundColor,"255,204,0");
charging=1;run();assert.equal(ring.children[0].BackgroundColor,"52,199,89");
saving=false;charging=0;level=.65;run();assert.equal(ring.children[0].BackgroundColor,"white");
// Palette, visibility, missing system data and timer lifecycle.
const pkg=JSON.parse(buf),choices=pkg.prefs.find(x=>x.key==='mainTone').options;
assert.equal(new Set(choices).size,28);
assert.equal(pkg.script,fs.readFileSync('source/tweaks/Solo/tweak.js','utf8'));
assert.equal(pulses.size,0);
const dockMatrix=d.t.slice();
for(const name of choices){
 prefs.mainTone=name;change();
 assert.deepEqual(d.t,dockMatrix);
 assert(!String(ring.children[0].BackgroundColor).includes('NaN'));
}
Object.assign(prefs,{mainTone:'Đỏ',ringTone:'HSB',hue:120,sat:100,bright:100,
 wifiTone:'Trắng',dotTone:'Xanh biển',numTone:'Hồng',boltTone:'Đen',shiftX:8,shiftY:-3});
change();
assert.equal(ring.children[0].BackgroundColor,'0,255,0');
assert.equal(ring.children[48].TextColor,'0,0,0');
assert.equal(ring.children[49].TextColor,'255,120,191');
assert.equal(ring.children[50].BackgroundColor,'255,255,255');
assert.equal(ring.children.at(-1).BackgroundColor,'0,138,255');
assert.deepEqual(ring.center(),[388,27]);
prefs.cellDots=false;air=true;strength=-1;change();
assert(ring.children.slice(-4).every(v=>v.hidden));
assert(!ring.children.at(-5).hidden);
strength=2;run();assert(ring.children.at(-5).hidden);
air=false;
Object.assign(prefs,{rgb:true,effect:'Hai màu',fadeA:'Đỏ',fadeB:'Trắng',cycle:10});
change();
const tick=()=>{assert.equal(pulses.size,1);[...pulses][0]()};
fakeTime=100000;tick();assert.equal(ring.children[0].BackgroundColor,'255,59,48');
fakeTime+=5000;tick();assert.equal(ring.children[0].BackgroundColor,'255,255,255');
saving=true;run();tick();assert.equal(ring.children[0].BackgroundColor,'255,204,0');
charging=1;run();tick();assert.equal(ring.children[0].BackgroundColor,'52,199,89');
saving=false;prefs.powerTint=true;prefs.cellDots=true;change();
function synced(){
 const ink=ring.children[0].BackgroundColor;
 for(const v of ring.children.slice(0,48))if(!v.hidden&&v.Alpha===1)assert.equal(v.BackgroundColor,ink);
 assert.equal(ring.children[49].TextColor,ink);
 if(charging)assert.equal(ring.children[48].TextColor,ink);
 for(const v of ring.children.slice(50,-5))if(!v.hidden)assert.equal(v.BackgroundColor,ink);
 for(const v of ring.children.slice(-4))assert.equal(v.BackgroundColor,ink);
}
tick();synced();assert.equal(ring.children[0].BackgroundColor,'255,255,255');
strength=-1;air=true;run();tick();assert.equal(ring.children.at(-5).TextColor,ring.children[0].BackgroundColor);
air=false;strength=3;run();
prefs.syncNumber=false;change();tick();assert.equal(ring.children[49].TextColor,'255,120,191');
prefs.syncNumber=true;
Object.assign(prefs,{syncRing:false,syncWifi:false,syncDots:false,syncBolt:false});
change();tick();
assert.equal(ring.children[0].BackgroundColor,'52,199,89');
assert.equal(ring.children[48].TextColor,'0,0,0');
assert.equal(ring.children[50].BackgroundColor,'255,255,255');
assert.equal(ring.children.at(-1).BackgroundColor,'0,138,255');
Object.assign(prefs,{syncRing:true,syncWifi:true,syncDots:true,syncBolt:true});
prefs.effect='Cầu vồng';
for(const scheme of pkg.prefs.find(x=>x.key==='scheme').options){
 prefs.scheme=scheme;change();
 for(let i=0;i<80;i++){fakeTime+=125;tick();synced()}
}
prefs.scheme='Cầu vồng';change();
charging=0;prefs.effect='Cầu vồng';change();
for(let i=0;i<1000;i++){
 fakeTime+=125;tick();
 if(i%10===0)change();
 assert.equal(pulses.size,1);
 assert.equal(root.children.at(-1),ring);
}
const stale=[...pulses][0];
prefs.rgb=false;change();assert.equal(pulses.size,0);
stale();assert.equal(ring.children[0].BackgroundColor,'0,255,0');
prefs={};change();assert.deepEqual(ring.center(),[380,30]);

const originalRing=root.children.at(-1);
prefs.green=true;change();assert.equal(root.children.at(-1),originalRing);
assert.equal(originalRing.children[0].BackgroundColor,'52,199,89');
level=.20;run();assert.equal(originalRing.children[0].BackgroundColor,'255,59,48');
level=.21;run();assert.equal(originalRing.children[0].BackgroundColor,'52,199,89');
saving=true;run();assert.equal(originalRing.children[0].BackgroundColor,'255,204,0');
saving=false;prefs.green=false;change();
for(let i=0;i<500;i++){
 level=(i%101)/100;strength=(i%5)-1;signal=(i%6)-1;
 layoutBar(root,()=>{});queue.shift()();
 assert.equal(root.children.at(-1),originalRing);
 assert.equal(originalRing.children[49].Text,String(i%101));
 assert.equal(originalRing.children[50].hidden,strength<0);
 assert.deepEqual(check(),[0,1,2,3].map(x=>signal>x?1:1/3));
}
strength=2;signal=3;run();

assert.deepEqual(grid.t,I);
for(const v of pages){
 const [ax,ay]=v.anchorPoint(),[s,,,,x,y]=v.t;
 const left=x+ax*430*(1-s),top=y+ay*760*(1-s);
 assert(left>=3&&left+s*430<=339&&top>=60);
}
// An incoming bar initially exists outside views(), under a clipped battery wrapper.
const incoming=new V(),front=new V(incoming),wrapper=new V(front),other=new V(wrapper,25,13,10,9);
incoming.children=[front];front.children=[wrapper];wrapper.children=[other];
incoming.toString=root.toString;incoming.currentData=root.currentData;
incoming.foregroundView=()=>front;
wrapper.clipsToBounds=()=>true;wrapper.convertPoint_toView_=()=>[382,29];
other.toString=()=>'<_UIBatteryView: mock>';
let calls=0;
for(let n=0;n<5;n++)layoutBar(incoming,()=>calls++);
assert.equal(calls,5);assert.equal(queue.length,1);queue.shift()();
const appRing=front.children.at(-1);
assert(other.hidden&&appRing!==wrapper);assert.deepEqual(appRing.center(),[382,29]);
other.hidden=false;appRing.hidden=true;
layoutBar(incoming,()=>{});queue.shift()();assert(other.hidden&&!appRing.hidden);
appRing.removeFromSuperview();layoutBar(incoming,()=>{});queue.shift()();
assert(other.hidden&&front.children.at(-1)!==appRing);
other.window=()=>null;incoming.window=()=>null;
layoutBar(root,()=>{});queue.shift()();assert(!other.hidden&&b.hidden);
assert.deepEqual(logs,[]);

// Folder bounds modelled on the submitted screenshot, with mirrored left Dock.
const fl=hooks['SBFloatyFolderView.layoutSubviews'],fw=hooks['SBFloatyFolderView.didMoveToWindow'];
function folderTest(left,full){
 const folder=new V(root,full?430:326,full?932:372,full?215:left?261:169,466);
 const panel=full?new V(folder,326,372,left?261:169,466):folder;
 if(full)folder.children=[panel];
 let attached=true;
 folder.window=()=>attached?root:null;
 panel.convertPoint_toView_=()=>[panel.x+folder.t[4],panel.y];
 const unchanged=d.t.slice(),base=page.t.slice();
 for(let i=0;i<25;i++){
  attached=true;fw(folder,()=>{});fl(folder,()=>{});fl(folder,()=>{});
  assert.equal(queue.length,1);queue.shift()();
  assert.equal(panel.x+folder.t[4],215);assert.equal(folder.t[5],0);
  fl(folder,()=>{});queue.shift()();assert.equal(panel.x+folder.t[4],215);
  attached=false;fw(folder,()=>{});
  assert.deepEqual(folder.t,I);assert.deepEqual(d.t,unchanged);assert.deepEqual(page.t,base);
 }
 attached=true;fl(folder,()=>{});attached=false;fw(folder,()=>{});queue.shift()();
 assert.deepEqual(folder.t,I);
 attached=true;folder.t=[.8,0,0,.8,0,0];fl(folder,()=>{});queue.shift()();
 assert.equal(folder.t[0],.8);
 folder.t=I;fl(folder,()=>{});queue.shift()();prefs.centerFolder=false;change();
 assert.deepEqual(folder.t,I);fl(folder,()=>{});assert.equal(queue.length,0);
 prefs.centerFolder=true;change();
}
folderTest(false,false);folderTest(false,true);

// Native search control, edge swipes, page settling and cover sheet dismissal.
const pill=new V(root,94,34,215,776);map.SBIconListPageControl=[pill];
change();assert(pill.t[4]<0);assert.equal(pill.t[5],86);
const trigger=hooks['UIRefreshControl.beginRefreshing'];
const pad=root.children.find(v=>v.gestures);
assert.deepEqual(pad.gestures.map(g=>g.direction),[4,8]);
let otherAction=0;trigger(new V(),()=>otherAction++);assert.equal(otherAction,1);
const swipe=()=>trigger(pad.gestures[0].target,()=>assert.fail('Unexpected system action'));
const home=d.t.slice(),upright=icons.map(v=>v.t.slice()),basePage=page.t.slice();
for(let i=0;i<50;i++){
 swipe();assert(d.t[4]>home[4]+85);assert(!d.hidden);
 run();assert(d.t[4]>home[4]+85);assert.deepEqual(d.t.slice(0,4),home.slice(0,4));
 assert.deepEqual(icons.map(v=>v.t),upright);swipe();assert.deepEqual(d.t,home);
}
assert.equal(d.animations['vn.solo.slide'].time,.19);
assert.equal(d.animations['vn.solo.slide'].values.at(-1),0);
const zoom=[.88,0,0,.88,2,4];
for(let i=0;i<100;i++){
 page.t=zoom;icons[0].t=zoom;run();
 assert.deepEqual(d.t,home);assert.deepEqual(page.t,zoom);assert.deepEqual(icons[0].t,zoom);
 page.t=I;icons[0].t=I;run();
 assert.deepEqual(page.t,basePage);assert.deepEqual(icons.map(v=>v.t),upright);
}
assert(!hooks['SBIconView.setHighlighted:']&&!hooks['SBDockView.layoutSubviews']&&!hooks['SBRootIconListView.layoutSubviews']);
const entries=pages.splice(0);run();assert.deepEqual(d.t,home);assert.deepEqual(page.t,basePage);
pages.push(...entries);
swipe();prefs.edgeSwipe=false;change();assert.deepEqual(d.t,home);
prefs.edgeSwipe=true;change();
const edit=hooks['SBIconController.setIsEditing:animated:'],iconEdit=hooks['SBIconView.setIsEditing:animated:'];
const key='vn.solo.editAngle';
function checkEdit(locked){
 assert.deepEqual(d.t,home);assert.deepEqual(page.t,basePage);
 assert.deepEqual(icons.map(v=>v.t),upright);
 for(const v of icons){
  const a=v.animationForKey_(key);
  if(!locked){assert(!a);continue}
  assert.equal(a.key,'transform.rotation.z');assert.equal(a.additive,false);
  assert.equal(Math.atan2(d.t[1],d.t[0])+a.values[0],0);
 }
}
for(let i=0;i<50;i++){
 edit(root,()=>checkEdit(true),true,true);
 icons[0].t=I;icons[0].removeAnimationForKey_(key);
 queue.shift()();checkEdit(true);
 edit(root,()=>{},false,true);checkEdit(true);
 queue.shift()();checkEdit(false);
}
editingState=false;
for(let i=0;i<50;i++){
 iconEdit(icons[0],()=>icons[0].isEditing=()=>true,true,true);
 queue.shift()();run();checkEdit(true);
 iconEdit(icons[0],()=>icons[0].isEditing=()=>false,false,true);
 queue.shift()();checkEdit(false);
}
editingState=true;run();queue.shift()();checkEdit(true);
prefs.edge='Trái';change();assert(d.t[4]<0&&page.t[4]>0);
prefs.edge='Phải';change();checkEdit(true);
editingState=false;run();editingState=true;run();
queue.shift()();queue.shift()();checkEdit(true);
const oldIcon=icons[2];oldIcon.p=root;icons[2]=new V(d);run();
assert(!oldIcon.animationForKey_(key));assert.deepEqual(oldIcon.t,I);checkEdit(true);
editingState=false;run();queue.shift()();checkEdit(false);
editingState=null;
const begin=hooks['SBFolderView.scrollViewWillBeginDragging:'],end=hooks['SBFolderView.scrollViewDidEndDecelerating:'];
grid.offset=0;begin(root,()=>{},grid);grid.offset=430;end(root,()=>{},grid);
assert(!grid.animationForKey_('vn.solo.page'));
const reveal=hooks['CSCoverSheetViewController.viewDidDisappear:'];
reveal(root,()=>{},true);assert(!grid.animationForKey_('vn.solo.reveal'));
const frozen=page.t.slice(),dockBefore=d.t.slice();
for(const v of [root,grid,page,d]){
 v.animationKeys=()=>['transform.scale'];
 page.t=I;run();assert.deepEqual(page.t,I);assert.deepEqual(d.t,dockBefore);
 v.animationKeys=()=>[];run();assert.deepEqual(page.t,frozen);
}
prefs.systemMotion=false;change();
grid.offset=0;begin(root,()=>{},grid);grid.offset=430;end(root,()=>{},grid);
assert.equal(grid.animations['vn.solo.page'].values[1],-6);
reveal(root,()=>{},true);assert.equal(grid.animations['vn.solo.reveal'].time,.36);
assert.equal(grid.animations['vn.solo.fade'].values.at(-1),0);
prefs.systemMotion=true;change();
for(const id of ['page','fade','reveal'])assert(!grid.animationForKey_('vn.solo.'+id));
swipe();prefs.edge='Trái';change();assert(!d.hidden&&d.t[4]===-home[4]);assert(pill.t[4]>0);
prefs.cornerSearch=false;prefs.edgeSwipe=false;change();assert.deepEqual(pill.t,I);
assert(!root.children.some(v=>v.gestures));prefs.edge='Phải';prefs.edgeSwipe=true;prefs.cornerSearch=true;change();

const third=new V(grid,430,760,1075);pages.push(third);grid.isDragging=()=>true;run();assert.deepEqual(third.t,I);
grid.isDragging=()=>false;grid.isDecelerating=()=>false;run();assert(third.t[4]<0);
prefs.diameter=40;prefs.number=false;change();assert.equal(root.children.at(-1).t[0],1.25);assert(root.children.at(-1).children[49].hidden);
assert(root.children.at(-1).children.slice(0,48).every(v=>!v.hidden));prefs.edge='Trái';change();assert(d.t[4]<0&&page.t[4]>0);const savedMap=map.SBDockView;map.SBDockView=[];
for(let n=0;n<50;n++){
 prefs.edge='Phải';change();assert(d.t[4]>0&&pages.every(v=>v.t[4]<0||v===page2));assert(third.t[4]<0);
 prefs.edge='Tra\u0301i';change();assert(d.t[4]<0&&page.t[4]>0&&third.t[4]>0);
}
grid.isDragging=()=>true;prefs.edge='Phải';change();assert(d.t[4]<0);
grid.isDragging=()=>false;queue.shift()();assert(d.t[4]>0);
prefs.edge='Trái';run();assert(d.t[4]<0&&page.t[4]>0);map.SBDockView=savedMap;
folderTest(true,false);folderTest(true,true);wifi.hidden=true;run();assert.deepEqual(cell.t,I);
prefs.rgb=true;change();tick();layoutBar(root,()=>{});sw(false);assert.equal(pulses.size,0);queue.shift()();assert.deepEqual(pill.t,I);assert(!b.hidden);for(const v of [grid,...pages,d,...icons,cell,wifi])assert.deepEqual(v.t,I);assert(!b.hidden&&!run&&!cell.hidden&&!wifi.hidden);
pages.length=0;sw(true);assert.deepEqual(d.t,I);assert.deepEqual(grid.t,I);sw(false);
pages.push(page);icons.pop();sw(true);assert.deepEqual(d.t,I);assert.deepEqual(logs,[]);console.log('OK');
