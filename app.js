/* EasyGrader — all calculations run in the browser. Nothing is sent to a server. */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var LS=(function(){try{var t="__eg";localStorage.setItem(t,t);localStorage.removeItem(t);return localStorage}catch(e){var m={};return{temp:true,getItem:function(k){return k in m?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]}}}})();
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---------- grading scales ---------- */
var SCALES={
  standard:{name:"Standard 10-point (A 90, B 80, C 70, D 60)",cuts:[["A",90],["B",80],["C",70],["D",60],["F",0]]},
  plusminus:{name:"Plus/minus (A+ to F)",cuts:[["A+",97],["A",93],["A-",90],["B+",87],["B",83],["B-",80],["C+",77],["C",73],["C-",70],["D+",67],["D",63],["D-",60],["F",0]]},
  seven:{name:"7-point (A 93, B 85, C 77, D 70)",cuts:[["A",93],["B",85],["C",77],["D",70],["F",0]]},
  passfail:{name:"Pass/fail (pass at 60)",cuts:[["Pass",60],["Fail",0]]},
  sbg:{name:"Standards-based 1–4 (4 = 90%+, 3 = 75%+, 2 = 60%+)",cuts:[["4",90],["3",75],["2",60],["1",0]]}
};
function loadCustom(){try{var c=JSON.parse(LS.getItem("eg_custom_scale")||"null");if(c&&c.length)return c}catch(e){}return SCALES.standard.cuts.map(function(x){return x.slice()})}
SCALES.custom={name:"Custom (edit below)",cuts:loadCustom()};
function getScale(key){return (SCALES[key]||SCALES.standard).cuts}
function letter(pct,key){var c=getScale(key);for(var i=0;i<c.length;i++){if(pct>=c[i][1]-1e-9)return c[i][0]}return c[c.length-1][0]}
function nextLetter(pct,key){var c=getScale(key);for(var i=c.length-1;i>=0;i--){if(c[i][1]>pct+1e-9)return c[i]}return null}
function fmt(n,d){if(!isFinite(n))return "–";d=(d==null)?2:d;var s=n.toFixed(d);if(d>0)s=s.replace(/\.?0+$/,"");return s}
function num(el){if(!el)return NaN;var v=parseFloat(String(el.value).replace(",","."));return v}
function scaleOptions(sel,val){sel.innerHTML="";Object.keys(SCALES).forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent=SCALES[k].name;sel.appendChild(o)});sel.value=val||LS.getItem("eg_scale")||"standard"}
function download(name,text,type){var b=new Blob([text],{type:type||"text/csv"});var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
function copyText(t,btn){function done(){if(btn){var o=btn.textContent;btn.textContent="Copied!";setTimeout(function(){btn.textContent=o},1400)}}
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,function(){fallback()});else fallback();
  function fallback(){var ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand("copy")}catch(e){}ta.remove();done()}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* scale editor shared by tools */
function bindScaleEditor(selEl,editorEl,onChange){
  function draw(){
    var key=selEl.value;editorEl.innerHTML="";
    var cuts=getScale(key);
    cuts.forEach(function(c,i){
      var d=document.createElement("div");
      d.innerHTML='<span>'+esc(c[0])+'</span><input type="number" step="0.5" min="0" max="100" aria-label="Minimum percent for '+esc(c[0])+'" value="'+c[1]+'"'+(key!=="custom"||i===cuts.length-1?" disabled":"")+'>';
      editorEl.appendChild(d);
    });
    $$("input",editorEl).forEach(function(inp,i){inp.addEventListener("input",function(){
      var v=parseFloat(inp.value);if(!isNaN(v)){SCALES.custom.cuts[i][1]=v;LS.setItem("eg_custom_scale",JSON.stringify(SCALES.custom.cuts));onChange()}
    })});
  }
  selEl.addEventListener("change",function(){LS.setItem("eg_scale",selEl.value);draw();onChange()});
  draw();
}

/* ---------- dark mode ---------- */
var dm=$(".theme-btn");
function setDark(on){document.documentElement.classList.toggle("dark",on);if(dm){dm.setAttribute("aria-pressed",on?"true":"false");dm.textContent=on?"☀":"☾";dm.setAttribute("aria-label",on?"Switch to light mode":"Switch to dark mode")}}
setDark(document.documentElement.classList.contains("dark"));
if(dm)dm.addEventListener("click",function(){var on=!document.documentElement.classList.contains("dark");setDark(on);LS.setItem("eg_dark",on?"1":"0")});

/* ---------- nav ---------- */
var mb=$(".menu-btn");if(mb)mb.addEventListener("click",function(){var n=$(".nav");n.classList.toggle("open");mb.setAttribute("aria-expanded",n.classList.contains("open"))});

/* ---------- home page on phones: long sections open with a tap ---------- */
(function(){
  if(!document.body.classList.contains("pg-home")||!window.matchMedia)return;
  var mq=matchMedia("(max-width:640px)"),secs=$$(".hb:not(.hb-intro):not(.hb-open),.content .faq");
  function apply(){secs.forEach(function(s){
    var h=$("h2",s),b=$("button.fold-btn",h);
    if(mq.matches&&!b){b=document.createElement("button");b.type="button";b.className="fold-btn";b.setAttribute("aria-expanded","false");
      while(h.firstChild)b.appendChild(h.firstChild);h.appendChild(b);s.classList.add("fold");
      b.addEventListener("click",function(){b.setAttribute("aria-expanded",s.classList.toggle("open")?"true":"false")})}
    else if(!mq.matches&&b){while(b.firstChild)h.insertBefore(b.firstChild,b);h.removeChild(b);s.classList.remove("fold","open")}
  })}
  apply();if(mq.addEventListener)mq.addEventListener("change",apply);
})();

/* ---------- tools ---------- */
var tools={};

/* 1. Easy Grader */
tools.easygrader=function(root){
  var q=$("#eg-q",root),w=$("#eg-w",root),step=$("#eg-step",root),bonus=$("#eg-bonus",root),dec=$("#eg-dec",root),sel=$("#eg-scale",root),round=$("#eg-round",root);
  var params=new URLSearchParams(location.search);
  var saved={};try{saved=JSON.parse(LS.getItem("eg_grader")||"{}")}catch(e){}
  function init(el,key,def){el.value=params.get(key)||saved[key]||def}
  init(q,"q",20);w.value=params.get("w")||0;init(step,"step","1");init(bonus,"bonus",0);init(dec,"dec","1");
  scaleOptions(sel,params.get("scale"));
  round.checked=(params.get("round")||saved.round)==="1";
  var pstyle=$("#eg-pstyle",root);if(saved.pstyle)pstyle.value=saved.pstyle;
  function calc(){
    var Q=Math.max(1,Math.min(1000,num(q)||1)),S=parseFloat(step.value)||1,W=Math.max(0,num(w)||0),B=Math.max(0,num(bonus)||0),D=parseInt(dec.value,10),key=sel.value;
    if(W>Q){W=Q}
    function pct(wrong){var p=(Q-wrong+B)/Q*100;return round.checked?Math.round(p):p}
    var p=pct(W);
    $("#eg-pct",root).textContent=fmt(p,D)+"%";
    $("#eg-letter",root).textContent=letter(p,key);
    $("#eg-right",root).textContent=fmt(Q-W,2)+" / "+Q;
    $("#eg-per",root).textContent=fmt(100/Q,3)+"%";
    var nx=nextLetter(p,key);
    $("#eg-next",root).textContent=nx?("To reach "+nx[0]+" ("+nx[1]+"%), the student needs about "+fmt(Math.max(0,Math.ceil(((nx[1]/100)*Q-(Q-W+B))/S)*S),2)+" more correct."):"This is the top grade on the scale.";
    // chart
    var rows=[],tb=$("#eg-chart tbody",root);var frag="";
    var maxRows=Math.round(Q/S);
    for(var i=0;i<=maxRows;i++){var wr=+(i*S).toFixed(4);var pc=pct(wr);rows.push([wr,Q-wr,fmt(pc,D),letter(pc,key)]);
      frag+='<tr'+(Math.abs(wr-W)<1e-9?' class="hl"':'')+'><td>'+fmt(wr,2)+'</td><td>'+fmt(Q-wr,2)+'</td><td>'+fmt(pc,D)+'%</td><td>'+esc(letter(pc,key))+'</td></tr>'}
    tb.innerHTML=frag;
    var hl=$("tr.hl",tb);if(hl&&document.activeElement&&(document.activeElement===w||document.activeElement.closest(".stepper"))){var sc=$("#eg-chart",root).parentNode;sc.scrollTop=hl.offsetTop-sc.clientHeight/2}
    $("#eg-print-title",root).textContent="Grading chart: "+Q+" questions"+(B?" (+"+B+" bonus)":"")+" — "+SCALES[key].name;
    var tv=$("#eg-tap-v",root);if(tv)tv.textContent=fmt(W,2)+" wrong · "+fmt(p,D)+"% "+letter(p,key);
    root._rows=rows;root._ctx={Q:Q,S:S,B:B,D:D,key:key,pct:pct};
    var mb="";getScale(key).forEach(function(c){if(c[1]<=0)return;
      var target=round.checked?c[1]-0.5:c[1];
      var needPts=Math.max(0,Math.ceil(((target/100)*Q-B)/S-1e-9)*S);var mw=Q-needPts;
      mb+="<tr"+(letter(p,key)===c[0]?' class="hl"':"")+"><td>"+esc(c[0])+"</td><td>"+c[1]+"%</td><td>"+(mw<0?"Not reachable":fmt(mw,2))+"</td><td>"+(mw<0?"–":fmt(needPts,2))+"</td></tr>"});
    $("#eg-miss tbody",root).innerHTML=mb;
    var st={q:Q,step:String(S),bonus:B,dec:String(D),round:round.checked?"1":"0",pstyle:pstyle.value};
    LS.setItem("eg_grader",JSON.stringify(st));
    classCalc();
  }
  w.setAttribute("step",step.value);
  step.addEventListener("change",function(){w.setAttribute("step",step.value);calc()});
  [q,w,bonus,dec,round].forEach(function(el){el.addEventListener("input",calc);el.addEventListener("change",calc)});
  $("#eg-minus",root).addEventListener("click",function(){w.value=Math.max(0,(num(w)||0)-parseFloat(step.value));calc()});
  $("#eg-plus",root).addEventListener("click",function(){w.value=Math.min(num(q),(num(w)||0)+parseFloat(step.value));calc()});
  $("#eg-reset",root).addEventListener("click",function(){w.value=0;calc();w.focus()});
  document.addEventListener("keydown",function(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName)&&t!==w)return;
    if(e.key==="+"||e.key==="="){e.preventDefault();$("#eg-plus",root).click()}
    else if(e.key==="-"||e.key==="_"){e.preventDefault();$("#eg-minus",root).click()}
    else if(e.key==="Escape"){$("#eg-reset",root).click()}
  });
  /* printable charts: full, pocket, wall */
  function buildPrint(){
    var style=pstyle.value,rows=root._rows,cols=style==="pocket"?4:style==="wall"?2:1;
    var per=Math.ceil(rows.length/cols),html='<p class="pt">'+esc($("#eg-print-title",root).textContent)+'</p><div class="pcols">';
    for(var c=0;c<cols;c++){var part=rows.slice(c*per,(c+1)*per);if(!part.length)break;
      html+='<table><thead><tr><th>Wrong</th><th>%</th><th>Grade</th></tr></thead><tbody>'+part.map(function(r){return "<tr><td>"+fmt(r[0],2)+"</td><td>"+r[2]+"</td><td>"+esc(r[3])+"</td></tr>"}).join("")+"</tbody></table>"}
    $("#eg-printout",root).innerHTML=html+'</div><p class="pf">easygrader.site</p>';
    document.body.classList.remove("print-full","print-pocket","print-wall");document.body.classList.add("print-"+style);
  }
  pstyle.addEventListener("change",calc);
  window.addEventListener("beforeprint",buildPrint);
  $("#eg-print",root).addEventListener("click",function(){buildPrint();window.print()});
  $("#eg-forget",root).addEventListener("click",function(){["eg_grader","eg_scale","eg_custom_scale","eg_big"].forEach(function(k){LS.removeItem(k)});location.href=location.pathname});

  /* tap counter */
  var paperNo=0;
  $("#eg-tap",root).addEventListener("click",function(){$("#eg-plus",root).click();if(navigator.vibrate){try{navigator.vibrate(15)}catch(e){}}});
  $("#eg-undo",root).addEventListener("click",function(){$("#eg-minus",root).click()});
  $("#eg-save",root).addEventListener("click",function(){saveStudent("",$("#eg-tap-msg",root),"Paper")});

  /* save & next student */
  function saveStudent(name,msgEl,label){
    var cur=num(w)||0;var lines=cin.value.replace(/\s+$/,"");var count=classCount();
    var nm=(name||"").replace(/[\d.,;\t]+$/,"").trim()||(label+" "+(count+1));
    undoClass=null;$("#ec-clear-msg",root).textContent="";
    cin.value=(lines?lines+"\n":"")+nm+" "+fmt(cur,2);
    var kept=keepClass();classCalc();var C=root._ctx,pc=C.pct(cur);
    msgEl.textContent=(kept?"Saved ":"Added ")+nm+": "+fmt(pc,C.D)+"% ("+letter(pc,C.key)+"). "+(count+1)+(kept?" saved on this device, in “Grade a whole class” below.":" in “Grade a whole class” below. This browser can't keep the list, so download or copy it before you leave.");
    w.value=0;calc();
  }
  $("#eg-next-student",root).addEventListener("click",function(){var s=$("#eg-student",root);saveStudent(s.value,$("#eg-ns-msg",root),"Student");s.value="";w.focus();w.select&&w.select()});
  $("#eg-student",root).addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("#eg-next-student",root).click()}});

  /* questions worth different points */
  var mixedOn=false,mixCont=$("#eg-mixed",root);
  function mixRow(v){v=v||["",1,1,0];var r=document.createElement("div");r.className="r";
    r.innerHTML='<input type="text" aria-label="Section name" placeholder="Section" value="'+esc(v[0])+'"><input type="number" min="0" step="1" aria-label="Number of questions" value="'+v[1]+'"><input type="number" min="0" step="any" aria-label="Points each" value="'+v[2]+'"><input type="number" min="0" step="any" aria-label="Points lost" value="'+v[3]+'"><button type="button" aria-label="Remove section">×</button>';
    $$("input",r).forEach(function(i){i.addEventListener("input",mixCalc)});$("button",r).addEventListener("click",function(){r.remove();mixCalc()});mixCont.appendChild(r)}
  function mixCalc(){
    var tot=0,lost=0,parts=[];
    $$(".r:not(.head)",mixCont).forEach(function(r){var i=$$("input",r),n=num(i[1])||0,pe=num(i[2])||0,l=Math.max(0,num(i[3])||0),t=n*pe;if(!t)return;l=Math.min(l,t);tot+=t;lost+=l;parts.push((i[0].value||"Section")+": "+fmt(t-l,2)+"/"+fmt(t,2))});
    var msg=$("#eg-mixed-msg",root);
    if(!tot){msg.textContent="Add at least one section with questions and points.";return}
    mixedOn=true;q.value=fmt(tot,2);w.value=fmt(lost,2);calc();
    msg.textContent="On. Total "+fmt(tot,2)+" points, "+fmt(lost,2)+" lost. "+parts.join(" · ")+". The number wrong above now counts points.";
  }
  $("#eg-mixed-panel",root).addEventListener("toggle",function(e){if(e.target.open&&!$$(".r:not(.head)",mixCont).length){mixRow(["Multiple choice",20,1,3]);mixRow(["Essays",2,10,4]);mixCalc()}});
  $("#eg-mixed-add",root).addEventListener("click",function(){mixRow();mixCalc()});
  $("#eg-mixed-off",root).addEventListener("click",function(){$$(".r:not(.head)",mixCont).forEach(function(r){r.remove()});mixedOn=false;q.value=saved.q||20;w.value=0;calc();$("#eg-mixed-msg",root).textContent="Off. Every question is worth the same.";$("#eg-mixed-panel",root).open=false});

  /* standards-based: rubric scores to percent */
  var SBGT=[[1,60],[1.5,65],[2,70],[2.5,78],[3,85],[3.5,95],[4,100]];
  function sbgCalc(){
    var vals=$("#eg-sbg-in",root).value.split(/[\s,;]+/).map(function(x){return parseFloat(x.replace(",","."))}).filter(function(v){return !isNaN(v)&&v>=0&&v<=4});
    if(!vals.length){$("#sbg-avg",root).textContent="–";$("#sbg-pct",root).textContent="–";$("#sbg-letter",root).textContent="–";$("#sbg-msg",root).textContent="Type at least one score from 0 to 4.";return}
    var avg=vals.reduce(function(a,b){return a+b},0)/vals.length,pc;
    if($("#eg-sbg-method",root).value==="points"){pc=avg/4*100}
    else if(avg<=1){pc=avg*60}
    else{for(var i=0;i<SBGT.length-1;i++){var a=SBGT[i],b=SBGT[i+1];if(avg>=a[0]&&avg<=b[0]){pc=a[1]+(avg-a[0])/(b[0]-a[0])*(b[1]-a[1]);break}}}
    var k=sel.value==="sbg"?"standard":sel.value;
    $("#sbg-avg",root).textContent=fmt(avg,2)+" / 4";$("#sbg-pct",root).textContent=fmt(pc,1)+"%";$("#sbg-letter",root).textContent=letter(pc,k);
    $("#sbg-msg",root).textContent=vals.length+" score"+(vals.length>1?"s":"")+", average "+fmt(avg,2)+". "+($("#eg-sbg-method",root).value==="points"?"Straight points: "+fmt(avg,2)+" ÷ 4 × 100.":"Read from the conversion table below (values between levels are blended).")+" Letter uses the "+SCALES[k].name.split(" (")[0]+" scale.";
  }
  ["#eg-sbg-in","#eg-sbg-method"].forEach(function(id){$(id,root).addEventListener("input",sbgCalc);$(id,root).addEventListener("change",sbgCalc)});
  sel.addEventListener("change",sbgCalc);sbgCalc();

  /* embed code */
  $("#eg-embed-copy",root).addEventListener("click",function(e){copyText($("#eg-embed-code",root).value,e.target)});

  /* big numbers view */
  var bigBtn=$("#eg-big",root);
  function setBig(on){document.body.classList.toggle("big",on);bigBtn.setAttribute("aria-pressed",on?"true":"false");bigBtn.textContent=on?"Normal view":"Big numbers";LS.setItem("eg_big",on?"1":"0")}
  bigBtn.addEventListener("click",function(){setBig(!document.body.classList.contains("big"))});
  setBig(LS.getItem("eg_big")==="1");

  /* whole class */
  var cin=$("#eg-class-input",root),curveEls=["#ec-curve","#ec-amt","#ec-cap"],undoClass=null,tapHelp=$("#eg-tap-msg",root).textContent;
  function classCount(){return cin.value.split(/\n/).filter(function(l){return l.trim()}).length}
  function curveState(){return [$("#ec-curve",root).value,$("#ec-amt",root).value,$("#ec-cap",root).checked]}
  function setCurve(c){$("#ec-curve",root).value=c[0];$("#ec-amt",root).value=c[1];$("#ec-cap",root).checked=!!c[2]}
  /* the class list stays in this browser (local storage) until the teacher clears it */
  function keepClass(){try{if(cin.value.trim())LS.setItem("eg_class",JSON.stringify({list:cin.value,curve:curveState()}));else LS.removeItem("eg_class");return !LS.temp}catch(e){return false}}
  function loadClass(){var c=null;try{c=JSON.parse(LS.getItem("eg_class")||"null")}catch(e){}
    cin.value=c&&typeof c.list==="string"?c.list:"";setCurve(c&&c.curve&&c.curve.length===3?c.curve:["none","5",true])}
  function clearBtn(){var b=$("#ec-clear",root);b.hidden=!undoClass&&!cin.value.trim();b.textContent=undoClass?"Undo clear":"Clear class list"}
  loadClass();
  if(classCount())$("#eg-ns-msg",root).textContent=classCount()+(classCount()===1?" student":" students")+" from last time still saved on this device, in “Grade a whole class” below.";
  $("#ec-clear",root).addEventListener("click",function(){
    if(undoClass){cin.value=undoClass[0];setCurve(undoClass[1]);undoClass=null}
    else{undoClass=[cin.value,curveState()];cin.value="";setCurve(["none","5",true])}
    $("#eg-ns-msg",root).textContent="";$("#eg-tap-msg",root).textContent=tapHelp;
    $("#ec-clear-msg",root).textContent=undoClass?"Class list cleared from this device.":"Class list restored.";
    keepClass();classCalc();
  });
  window.addEventListener("storage",function(e){if(e.key==="eg_class"){undoClass=null;loadClass();classCalc()}});
  function classCalc(){
    if(!cin||!root._ctx)return;clearBtn();var C=root._ctx,list=[];
    cin.value.split(/\n/).forEach(function(line){line=line.trim();if(!line)return;
      var m=line.match(/^(.*?)[\s,;\t]*(-?\d+(?:[.,]\d+)?)$/);if(!m)return;
      var wr=parseFloat(m[2].replace(",","."));if(isNaN(wr)||wr<0)return;wr=Math.min(wr,C.Q);
      var pc=C.pct(wr);list.push({name:m[1].replace(/[,;\t]+$/,"").trim(),w:wr,p:pc,l:letter(pc,C.key)})});
    /* curve */
    var cm=$("#ec-curve",root).value,amt=num($("#ec-amt",root)),cap=$("#ec-cap",root).checked;
    $("#ec-amt-wrap",root).hidden=!(cm==="flat"||cm==="target");
    $("#ec-amt-label",root).textContent=cm==="target"?"Target average (%)":"Points to add";
    if(list.length&&cm!=="none"){
      var raw=list.map(function(x){return x.p}),mx=Math.max.apply(null,raw),mean0=raw.reduce(function(a,b){return a+b},0)/raw.length,f;
      if(cm==="flat")f=function(v){return v+(isNaN(amt)?0:amt)};
      else if(cm==="top")f=function(v){return mx>0?v*100/mx:v};
      else if(cm==="sqrt")f=function(v){return Math.sqrt(Math.max(0,v))*10};
      else f=function(v){return v+Math.max(0,(isNaN(amt)?75:amt)-mean0)};
      list.forEach(function(x){x.orig=x.p;var c=f(x.p);if(cap)c=Math.min(100,c);x.p=Math.max(x.p,c);x.l=letter(x.p,C.key)});
    }
    var curved=cm!=="none";
    $("#ec-table thead tr",root).innerHTML="<th>#</th><th>Student</th><th>Wrong</th>"+(curved?"<th>Before curve</th><th>Curved</th>":"<th>Percent</th>")+"<th>Letter</th>";
    var has=list.length>0;["#eg-class-sum","#ec-btns","#ec-wrap"].forEach(function(id){$(id,root).hidden=!has});
    if(!has){$("#ec-dist",root).textContent="";root._class=null;return}
    var ps=list.map(function(x){return x.p}),n=ps.length,mean=ps.reduce(function(a,b){return a+b},0)/n,s2=ps.slice().sort(function(a,b){return a-b}),med=n%2?s2[(n-1)/2]:(s2[n/2-1]+s2[n/2])/2;
    $("#ec-n",root).textContent=n;$("#ec-mean",root).textContent=fmt(mean,C.D)+"% ("+letter(mean,C.key)+")";$("#ec-med",root).textContent=fmt(med,C.D)+"%";$("#ec-hl",root).textContent=fmt(s2[n-1],0)+" / "+fmt(s2[0],0);
    var cnt={};getScale(C.key).forEach(function(c){cnt[c[0]]=0});list.forEach(function(x){cnt[x.l]++});
    $("#ec-dist",root).textContent="Grade spread: "+Object.keys(cnt).map(function(k){return k+": "+cnt[k]}).join(" · ");
    $("#ec-table tbody",root).innerHTML=list.map(function(x,i){return "<tr><td>"+(i+1)+"</td><td>"+esc(x.name||"–")+"</td><td>"+fmt(x.w,2)+"</td>"+(curved?"<td>"+fmt(x.orig,C.D)+"%</td>":"")+"<td>"+fmt(x.p,C.D)+"%</td><td>"+esc(x.l)+"</td></tr>"}).join("");
    root._class=list;
  }
  function classTable(sep){var cv=(root._class||[]).some(function(x){return x.orig!=null});return ["Student","Wrong"].concat(cv?["Before curve","Curved"]:["Percent"]).concat(["Letter"]).join(sep)+"\n"+(root._class||[]).map(function(x,i){return [(x.name||"Student "+(i+1)).replace(/[,\t]/g," "),x.w].concat(cv?[fmt(x.orig,root._ctx.D),fmt(x.p,root._ctx.D)]:[fmt(x.p,root._ctx.D)]).concat([x.l]).join(sep)}).join("\n")}
  function classEdited(){undoClass=null;$("#ec-clear-msg",root).textContent="";keepClass();classCalc()}
  cin.addEventListener("input",classEdited);
  $("#ec-curve",root).addEventListener("change",function(){var a=$("#ec-amt",root),m=this.value,v=num(a);if(m==="target"&&!(v>=40))a.value=75;if(m==="flat"&&!(v<=30))a.value=5});
  curveEls.forEach(function(id){$(id,root).addEventListener("input",classEdited);$(id,root).addEventListener("change",classEdited)});
  $("#ec-copy",root).addEventListener("click",function(e){copyText(classTable("\t"),e.target)});
  $("#ec-csv",root).addEventListener("click",function(){download("class-grades.csv",classTable(","))});
  $("#eg-csv",root).addEventListener("click",function(){var t="Wrong,Correct,Percent,Letter\n"+root._rows.map(function(r){return r.join(",")}).join("\n");download("grading-chart-"+num(q)+"-questions.csv",t)});
  $("#eg-copy",root).addEventListener("click",function(e){var t="Wrong\tCorrect\tPercent\tLetter\n"+root._rows.map(function(r){return r.join("\t")}).join("\n");copyText(t,e.target)});
  $("#eg-share",root).addEventListener("click",function(e){var u=new URL(location.href.split("?")[0]);u.searchParams.set("q",num(q));u.searchParams.set("w",num(w)||0);u.searchParams.set("step",step.value);if(num(bonus))u.searchParams.set("bonus",num(bonus));u.searchParams.set("scale",sel.value);if(round.checked)u.searchParams.set("round","1");copyText(u.toString(),e.target)});
  bindScaleEditor(sel,$("#eg-scale-editor",root),calc);
  calc();
};

/* final grade */
tools.finalgrade=function(root){
  var tabs=$$(".tabs button",root),mode="need";
  tabs.forEach(function(t){t.addEventListener("click",function(){tabs.forEach(function(x){x.setAttribute("aria-selected","false")});t.setAttribute("aria-selected","true");mode=t.dataset.mode;
    $$("[data-show]",root).forEach(function(el){el.hidden=el.dataset.show.split(" ").indexOf(mode)<0});calc()})});
  var cur=$("#fg-cur",root),tgt=$("#fg-tgt",root),wt=$("#fg-wt",root),fin=$("#fg-fin",root),sel=$("#fg-scale",root);scaleOptions(sel);
  function calc(){var C=num(cur),T=num(tgt),Wt=num(wt)/100,F=num(fin),out=$("#fg-out",root),msg=$("#fg-msg",root);msg.className="msg";
    var key=sel.value==="sbg"?"standard":sel.value;
    if(isNaN(C)||!(Wt>0&&Wt<=1)){out.innerHTML="";msg.textContent="Enter your current grade and the final exam weight (1 to 100).";$("#fg-table tbody",root).innerHTML="";return}
    if(mode==="need"){if(isNaN(T)){msg.textContent="Enter the grade you want.";out.innerHTML="";return}
      var need=(T-(1-Wt)*C)/Wt;
      out.innerHTML='<div><div class="k">Score needed on final</div><div class="v big">'+fmt(need,2)+'%</div></div><div><div class="k">Target</div><div class="v">'+fmt(T,2)+'% ('+esc(letter(T,key))+')</div></div>';
      if(need>100){msg.className="msg warn";msg.textContent="You would need more than 100% on the final. Ask about extra credit, or see the table below for grades you can still reach."}
      else if(need<=0){msg.textContent="Good news: you reach your target even with a 0 on the final (but do not skip it!)."}
      else msg.textContent="Formula: (target − (1 − final weight) × current) ÷ final weight = ("+fmt(T,2)+" − "+fmt(1-Wt,3)+" × "+fmt(C,2)+") ÷ "+fmt(Wt,3)+" = "+fmt(need,2)+"%";
      var rows="";getScale(key).forEach(function(c){var n=(c[1]-(1-Wt)*C)/Wt;rows+="<tr><td>"+esc(c[0])+" ("+c[1]+"%)</td><td>"+(n<=0?"Already secured":n>100?"Not reachable ("+fmt(n,1)+"%)":fmt(n,2)+"%")+"</td></tr>"});
      $("#fg-table tbody",root).innerHTML=rows;
    }else{if(isNaN(F)){msg.textContent="Enter your final exam score.";out.innerHTML="";return}
      var g=(1-Wt)*C+Wt*F;
      out.innerHTML='<div><div class="k">Final course grade</div><div class="v big">'+fmt(g,2)+'%</div></div><div><div class="k">Letter</div><div class="v">'+esc(letter(g,key))+'</div></div>';
      msg.textContent="Formula: (1 − weight) × current + weight × final = "+fmt(1-Wt,3)+" × "+fmt(C,2)+" + "+fmt(Wt,3)+" × "+fmt(F,2)+" = "+fmt(g,2)+"%";
      var rows2="";[100,95,90,85,80,75,70,65,60,50,40].forEach(function(f){var gg=(1-Wt)*C+Wt*f;rows2+="<tr><td>"+f+"%</td><td>"+fmt(gg,2)+"% ("+esc(letter(gg,key))+")</td></tr>"});
      $("#fg-table tbody",root).innerHTML=rows2;}
    $("#fg-th1",root).textContent=mode==="need"?"Course grade":"If you score";$("#fg-th2",root).textContent=mode==="need"?"You need on the final":"Course grade";
  }
  [cur,tgt,wt,fin].forEach(function(el){el.addEventListener("input",calc)});sel.addEventListener("change",calc);calc();
};

/* weighted grade */
tools.weighted=function(root){
  var sel=$("#wg-scale",root);scaleOptions(sel);var cont=$("#wg-rows",root);
  function add(v){v=v||["","",""];var r=document.createElement("div");r.className="r";
    r.innerHTML='<input type="text" aria-label="Category" placeholder="Category (e.g. Homework)" value="'+esc(v[0])+'"><input type="number" step="any" aria-label="Grade %" placeholder="Grade %" value="'+(v[1]==null?"":v[1])+'"><input type="number" step="any" aria-label="Weight %" placeholder="Weight %" value="'+v[2]+'"><button type="button" aria-label="Remove row">×</button>';
    $$("input",r).forEach(function(i){i.addEventListener("input",calc)});$("button",r).addEventListener("click",function(){r.remove();calc()});cont.appendChild(r)}
  [["Homework",92,20],["Quizzes",85,20],["Midterm",78,25],["Final exam",null,35]].forEach(add);
  $("#wg-add",root).addEventListener("click",function(){add()});
  function calc(){var sw=0,sum=0,tw=0,key=sel.value==="sbg"?"standard":sel.value;
    $$(".r:not(.head)",cont).forEach(function(r){var i=$$("input",r),g=num(i[1]),w=num(i[2]);if(!isNaN(w))tw+=w;if(!isNaN(g)&&!isNaN(w)){sw+=w;sum+=g*w}});
    var msg=$("#wg-msg",root);msg.className="msg";
    if(!sw){$("#wg-pct",root).textContent="–";$("#wg-letter",root).textContent="–";$("#wg-done",root).textContent="–";msg.textContent="Add at least one grade with a weight.";return}
    var g=sum/sw;$("#wg-pct",root).textContent=fmt(g,2)+"%";$("#wg-letter",root).textContent=letter(g,key);$("#wg-done",root).textContent=fmt(sw,2)+"%";
    if(Math.abs(tw-100)>0.01){msg.className="msg warn";msg.textContent="Your weights add up to "+fmt(tw,2)+"%, not 100%. The result is scaled to the weights you entered ("+fmt(sw,2)+"% graded so far)."}
    else if(sw<100){msg.textContent="Based on the "+fmt(sw,2)+"% of the course that is graded. Leave a grade blank for work that is not done yet; use the final grade calculator to plan the rest."}
    else msg.textContent="Formula: Σ(grade × weight) ÷ Σ(weight) = "+fmt(sum,2)+" ÷ "+fmt(sw,2)+" = "+fmt(g,2)+"%";}
  sel.addEventListener("change",calc);calc();
};

$$("[data-tool]").forEach(function(el){var t=tools[el.dataset.tool];if(t)t(el)});
})();
