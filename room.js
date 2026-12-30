/* The room: a camera over one drawing. Every object is a plain link to a section further down,
   so the page works with no script; the script only adds the walk around the room. */
(function(){
var D=document,R=D.documentElement,stage=D.querySelector('.stage'),cam=D.getElementById('cam'),panel=D.querySelector('.panel'),
body=panel.querySelector('.panel-body'),hots=[].slice.call(D.querySelectorAll('.hots a')),lamp=D.querySelector('.lamp-btn'),intro=D.querySelector('.intro'),
nextB=panel.querySelector('.next'),backB=panel.querySelector('.back'),rest=[].slice.call(D.querySelectorAll('.bar,.plain,.foot'));
/* x, y, scale, half width, top, bottom (object's own units) */
var L={size:[1600,800],top:62,window:[235,235,1],lead:[610,235,1.05,205,-145,145],proof:[985,205,1.1,105,-80,80],work:[1395,500,1,150,-290,290],lamp:[165,555,1],family:[305,592,.95,76,-90,90],now:[545,562,1,178,-112,110],resume:[780,680,.85,110,-46,26],card:[950,690,.8,90,-30,26],games:[1122,540,1,84,-124,130]};
var P={size:[900,1330],top:20,window:[190,575,.88],lead:[265,215,1.12,205,-145,145],proof:[700,170,1.35,105,-80,80],work:[715,640,1.02,150,-290,40],lamp:[95,885,1],family:[416,585,.98,76,-90,90],now:[375,885,1.02,178,-112,110],resume:[190,1105,1.3,110,-46,26],card:[490,1115,1.25,90,-30,26],games:[765,1010,1.2,84,-124,130]};
var order=['lead','now','resume','work','games','family','proof','card'],cur=null,last=null,calm=matchMedia('(prefers-reduced-motion:reduce)');
function lay(){return R.classList.contains('tall')?P:L}
function place(){
  var W=stage.clientWidth,H=stage.clientHeight;R.classList.toggle('tall',W<760||W/H<.85);var m=lay();
  ['window','lead','proof','work','lamp','family','now','resume','card','games'].forEach(function(k){D.getElementById('o-'+k).setAttribute('transform','translate('+m[k][0]+' '+m[k][1]+') scale('+m[k][2]+')')});
  var top=intro.offsetHeight,k=Math.min(W/m.size[0],(H-top-14)/m.size[1]),x=(W-m.size[0]*k)/2,y=top+(H-top-m.size[1]*k)/2-m.top*k;
  hots.forEach(function(a){var o=m[a.dataset.k],s=o[2]*k,li=a.parentNode;sp=a.firstChild,w=Math.max(2*o[3]*s,sp.offsetWidth+4),drop=sp.offsetHeight*.45;li.style.left=x+o[0]*k-w/2+'px';li.style.width=w+'px';li.style.top=y+o[1]*k+o[4]*s+'px';li.style.height=(o[5]-o[4])*s+drop+'px'});
  lamp.style.left=x+(m.lamp[0]+50)*k-28+'px';lamp.style.top=y+(m.lamp[1]-60)*k-28+'px';
  if(cur){var o=m[cur],phone=W<=760,aw=phone?W:W-panel.offsetWidth,ah=phone?innerHeight*.34-stage.getBoundingClientRect().top:H,z=Math.min(aw*.72/(2*o[3]*o[2]),ah*.72/((o[5]-o[4])*o[2]),3.4);
    k=z;x=aw/2-o[0]*z;y=ah/2-(o[1]+(o[4]+o[5])/2*o[2])*z}
  cam.style.transform='translate('+x+'px,'+y+'px) scale('+k+')';
}
function show(k,target){
  var sec=D.getElementById(k);if(!sec)return;var was=cur;if(!was)last=D.activeElement;cur=k;
  stage.scrollIntoView();scrollTo(0,0);
  body.innerHTML='';[].forEach.call(sec.childNodes,function(n){body.appendChild(n.cloneNode(true))});
  [].forEach.call(body.querySelectorAll('[id]'),function(e){e.dataset.id=e.id;e.removeAttribute('id')});
  var h=body.querySelector('h2');h.id='ptitle';h.tabIndex=-1;
  var n=order[(order.indexOf(k)+1)%order.length];nextB.textContent='Next: '+D.querySelector('.hots a[data-k='+n+'] span').textContent;nextB.dataset.k=n;
  R.classList.add('open');rest.concat([D.querySelector('.hots'),intro]).forEach(function(e){if(!e.classList.contains('bar'))e.inert=true});lamp.inert=true;
  place();body.scrollTop=0;var t=target&&body.querySelector('[data-id="'+target+'"]');h.focus({preventScroll:true});if(t)body.scrollTop=t.offsetTop-20;
}
function hide(){if(!cur)return;var k=cur;cur=null;R.classList.remove('open');rest.concat([D.querySelector('.hots'),intro,lamp]).forEach(function(e){e.inert=false});place();
  (D.querySelector('.hots a[data-k='+k+']')||last).focus({preventScroll:true})}
function route(){var m=location.hash.match(/^#\/([a-z]+)(?:\/([a-z-]+))?$/);m&&order.indexOf(m[1])>-1?show(m[1],m[2]):hide()}
function back(){if(!cur)return;history.pushState(null,'',location.pathname+location.search);hide()}
hots.forEach(function(a){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();location.hash='/'+a.dataset.k})});
nextB.addEventListener('click',function(){location.hash='/'+nextB.dataset.k});backB.addEventListener('click',back);
body.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();var t=D.getElementById(a.getAttribute('href').slice(1)),s=t&&t.closest('.plain>section');if(s)location.hash='/'+s.id+(t!==s?'/'+t.id:'')});
D.addEventListener('click',function(e){var f=e.target.closest('.flip');if(f)f.setAttribute('aria-pressed',f.getAttribute('aria-pressed')!=='true')});
stage.addEventListener('click',function(e){if(cur&&!e.defaultPrevented&&e.target.isConnected&&!panel.contains(e.target))back()});
D.querySelector('.bar b a').addEventListener('click',function(e){if(cur){e.preventDefault();back()}});
D.addEventListener('keydown',function(e){if(e.key==='Escape')back()});
lamp.addEventListener('click',function(){var off=R.classList.toggle('lamp-off');lamp.setAttribute('aria-pressed',!off)});
var h=new Date().getHours();if(h<6||h>=19)R.classList.add('night');else if(h>=17||h<8)R.classList.add('dusk');
function snap(){R.classList.add('still');place();cam.getBoundingClientRect();requestAnimationFrame(function(){R.classList.remove('still')})}
addEventListener('resize',snap);addEventListener('hashchange',route);addEventListener('popstate',route);if(D.fonts)D.fonts.ready.then(snap);
R.classList.remove('no-js');snap();route();
/* first look: start a step inside the door, then ease back to the whole room */
if(!cur&&!calm.matches){var t=cam.style.transform,W=stage.clientWidth,H=stage.clientHeight,m=t.match(/translate\(([-\d.]+)px, ?([-\d.]+)px\) scale\(([\d.]+)\)/);
  if(m){R.classList.add('still');cam.style.transform='translate('+(m[1]*1.22-W*.11)+'px,'+(m[2]*1.22-H*.11)+'px) scale('+m[3]*1.22+')';cam.getBoundingClientRect();setTimeout(function(){R.classList.remove('still');if(!cur)place()},60)}}
})();
