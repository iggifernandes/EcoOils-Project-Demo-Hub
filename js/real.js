/* Loads the LIVE apps (index.html) and their LIVE backends (Code.gs) from the same GitHub Pages site, replaces each
   web-app address with a stand-in that runs in this browser, and shows the real screens with invented sample data.
   ?app=gate : Gate Pass (IC side) + Security Patrol (guard side) on one shared stand-in.
   ?base=<url> / ?pbase=<url> override the app folders (used for testing). */
(function(){
var Q=new URLSearchParams(location.search);
var ROOT='https://iggifernandes.github.io/';
var GB=Q.get('base')||(ROOT+'EcoOils-Project-Material-Gate-Pass/'),PB=Q.get('pbase')||(ROOT+'EcoOils-Project-Security-Patrol/');
[GB,PB]=[GB,PB].map(function(b){return b.slice(-1)==='/'?b:b+'/'});
var FAKE='https://demo.invalid/exec';
window.__demo={G:function(){return G},P:function(){return P},pin:function(){return guardPin}};
var msg=document.getElementById('msg'),tabs=document.getElementById('tabs');
var G=null,P=null,fr={gate:null,guard:null},cur='gate',guardPin='';

function get(url){return fetch(url,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(url.split('/').slice(-2).join('/')+' '+r.status);return r.text()})}
var SAMPLE_PIC='function pic(sky,tag,sub){var c=document.createElement("canvas");c.width=800;c.height=600;var x=c.getContext("2d");x.fillStyle=sky;x.fillRect(0,0,800,600);x.fillStyle="#8a8f98";x.fillRect(0,430,800,170);x.fillStyle="#e5e7eb";x.fillRect(120,250,380,150);x.fillStyle="#ffc600";x.fillRect(500,290,170,110);x.fillStyle="#222";x.beginPath();x.arc(220,410,42,0,7);x.arc(580,410,42,0,7);x.fill();x.fillStyle="#1b1b1d";x.font="bold 34px sans-serif";x.fillText(tag,40,70);x.font="22px sans-serif";x.fillText(sub||"SAMPLE PICTURE",40,110);return c.toDataURL("image/jpeg",.8).split(",")[1]}';
var SIGNED='function signedPic(){var c=document.createElement("canvas");c.width=800;c.height=1000;var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,800,1000);x.fillStyle="#1b1b1d";x.font="bold 34px sans-serif";x.fillText("MATERIAL GATE PASS",40,70);x.font="20px sans-serif";x.fillText("EOSM-HSSE-FM003 · SAMPLE · signed copy",40,105);x.strokeStyle="#1a3a8f";x.lineWidth=3;["Driver","IC rep","EcoOils rep","Site Lead"].forEach(function(n,i){var y=300+i*150;x.strokeStyle="#231f20";x.lineWidth=1;x.beginPath();x.moveTo(60,y+40);x.lineTo(380,y+40);x.stroke();x.fillStyle="#555";x.font="18px sans-serif";x.fillText(n,60,y+64);x.strokeStyle="#1a3a8f";x.lineWidth=3;x.beginPath();x.moveTo(70,y+20);x.bezierCurveTo(110,y-30,140,y+50,180,y);x.bezierCurveTo(220,y-30,250,y+40,300,y+10);x.stroke()});return c.toDataURL("image/jpeg",.8).split(",")[1]}';

var GATE_HELP='window.addEventListener("message",function(e){var d=e.data;if(!d)return;'+
 'if(d.demoFill===1){try{newOpen();'+SAMPLE_PIC+'D.who="person";D.purpose="A";D.mode="vehicle";D.vehicle="BK 0000 XX";D.carrier="Sample Driver";D.icType="KTP";D.icNo="1200000000000000";D.company=CFG.companies[0];D.reason="rA1";D.purposeText="Sample: pipe sent back to the supplier";D.items=[{item:"Pipe sample",qty:"2",unit:"Pcs"}];D.icRep="Sample Rep";D.icPos="Lead";D.icPhone="+62 812 0000 0000";D.deptSec="Project";D.dept="Project - HSSE";D.photos={front:pic("#cfe8ff","FRONT OF VEHICLE"),load:pic("#fde9c8","MATERIAL ON THE TRUCK")};D.step=1;newDraw();window.scrollTo(0,0)}catch(err){console.log(err)}}'+
 'if(d.demoSign===1){try{'+SIGNED+'var m=MINE[0];if(!m){parent.postMessage({demoNote:"Create a pass first."},"*");return}api({action:"signed",ref:m.ref,token:m.token,photos:[signedPic()]},60000).then(function(r){parent.postMessage({demoNote:r&&r.ok?"Signed copy attached to "+m.ref+". Now switch to the guard tab.":"Could not attach: "+(r&&r.err)},"*");try{homeOpen()}catch(e1){}})}catch(err){console.log(err)}}});';

function stubFor(extra){return '<script>(function(){var rf=window.fetch,id=0,w={};'+
  'window.addEventListener("message",function(e){var d=e.data;if(d&&d.demoId&&w[d.demoId]){w[d.demoId](d.res);delete w[d.demoId]}});'+
  'window.fetch=function(u,o){if(String(u)===\''+FAKE+'\'){return new Promise(function(ok){var i=++id;w[i]=function(res){ok(new Response(JSON.stringify(res),{status:200,headers:{"Content-Type":"application/json"}}))};parent.postMessage({demoId:i,from:window.__who,body:o&&o.body},"*")})}return rf.apply(this,arguments)};'+(extra||'')+'})();<\/script>'}
function memStore(o){return 'try{var __m='+JSON.stringify(o||{})+';Object.defineProperty(window,"localStorage",{value:{getItem:function(k){return k in __m?__m[k]:null},setItem:function(k,v){__m[k]=String(v)},removeItem:function(k){delete __m[k]},clear:function(){__m={}}}})}catch(e){}'}
function prep(html,base,who,extra,store){
  var n=0;html=html.replace(/var API_URL='[^']*';/,function(){n++;return "var API_URL='"+FAKE+"';"});
  if(!n)throw new Error('API_URL not found');
  return html.replace(/<head[^>]*>/i,function(m){return m+'<base href="'+base+'"><script>window.__who="'+who+'";'+memStore(store)+'<\/script>'+stubFor(extra)});
}
function mount(key,html){
  if(fr[key])fr[key].remove();
  var f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts allow-modals allow-popups allow-downloads allow-forms');f.setAttribute('allow','camera; geolocation');
  f.dataset.k=key;f.srcdoc=html;f.style.display=key===cur?'':'none';document.body.appendChild(f);fr[key]=f;
}
function boot(){
  msg.style.display='';msg.textContent='Loading the real apps…';tabs.hidden=true;
  ['gate','guard'].forEach(function(k){if(fr[k]){fr[k].remove();fr[k]=null}});cur='gate';setTab('gate');
  Promise.all([get(GB+'index.html'),get(GB+'Code.gs')]).then(function(a){
    G=GasMock(a[1]);
    mount('gate',prep(a[0],GB,'gate',GATE_HELP));
    msg.style.display='none';
    return Promise.all([get(PB+'index.html'),get(PB+'Code.gs')]).then(function(b){
      var extra={UrlFetchApp:{fetch:function(u,o){return {getContentText:function(){return JSON.stringify(G.call(JSON.parse(o.payload)))}}}},LanguageApp:{translate:function(t){return t}}};
      P=GasMock(b[1],{extra:extra});
      P.props.GATEPASS_URL=FAKE;P.props.GATEPASS_SECRET=G.props.BRIDGE_SECRET;
      P.ev('makeDanruPins()');
      var dp=null;P.logs.forEach(function(l){var x=/DANRU PIN\s+(.*?)\s+=\s+(\d{6})/.exec(l);if(x&&!dp)dp=x[2]});
      var r=P.call({action:'d_add',gp:dp,name:'Sample Guard'});if(!r.ok)throw new Error('guard '+r.err);
      guardPin=r.pin;
      mount('guard',prep(b[0],PB,'guard','',{sp_gpin:guardPin,sp_gname:'Sample Guard'}));
      tabs.hidden=false;
    }).catch(function(e){console.log('guard side unavailable',e);document.getElementById('tg').disabled=true;tabs.hidden=false});
  }).catch(function(e){msg.textContent='Could not load the live app ('+e.message+'). Check the internet connection and try again.'});
}
function setTab(k){
  cur=k;['gate','guard'].forEach(function(x){if(fr[x])fr[x].style.display=x===k?'':'none';var b=document.getElementById(x==='gate'?'tc':'tg');b.classList.toggle('on',x===k)});
  document.getElementById('fs').style.display=k==='gate'?'':'none';document.getElementById('sg').style.display=k==='gate'?'':'none';
}
function note(t){var n=document.getElementById('note');n.textContent=t;n.hidden=!t;clearTimeout(note.t);note.t=setTimeout(function(){n.hidden=true},6000)}
window.addEventListener('message',function(e){
  var d=e.data;if(!d)return;
  if(d.demoNote){note(d.demoNote);return}
  if(!d.demoId||d.res!==undefined||!G)return;
  var src=null;Object.keys(fr).forEach(function(k){if(fr[k]&&e.source===fr[k].contentWindow)src=k});if(!src)return;
  var res;try{res=(src==='gate'?G:P).call(JSON.parse(d.body))}catch(err){res={ok:false,err:'demo: '+err.message}}
  fr[src].contentWindow.postMessage({demoId:d.demoId,res:res},'*');
});
document.getElementById('rs').onclick=boot;
document.getElementById('tc').onclick=function(){setTab('gate')};
document.getElementById('tg').onclick=function(){setTab('guard');try{P.ev("CacheService.getScriptCache().remove('gate_pend')")}catch(e){}};
document.getElementById('fs').onclick=function(){if(fr.gate)fr.gate.contentWindow.postMessage({demoFill:1},'*')};
document.getElementById('sg').onclick=function(){if(fr.gate)fr.gate.contentWindow.postMessage({demoSign:1},'*')};
var idle;function bump(){clearTimeout(idle);idle=setTimeout(function(){location.href='index.html#attract'},300000)}
['pointerdown','keydown','message'].forEach(function(ev){window.addEventListener(ev,bump)});bump();
function fit(){var b=document.querySelector('.bar');if(b)document.documentElement.style.setProperty('--bh',b.offsetHeight+'px')}
window.addEventListener('resize',fit);setInterval(fit,700);fit();
boot();
})();
