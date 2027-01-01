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
 addAnimation_forKey_(a,k){(this.animations??={})[k]=a}
 setValues_(v){this.values=v}setDuration_(v){this.time=v}setAdditive_(v){this.additive=v}
 contentOffset(){return [this.offset||0,0]}
 constructor(p,w=430,h=932,x=215,y=466){Object.assign(this,{p,w,h,x,y,t:I,hidden:false})}
 bounds(){return [0,0,this.w,this.h]}center(){return [this.x,this.y]}window(){return root}superview(){return this.p}isEqual_(v){return v===this}
 transform(){return this.t}setTransform_(t){this.t=Array.from(t)}isHidden(){return this.hidden}setHidden_(x){this.hidden=x}
 alpha(){return 1}clipsToBounds(){return false}toString(){return 'StatusBar'}chargePercent(){return level}
 anchorPoint(){return this.anchor||[.5,.5]}layer(){return this}initWithFrame_(f){this.frame=f;return this}
 setImage_forState_(v){this.image=v}
 addTarget_action_forControlEvents_(t){this.target=t}
addSubview_(v){v.p=this;(this.children??=[]).push(v)} subviews(){return this.children||[]}setCenter_([x,y]){this.x=x;this.y=y}
 convertPoint_toView_(p){return p}removeFromSuperview(){if(this.p)this.p.children=this.p.subviews().filter(v=>v!==this);this.p=null}
}
for(const method of [...'ClipsToBounds AdjustsFontSizeToFitWidth MinimumScaleFactor ContentMode TintColor AccessibilityLabel Image PagingEnabled ContentInsetAdjustmentBehavior ContentSize DirectionalLockEnabled ShowsHorizontalScrollIndicator'.split(' '),'CornerRadius','UserInteractionEnabled','BackgroundColor','TextAlignment','Font','TextColor','Text','Alpha'])V.prototype['set'+method+'_']=function(x){this[method]=x};
let root=new V(),d=new V(root,410,110,215,855),grid=new V(root,430,785),icons=Array.from({length:4},()=>new V(d)),b=new V(root,26,14,380,30),wifi=new V(root,20,14,350,30),cell=new V(root,22,14,320,30);
let saving=false,charging=0,level=.72,strength=3,signal=2,available=true;
root.toString=()=>'<STUIStatusBar: mock>';root.children=[wifi,cell,b];
wifi.toString=()=>'<STUIStatusBarWifiSignalView: x>';cell.toString=()=>'<STUIStatusBarDualCellularSignalView: y>';
const entry=n=>({isEnabled:()=>n>=0,displayValue:()=>n});
root.currentData=()=>available?{mainBatteryEntry:()=>({state:()=>charging,saverModeActive:()=>saving}),wifiEntry:()=>entry(strength),cellularEntry:()=>entry(signal)}:null;
root.currentAggregatedData=()=>null;
const page=new V(grid,430,760),page2=new V(grid,430,760,645),pages=[page,page2];
page2.anchor=[0,0];
let prefs={carousel:false},sw,change,run,logs=[],map={SBRootIconListView:pages,SBIconListView:pages,SBIconScrollView:[grid],SBIconView:icons,SBDockView:[d],_UIBatteryView:[b],_UIStatusBarWifiSignalView:[wifi],_UIStatusBarCellularSignalView:[cell]};
let layoutBar,queue=[],hooks={};
const commands=[];
let playing=false,hasWeather=true,track='Bài thử';
const picture={isKindOfClass_:()=>true};
const samplePlayer={isPlaying:()=>playing,nowPlayingInfo:()=>({title:track,artist:'Nghệ sĩ',artwork:picture}),respondsToSelector_:()=>true,call:(...args)=>commands.push(args)};
const mockClasses={
 SBMediaController:{sharedInstance:()=>samplePlayer},
 WeatherPreferences:{sharedPreferences:()=>({localWeatherCity:()=>hasWeather?{temperature:()=>({celsius:()=>25.6}),name:()=>'Huế'}:null})},
 UIImage:{systemImageNamed_:x=>x},
 NSTimeZone:{timeZoneWithName_:z=>({secondsFromGMT:()=>({'Asia/Tokyo':9,'Europe/Paris':1,'America/Los_Angeles':-8,'Australia/Sydney':11}[z]*3600)})}
};

vm.runInNewContext(JSON.parse(buf).script,{hook:(c,m,f)=>{hooks[c+"."+m]=f;if(c==="STUIStatusBar")layoutBar=f},after:(s,f)=>queue.push(f),pref:k=>prefs[k],cls:name=>mockClasses[name]||({animationWithKeyPath_:()=>new V(),alloc:()=>new V(),whiteColor(){return "white"},systemFontOfSize_weight_(){},colorWithRed_green_blue_alpha_(...args){return args.slice(0,3).map(x=>Math.round(x*255)).join(",")}}),views:n=>map[n]||[],log:x=>{if(!x.startsWith('Solo 0.3.5 • đủ '))logs.push(x)},onPrefs:f=>change=f,onSwitch:f=>sw=f,whenGone(){},every:(s,f)=>{run=f;return ()=>run=null}});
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
for(let i=0;i<50;i++){swipe();assert(d.hidden);run();assert(d.hidden);swipe();assert(!d.hidden)}
assert.equal(d.animations['vn.solo.dockFade'].time,.17);
const begin=hooks['SBFolderView.scrollViewWillBeginDragging:'],end=hooks['SBFolderView.scrollViewDidEndDecelerating:'];
grid.offset=0;begin(root,()=>{},grid);grid.offset=430;end(root,()=>{},grid);
assert.equal(grid.animations['vn.solo.page'].values[1],-6);
const reveal=hooks['CSCoverSheetViewController.viewDidDisappear:'];
reveal(root,()=>{},true);assert.equal(grid.animations['vn.solo.reveal'].time,.36);
assert.equal(grid.animations['vn.solo.fade'].values.at(-1),0);
swipe();prefs.edge='Trái';change();assert(!d.hidden);assert(pill.t[4]>0);
prefs.cornerSearch=false;prefs.edgeSwipe=false;change();assert.deepEqual(pill.t,I);
assert(!root.children.some(v=>v.gestures));prefs.edge='Phải';prefs.edgeSwipe=true;prefs.cornerSearch=true;change();

function topCard(){
 const panel=root.children.find(v=>v.children?.some(a=>a.PagingEnabled));
 return panel.children[0];
}
prefs.carousel=true;change();
assert.deepEqual(logs,[]);
const carousel=topCard(),[music,world,weather,calendar]=carousel.children;
assert.equal(carousel.ContentSize[0],carousel.frame[2]*4);
assert.equal(world.children.length,12);assert.equal(calendar.children.length,15);
assert.equal(weather.children[1].Text,'26°C');assert.equal(weather.children[2].Text,'Huế');
assert.match(music.children[2].Text,/Chào|Chúc/);
playing=true;run();assert.equal(music.children[2].Text,track);assert.equal(music.children[1].Image,picture);
assert.equal(music.children[5].image,'pause.fill');
for(const btn of music.children.slice(4)){trigger(btn.target,()=>assert.fail());queue.shift()()}
assert.deepEqual(commands,[['changeTrack:eventSource:',-1,0],['togglePlayPauseForEventSource:',0],['changeTrack:eventSource:',1,0]]);
track='Bài khác';run();assert.equal(music.children[2].Text,track);
playing=false;run();assert.equal(music.children[1].Image,null);assert.equal(music.children[5].image,'play.fill');
assert.equal(topCard(),carousel);
hasWeather=false;prefs.carousel=false;change();assert.equal(carousel.p.p,null);
prefs.carousel=true;change();assert.equal(topCard().children[2].children[1].Text,'Chưa có dữ liệu');
prefs.dock=false;change();assert(!root.children.some(v=>v.children?.some(a=>a.PagingEnabled)));
prefs.dock=true;prefs.carousel=false;change();assert.deepEqual(logs,[]);

// A home host exists even if the Dock isn't available yet.
const independent=new V(root);map.SBRootFolderView=[independent];
map.SBDockView=[];prefs.carousel=true;change();
assert.match(independent.children[0].Text,/Chào|Chúc/);
assert(logs.shift().includes('gọn'));map.SBDockView=[d];run();
assert(independent.children[0].children[0].PagingEnabled);
independent.children[0].removeFromSuperview();run();assert.equal(independent.children.length,1);
prefs.carousel=false;change();assert.equal(independent.children.length,0);
mockClasses.UIScrollView={alloc(){throw Error('simulated missing scroll view')}};
prefs.carousel=true;change();
assert.match(independent.children[0].Text,/Chào|Chúc/);
assert(logs.shift().includes('dự phòng'));assert(logs.shift().includes('gọn'));
playing=true;run();assert(independent.children[0].Text.includes(track));
playing=false;delete mockClasses.UIScrollView;
prefs.carousel=false;map.SBDockView=[d];map.SBRootFolderView=[];change();
assert.equal(independent.children.length,0);assert.deepEqual(logs,[]);
// Both packages enabled, standalone arriving late, compact mode and removal.
map.SBRootFolderView=[root];
root.viewWithTag_=id=>root.children.find(v=>v.tag===id);
const external=new V(root,288,120);external.tag=7310339;
prefs.carousel=true;change();const original=topCard();
root.addSubview_(external);run();
assert.equal(original.p.p,null);assert.equal(external.p,root);assert.equal(page.t[5],48);
const dockPosition=d.t.slice();
prefs.gridY=48;change();assert.equal(page.t[5],48);
prefs.carousel=false;prefs.gridY=0;change();assert.equal(page.t[5],48);
external.h=82;grid.isDragging=()=>true;run();assert.equal(page.t[5],48);
grid.isDragging=()=>false;run();assert.equal(page.t[5],10);
external.h=120;run();assert.equal(page.t[5],48);assert.deepEqual(d.t,dockPosition);
external.setHidden_(true);run();assert.equal(page.t[5],0);
external.setHidden_(false);run();assert.equal(page.t[5],48);
external.removeFromSuperview();run();assert.equal(page.t[5],0);
prefs.carousel=true;change();assert(topCard());
prefs.carousel=false;map.SBRootFolderView=[];change();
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
layoutBar(root,()=>{});sw(false);queue.shift()();assert.deepEqual(pill.t,I);assert(!b.hidden);for(const v of [grid,...pages,d,...icons,cell,wifi])assert.deepEqual(v.t,I);assert(!b.hidden&&!run&&!cell.hidden&&!wifi.hidden);
pages.length=0;sw(true);assert.deepEqual(d.t,I);assert.deepEqual(grid.t,I);sw(false);
pages.push(page);icons.pop();sw(true);assert.deepEqual(d.t,I);assert.deepEqual(logs,[]);console.log('OK');
