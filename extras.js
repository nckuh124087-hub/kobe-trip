(function(){
"use strict";
const EKEY="kobe-trip-personal-tools-v1";
const initial={
  expenses:[],shopping:[],bookings:[],
  names:["我","旅伴"], budgetJPY:0,
  notes:"", shoppingSeeded:false
};
let extra;
try {extra=Object.assign({},initial,JSON.parse(localStorage.getItem(EKEY)||"{}"));}catch(e){extra={...initial};}
for(const k of ["expenses","shopping","bookings"])if(!Array.isArray(extra[k]))extra[k]=[];
if(!Array.isArray(extra.names)||extra.names.length!==2)extra.names=["我","旅伴"];
function store(){try{localStorage.setItem(EKEY,JSON.stringify(extra));}catch(e){alert("手機瀏覽器無法儲存資料，請先匯出備份。");}}
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const yen=n=>(Number(n)||0).toLocaleString("ja-JP",{maximumFractionDigits:0});
const money=(n,c)=>((c==="TWD"?"NT$":"¥")+yen(n));
const newid=()=>String(Date.now())+Math.random().toString(36).slice(2,8);
const dates=[["2026-12-31","12/31（四）"],["2027-01-01","1/1（五）"],["2027-01-02","1/2（六）"],["2027-01-03","1/3（日）"],["2027-01-04","1/4（一）"]];
const dateOpts=()=>dates.map(d=>'<option value="'+d[0]+'">'+d[1]+"</option>").join("");
function formValue(form,key){return (new FormData(form).get(key)||"").toString().trim();}
function num(v){let x=Number(v);return Number.isFinite(x)?x:0;}
function formBtn(label){return '<button class="btn primary" type="submit">'+label+"</button>";}
function deletion(which,id){if(!confirm("確定刪除這筆紀錄？"))return;extra[which]=extra[which].filter(r=>r.id!==id);store();rerender();}
const coupons=[
 {name:"唐吉訶德 Don Quijote",tag:"可開啟旅客條碼優惠券",desc:"旅客優惠券活動頁，可顯示即時條碼；依活動門檻可能有額外折扣。2026年11月起退稅改採離境退款，不是結帳直接免稅。請以現場適用門市、金額和條款為準。",url:"https://livejapan.com/public/operation/coupon/donki/zh-tw.html",source:"LIVE JAPAN 旅客優惠券"},
 {name:"大國藥妝 Daikoku",tag:"合作付款優惠・有條件",desc:"街口支付合作頁：需符合適用免稅門市、支付方式、消費門檻和活動有效期間。不是所有結帳方式都有折扣，赴日前再確認。",url:"https://mkt.jkopay.com/zh-TW/campaign/daikoku-coupon",source:"街口支付合作活動"},
 {name:"GU",tag:"新會員優惠・僅限線上",desc:"GU官方WELCOME優惠對首次註冊日本線上商店的符合資格會員提供優惠，但官方標示僅限線上商店、使用期限31天，不是實體門市通用券。",url:"https://faq.gu-global.com/articles/Knowledge/100006328",source:"GU官方說明"},
 {name:"UNIQLO 日本",tag:"會員優惠・需查看帳戶",desc:"日本版會員／App可能提供限定券，但使用條件、線上或門市適用範圍各不相同；請登入個人帳戶查看可用券。不能保證一般旅客皆可領取。",url:"https://faq.uniqlo.com/articles/Knowledge/100005203/",source:"UNIQLO官方說明"},
 {name:"無印良品 MUJI",tag:"會員活動・不保證折扣",desc:"可查看日本會員活動與店鋪優惠。不同國家的帳戶及優惠未必互通，沒有確認到這次旅程可直接使用的通用旅客券。",url:"https://www.muji.com/jp/ja/store",source:"MUJI日本官方"},
 {name:"神戶大丸／神戶阪急",tag:"百貨新年活動・以店公告為準",desc:"1/3可能有初賣、福袋或當日活動，並非所有商品都享折扣。出發前查當期新年活動，不提供假造優惠碼。",url:"https://www.daimaru.co.jp/kobe/",source:"神戶大丸官方"}
];
function renderCoupons(){
  $("couponGrid").innerHTML=coupons.map(c=>'<article class="coupon-card"><h3>'+esc(c.name)+'</h3><span class="status">'+esc(c.tag)+'</span><p>'+esc(c.desc)+'</p><a target="_blank" rel="noopener noreferrer" href="'+esc(c.url)+'">開啟'+esc(c.source)+' ↗</a></article>').join("");
}
function summarizeExpenses(){
 let groups={JPY:[],TWD:[]};for(const r of extra.expenses)if(groups[r.currency])groups[r.currency].push(r);
 let html='';
 for(const currency of ["JPY","TWD"]){
   const rows=groups[currency],total=rows.reduce((a,r)=>a+num(r.amount),0);
   let mine=rows.reduce((a,r)=>a+num(r.amount)*num(r.myPercent)/100,0);
   let paid=rows.reduce((a,r)=>a+(r.payer==="me"?num(r.amount):0),0);
   let owing=mine-paid;
   html+='<div class="card"><h3>'+currency+' 支出與分帳</h3><div class="mini-grid"><div class="mini-card"><small>總支出</small><strong>'+money(total,currency)+'</strong></div><div class="mini-card"><small>我應分攤</small><strong>'+money(mine,currency)+'</strong></div><div class="mini-card"><small>旅伴應分攤</small><strong>'+money(total-mine,currency)+'</strong></div></div><p class="summaryline">'+(Math.abs(owing)<0.01?'目前雙方已結清':owing>0?'我應補給旅伴：'+money(owing,currency):'旅伴應補給我：'+money(-owing,currency))+'</p>';
   html+='<details><summary>按日期查看支出</summary>';
   for(const d of dates){let v=rows.filter(r=>r.date===d[0]).reduce((a,r)=>a+num(r.amount),0);html+='<div class="daysummary"><span>'+d[1]+'</span><b>'+money(v,currency)+'</b></div>';}
   html+='</details></div>';
 }
 const totalJPY=groups.JPY.reduce((a,r)=>a+num(r.amount),0);
 const pct=extra.budgetJPY>0?Math.min(100,Math.round(totalJPY/extra.budgetJPY*100)):0;
 $("budgetSummary").innerHTML=html;
 $("budgetGoal").value=extra.budgetJPY||"";
 $("budgetMeter").innerHTML=extra.budgetJPY>0?'<div class="muted">日圓預算 '+money(extra.budgetJPY,"JPY")+'，已使用 '+pct+'%</div><div class="meter"><span style="width:'+pct+'%"></span></div>':'<p class="fineprint">可設定日圓旅行預算，進度只計日圓；台幣獨立記帳，不使用不明匯率換算。</p>';
}
function renderExpenses(){
 summarizeExpenses();
 $("expenseList").innerHTML=extra.expenses.length?extra.expenses.slice().reverse().map(r=>{
 let payer=r.payer==="me"?esc(extra.names[0]):esc(extra.names[1]);
 let category=r.category||"其他";
 return '<div class="record"><div class="linkhead"><span class="record-title">'+esc(r.title)+'</span><b>'+money(r.amount,r.currency)+'</b></div><div class="record-note">'+esc(r.date)+' · '+esc(category)+' · 付款：'+payer+' · 我分攤 '+num(r.myPercent)+'%</div><div class="record-btns"><button type="button" data-edit-expense="'+esc(r.id)+'">編輯</button><button type="button" class="danger" data-delete="expenses" data-id="'+esc(r.id)+'">刪除</button></div></div>';
 }).join(""):'<p class="muted">還沒有支出紀錄，從下面新增第一筆。</p>';
}
function renderShopping(){
 let list=extra.shopping,done=list.filter(x=>x.bought).length;
 $("shopProgress").textContent=done+"/"+list.length+" 已買";
 $("shopList").innerHTML=list.length?list.map(r=>'<div class="record"><div class="linkhead"><label style="display:flex;align-items:center;gap:9px"><input class="listtick" type="checkbox" data-shop-check="'+esc(r.id)+'" '+(r.bought?"checked":"")+'> <span '+(r.bought?'style="text-decoration:line-through;color:#84938f"':'')+'><b>'+esc(r.name)+'</b></span></label><b>'+ (r.estimate?money(r.estimate,"JPY"):"")+'</b></div><div class="record-note">'+esc(r.store||"不限店家")+' · '+esc(r.who||"兩人")+(r.memo?" · "+esc(r.memo):"")+'</div><div class="record-btns"><button type="button" data-shop-edit="'+esc(r.id)+'">編輯</button><button type="button" class="danger" data-delete="shopping" data-id="'+esc(r.id)+'">刪除</button></div></div>').join(""):'<p class="muted">還沒有購物清單，新增需要的衣服、藥妝或伴手禮。</p>';
}
function renderBookings(){
 let all=[{id:"fixedM",date:"2027-01-01",time:"13:30",title:"MOURIYA 總店（已預約）",where:"神戶三宮",kind:"餐廳",fixed:true}].concat(extra.bookings);
 $("bookingList").innerHTML=all.map(r=>'<div class="record"><div class="linkhead"><span class="record-title">'+esc(r.title)+'</span><span class="tag">'+esc(r.kind||"預約")+'</span></div><div class="record-note">'+esc(r.date||"日期待訂")+' '+esc(r.time||"")+' · '+esc(r.where||"地點待確認")+(r.memo?" · "+esc(r.memo):"")+'</div>'+(r.fixed?'<div class="record-note">已知固定行程；未儲存訂位編號。請以你持有的訂位通知為準。</div>':'<div class="record-btns"><button type="button" data-book-edit="'+esc(r.id)+'">編輯</button><button type="button" class="danger" data-delete="bookings" data-id="'+esc(r.id)+'">刪除</button></div>')+'</div>').join("");
}
const places=[
 ["飯店｜三宮PREMIER","Daiwa Roynet Hotel Kobe Sannomiya PREMIER Kobe"],
 ["GU 三宮","GU Sannomiya Kobe"],
 ["UNIQLO 神戶三宮","Uniqlo Kobe Sannomiya"],
 ["MOURIYA 總店","Mouriya Honten Kobe"],
 ["átoa 藝術水族館","Atoa Aquarium Kobe"],
 ["美利堅公園","Meriken Park Kobe"],
 ["神戶港塔","Kobe Port Tower"],
 ["北野異人館街","Kitano Ijinkan Kobe"],
 ["生田神社","Ikuta Shrine Kobe"],
 ["神戶大丸百貨","Daimaru Kobe"],
 ["神戶BAL無印良品","MUJI Kobe BAL"],
 ["南京町中華街","Nankinmachi Kobe"],
 ["神戶阪急百貨","Kobe Hankyu"],
 ["神戶機場海上碼頭","Kobe Airport Bay Shuttle Terminal"]
];
function renderNav(){
 $("navPlaces").innerHTML=places.map(p=>'<div class="navplace"><b>'+esc(p[0])+'</b><a class="btn" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p[1])+'">Google 地圖 ↗</a></div>').join("");
}
function countdown(){
 let t=Date.parse("2026-12-31T13:10:00+09:00"),diff=t-Date.now(),abs=Math.abs(diff);
 let d=Math.floor(abs/86400000),h=Math.floor(abs%86400000/3600000),m=Math.floor(abs%3600000/60000);
 $("tripCountdown").textContent=diff>0?d+"天 "+h+"小時 "+m+"分":"旅程已出發";
 $("tripCountdownLabel").textContent=diff>0?"距離12/31抵達關西機場":"神戶旅行 2026/12/31～2027/1/4";
}
function rerender(){renderExpenses();renderShopping();renderBookings();countdown();}
function seedShopping(){
 if(extra.shoppingSeeded)return;
 const seed=[["發熱衣／保暖內搭","UNIQLO","兩人"],["冬季上衣／毛衣","GU／UNIQLO","兩人"],["長褲","GU／UNIQLO","兩人"],["護唇膏／保濕","藥妝店","兩人"],["日本零食","唐吉訶德","兩人"],["無印良品雜貨","神戶BAL","兩人"],["神戶伴手禮","大丸／阪急","兩人"]];
 extra.shopping=seed.map(x=>({id:newid(),name:x[0],store:x[1],who:x[2],estimate:0,memo:"",bought:false})).concat(extra.shopping);
 extra.shoppingSeeded=true;store();
}
function setExpFields(r){
 const f=$("expenseForm");f.elements.date.value=r.date;f.elements.title.value=r.title;f.elements.amount.value=r.amount;f.elements.currency.value=r.currency;f.elements.category.value=r.category||"購物";f.elements.payer.value=r.payer;f.elements.myPercent.value=r.myPercent;f.dataset.edit=r.id;$("expenseSubmit").textContent="更新支出";
}
function setShopFields(r){
 const f=$("shopForm");["name","store","who","estimate","memo"].forEach(k=>f.elements[k].value=r[k]||"");f.dataset.edit=r.id;$("shopSubmit").textContent="更新品項";
}
function setBookFields(r){
 const f=$("bookingForm");["date","time","title","kind","where","memo"].forEach(k=>f.elements[k].value=r[k]||"");f.dataset.edit=r.id;$("bookingSubmit").textContent="更新訂位";
}
$("expenseForm").addEventListener("submit",e=>{
 e.preventDefault();const f=e.target;let amount=num(formValue(f,"amount")),myPercent=num(formValue(f,"myPercent"));
 if(!formValue(f,"title")||!(amount>0)||myPercent<0||myPercent>100){alert("請填寫項目、正數金額、0～100的分攤比例");return;}
 const r={id:f.dataset.edit||newid(),date:formValue(f,"date"),title:formValue(f,"title"),amount:Math.round(amount*100)/100,currency:formValue(f,"currency"),category:formValue(f,"category"),payer:formValue(f,"payer"),myPercent:myPercent};
 extra.expenses=extra.expenses.filter(x=>x.id!==r.id).concat(r);store();f.reset();delete f.dataset.edit;$("expenseSubmit").textContent="新增支出";rerender();
});
$("shopForm").addEventListener("submit",e=>{
 e.preventDefault();const f=e.target;if(!formValue(f,"name")){alert("請填商品名稱");return;}
 const prev=extra.shopping.find(r=>r.id===f.dataset.edit);
 const r={id:f.dataset.edit||newid(),name:formValue(f,"name"),store:formValue(f,"store"),who:formValue(f,"who"),estimate:Math.max(0,num(formValue(f,"estimate"))),memo:formValue(f,"memo"),bought:!!prev?.bought};
 extra.shopping=extra.shopping.filter(x=>x.id!==r.id).concat(r);store();f.reset();delete f.dataset.edit;$("shopSubmit").textContent="加入購物清單";rerender();
});
$("bookingForm").addEventListener("submit",e=>{
 e.preventDefault();const f=e.target;if(!formValue(f,"title")){alert("請填預約名稱");return;}
 const r={id:f.dataset.edit||newid(),date:formValue(f,"date"),time:formValue(f,"time"),title:formValue(f,"title"),kind:formValue(f,"kind"),where:formValue(f,"where"),memo:formValue(f,"memo")};
 extra.bookings=extra.bookings.filter(x=>x.id!==r.id).concat(r);store();f.reset();delete f.dataset.edit;$("bookingSubmit").textContent="新增訂位";rerender();
});
document.addEventListener("click",e=>{
 const del=e.target.closest("[data-delete]");if(del){deletion(del.dataset.delete,del.dataset.id);return;}
 const exp=e.target.closest("[data-edit-expense]");if(exp){let r=extra.expenses.find(x=>x.id===exp.dataset.editExpense);if(r){setExpFields(r);$("expenseForm").scrollIntoView({behavior:"smooth",block:"center"});}return;}
 const sh=e.target.closest("[data-shop-edit]");if(sh){let r=extra.shopping.find(x=>x.id===sh.dataset.shopEdit);if(r){setShopFields(r);$("shopForm").scrollIntoView({behavior:"smooth",block:"center"});}return;}
 const bk=e.target.closest("[data-book-edit]");if(bk){let r=extra.bookings.find(x=>x.id===bk.dataset.bookEdit);if(r){setBookFields(r);$("bookingForm").scrollIntoView({behavior:"smooth",block:"center"});}}
});
document.addEventListener("change",e=>{
 if(e.target.matches("[data-shop-check]")){let r=extra.shopping.find(x=>x.id===e.target.dataset.shopCheck);if(r){r.bought=e.target.checked;store();renderShopping();}}
});
$("saveBudget").addEventListener("click",()=>{extra.budgetJPY=Math.max(0,num($("budgetGoal").value));store();renderExpenses();});
$("saveNames").addEventListener("click",()=>{extra.names=[$("nameMe").value.trim()||"我",$("nameOther").value.trim()||"旅伴"];store();renderExpenses();});
function extraBackup(){
 const blob=new Blob([JSON.stringify({savedAt:new Date().toISOString(),extras:extra,checklist:window.state?.checks||null},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="神戶旅行_記帳購物訂位_備份.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$("exportExtra").addEventListener("click",extraBackup);
$("importExtra").addEventListener("change",async e=>{
 const f=e.target.files[0];if(!f)return;
 try{let obj=JSON.parse(await f.text());let x=obj.extras;
 if(!x||!Array.isArray(x.expenses)||!Array.isArray(x.shopping)||!Array.isArray(x.bookings))throw Error("不是本網站工具的備份檔");
 if(!confirm("匯入會取代此瀏覽器的記帳、購物及訂位資料，確定嗎？"))return;
 extra=Object.assign({},initial,x);store();$("nameMe").value=extra.names?.[0]||"我";$("nameOther").value=extra.names?.[1]||"旅伴";rerender();alert("工具資料已還原。");
 }catch(err){alert("匯入失敗："+err.message);}finally{e.target.value="";}
});
$("nameMe").value=extra.names[0];$("nameOther").value=extra.names[1];
$("expenseForm").elements.date.innerHTML=dateOpts();
$("bookingForm").elements.date.innerHTML='<option value="">未指定</option>'+dateOpts();
$("expenseForm").elements.date.value="2026-12-31";
renderCoupons();renderNav();seedShopping();rerender();setInterval(countdown,60000);
})();