(function(){
'use strict';
var M=window.MAYSAN||{products:[]};
var P={};M.products.forEach(function(p){P[p.id]=p});
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var money=function(n){return Math.round(n).toLocaleString('ar-SA-u-nu-latn')+' ر.س'};
var store={get:function(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

/* images: hide broken photos so the drawing behind shows */
function watchImg(img){
  var ph=img.closest('.ph');
  if(img.complete){if(!img.naturalWidth)ph&&ph.classList.add('ph--fallback');else ph&&ph.classList.add('is-loaded');return}
  img.classList.add('is-loading');
  img.addEventListener('load',function(){img.classList.remove('is-loading');setTimeout(function(){ph&&ph.classList.add('is-loaded')},550)});
  img.addEventListener('error',function(){var ph=img.closest('.ph');if(ph)ph.classList.add('ph--fallback')});
}
$$('.ph>img').forEach(watchImg);

/* colour schemes */
var scheme=store.get('maysan-scheme','berry');
function setScheme(s){document.documentElement.dataset.scheme=s;store.set('maysan-scheme',s);$$('.scheme button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.s===s))})}
setScheme(scheme);
$$('.scheme button').forEach(function(b){b.addEventListener('click',function(){setScheme(b.dataset.s)})});

/* toast */
var toastT;function toast(msg){var t=$('.toast');if(!t)return;t.textContent=msg;t.classList.add('is-on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('is-on')},2200)}

/* announcement */
var ann=$('.ann');
if(ann){if(store.get('maysan-ann-closed',false))ann.remove();
  var x=$('.ann__x');x&&x.addEventListener('click',function(){ann.remove();store.set('maysan-ann-closed',true)});
  var code=$('.ann__code');code&&code.addEventListener('click',function(){var v=code.dataset.code;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).catch(function(){});code.dataset.done='';code.textContent='تم النسخ ✓';setTimeout(function(){delete code.dataset.done;code.textContent=v},2000)})}

/* header */
var hdr=$('.hdr');addEventListener('scroll',function(){hdr&&hdr.classList.toggle('is-stuck',scrollY>10)},{passive:true});

/* overlay helpers */
var overlay=$('.overlay');var openEl=null;var lastFocus=null;
function openPanel(el){closePanel();openEl=el;lastFocus=document.activeElement;el.classList.add('is-open');overlay.classList.add('is-open');document.body.style.overflow='hidden';var f=el.querySelector('button,a,input');f&&setTimeout(function(){f.focus()},60)}
function closePanel(){if(!openEl)return;openEl.classList.remove('is-open');overlay.classList.remove('is-open');document.body.style.overflow='';openEl=null;lastFocus&&lastFocus.focus&&lastFocus.focus()}
overlay&&overlay.addEventListener('click',closePanel);
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closePanel();closeSearch()}});
$$('[data-close]').forEach(function(b){b.addEventListener('click',closePanel)});
$$('[data-open-menu]').forEach(function(b){b.addEventListener('click',function(){openPanel($('.mnav'))})});

/* cart */
var cart=store.get('maysan-cart',[]);
function save(){store.set('maysan-cart',cart);renderCart()}
function count(){return cart.reduce(function(a,l){return a+l.q},0)}
function subtotal(){return cart.reduce(function(a,l){var p=P[l.id];return a+(p?p.price*l.q:0)},0)}
function add(id,q,opt){q=q||1;var k=id+'|'+(opt||'');var l=cart.filter(function(x){return x.k===k})[0];if(l)l.q+=q;else cart.push({k:k,id:id,q:q,o:opt||''});save();var b=$('.hdr [data-cart] .badge');if(b){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}}
function lineHtml(l){var p=P[l.id];if(!p)return'';return '<div class="line"><a class="ph" href="'+p.url+'"><img src="'+p.img+'" alt="" style="object-position:'+p.pos+'" onerror="this.parentNode.classList.add(\'ph--fallback\')">'+p.svg+'</a><div><a class="line__name" href="'+p.url+'">'+esc(p.name)+'</a>'+(l.o?'<div class="line__opt">'+esc(l.o)+'</div>':'')+'<div class="line__price">'+money(p.price*l.q)+'</div><div class="qty"><button data-q="-1" data-k="'+esc(l.k)+'" aria-label="إنقاص الكمية">−</button><span>'+l.q+'</span><button data-q="1" data-k="'+esc(l.k)+'" aria-label="زيادة الكمية">+</button></div></div><button class="line__rm" data-rm="'+esc(l.k)+'">حذف</button></div>'}
function shipHtml(){var s=subtotal(),left=M.freeShip-s,pct=Math.min(100,s/M.freeShip*100);return (left>0?'باقي <b>'+money(left)+'</b> وتحصلين على <b>شحن مجاني</b> 🚚':'<b>مبروك! طلبك صار شحنه مجاني</b> 🎉')+'<div class="ship__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(pct)+'"><i style="width:'+pct+'%"></i></div>'}
function renderCart(){
  $$('[data-cart] .badge').forEach(function(b){var c=count();b.textContent=c;b.classList.toggle('is-on',c>0)});
  var d=$('.drawer');if(d){
    $('.ship',d).innerHTML=shipHtml();
    $('.drawer__items',d).innerHTML=cart.length?cart.map(lineHtml).join(''):'<div class="empty"><svg class="ico"><use href="#i-bag"/></svg><p>سلتك فاضية للحين</p><a class="btn btn--primary btn--sm" href="category.html">ابدئي التسوق</a></div>';
    $('.drawer__foot',d).hidden=!cart.length;$('.upsell',d).hidden=!cart.length;
    $('.drawer [data-sub]').textContent=money(subtotal());
  }
  renderCartPage();
}
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-q],[data-rm],[data-add],[data-cart],[data-wish]');if(!t)return;
  if(t.dataset.q){var l=cart.filter(function(x){return x.k===t.dataset.k})[0];if(l){l.q+=+t.dataset.q;if(l.q<1)cart.splice(cart.indexOf(l),1);save()}}
  else if(t.dataset.rm){cart=cart.filter(function(x){return x.k!==t.dataset.rm});save()}
  else if(t.dataset.add){e.preventDefault();var qEl=$('[data-buy-qty]');var q=t.hasAttribute('data-pdp')&&qEl?+qEl.textContent:1;var opt=t.hasAttribute('data-pdp')?selectedOpt():'';t.setAttribute('aria-busy','true');setTimeout(function(){t.removeAttribute('aria-busy');add(t.dataset.add,q,opt);openPanel($('.drawer'))},350)}
  else if(t.hasAttribute('data-cart')){e.preventDefault();if(document.body.dataset.page==='cart'){window.scrollTo({top:0,behavior:'smooth'});return}openPanel($('.drawer'))}
  else if(t.hasAttribute('data-wish')){e.preventDefault();var w=store.get('maysan-wish',[]);var id=t.dataset.wish;var on=w.indexOf(id)<0;w=on?w.concat(id):w.filter(function(x){return x!==id});store.set('maysan-wish',w);$$('[data-wish="'+id+'"]').forEach(function(b){b.setAttribute('aria-pressed',String(on))});toast(on?'أضفناه لقائمة أمنياتك ♡':'شلناه من قائمة الأمنيات')}
});
(function(){var w=store.get('maysan-wish',[]);$$('[data-wish]').forEach(function(b){b.setAttribute('aria-pressed',String(w.indexOf(b.dataset.wish)>=0))})})();

/* search */
var search=$('.search');
function openSearch(){if(!search)return;search.classList.add('is-open');document.body.style.overflow='hidden';setTimeout(function(){$('input',search).focus()},50)}
function closeSearch(){if(!search||!search.classList.contains('is-open'))return;search.classList.remove('is-open');document.body.style.overflow=''}
$$('[data-search]').forEach(function(b){b.addEventListener('click',openSearch)});
$$('[data-search-close]').forEach(function(b){b.addEventListener('click',closeSearch)});
if(search){var si=$('input',search),sr=$('.search__res',search);
  var run=function(){var q=si.value.trim();if(!q){sr.innerHTML='';return}var r=M.products.filter(function(p){return (p.name+' '+p.brand+' '+p.catName).indexOf(q)>=0});sr.innerHTML=r.length?r.map(function(p){return '<a href="'+p.url+'"><span class="ph" style="width:54px;height:54px;border-radius:12px"><img src="'+p.img+'" alt="" style="object-position:'+p.pos+'">'+p.svg+'</span><span><b>'+esc(p.name)+'</b><br><small>'+money(p.price)+'</small></span></a>'}).join(''):'<p style="color:var(--muted)">ما لقينا نتائج لـ "'+esc(q)+'"</p>'};
  si.addEventListener('input',run);$$('.search__hint .chip',search).forEach(function(c){c.addEventListener('click',function(){si.value=c.textContent;run()})})}

/* rails */
$$('[data-rail]').forEach(function(nav){var rail=document.getElementById(nav.dataset.rail);$$('button',nav).forEach(function(b){b.addEventListener('click',function(){var dir=+b.dataset.dir*(document.dir==='rtl'?-1:1);rail.scrollBy({left:dir*rail.clientWidth*.8,behavior:'smooth'})})})});

/* tabs (home products) */
$$('[data-tabs]').forEach(function(box){var tabs=$$('[role="tab"]',box);tabs.forEach(function(t,i){t.addEventListener('click',function(){sel(i)});t.addEventListener('keydown',function(e){var d=e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0;if(document.dir!=='rtl')d=-d;if(d){e.preventDefault();var n=(i+d+tabs.length)%tabs.length;sel(n);tabs[n].focus()}})});
  function sel(i){tabs.forEach(function(t,j){t.setAttribute('aria-selected',String(i===j));t.tabIndex=i===j?0:-1;var p=document.getElementById(t.getAttribute('aria-controls'));if(p)p.hidden=i!==j})}});

/* shop the look */
$$('[data-look]').forEach(function(box){var spots=$$('.spot',box),items=$$('.look__item',box);spots.forEach(function(s,i){s.addEventListener('click',function(){spots.forEach(function(x,j){x.setAttribute('aria-pressed',String(i===j))});items.forEach(function(x,j){x.classList.toggle('is-on',i===j)});items[i]&&items[i].scrollIntoView({block:'nearest',behavior:'smooth'})})})});

/* routine */
$$('[data-routine]').forEach(function(b){b.addEventListener('click',function(){var ids=b.dataset.routine.split(',');b.setAttribute('aria-busy','true');var i=0;(function next(){if(i>=ids.length){b.removeAttribute('aria-busy');b.textContent='انضاف الروتين كامل ✓';openPanel($('.drawer'));return}add(ids[i++],1,'');setTimeout(next,220)})()})});

/* countdown */
$$('[data-countdown]').forEach(function(el){var end=Date.now()+(+el.dataset.countdown)*1000;var key='maysan-cd-end';var saved=store.get(key,0);if(saved>Date.now())end=saved;else store.set(key,end);
  var parts=$$('b',el);(function tick(){var s=Math.max(0,Math.floor((end-Date.now())/1000));var v=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];parts.forEach(function(p,i){p.textContent=String(v[i]).padStart(2,'0')});if(s>0)setTimeout(tick,1000)})()});

/* before after */
$$('.ba__box').forEach(function(box){var r=$('.ba__range',box);var f=function(){box.style.setProperty('--split',r.value+'%')};r.addEventListener('input',f);f()});

/* skin finder */
$$('[data-finder]').forEach(function(box){var q=$('.finder__q',box),res=$('.finder__res',box);
  $$('.opt',box).forEach(function(o){o.addEventListener('click',function(){q.hidden=true;var tpl=document.getElementById(o.dataset.result);res.innerHTML=tpl.innerHTML;res.hidden=false;$$('.ph>img',res).forEach(watchImg);var again=$('[data-again]',res);again&&again.addEventListener('click',function(){res.hidden=true;q.hidden=false;$('.opt',box).focus()});res.focus()})})});

/* branches */
$$('[data-branches]').forEach(function(box){var tabs=$$('.btab',box);tabs.forEach(function(t,i){t.addEventListener('click',function(){tabs.forEach(function(x,j){x.setAttribute('aria-selected',String(i===j));document.getElementById(x.getAttribute('aria-controls')).hidden=i!==j})})})});

/* newsletter */
$$('.news form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();f.innerHTML='<p style="margin:10px 18px;font-weight:700">شكرًا! بنرسل لك كود خصم 10% على بريدك 💌</p>'})});

/* reveal */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});$$('.rv').forEach(function(el){io.observe(el)})}else $$('.rv').forEach(function(el){el.classList.add('is-in')});

/* category page */
var shop=$('[data-shop]');
if(shop){var grid=$('.grid',shop),cards=$$('.card',grid),sort=$('#sort'),range=$('#price'),out=$('#price-out'),cnt=$('#count');
  var params=new URLSearchParams(location.search);var cat=params.get('c');
  if(cat){$$('input[name="cat"]',shop).forEach(function(c){c.checked=c.value===cat})}
  function apply(){var cats=$$('input[name="cat"]:checked',shop).map(function(c){return c.value});var max=+range.value;var sale=$('#onsale').checked;out.textContent=money(max);
    var vis=cards.filter(function(c){var p=P[c.dataset.id];var ok=(!cats.length||cats.indexOf(p.cat)>=0)&&p.price<=max&&(!sale||p.old);c.hidden=!ok;return ok});
    var by=sort.value;vis.sort(function(a,b){var x=P[a.dataset.id],y=P[b.dataset.id];return by==='low'?x.price-y.price:by==='high'?y.price-x.price:by==='rate'?y.rating-x.rating:x.order-y.order});vis.forEach(function(c){grid.appendChild(c)});
    cnt.textContent=vis.length===1?'منتج واحد':vis.length===2?'منتجين':vis.length+(vis.length>2&&vis.length<11?' منتجات':' منتج');$('.no-res',shop).hidden=vis.length>0;
    $$('.cats-row a').forEach(function(a){a.toggleAttribute('aria-current',cats.length===1?a.dataset.c===cats[0]:a.dataset.c==='')})}
  $$('input',shop).forEach(function(i){i.addEventListener('input',apply)});sort.addEventListener('change',apply);
  $$('.cats-row a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();$$('input[name="cat"]',shop).forEach(function(c){c.checked=c.value===a.dataset.c});apply()})});
  $('[data-reset]',shop).addEventListener('click',function(){$$('input[name="cat"]',shop).forEach(function(c){c.checked=false});$('#onsale').checked=false;range.value=range.max;apply()});
  apply()}

/* product page */
function selectedOpt(){var b=$('.optbtn[aria-pressed="true"]');return b?b.textContent:''}
$$('.optbtn').forEach(function(b){b.addEventListener('click',function(){$$('.optbtn',b.parentNode).forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})})});
$$('[data-buy-step]').forEach(function(b){b.addEventListener('click',function(){var s=$('[data-buy-qty]');s.textContent=Math.max(1,+s.textContent+ +b.dataset.buyStep)})});
var gm=$('.gallery__main');
if(gm){var mainImg=$('img',gm);$$('.thumbs button').forEach(function(b){b.addEventListener('click',function(){$$('.thumbs button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});mainImg.src=b.dataset.src;mainImg.srcset='';mainImg.style.objectPosition=b.dataset.pos;mainImg.style.filter=b.dataset.filter||''})});
  gm.addEventListener('click',function(){gm.classList.toggle('is-zoom')});gm.addEventListener('mousemove',function(e){if(!gm.classList.contains('is-zoom'))return;var r=gm.getBoundingClientRect();mainImg.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%'})}
var sb=$('.sticky-buy'),buyBtn=$('.buy');if(sb&&buyBtn&&'IntersectionObserver' in window){new IntersectionObserver(function(es){sb.classList.toggle('is-on',!es[0].isIntersecting&&es[0].boundingClientRect.top<0)}).observe(buyBtn)}

/* cart page */
var coupon=store.get('maysan-coupon','');
function renderCartPage(){var box=$('[data-cartpage]');if(!box)return;
  var list=$('.cartbox',box),sum=$('.summary',box);
  if(!cart.length){box.innerHTML='<div class="empty" style="grid-column:1/-1"><svg class="ico"><use href="#i-bag"/></svg><h2 style="font-size:26px;color:var(--ink)">سلتك فاضية</h2><p>تصفحي أحدث منتجاتنا وابدئي روتينك</p><a class="btn btn--primary" href="category.html">تسوقي الآن</a></div>';return}
  list.innerHTML=cart.map(lineHtml).join('');
  var s=subtotal(),disc=coupon?Math.round(s*M.coupon[1]/100):0,ship=s-disc>=M.freeShip?0:M.fee,gift=$('#gift')&&$('#gift').checked?15:0;
  $('[data-s-sub]').textContent=money(s);$('[data-s-disc]').textContent=disc?'− '+money(disc):'—';$('[data-s-ship]').textContent=ship?money(ship):'مجاني';$('[data-s-gift]').textContent=gift?money(gift):'—';$('[data-s-total]').textContent=money(s-disc+ship+gift);
  $('.ship',box).innerHTML=shipHtml();
  var tam=$('[data-s-tamara]');if(tam)tam.textContent=money((s-disc+ship+gift)/4);
}
var cf=$('[data-coupon]');
if(cf){var ci=$('input',cf),msg=$('.coupon-msg');if(coupon){ci.value=coupon;msg.textContent='تم تطبيق الكود: خصم '+M.coupon[1]+'%';msg.className='coupon-msg ok'}
  cf.addEventListener('submit',function(e){e.preventDefault();var v=ci.value.trim().toUpperCase();if(v===M.coupon[0]){coupon=v;store.set('maysan-coupon',v);msg.textContent='تم تطبيق الكود: خصم '+M.coupon[1]+'%';msg.className='coupon-msg ok'}else{coupon='';store.set('maysan-coupon','');msg.textContent='الكود غير صحيح، جربي '+M.coupon[0];msg.className='coupon-msg err'}renderCartPage()})}
var gift=$('#gift');gift&&gift.addEventListener('change',function(){$('#gift-note').hidden=!gift.checked;renderCartPage()});
$$('[data-checkout]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();toast('هذي صفحة معاينة، الدفع يشتغل داخل متجرك في سلة')})});

renderCart();
})();
