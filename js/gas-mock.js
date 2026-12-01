/* Stand-in backend for the Demo Hub. Runs the LIVE Code.gs of an app in the browser against an in-memory sheet,
   so the real app UI can be tried with sample data. Nothing leaves the device. Browser port of dev/mock.js. */
(function(){
function sha256(bytes){
  var K=[],H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],i,j;
  var p=[2],n=3;while(p.length<64){var ok=true;for(j=0;j<p.length&&p[j]*p[j]<=n;j++)if(n%p[j]===0){ok=false;break}if(ok)p.push(n);n++}
  for(i=0;i<64;i++)K[i]=(Math.pow(p[i],1/3)%1)*4294967296|0;
  var l=bytes.length,w=new Array(64),m=bytes.slice();m.push(0x80);while(m.length%64!==56)m.push(0);
  var hi=Math.floor(l*8/4294967296),lo=(l*8)>>>0;
  m.push(hi>>>24&255,hi>>>16&255,hi>>>8&255,hi&255,lo>>>24&255,lo>>>16&255,lo>>>8&255,lo&255);
  function R(x,c){return(x>>>c)|(x<<(32-c))}
  for(var o=0;o<m.length;o+=64){
    for(i=0;i<16;i++)w[i]=(m[o+i*4]<<24)|(m[o+i*4+1]<<16)|(m[o+i*4+2]<<8)|m[o+i*4+3];
    for(i=16;i<64;i++){var s0=R(w[i-15],7)^R(w[i-15],18)^(w[i-15]>>>3),s1=R(w[i-2],17)^R(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
    var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(i=0;i<64;i++){var S1=R(e,6)^R(e,11)^R(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[i]+w[i])|0,S0=R(a,2)^R(a,13)^R(a,22),mj=(a&b)^(a&c)^(b&c),t2=(S0+mj)|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
    H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0}
  var out=[];H.forEach(function(x){out.push(x>>>24&255,x>>>16&255,x>>>8&255,x&255)});return out}
function utf8(s){return Array.from(new TextEncoder().encode(s))}
function sg(a){return a.map(function(b){return b>127?b-256:b})}
function rnd(){var a=new Uint8Array(16);crypto.getRandomValues(a);return Array.from(a).map(function(b){return('0'+b.toString(16)).slice(-2)}).join('')}

window.GasMock=function(src,opts){
  opts=opts||{};
  function sv(v,fm,key){if(typeof v==='string'){if(v[0]==="'")return v.slice(1);if(/^[=+@]/.test(v)){if(fm)fm[key]=v[0]==='='?v:'='+v;return '#ERROR!'}}return v}
  function mkSheet(name){var rows=[],fm={};return {name:name,rows:rows,fm:fm,
    getLastRow:function(){return rows.length},getLastColumn:function(){return rows.reduce(function(m,r){return Math.max(m,r.length)},1)},
    appendRow:function(r){var n=rows.length;rows.push(r.map(function(v,j){return sv(v,fm,(n+1)+','+(j+1))}))},
    deleteRow:function(r){rows.splice(r-1,1)},setFrozenRows:function(){},
    getRange:function(r,c,nr,nc){nr=nr||1;nc=nc||1;var rg={
      getValues:function(){var o=[];for(var i=0;i<nr;i++){var row=[];for(var j=0;j<nc;j++){var v=(rows[r-1+i]||[])[c-1+j];row.push(v===undefined?'':v)}o.push(row)}return o},
      setValues:function(vals){vals.forEach(function(vr,i){rows[r-1+i]=rows[r-1+i]||[];vr.forEach(function(v,j){rows[r-1+i][c-1+j]=sv(v,fm,(r+i)+','+(c+j))})});return rg},
      setValue:function(v){rows[r-1]=rows[r-1]||[];rows[r-1][c-1]=(rg._txt&&typeof v==='string')?v:sv(v,fm,r+','+c);if(rg._txt)delete fm[r+','+c];return rg},
      getFormulas:function(){var o=[];for(var i=0;i<nr;i++){var row=[];for(var j=0;j<nc;j++)row.push(fm[(r+i)+','+(c+j)]||'');o.push(row)}return o},
      getValue:function(){var v=(rows[r-1]||[])[c-1];return v===undefined?'':v},
      setFontWeight:function(){return rg},setNumberFormat:function(f){if(f==='@')rg._txt=true;return rg},
      setBackground:function(){return rg},setFontColor:function(){return rg},setWrap:function(){return rg},setHorizontalAlignment:function(){return rg}};return rg},
    setColumnWidth:function(){},autoResizeColumns:function(){},setTabColor:function(){},hideSheet:function(){}};}
  var sheets={},props={},cache={},files={},fid=0,folders={},mails=[],logs=[];
  function mkFolder(name){var subs={};var f={name:name,getId:function(){return 'folder_'+name},
    createFile:function(blob){var id='f'+(++fid);files[id]=blob;(folders[name]=folders[name]||[]).push(id);return {getId:function(){return id},getUrl:function(){return 'about:blank#'+id},setSharing:function(){return this}}},
    getFoldersByName:function(n){var x=subs[n],used=false;return {hasNext:function(){return !!x&&!used},next:function(){used=true;return x}}},
    createFolder:function(n){subs[n]=mkFolder(n);return subs[n]},setTrashed:function(){}};return f}
  var rootF=mkFolder('root');
  var ctx={console:console,Date:Date,Math:Math,JSON:JSON,String:String,Number:Number,Object:Object,Array:Array,isFinite:isFinite,parseInt:parseInt,parseFloat:parseFloat,isNaN:isNaN,RegExp:RegExp,Error:Error,encodeURIComponent:encodeURIComponent,decodeURIComponent:decodeURIComponent,
   SpreadsheetApp:{getActiveSpreadsheet:function(){return {getSheetByName:function(n){return sheets[n]||null},insertSheet:function(n){return sheets[n]=mkSheet(n)},getSheets:function(){return Object.keys(sheets).map(function(k){return sheets[k]})},deleteSheet:function(){},getUrl:function(){return ''}}},flush:function(){}},
   PropertiesService:{getScriptProperties:function(){return {getProperty:function(k){return props[k]||null},setProperty:function(k,v){props[k]=String(v)},deleteProperty:function(k){delete props[k]},setProperties:function(o){for(var k in o)props[k]=String(o[k])}}}},
   CacheService:{getScriptCache:function(){return {get:function(k){return cache[k]!=null?cache[k]:null},put:function(k,v){cache[k]=v},remove:function(k){delete cache[k]}}}},
   LockService:{getScriptLock:function(){return {waitLock:function(){},releaseLock:function(){},tryLock:function(){return true}}}},
   Utilities:{formatDate:function(d,tz,f){var p=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(d),o={};p.forEach(function(x){o[x.type]=x.value});if(o.hour==='24')o.hour='00';
       return String(f).replace(/yyyy/g,o.year).replace(/MM/g,o.month).replace(/dd/g,o.day).replace(/HH/g,o.hour).replace(/mm/g,o.minute).replace(/ss/g,o.second)},
     getUuid:function(){var h=rnd();return h.slice(0,8)+'-'+h.slice(8,12)+'-4'+h.slice(13,16)+'-a'+h.slice(17,20)+'-'+h.slice(20)+'000000000000'.slice(0,12-h.slice(20).length)},
     DigestAlgorithm:{SHA_256:'sha256'},computeDigest:function(a,s){return sg(sha256(typeof s==='string'?utf8(s):s.map(function(x){return x&255})))},
     newBlob:function(bytes,type,name){return {bytes:bytes,type:type,name:name,getBytes:function(){return bytes},getContentType:function(){return type},getName:function(){return name},setName:function(n){name=n;return this}}},
     base64Decode:function(s){var b=atob(s),o=[];for(var i=0;i<b.length;i++){var c=b.charCodeAt(i);o.push(c>127?c-256:c)}return o},
     base64Encode:function(b){var s='';b.forEach(function(x){s+=String.fromCharCode(x&255)});return btoa(s)},
     sleep:function(){}},
   ContentService:{createTextOutput:function(s){return {s:s,setMimeType:function(){return this}}},MimeType:{JSON:1}},
   MailApp:{sendEmail:function(m){mails.push(m)},getRemainingDailyQuota:function(){return 100}},
   DriveApp:{createFolder:function(){return mkFolder('root')},getFolderById:function(){return rootF},getRootFolder:function(){return rootF},
     getFileById:function(id){if(!files[id])throw new Error('nofile');return {getBlob:function(){return files[id]},setTrashed:function(){}}},
     Access:{ANYONE_WITH_LINK:1,PRIVATE:2},Permission:{VIEW:1}},
   Logger:{log:function(m){logs.push(m)}},
   Session:{getActiveUser:function(){return {getEmail:function(){return 'demo@example.invalid'}}},getScriptTimeZone:function(){return 'Asia/Jakarta'}},
   UrlFetchApp:{fetch:function(){throw new Error('offline demo')}},
   ScriptApp:{getProjectTriggers:function(){return []},newTrigger:function(){var t={timeBased:function(){return t},everyDays:function(){return t},atHour:function(){return t},create:function(){return t},forSpreadsheet:function(){return t},onChange:function(){return t},onEdit:function(){return t}};return t},deleteTrigger:function(){}},
   HtmlService:{},mails:mails,logs:logs};
  if(opts.extra)for(var ek in opts.extra)ctx[ek]=opts.extra[ek];
  var names=Object.keys(ctx);
  var body=src+'\n;return {doPost:typeof doPost==="function"?doPost:null,setup:typeof setup==="function"?setup:null,ev:function(x){return eval(x)}};';
  var api=(new Function(names.join(','),body)).apply(null,names.map(function(k){return ctx[k]}));
  if(opts.setup!==false&&api.setup)api.setup();
  return {ev:api.ev,props:props,sheets:sheets,files:files,mails:mails,logs:logs,ctx:ctx,
    call:function(b){return JSON.parse(api.doPost({postData:{contents:JSON.stringify(b)}}).s)}};
};
})();
