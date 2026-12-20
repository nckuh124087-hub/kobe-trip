(function(){
"use strict";
const EKEY="kobe-trip-personal-tools-v1";
const initial={
  shopping:[],bookings:[], shoppingSeeded:false
};
let extra;
try {extra=Object.assign({},initial,JSON.parse(localStorage.getItem(EKEY)||"{}"));}catch(e){extra={...initial};}
for(const k of ["shopping","bookings"])if(!Array.isArray(extra[k]))extra[k]=[];
delete extra.expenses;delete extra.names;delete extra.budgetJPY;
function store(){try{localStorage.setItem(EKEY,JSON.stringify(extra));}catch(e){alert("手機瀏覽器無法儲存資料，請先匯出備份。");}}
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const yen=n=>(Number(n)||0).toLocaleString("ja-JP",{maximumFractionDigits:0});
const money=n=>"¥"+yen(n);
const newid=()=>String(Date.now())+Math.random().toString(36).slice(2,8);
const dates=[["2026-12-31","12/31（四）"],["2027-01-01","1/1（五）"],["2027-01-02","1/2（六）"],["2027-01-03","1/3（日）"],["2027-01-04","1/4（一）"]];
const dateOpts=()=>dates.map(d=>'<option value="'+d[0]+'">'+d[1]+"</option>").join("");
function formValue(form,key){return (new FormData(form).get(key)||"").toString().trim();}
function num(v){let x=Number(v);return Number.isFinite(x)?x:0;}
function formBtn(label){return '<button class="btn primary" type="submit">'+label+"</button>";}
function deletion(which,id){if(!confirm("確定刪除這筆紀錄？"))return;extra[which]=extra[which].filter(r=>r.id!==id);store();rerender();}
function renderShopping(){
 let list=extra.shopping,done=list.filter(x=>x.bought).length;
 $("shopProgress").textContent=done+"/"+list.length+" 已買";
 $("shopList").innerHTML=list.length?list.map(r=>'<div class="record"><div class="linkhead"><label style="display:flex;align-items:center;gap:9px"><input class="listtick" type="checkbox" data-shop-check="'+esc(r.id)+'" '+(r.bought?"checked":"")+'> <span '+(r.bought?'style="text-decoration:line-through;color:#84938f"':'')+'><b>'+esc(r.name)+'</b></span></label><b>'+ (r.estimate?money(r.estimate):"")+'</b></div><div class="record-note">'+esc(r.store||"不限店家")+' · '+esc(r.who||"兩人")+(r.memo?" · "+esc(r.memo):"")+'</div><div class="record-btns"><button type="button" data-shop-edit="'+esc(r.id)+'">編輯</button><button type="button" class="danger" data-delete="shopping" data-id="'+esc(r.id)+'">刪除</button></div></div>').join(""):'<p class="muted">還沒有購物清單，新增需要的衣服、藥妝或伴手禮。</p>';
}
function renderBookings(){
 let all=[{id:"fixedM",date:"2027-01-01",time:"13:30",title:"MOURIYA 總店（已預約）",where:"神戶三宮",kind:"餐廳",fixed:true}, {id:"fixedC",date:"2027-01-02",time:"12:00",title:"Tonkatsu comocchi（已預約）",where:"神戶市中央區加納町4-10-3",kind:"餐廳",fixed:true}].concat(extra.bookings);
 $("bookingList").innerHTML=all.map(r=>'<div class="record"><div class="linkhead"><span class="record-title">'+esc(r.title)+'</span><span class="tag">'+esc(r.kind||"預約")+'</span></div><div class="record-note">'+esc(r.date||"日期待訂")+' '+esc(r.time||"")+' · '+esc(r.where||"地點待確認")+(r.memo?" · "+esc(r.memo):"")+'</div>'+(r.fixed?'<div class="record-note">已知固定行程；未儲存訂位編號。請以你持有的訂位通知為準。</div>':'<div class="record-btns"><button type="button" data-book-edit="'+esc(r.id)+'">編輯</button><button type="button" class="danger" data-delete="bookings" data-id="'+esc(r.id)+'">刪除</button></div>')+'</div>').join("");
}
const places=[
 ["機場T2 Lawson午餐","Lawson Kansai International Airport Terminal 2 1F Japan"],
 ["飯店｜三宮PREMIER","Daiwa Roynet Hotel Kobe Sannomiya PREMIER Kobe"],
 ["魚心三宮店｜晚餐候選","元祖ぶっち切り寿司 魚心 三宮店 北長狭通1-4-2 神戸"],
 ["GU 三宮","GU Sannomiya Kobe"],
 ["UNIQLO 神戶三宮","Uniqlo Kobe Sannomiya"],
 ["MOURIYA 總店","Mouriya Honten Kobe"],
 ["átoa 藝術水族館","Atoa Aquarium Kobe"],
 ["美利堅公園","Meriken Park Kobe"],
 ["神戶港塔","Kobe Port Tower"],
 ["北野異人館街","Kitano Ijinkan Kobe"],
 ["Seria 三宮中心街店","Seria Sannomiya Center Gai 1-6-18 Kobe"],
 ["3COINS 神戶店","3COINS Kobe 2-10-7 Sannomiyacho"],
 ["大創 三宮中心街店","DAISO Sannomiya Center Gai 2-10-7 Kobe"],
 ["北野坂西村咖啡店","北野坂にしむら珈琲店 兵庫県神戸市中央区山本通2-1-20"],
 ["Tonkatsu comocchi 炸豬排","Tonkatsu comocchi 4-10-3 Kanocho Kobe"],
 ["生田神社","Ikuta Shrine Kobe"],
 ["神戶大丸百貨","Daimaru Kobe"],
 ["元町商店街1番街｜彈性備案","元町商店街1番街 ラ・ルーチェ 神戸 日本"],
 ["神戶BAL無印良品","MUJI Kobe BAL"],
 ["南京町中華街","Nankinmachi Kobe"],
 ["神戶阪急百貨","Kobe Hankyu"],
 ["ete bijoux｜神戶大丸1F","ete bijoux Daimaru Kobe 1F"],
 ["agete｜神戶阪急1F","agete Kobe Hankyu 1F"],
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
function rerender(){renderShopping();renderBookings();countdown();}
function seedJewelry(){
 if(extra.jewelrySeeded)return;
 const products=[["ete／ete bijoux 飾品","神戶大丸百貨1F"],["agete 飾品","神戶阪急百貨1F"]];
 for(const [name,storeName] of products){if(!extra.shopping.some(x=>x.name.toLowerCase().includes(name.split(" ")[0].toLowerCase()))) extra.shopping.push({id:newid(),name,store:storeName,who:"我",estimate:0,memo:"1/3 逛飾品；依現場新年營業狀況",bought:false});}
 extra.jewelrySeeded=true;store();
}
function seedVarietyStores(){
 if(extra.varietyStoresSeeded)return;
 for(const [name,storeName] of [["Seria 雜貨","Seria 三宮中心街店"],["3COINS 生活雜貨","3COINS 神戶店"],["大創旅行用品／文具","大創 三宮中心街店"]]){
  if(!extra.shopping.some(x=>x.name===name))extra.shopping.push({id:newid(),name,store:storeName,who:"兩人",estimate:0,memo:"1/2下午｜先確認正月營業",bought:false});
 }
 extra.varietyStoresSeeded=true;store();
}
function seedShopping(){
 if(extra.shoppingSeeded)return;
 const seed=[["發熱衣／保暖內搭","UNIQLO","兩人"],["冬季上衣／毛衣","GU／UNIQLO","兩人"],["長褲","GU／UNIQLO","兩人"],["護唇膏／保濕","藥妝店","兩人"],["日本零食","唐吉訶德","兩人"],["無印良品雜貨","神戶BAL","兩人"],["神戶伴手禮","大丸／阪急","兩人"]];
 extra.shopping=seed.map(x=>({id:newid(),name:x[0],store:x[1],who:x[2],estimate:0,memo:"",bought:false})).concat(extra.shopping);
 extra.shoppingSeeded=true;store();
}
function setShopFields(r){
 const f=$("shopForm");["name","store","who","estimate","memo"].forEach(k=>f.elements[k].value=r[k]||"");f.dataset.edit=r.id;$("shopSubmit").textContent="更新品項";
}
function setBookFields(r){
 const f=$("bookingForm");["date","time","title","kind","where","memo"].forEach(k=>f.elements[k].value=r[k]||"");f.dataset.edit=r.id;$("bookingSubmit").textContent="更新訂位";
}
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
 const sh=e.target.closest("[data-shop-edit]");if(sh){let r=extra.shopping.find(x=>x.id===sh.dataset.shopEdit);if(r){setShopFields(r);$("shopForm").scrollIntoView({behavior:"smooth",block:"center"});}return;}
 const bk=e.target.closest("[data-book-edit]");if(bk){let r=extra.bookings.find(x=>x.id===bk.dataset.bookEdit);if(r){setBookFields(r);$("bookingForm").scrollIntoView({behavior:"smooth",block:"center"});}}
});
document.addEventListener("change",e=>{
 if(e.target.matches("[data-shop-check]")){let r=extra.shopping.find(x=>x.id===e.target.dataset.shopCheck);if(r){r.bought=e.target.checked;store();renderShopping();}}
});
function extraBackup(){
 const blob=new Blob([JSON.stringify({savedAt:new Date().toISOString(),extras:extra},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="神戶旅行_購物訂位_備份.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$("exportExtra").addEventListener("click",extraBackup);
$("importExtra").addEventListener("change",async e=>{
 const f=e.target.files[0];if(!f)return;
 try{let obj=JSON.parse(await f.text());let x=obj.extras;
 if(!x||!Array.isArray(x.shopping)||!Array.isArray(x.bookings))throw Error("不是本網站工具的備份檔");
 if(!confirm("匯入會取代此瀏覽器的購物及訂位資料，確定嗎？"))return;
 extra=Object.assign({},initial,x);delete extra.expenses;delete extra.names;delete extra.budgetJPY;store();rerender();alert("工具資料已還原。");
 }catch(err){alert("匯入失敗："+err.message);}finally{e.target.value="";}
});
$("bookingForm").elements.date.innerHTML='<option value="">未指定</option>'+dateOpts();
renderNav();seedShopping();seedJewelry();seedVarietyStores();rerender();setInterval(countdown,60000);
})();