'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const data=[
 ['Frostfall','雪山斷橋','動作','動作救援','守橋反擊','frost-key',34,'Frostfall','握緊長槍，反擊狼群、修好斷橋，護送村民穿越雪山。'],
 ['TempestWitch','暴風魔女','射擊','飛行射擊','吸彈反擊','portrait',32,'Tempest Witch','移動滑鼠飛行，按住吸收紅彈，放開反擊。'],
 ['HatchRush','龍蛋大逃亡','休閒','彈射冒險','空中衝刺','key',46,'Hatch Rush','瞄準木架彈射小龍，在半空中轉向，救回被困的同伴。'],
 ['Matsuri','彈刃夜祭','動作','動作闖關','連擊反彈','fox',19,'Matsuri Lunar Ricochet','在百鬼出沒的祭典裡，藉著反彈斬出一條生路。'],
 ['Tidebreak','潮刃','策略','即時策略','艦隊攻防','banner',48,'Tidebreak','指揮藍帆艦隊搶灘，帶著緹婭奪回港口。'],
 ['GoblinSiege','哥布林拆城隊','策略','塔防攻城','砲擊破壞','grove',50,'Goblin Siege','瞄準敵方要塞，炸斷木橋，替哥布林大軍開路。','chief'],
 ['NightExpress_X','夜行特急｜失約月台','戰棋','劇情戰棋','三人協力','key9',38,'Night Express X','帶三位乘員登上雨夜月台，改寫錯過的那一分鐘。'],
 ['Skycrest_Thunder','逐風戰記｜雷鯨之夜','戰棋','首領戰棋','蒼翼小隊','night',50,'Skycrest Thunder','看穿落雷預兆，和隊友在八回合內擊破雷鯨。','levi'],
 ['NightExpress_Atlas','夜行特急｜失落星圖','戰棋','劇情戰棋','多重結局','atlas',50,'Night Express Atlas','組成七人小隊，穿越 42 座車站，改寫列車的終點。'],
 ['Skycrest','逐風戰記｜浮島奪旗','戰棋','策略戰棋','據點爭奪','sky',50,'Skycrest','指揮藍隊搶下風旗，穿過浮島帶回據點。','faces']
];
const games=data.map(([id,title,genre,style,tag,art,y,en,description,extra])=>({id,title,genre,style,tag,art,y,en,description,extra}));
const byId=id=>games.find(g=>g.id===id);
const slides=['Frostfall','NightExpress_Atlas','HatchRush','Tidebreak','NightExpress_X'].map(byId);
const img=id=>window.arcadeArt?.[id]||'art/'+id+'.webp';
const ico=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const set=(e,k,v)=>e.setAttribute(k,v);
const stateKey='moon-arcade:local:2';
let tab='all', genre='全部', slide=0, current=null, memory=false, noticeTimer, previousScroll=0, previousFocus;
let model={saved:[],recent:[],total:0};
try{
 let o=JSON.parse(localStorage.getItem(stateKey));
 if(o&&Array.isArray(o.saved)&&Array.isArray(o.recent))model={saved:o.saved.filter(byId),recent:o.recent.filter(byId),total:Number(o.total)||0};
}catch(e){memory=true}
function persist(){try{localStorage.setItem(stateKey,JSON.stringify(model))}catch(e){memory=true}}
function toast(text){clearTimeout(noticeTimer);$('#notice').textContent=text;$('#notice').classList.add('on');noticeTimer=setTimeout(()=>$('#notice').classList.remove('on'),1900)}
function heart(el,g){
 let yes=model.saved.includes(g.id);
 set(el,'aria-pressed',String(yes));
 el.title=yes?'移除收藏':'加入收藏';set(el,'aria-label',el.title+'「'+g.title+'」');
 el.onclick=()=>{model.saved=yes?model.saved.filter(id=>id!==g.id):[g.id,...model.saved];persist();
 toast((yes?'已移除收藏':'已加入收藏')+(memory?'（本次有效）':''));
 const focus=el===document.activeElement;
 if(tab==='saved'&&!current&&yes){render()}else{
 $$('#grid .heart').filter(b=>b.dataset.id===g.id).forEach(b=>heart(b,g))}
 if(slides[slide]===g)heart($('#save'),g);
 if(current===g)heart($('#gameFav'),g);
 if(focus&&el.isConnected)el.focus({preventScroll:true});
 };
}
$$('.face').forEach(face=>face.style.backgroundImage='url("'+img('faces')+'")');
function hero(n){
 slide=(n+slides.length)%slides.length;
 const g=slides[slide], [name,sub]=g.title.split('｜');
 const el=$('.visual');
 el.style.backgroundImage='url("'+img(g.art)+'")';el.style.setProperty('--position',[32,18,32,22,17][slide]+'%');el.style.setProperty('--mobile',[73,73,90,80,79][slide]+'%');
 $('#heroTitle').innerHTML=name+(sub?'<small>'+sub+'</small>':'');$('#pitch').textContent=g.description;
 $('#play').onclick=()=>play(g);heart($('#save'),g);
 $$('#dots button').forEach((b,i)=>set(b,'aria-pressed',String(i===slide)));
}
slides.forEach((g,i)=>{let b=document.createElement('button');set(b,'aria-label','顯示'+g.title);b.onclick=()=>hero(i);$('#dots').append(b)});
$('#next').onclick=()=>hero(slide+1);$('#prev').onclick=()=>hero(slide-1);
let touch;
$('.banner').addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
$('.banner').addEventListener('touchend',e=>{if(!touch)return;let p=e.changedTouches[0],dx=p.clientX-touch.clientX,dy=p.clientY-touch.clientY;if(Math.abs(dx)>55&&Math.abs(dy)<40)hero(slide+(dx<0?1:-1));touch=null},{passive:true});
const tabs={all:'全部遊戲',saved:'我的收藏',recent:'最近遊玩'};
function navigate(mode){
 tab=mode;genre='全部';$('#query').value='';render();window.scrollTo(0,0)
}
$$('nav button').forEach(b=>b.onclick=()=>navigate(b.dataset.tab));
$('#home').onclick=()=>{hero(0);navigate('all')};
$('#query').oninput=()=>{genre='全部';render()};
['全部','戰棋','動作','策略','射擊','休閒'].forEach(x=>{
 let b=document.createElement('button');b.textContent=x;b.onclick=()=>{genre=x;render()};$('#filters').append(b)
});
function card(g){
 const article=document.createElement('article');article.className='tile';
 article.innerHTML='<button class="launch" aria-label="遊玩'+g.title+'"><span class="art"><img alt="" style="object-position:center '+g.y+'%">'+(g.extra?'<img class="'+g.extra+'" alt="">':'')+'</span><span class="caption"><span><strong>'+g.title+'</strong><small>'+g.style+' ・ '+g.tag+'</small></span><span class="start">'+ico('play')+'</span></span></button><button class="mark heart" data-id="'+g.id+'">'+ico('heart')+'</button>';
 article.querySelector('.art img').src=img(g.art);
 if(g.extra)article.querySelector('.art img+img').src=img(g.extra);
 heart(article.querySelector('.mark'),g);article.querySelector('.launch').onclick=()=>play(g);
 return article;
}
function norm(t){return t.toLowerCase().replace(/[\s｜·_]/g,'')}
function render(){
 let q=norm($('#query').value);
 $('section.banner').hidden=!!q||tab!=='all';
 $('#heading').textContent=q?'搜尋結果':tabs[tab];
 set($('#sectionIcon use'),'href','#i-'+(q?'search':{all:'grid',saved:'heart',recent:'clock'}[tab]));
 $$('nav button').forEach(b=>{if(b.dataset.tab===tab)set(b,'aria-current','page');else b.removeAttribute('aria-current')});
 const source=tab==='all'?games:model[tab].map(byId);
 const result=source.filter(g=>(genre==='全部'||genre===g.genre)&&norm([g.title,g.genre,g.en,g.style,g.tag,g.id].join(' ')).includes(q));
 $('#count').textContent=result.length;
 $('#filters').hidden=source.length===0;
 $$('#filters button').forEach(b=>set(b,'aria-pressed',String(b.textContent===genre)));
 $('#grid').replaceChildren(...result.map(card));
 $('#empty').hidden=result.length>0;
 if(!result.length){
 const empty=source.length===0;
 let [symbol,word,help,call]=empty?(tab==='saved'?['heart','還沒有收藏','點一下遊戲封面的愛心，喜歡的遊戲就會留在這裡。','前往遊戲大廳']:['clock','尚無遊玩紀錄','開啟遊戲後，可以在這裡快速找到它。','前往遊戲大廳']):['search','找不到符合的遊戲','試試其他遊戲名稱，或切換遊戲類型。','清除篩選'];
 $('#empty').innerHTML=ico(symbol)+'<h3>'+word+'</h3><p>'+help+'</p><button class="purple">'+call+'</button>';
 $('#empty button').onclick=()=>navigate(empty?'all':tab);
 }
}
function play(g){
 if(current)return;
 previousFocus=document.activeElement;previousScroll=window.scrollY;
 history.pushState({playing:g.id},'','#play/'+g.id);enter(g);
}
function enter(g){
 current=g;
 $('#hall').hidden=true;$('#player').hidden=false;$('#playing').textContent=g.title;$('#loading').hidden=false;
 document.title=g.title+' · 孤月遊戲館';heart($('#gameFav'),g);
 const frame=document.createElement('iframe');frame.title=g.title;frame.allow='fullscreen; autoplay; gamepad';frame.allowFullscreen=true;
 frame.onload=()=>{if(frame.isConnected&&current===g){
 $('#loading').hidden=true;frame.focus();
 model.recent=[g.id,...model.recent.filter(id=>id!==g.id)];model.total++;persist();
 }};
 frame.onerror=()=>{toast('載入失敗，請回到大廳後再開啟')};
 if(window.arcadeGame)frame.srcdoc=window.arcadeGame(g.id);else frame.src='games/'+g.id+'.html';
 $('#screen').append(frame);
}
function closeGame(){
 if(!current)return;
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 $('#screen iframe')?.remove();current=null;$('#player').hidden=true;$('#hall').hidden=false;document.title='孤月遊戲館';
 if(tab==='saved'||tab==='recent')render();
 window.scrollTo(0,previousScroll);
 if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
}
function route(){const g=byId(location.hash.split('#play/')[1]);if(g===current)return;closeGame();if(g)enter(g)}
window.addEventListener('popstate',route);
$('#leave').onclick=()=>{if(history.state?.playing)history.back();else{history.replaceState(null,'',location.pathname+location.search);closeGame()}};
$('#expand').hidden=!document.fullscreenEnabled;
$('#expand').onclick=async()=>{try{await $('#screen iframe').requestFullscreen();$('#screen iframe').focus()}catch(e){toast('此瀏覽器無法使用全螢幕')}};
$('#profile').onclick=()=>{
 $('#numbers').innerHTML=[[model.total,'啟動次數'],[model.recent.length,'玩過的遊戲'],[model.saved.length,'收藏遊戲']].map(([n,s])=>'<div><b>'+n+'</b>'+s+'</div>').join('');
 $('#info').textContent=memory?'瀏覽器目前無法儲存紀錄，關閉後會清除。':'收藏和遊玩紀錄會保留在這個瀏覽器。';
 $('#stats').showModal()
};
$('#close').onclick=()=>$('#stats').close();$('#viewRecent').onclick=()=>{$('#stats').close();navigate('recent')};
$('#stats').onclick=e=>{if(e.target===$('#stats')&&!e.target.matches(':hover'))e.target.close()};
document.addEventListener('keydown',e=>{
 if(current||$('#stats').open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='/'&&e.target!==$('#query')){e.preventDefault();$('#query').focus()}
 if(e.key==='Escape'&&e.target===$('#query')){$('#query').value='';$('#query').blur();render()}
 if(e.target.closest('.banner')&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();hero(slide+(e.key==='ArrowRight'?1:-1))}
});
hero(0);render();route();
