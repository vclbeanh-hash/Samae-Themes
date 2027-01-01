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

V.prototype.setTag_=function(v){this.tag=v};
V.prototype.viewWithTag_=function(t){return this.subviews().find(v=>v.tag===t)};
let broken=false;
for(const k of ['NumberOfLines','Frame','ShowsVerticalScrollIndicator'])V.prototype['set'+k+'_']=function(x){this[k]=x};
V.prototype.setContentOffset_=function(p){this.pos=p};
V.prototype.contentOffset=function(){return this.pos||[0,0]};
V.prototype.sizeThatFits_=()=>[260,480];
vm.runInNewContext(JSON.parse(buf).script,{hook:(c,m,f)=>{hooks[c+"."+m]=f;if(c==="STUIStatusBar")layoutBar=f},after:(s,f)=>queue.push(f),pref:k=>prefs[k],cls:name=>broken&&name==="UIScrollView"?null:mockClasses[name]||({animationWithKeyPath_:()=>new V(),alloc:()=>new V(),whiteColor(){return "white"},systemFontOfSize_weight_(){},colorWithRed_green_blue_alpha_(...args){return args.slice(0,3).map(x=>Math.round(x*255)).join(",")}}),views:n=>map[n]||[],log:x=>{if(!x.startsWith('Solo 0.3.2 • đủ '))logs.push(x)},onPrefs:f=>change=f,onSwitch:f=>sw=f,whenGone(){},every:(s,f)=>{run=f;return ()=>run=null}});
const cards=()=>root.children.filter(x=>x.tag===7310339);
assert.equal(cards().length,0);
map.SBRootFolderView=[root];run();
assert.match(cards()[0].Text,/0.3.4/);
queue.shift()();run();
assert.equal(cards().length,1);
const panel=cards()[0], [first,clock,sky,week]=panel.children.at(-1).children;
const vertical=first.children[0], [music,words]=vertical.children;
assert.deepEqual(Array.from(panel.frame),[26,63,288,120]);
assert.equal(panel.frame[1]+panel.frame[3],183);
assert.match(music.children[2].Text,/Chào|Chúc/);
assert.match(clock.children[1].Text,/\d\d:\d\d/);
assert.equal(sky.children[1].Text,'26°C');assert.match(week.children[0].Text,/Tháng/);
playing=true;run();assert.match(music.children[2].Text,/Bài thử/);assert.equal(music.children[1].Image,picture);
const dict={title:'Test B',artist:'B',lyrics:'[00:01.00]A\n[00:06.00]B',elapsedPlaybackTime:2};
samplePlayer.nowPlayingInfo=()=>new Proxy({objectForKey_:k=>dict[k]},{get:(o,k)=>o[k]||(()=>{})});
run();assert.equal(music.children[2].Text,'Test B');assert.equal(music.children[1].Image,null);
vertical.pos=[0,120];run();assert.equal(words.Text,'A');dict.elapsedPlaybackTime=7;run();assert.equal(words.Text,'B');
dict.elapsedPlaybackTime=2;run();assert.equal(words.Text,'A');
dict.title='Test C';dict.lyrics='Demo';run();assert.equal(vertical.pos[1],0);vertical.pos=[0,120];run();assert.equal(words.Text,'Demo');assert.equal(vertical.ContentSize[1],622);
playing=false;run();assert.equal(words.Text,'');assert.equal(vertical.ContentSize[1],120);
playing=true;samplePlayer.nowPlayingInfo=()=>null;
samplePlayer.nowPlayingApplication=()=>({bundleIdentifier:()=>'com.apple.Music'});
mockClasses.MPMusicPlayerController={systemMusicPlayer:()=>({nowPlayingItem:()=>({title:()=>'Track',artist:()=>'Artist',artwork:()=>picture})})};
run();assert.equal(music.children[2].Text,'Track');assert.equal(music.children[1].Image,picture);
vertical.pos=[0,120];run();assert.match(words.Text,/Chưa có/);
let forwarded=0;
for(const b of music.children.filter(c=>c.target))hooks['UIRefreshControl.endRefreshing'](b.target,()=>forwarded++);
hooks['UIRefreshControl.endRefreshing'](new V(),()=>forwarded++);
assert.equal(forwarded,1);assert.equal(commands.length,3);
sw(false);assert.equal(cards().length,0);assert(!run);
broken=true;sw(true);while(queue.length)queue.shift()();run();assert.match(cards()[0].Text,/0.3.4/);
broken=false;sw(false);sw(true);sw(false);queue.shift()();assert.equal(cards().length,0);
sw(true);queue.shift()();for(let n=0;n<50;n++)run();assert.equal(cards().length,1);
assert.deepEqual(d.t,I);assert.deepEqual(page.t,I);
console.log('OK',logs);

prefs.large=false;prefs.side='Trái';change();queue.shift()();assert.deepEqual(Array.from(cards()[0].frame),[116,63,288,82]);
