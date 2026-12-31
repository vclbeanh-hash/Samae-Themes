const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto');
const index=JSON.parse(fs.readFileSync('Solo/repo.json')),pack=index.packages[0],file=fs.readFileSync('Solo/'+pack.file);
assert.equal(crypto.createHash('sha256').update(file).digest('hex'),pack.sha256);
const pkg=JSON.parse(file);
class View{
 constructor(name){this.name=name;this.kids=[];this.offset=[0,0]}
 addSubview_(v){v.parent=this;this.kids.push(v)}
 viewWithTag_(tag){return this.kids.find(v=>v.Tag===tag)}
 removeFromSuperview(){this.parent.kids=this.parent.kids.filter(v=>v!==this)}
 window(){return true} bounds(){return [0,0,width,900]} safeAreaInsets(){return [59,0,34,0]}
 layer(){return this} initWithFrame_(f){this.f=f;return this}initWithEffect_(){return this}
 isDragging(){return false}isDecelerating(){return false}contentOffset(){return this.offset}
 setContentOffset_(x){this.offset=x}setContentOffset_animated_(x){this.offset=x}
}
for(const k of 'Text TextColor TextAlignment Font AdjustsFontSizeToFitWidth MinimumScaleFactor Tag ClipsToBounds CornerRadius BackgroundColor Frame UserInteractionEnabled ContentInsetAdjustmentBehavior PagingEnabled Bounces ShowsHorizontalScrollIndicator ShowsVerticalScrollIndicator ContentSize NumberOfLines Transform Hidden'.split(' '))View.prototype['set'+k+'_']=function(x){this[k]=x};
let width,now,sw,changed,stop,tick,ready=true,delayed=[],prefs={},root=new View('root'),logs=[];
class Time extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
const api={Date:Time,device:{height:932},pref:k=>prefs[k],views:()=>ready?[root]:[],onSwitch:f=>sw=f,onPrefs:f=>changed=f,after:(s,f)=>delayed.push(f),every:(s,f)=>{tick=f;return ()=>tick=null},whenGone(){},log:s=>logs.push(s),cls:n=>({alloc:()=>new View(n),colorWithRed_green_blue_alpha_:()=>1,clearColor:()=>0,effectWithStyle_:()=>1,systemFontOfSize_weight_:()=>1})};
width=430;now=+new Date(2026,11,31,23,59,58);vm.runInNewContext(pkg.script,api);
const scroll=()=>root.kids[0].kids.at(-1);
assert.equal(scroll().kids[0].kids[0].Text,'23:59');now+=3000;tick();
assert.equal(scroll().kids[0].kids[1].Text,'Thứ sáu, 01/01');
for(width of [320,375,390,430,440]){
 for(const size of ['Thẻ lớn','Dải gọn']){
 prefs={size,cycle:true,seconds:true,page:'Lịch'};changed();delayed.shift()();
 assert.equal(root.kids.length,1);let s=scroll();assert.equal(s.offset[0],s.f[2]);now+=16000;tick();assert.equal(s.offset[0],2*s.f[2]);
 if(size==='Thẻ lớn')assert.equal(s.kids[0].kids[0].kids[12].Transform.length,6);
 sw(false);assert.equal(root.kids.length,0);assert(!tick);sw(true);assert.equal(root.kids.length,1);
 }}
sw(false);ready=false;sw(true);ready=true;delayed.shift()();assert.equal(root.kids.length,1);assert(!logs.some(x=>x.includes('không tạo')));console.log('OK package, 10 layouts, clock, date rollover, first page, cycle, teardown, retry');
