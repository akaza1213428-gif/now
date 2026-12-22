const translations={ar:{},en:{},ru:{}};
let language='ar';
const langButton=document.getElementById('lang');
function setLanguage(next){
 language=next;
 document.documentElement.lang=next;
 document.documentElement.dir=next==='ar'?'rtl':'ltr';
 document.body.dir=next==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-'+next+']').forEach(el=>el.innerHTML=el.getAttribute('data-'+next));
 langButton.textContent=next==='ar'?'EN':next==='en'?'RU':'AR';
 document.getElementById('searchInput').placeholder=next==='ar'?'ابحث في NOW...':next==='en'?'Search NOW...':'Поиск NOW...';
}
langButton.addEventListener('click',()=>setLanguage(language==='ar'?'en':language==='en'?'ru':'ar'));
document.getElementById('searchToggle').onclick=()=>document.getElementById('searchPanel').classList.add('open');
document.getElementById('closeSearch').onclick=()=>document.getElementById('searchPanel').classList.remove('open');
document.getElementById('today').textContent=new Intl.DateTimeFormat('en',{day:'2-digit',month:'short',year:'numeric'}).format(new Date());
setLanguage('ar');
