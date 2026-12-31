const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs'),crypto=require('crypto');
const pack=require('./repo.json').packages[0],buf=fs.readFileSync(__dirname+'/'+pack.file);
assert.equal(crypto.createHash('sha256').update(buf).digest('hex'),pack.sha256);
const I=[1,0,0,1,0,0];
class V{
 constructor(p,w=430,h=932,x=215,y=466){Object.assign(this,{p,w,h,x,y,t:I,hidden:false})}
 bounds(){return [0,0,this.w,this.h]}center(){return [this.x,this.y]}window(){return root}superview(){return this.p}isEqual_(v){return v===this}
 transform(){return this.t}setTransform_(t){this.t=Array.from(t)}isHidden(){return this.hidden}setHidden_(x){this.hidden=x}
 alpha(){return 1}clipsToBounds(){return false}toString(){return 'StatusBar'}chargePercent(){return .72}
 layer(){return this}initWithFrame_(){return this}addSubview_(v){v.p=this}setCenter_([x,y]){this.x=x;this.y=y}
 convertPoint_toView_(p){return p}removeFromSuperview(){this.p=null}
}
for(const method of ['CornerRadius','UserInteractionEnabled','BackgroundColor','TextAlignment','Font','TextColor','Text','Alpha'])V.prototype['set'+method+'_']=function(x){this[method]=x};
let root=new V(),d=new V(root,410,110,215,855),grid=new V(root,430,785),icons=Array.from({length:4},()=>new V(d)),b=new V(root,26,14,380,30),wifi=new V(root,20,14,350,30),cell=new V(root,22,14,320,30);
let prefs={},sw,change,run,logs=[],map={SBIconScrollView:[grid],SBIconView:icons,SBDockView:[d],_UIBatteryView:[b],_UIStatusBarWifiSignalView:[wifi],_UIStatusBarCellularSignalView:[cell]};
vm.runInNewContext(JSON.parse(buf).script,{pref:k=>prefs[k],cls:()=>({alloc:()=>new V(),whiteColor(){},systemFontOfSize_weight_(){},colorWithRed_green_blue_alpha_(){}}),views:n=>map[n]||[],log:x=>logs.push(x),onPrefs:f=>change=f,onSwitch:f=>sw=f,whenGone(){},every:(s,f)=>{run=f;return ()=>run=null}});
assert.deepEqual(logs,[]);assert(d.t[4]>0&&grid.t[4]<0&&b.hidden&&wifi.t[4]>0);run();
prefs.edge='Trái';change();assert(d.t[4]<0);wifi.hidden=true;run();assert.deepEqual(cell.t,I);
sw(false);for(const v of [grid,d,...icons,cell,wifi])assert.deepEqual(v.t,I);assert(!b.hidden&&!run);
icons.pop();sw(true);assert.deepEqual(d.t,I);assert.deepEqual(logs,[]);console.log('OK');
