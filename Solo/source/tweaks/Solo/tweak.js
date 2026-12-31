// Solo Việt. Home-screen cards for the JinSB 2.2.1 UI scripting interface.
// Standalone implementation. No hooks, app data, network or persistent layout writes.
(function(){
 'use strict';
 const TAG=170319231, DAYS=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
 const pad=n=>('0'+n).slice(-2);
 const get=(k,d)=>{let x=pref(k); return x==null?d:x;};
 const flag=(k,d)=>{let x=get(k,d);return x===true||x===1||x==='1'||x==='true';};
 let active=true, model=null, stop=null, serial=0;
 function cleanup(){
   if(stop){stop();stop=null;}
   const old=model;model=null;
   if(old && old.panel)old.panel.removeFromSuperview();
 }
 function update(m,now){
   const h=now.getHours(), min=now.getMinutes(), day=now.getDate(), dow=now.getDay();
   const t=pad(h)+':'+pad(min)+(m.seconds?':'+pad(now.getSeconds()):'');
   if(m.t!==t){m.time.setText_(t);m.t=t;
     if(m.hands){
       const angles=[(h%12+min/60)/12,min/60,now.getSeconds()/60];
       m.hands.forEach((hand,i)=>{
         const a=angles[i]*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
         hand.setTransform_([c,s,-s,c,0,0]);
       });
     }}
   const minute=h*60+min;
   if(m.progress && minute!==m.minute){
     m.progress.setFrame_([0,0,Math.max(2,m.span*minute/1440),3]);m.minute=minute;
   }
   const key=now.toDateString();
   if(key===m.day)return;
   const month=now.getMonth()+1;
   m.date.setText_(DAYS[dow]+', '+pad(day)+'/'+pad(month));
   if(m.hello)m.hello.setText_('THÁNG '+month+'  /  '+now.getFullYear());
   const index=(dow+6)%7;
   m.week.forEach((cell,i)=>{
     let d=new Date(now.getFullYear(),month-1,day-index+i,12);
     cell.label.setText_((m.big?'':cell.name+' ')+d.getDate());
     cell.view.setBackgroundColor_(i===index?m.accent:m.clear);
     cell.label.setTextColor_(i===index?m.ink:m.white);
   });
   m.day=key;
 }
 function mount(root,b){
   const big=get('size','Dải gọn')==='Thẻ lớn', W=Math.floor(b[2]), H=big?94:26;
   const safe=root.safeAreaInsets(), top=Math.max(Number(safe&&safe[0])||0,device.height>=852?59:44);
   const y=top+Math.max(0,Math.min(160,Number(get('offset',0))||0));
   const w=W-(big?36:72), r=big?26:13;
   const color=(a,c,d,e)=>cls('UIColor').colorWithRed_green_blue_alpha_(a,c,d,e);
   const white=color(1,1,1,1),ink=color(.025,.08,.15,1),clear=cls('UIColor').clearColor();
   const accent=flag('ice',true)?color(.56,.89,1,1):color(1,.82,.5,1);
   const old=root.viewWithTag_(TAG);if(old)old.removeFromSuperview();
   function view(type,frame,parent){
     const v=cls(type).alloc().initWithFrame_(frame);
     if(parent)parent.addSubview_(v);return v;
   }
   function label(p,frame,text,pt,weight,fg,align){
     const v=view('UILabel',frame,p);
     v.setText_(text); v.setTextColor_(fg);v.setTextAlignment_(align);
     v.setFont_(cls('UIFont').systemFontOfSize_weight_(pt,weight));
     v.setAdjustsFontSizeToFitWidth_(true);v.setMinimumScaleFactor_(.65);return v;
   }
   const panel=view('UIView',[(W-w)/2,y,w,H]);
   const m={panel,big,accent,white,ink,clear,week:[],seconds:flag('seconds',false),cycle:flag('cycle',false),last:Date.now()};
   model=m;
   panel.setTag_(TAG);panel.setClipsToBounds_(true);panel.layer().setCornerRadius_(r);
   panel.setBackgroundColor_(color(.025,.075,.15,.84));
   if(flag('glass',true)){
     const blur=cls('UIBlurEffect').effectWithStyle_(2);
     const bg=cls('UIVisualEffectView').alloc().initWithEffect_(blur);
     bg.setFrame_([0,0,w,H]);bg.setUserInteractionEnabled_(false);panel.addSubview_(bg);
     panel.setBackgroundColor_(color(.03,.09,.18,.34));
   }
   const scroll=view('UIScrollView',[0,0,w,H],panel);m.scroll=scroll;
   scroll.setContentInsetAdjustmentBehavior_(2);scroll.setPagingEnabled_(true);
   scroll.setBounces_(flag('bounce',true));scroll.setShowsHorizontalScrollIndicator_(false);
   scroll.setShowsVerticalScrollIndicator_(false);scroll.setContentSize_([w*3,H]);
   const a=view('UIView',[0,0,w,H],scroll), cal=view('UIView',[w,0,w,H],scroll), note=view('UIView',[2*w,0,w,H],scroll);
   const dial=big && flag('analog',true);
   if(dial){
     const face=view('UIView',[14,9,64,64],a);
     face.setBackgroundColor_(color(.93,.98,1,.96));face.layer().setCornerRadius_(32);
     for(let i=0;i<12;i++){
       const ang=i*Math.PI/6,r=i%3===0?2:1;
       const mark=view('UIView',[32+27*Math.sin(ang)-r,32-27*Math.cos(ang)-r,2*r,2*r],face);
       mark.setBackgroundColor_(ink);mark.layer().setCornerRadius_(r);
     }
     m.hands=[];
     for(const len of (m.seconds?[15,23,26]:[15,23])){
       const bar=view('UIView',[0,0,64,64],face),w0=len===15?4:len===23?2.5:1.5;
       const line=view('UIView',[32-w0/2,32-len,w0,len+3],bar);
       line.setBackgroundColor_(len===26?color(.98,.26,.13,1):ink);
       line.layer().setCornerRadius_(w0/2);m.hands.push(bar);
     }
     const pin=view('UIView',[29,29,6,6],face);pin.layer().setCornerRadius_(3);pin.setBackgroundColor_(ink);
   }
   const split=Math.round(w*(dial ? .59 : .49));
   m.time=label(a,dial?[86,9,split-90,62]:big?[17,9,split-14,60]:[13,0,split-13,H],'',dial?(m.seconds?24:31):big?43:16,.34,white,0);
   m.date=label(a,big?[split+2,32,w-split-19,28]:[split,0,w-split-12,H],'',big?18:13,.21,big?white:accent,2);
   if(big){
     m.hello=label(a,[split,15,w-split-17,18],'',12,.45,accent,2);
     m.span=w-40;
     const track=view('UIView',[20,73,m.span,3],a);track.setBackgroundColor_(color(1,1,1,.18));
     m.progress=view('UIView',[0,0,2,3],track);m.progress.setBackgroundColor_(accent);
   }
   const step=(w-20)/7;
   ['T2','T3','T4','T5','T6','T7','CN'].forEach((name,i)=>{
     const x=10+i*step;
     if(big)label(cal,[x,11,step,20],name,13,.2,accent,1);
     const cell=view('UIView',[x+1,big?35:3,step-2,big?42:20],cal);
     cell.layer().setCornerRadius_(big?15:10);
     const l=label(cell,[0,0,step-2,big?42:20],'',big?20:11,.32,white,1);
     m.week.push({name,label:l,view:cell});
   });
   const msg=String(get('message','Chúc anh một ngày thật vui!')).slice(0,100);
   if(big)label(note,[20,9,w-40,20],'LỜI NHẮC',12,.5,accent,0);
   const line=label(note,big?[20,29,w-40,52]:[12,0,w-24,H],msg,big?19:14,.24,white,big?0:1);
   if(big)line.setNumberOfLines_(2);
   const page=Math.max(0,['Đồng hồ','Lịch','Lời nhắc'].indexOf(get('page','Đồng hồ')));
   scroll.setContentOffset_([page*w,0]);update(m,new Date());
   root.addSubview_(panel);whenGone(panel,'setHidden:',1);
   log('Solo Việt • '+w+' × '+H+' • vuốt ngang để xem lịch');
   stop=every(1,()=>{
     if(!active||model!==m)return;
     try{
       const now=new Date();update(m,now);
       if(m.cycle && now.getTime()-m.last>=15000 && !scroll.isDragging() && !scroll.isDecelerating()){
         const i=Math.round(scroll.contentOffset()[0]/w);
         scroll.setContentOffset_animated_([((i+1)%3)*w,0],true);m.last=now.getTime();
       }
     }catch(e){cleanup();log('Solo Việt • đã dừng thẻ: '+e);}
   });
 }
 function refresh(){
   const id=++serial;cleanup();if(!active)return;
   function attempt(n){
     if(id!==serial||!active)return;
     try{
       for(const v of views('SBRootFolderView')){
         const b=v.bounds();
         if(v.window() && b && b[2]>=310 && b[2]<=500 && b[3]>b[2]){
           mount(v,b);return;
         }
       }
       if(n<4)after(2,()=>attempt(n+1));
       else log('Solo Việt • chưa tìm thấy màn hình chính dọc. Về Home rồi bật lại.');
     }catch(e){cleanup();log('Solo Việt • không tạo được thẻ: '+e);}
   }
   attempt(0);
 }
 onSwitch(on=>{active=!!on;refresh();});
 onPrefs(()=>{const id=++serial;after(.35,()=>{if(active&&serial===id)refresh();});});
 refresh();
})();
