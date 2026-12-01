/* Loads the LIVE app (index.html) and its LIVE backend (Code.gs) from the same GitHub Pages site, replaces the
   web-app address with a stand-in that runs in this browser, and shows the real screens with invented sample data.
   ?app=gate   (other apps can be added to APPS below)   ?base=<url> overrides the app folder (used for testing). */
(function(){
var Q=new URLSearchParams(location.search),APP=Q.get('app')||'gate';
var ROOT='https://iggifernandes.github.io/';
var APPS={
  gate:{dir:'EcoOils-Project-Material-Gate-Pass/',title:'Material Gate Pass',seed:seedGate}
};
var A=APPS[APP];if(!A){document.getElementById('msg').textContent='Unknown app';return}
var BASE=Q.get('base')||(ROOT+A.dir);if(BASE.slice(-1)!=='/')BASE+='/';
var FAKE='https://demo.invalid/exec',mock=null,frame=null;

function seedGate(m){
  /* sample pass the guard flow can use later: created by the app's own create action, so it is always valid */
}
function boot(){
  var msg=document.getElementById('msg');msg.style.display='';msg.textContent='Loading the real app…';
  if(frame){frame.remove();frame=null}
  Promise.all([fetch(BASE+'index.html',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('html '+r.status);return r.text()}),
               fetch(BASE+'Code.gs',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('gs '+r.status);return r.text()})])
  .then(function(a){
    var html=a[0],gs=a[1];
    mock=GasMock(gs);if(A.seed)A.seed(mock);
    var n=0;html=html.replace(/var API_URL='[^']*';/,function(){n++;return "var API_URL='"+FAKE+"';"});
    if(!n)throw new Error('API_URL not found');

    var fillCode='window.addEventListener("message",function(e){var d=e.data;if(!d||d.demoFill!==1)return;try{'+
      'newOpen();var c=document.createElement("canvas");c.width=800;c.height=600;var x=c.getContext("2d");'+
      'function ph(sky,tag){x.fillStyle=sky;x.fillRect(0,0,800,600);x.fillStyle="#8a8f98";x.fillRect(0,430,800,170);x.fillStyle="#e5e7eb";x.fillRect(120,250,380,150);x.fillStyle="#ffc600";x.fillRect(500,290,170,110);x.fillStyle="#222";x.beginPath();x.arc(220,410,42,0,7);x.arc(580,410,42,0,7);x.fill();x.fillStyle="#1b1b1d";x.font="bold 34px sans-serif";x.fillText(tag,40,70);x.font="22px sans-serif";x.fillText("SAMPLE PICTURE",40,110);return c.toDataURL("image/jpeg",.8).split(",")[1]}'+
      'D.who="person";D.purpose="A";D.mode="vehicle";D.vehicle="BK 0000 XX";D.carrier="Sample Driver";D.icType="KTP";D.icNo="1200000000000000";D.company=CFG.companies[0];D.reason="rA1";D.purposeText="Sample: pipe sent back to the supplier";D.items=[{item:"Pipe sample",qty:"2",unit:"Pcs"}];D.icRep="Sample Rep";D.icPos="Lead";D.icPhone="+62 812 0000 0000";D.deptSec="Project";D.dept="Project - HSSE";'+
      'D.photos={front:ph("#cfe8ff","FRONT OF VEHICLE"),load:ph("#fde9c8","MATERIAL ON THE TRUCK")};D.step=1;newDraw();window.scrollTo(0,0)}catch(err){console.log(err)}});';
    var stub='<script>(function(){var rf=window.fetch,id=0,w={};window.addEventListener("message",function(e){var d=e.data;if(d&&d.demoId&&w[d.demoId]){w[d.demoId](d.res);delete w[d.demoId]}});'+
      'window.fetch=function(u,o){if(String(u)===\''+FAKE+'\'){return new Promise(function(ok){var i=++id;w[i]=function(res){ok(new Response(JSON.stringify(res),{status:200,headers:{"Content-Type":"application/json"}}))};parent.postMessage({demoId:i,body:o&&o.body},"*")})}return rf.apply(this,arguments)};'+fillCode+'})();<\/script>';
    html=html.replace(/<head[^>]*>/i,function(m){return m+'<base href="'+BASE+'">'+stub});
    frame=document.createElement('iframe');
    frame.setAttribute('sandbox','allow-scripts allow-modals allow-popups allow-downloads allow-forms');
    frame.srcdoc=html;document.body.appendChild(frame);msg.style.display='none';
  }).catch(function(e){msg.textContent='Could not load the live app ('+e.message+'). Check the internet connection and try again.'});
}
window.addEventListener('message',function(e){
  var d=e.data;if(!d||!d.demoId||d.res!==undefined||!mock||!frame||e.source!==frame.contentWindow)return;
  var res;try{res=mock.call(JSON.parse(d.body))}catch(err){res={ok:false,err:'demo: '+err.message}}
  frame.contentWindow.postMessage({demoId:d.demoId,res:res},'*');
});
document.getElementById('rs').onclick=boot;
var fb=document.getElementById('fs');if(fb)fb.onclick=function(){if(frame)frame.contentWindow.postMessage({demoFill:1},'*')};
var idle;function bump(){clearTimeout(idle);idle=setTimeout(function(){location.href='index.html#attract'},300000)}
['pointerdown','keydown','message'].forEach(function(ev){window.addEventListener(ev,bump)});bump();
boot();
})();
