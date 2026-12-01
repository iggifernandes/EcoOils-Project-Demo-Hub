/* Admin login. Same PIN service as the Master HSSE Hub (hub-auth.gs). Nothing secret in this file:
   the PIN is stored only as a salted hash on the service, and is set only through the emailed code. */
(function(){
var AUTH_API="https://script.google.com/macros/s/AKfycby_I1h0Vbeg4C7zPH_dYk8T0ybFIucq_SJH6zDSXW8L3BO5DKrBE9OIEC_XIj94JK8c1w/exec";
var KEY="demohub.tok";
function call(b){return fetch(AUTH_API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(b)}).then(function(r){return r.json()})}
function getTok(){try{return localStorage.getItem(KEY)||""}catch(e){return ""}}
function setTok(t){try{t?localStorage.setItem(KEY,t):localStorage.removeItem(KEY)}catch(e){}}
function apply(on){STAFF=on;if(typeof render==="function")render();paint()}
function paint(){var b=document.getElementById("adminBtn");if(b)b.textContent=STAFF?"Admin · sign out":"Admin"}
/* UI */
var m=document.createElement("div");m.id="adminModal";m.hidden=true;
m.innerHTML='<div class="amBox"><h3>Admin</h3><p class="amNote">Admin access is for the project owner only.</p>'+
 '<form id="amLogin"><input id="amPin" type="password" inputmode="numeric" autocomplete="off" placeholder="PIN" aria-label="PIN"><label class="amKeep"><input id="amKeep" type="checkbox"> Trust this device (90 days)</label><button class="btn yellow" type="submit">Sign in</button></form>'+
 '<form id="amReset" hidden><p class="amNote">A 6-digit code is emailed to the owner account.</p><input id="amCode" inputmode="numeric" autocomplete="off" placeholder="Code from email"><input id="amNew" type="password" inputmode="numeric" autocomplete="off" placeholder="New PIN (4–8 digits)"><button class="btn yellow" type="submit">Set PIN</button></form>'+
 '<p class="amMsg" id="amMsg" role="status"></p><p class="amLinks"><a href="#" id="amForgot">Forgot PIN / set PIN</a> · <a href="#" id="amClose">Close</a></p></div>';
document.addEventListener("DOMContentLoaded",function(){
  document.body.appendChild(m);
  var f=document.querySelector("footer");if(f){var b=document.createElement("button");b.id="adminBtn";b.type="button";b.className="adminBtn";f.parentNode.insertBefore(b,f.nextSibling)}
  var $=function(i){return document.getElementById(i)},msg=function(t){$("amMsg").textContent=t||""};
  function open_(){m.hidden=false;msg("");$("amPin").value="";setTimeout(function(){$("amPin").focus()},50)}
  function close_(){m.hidden=true}
  $("adminBtn").onclick=function(){if(STAFF){var t=getTok();if(t)call({a:"lock",tok:t}).catch(function(){});setTok("");apply(false)}else open_()};
  $("amClose").onclick=function(e){e.preventDefault();close_()};
  $("amForgot").onclick=function(e){e.preventDefault();$("amLogin").hidden=true;$("amReset").hidden=false;msg("Sending the code…");
    call({a:"forgot"}).then(function(){msg("Code sent. Enter it with a new PIN.")}).catch(function(){msg("Could not reach the service. Check the internet.")})};
  $("amLogin").onsubmit=function(e){e.preventDefault();msg("Checking…");
    call({a:"login",pin:$("amPin").value,remember:$("amKeep").checked}).then(function(r){
      if(r&&r.ok){setTok(r.tok);close_();apply(true)}
      else if(r&&r.locked)msg("Too many wrong PINs. Try again in 15 minutes.");
      else if(r&&r.notset)msg("No PIN set yet. Use Forgot PIN / set PIN.");
      else msg("Wrong PIN.")}).catch(function(){msg("Could not reach the service. Check the internet.")})};
  $("amReset").onsubmit=function(e){e.preventDefault();msg("Saving…");
    call({a:"reset",code:$("amCode").value.trim(),pin:$("amNew").value}).then(function(r){
      if(r&&r.ok){$("amReset").hidden=true;$("amLogin").hidden=false;msg("PIN set. Sign in now.")}else msg("Wrong or expired code.")}).catch(function(){msg("Could not reach the service.")})};
  /* a saved token must be confirmed by the service every time: no token, or a rejected one, means no admin */
  var t=getTok();if(t)call({a:"check",tok:t}).then(function(r){if(r&&r.ok)apply(true);else setTok("")}).catch(function(){});
  paint();
});
})();
