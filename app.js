const SUPABASE_URL="https://xncchiwlxfoytvycjvvo.supabase.co";
const SUPABASE_KEY="sb_publishable_1c9rkFyjtQUZmRBor3PKMA_P16gBFVW";
const API=SUPABASE_URL+"/rest/v1/news?select=id,title,summary,article_body,source_links,source,category,published_at,is_pinned,image_url&is_hidden=eq.false&generation_status=eq.published&order=published_at.desc&limit=60";

let language="ar",news=[],category="all";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function setLanguage(v){
 language=v;
 document.documentElement.lang=v;
 document.documentElement.dir=v==="ar"?"rtl":"ltr";
 document.body.dir=document.documentElement.dir;
 document.querySelectorAll("[data-"+v+"]").forEach(e=>e.innerHTML=e.getAttribute("data-"+v));
 $("#lang").textContent=v==="ar"?"EN":v==="en"?"RU":"AR";
 $("#searchInput").placeholder=v==="ar"?"ابحث في NOW...":v==="en"?"Search NOW...":"Поиск NOW...";
}
$("#lang").onclick=()=>setLanguage(language==="ar"?"en":language==="en"?"ru":"ar");
$("#searchToggle").onclick=()=>$("#searchPanel").classList.add("open");
$("#closeSearch").onclick=()=>$("#searchPanel").classList.remove("open");
$("#today").textContent=new Intl.DateTimeFormat("en",{day:"2-digit",month:"short",year:"numeric"}).format(new Date());

const css=document.createElement("style");
css.textContent=`
#newsFilters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:22px}
#newsFilters button{background:#101216;border:1px solid #292d33;color:#ddd;padding:9px 14px;cursor:pointer}
#newsFilters button.active{border-color:#d9ff55;color:#d9ff55}
#newsContainer{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.news-card{background:#101216;border:1px solid #292d33;padding:24px;cursor:pointer;min-height:210px;display:flex;flex-direction:column;transition:.2s}
.news-card:hover{border-color:#d9ff55;transform:translateY(-3px)}
.news-card h3{font-size:21px;line-height:1.6;margin:15px 0 8px}
.news-card p{color:#aaa;line-height:1.9;font-size:14px}
.news-meta{display:flex;justify-content:space-between;color:#999;font-size:11px;gap:10px}
.news-more{color:#d9ff55;margin-top:auto;font-size:12px;padding-top:18px}
#newsModal{display:none;position:fixed;inset:0;z-index:20;background:#050607ed;overflow:auto;padding:5vh 16px}
#newsModal.open{display:block}
#newsModal article{max-width:780px;margin:auto;background:#101216;border:1px solid #333;padding:clamp(22px,5vw,48px)}
#newsModal h2{font-size:clamp(25px,4vw,40px);line-height:1.6;margin-top:36px}
#newsModal p{white-space:pre-line;line-height:2;color:#ddd}
#newsModal button{float:inline-end;background:none;color:white;border:1px solid #555;padding:8px 14px;cursor:pointer}
#newsModal a{display:block;color:#d9ff55;margin:12px 0}
.news-status{color:#aaa;padding:35px;text-align:center;border:1px solid #292d33}
@media(max-width:650px){#newsContainer{grid-template-columns:1fr}}
`;
document.head.appendChild(css);

$("#latest .empty").outerHTML='<div id="newsFilters"></div><div id="newsContainer"><p class="news-status">جارٍ تحميل الأخبار...</p></div><div id="newsCount" class="muted" style="margin-top:16px"></div>';

const categories=[["all","الكل"],["egypt","مصر"],["world","العالم"],["technology","تكنولوجيا"],["sports","رياضة"],["science","علوم"],["economy","اقتصاد"]];
$("#newsFilters").innerHTML=categories.map(([v,n])=>'<button data-cat="'+v+'" class="'+(v==="all"?"active":"")+'">'+n+'</button>').join("");

$("#newsFilters").onclick=e=>{
 const b=e.target.closest("button");
 if(!b)return;
 category=b.dataset.cat;
 $("#newsFilters").querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));
 render();
};

function visibleNews(){
 const q=$("#searchInput").value.trim().toLowerCase();
 return news.filter(n=>
  (category==="all"||n.category===category||(category==="economy"&&n.category==="business"))&&
  (!q||[n.title,n.summary,n.article_body,n.source].join(" ").toLowerCase().includes(q))
 );
}

function render(){
 const items=visibleNews().sort((a,b)=>new Date(b.published_at)-new Date(a.published_at));
 const date=n=>new Date(n.published_at).toLocaleString(language==="ar"?"ar-EG":language==="ru"?"ru-RU":"en-GB",{dateStyle:"medium",timeStyle:"short"});
 const label=n=>({egypt:"مصر",world:"العالم",technology:"تكنولوجيا",sports:"رياضة",science:"علوم",economy:"اقتصاد",business:"اقتصاد"}[n.category]||"أخبار");
 if(!items.length){
  $("#newsContainer").innerHTML='<p class="news-status">لا توجد أخبار مطابقة حاليًا.</p>';
  return;
 }
 const featured=items[0];
 const rest=items.slice(1);
 $("#newsContainer").innerHTML=`
 <div class="newsroom-top"><span class="newsroom-live"><i></i> NOW NEWSROOM</span><span>${items.length} ${language==="ar"?"خبر منشور":"PUBLISHED STORIES"}</span></div>
 <div class="breaking-line"><b>${language==="ar"?"آخر الأخبار":"LATEST"}</b><span>${esc(featured.title)}</span></div>
 <article class="featured-story" data-id="${featured.id}" tabindex="0">
  ${featured.image_url?'<img class="story-photo featured-photo" src="'+esc(featured.image_url)+'" alt="" loading="lazy">':''}
  <div class="featured-kicker">${label(featured)} <span>•</span> ${date(featured)}</div>
  <div class="featured-copy">
   <span class="featured-label">${language==="ar"?"الخبر الأبرز":"TOP STORY"}</span>
   <h2>${esc(featured.title)}</h2>
   <p>${esc(featured.summary)}</p>
   <span class="featured-read">${language==="ar"?"اقرأ القصة كاملة":"READ FULL STORY"} ↗</span>
  </div>
  <div class="featured-index">01</div>
 </article>
 <div class="news-list-heading"><div><small>THE NEWS FEED</small><h3>${language==="ar"?"أحدث القصص":"Latest stories"}</h3></div><span>${language==="ar"?"مرتبة من الأحدث إلى الأقدم":"NEWEST FIRST"}</span></div>
 <div class="news-grid">${rest.map((n,i)=>`
 <article class="news-card" data-id="${n.id}" tabindex="0">
  ${n.image_url?'<img class="story-photo card-photo" src="'+esc(n.image_url)+'" alt="" loading="lazy">':''}
  <div class="news-meta"><span>${label(n)}</span><time>${date(n)}</time></div>
  <h3>${esc(n.title)}</h3>
  <p>${esc(n.summary)}</p>
  <span class="news-more">${language==="ar"?"اقرأ التفاصيل":"READ STORY"} ↗</span>
  <span class="story-number">${String(i+2).padStart(2,"0")}</span>
 </article>`).join("")}</div>`;
 $("#newsCount").textContent="LIVE · "+items.length+" ARTICLES";
}

$("#newsContainer").onclick=e=>{
 const card=e.target.closest("[data-id]");
 if(!card)return;
 const n=news.find(x=>String(x.id)===card.dataset.id);
 const links=Array.isArray(n.source_links)?n.source_links:[];
 $("#newsModal").innerHTML=`<article class="article-page">
 <button id="modalClose">رجوع ×</button>
 <div class="news-meta"><span>${esc(n.category)}</span><span>${esc(new Date(n.published_at).toLocaleString())}</span></div>
 ${n.image_url?'<img class="article-hero-image" src="'+esc(n.image_url)+'" alt="'+esc(n.title)+'">':''}
 <h2>${esc(n.title)}</h2>
 <p>${esc(n.article_body||n.summary)}</p>
 <hr><b>المصادر</b>
 ${links.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.source||"المصدر الأصلي")} ↗</a>`).join("")}
 </article>`;
 $("#newsModal").classList.add("open");
 document.body.classList.add("reading-article");
 history.pushState({articleId:n.id},"","#article-"+n.id);
 $("#modalClose").onclick=closeArticle;
};

$("#searchInput").oninput=render;
document.body.insertAdjacentHTML("beforeend",'<div id="newsModal"></div>');
function closeArticle(){
 $("#newsModal").classList.remove("open");
 document.body.classList.remove("reading-article");
 if(location.hash.startsWith("#article-")) history.replaceState(null,"",location.pathname+location.search);
}
$("#newsModal").onclick=e=>{if(e.target.id==="newsModal")closeArticle()};
window.addEventListener("popstate",()=>{if(!location.hash.startsWith("#article-")){ $("#newsModal").classList.remove("open"); document.body.classList.remove("reading-article"); }});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeArticle()});

async function loadNews(){
 try{
  const response=await fetch(API,{headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+SUPABASE_KEY}});
  if(!response.ok)throw Error("Supabase HTTP "+response.status);
  news=await response.json();
  $("#newsCount").textContent="LIVE · "+news.length+" ARTICLES";
  render();
 }catch(error){
  console.error("NOW news error:",error);
  $("#newsContainer").innerHTML='<p class="news-status">تعذّر تحميل الأخبار. حاول تحديث الصفحة.</p>';
 }
}


const themeToggle=$("#themeToggle");
function applyTheme(theme){
 document.documentElement.dataset.theme=theme;
 localStorage.setItem("now-theme",theme);
 if(themeToggle){
  themeToggle.textContent=theme==="dark"?"☀️":"🌙";
  themeToggle.title=theme==="dark"?"الوضع الفاتح":"الوضع الداكن";
 }
}
applyTheme(localStorage.getItem("now-theme")||"dark");
themeToggle.onclick=()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");

setLanguage("ar");
loadNews();
setInterval(loadNews,300000);
