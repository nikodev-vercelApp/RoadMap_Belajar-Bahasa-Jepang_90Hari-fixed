/* Layout: ukuran kotak Peta Task dihitung agar seluruh halaman muat di satu layar laptop. */
(function(){
"use strict";
var G=document.getElementById("pgrid"),PETA=document.getElementById("peta"),M=document.querySelector("main");
if(!G||!PETA||!M)return;
document.querySelectorAll(".cols .card").forEach(function(c){c.classList.add("in")});
var GAP=3,RG=5,MIN=9,MAX=26,CHART_MIN=215,COLGAP=12;
function fit(){
  var rows=G.querySelectorAll(".prow");if(!rows.length)return;
  var maxN=0;rows.forEach(function(r){maxN=Math.max(maxN,r.querySelector(".pcs").children.length)});
  var rowW=rows[0].querySelector(".pcs").clientWidth;
  var wS=Math.floor((rowW+GAP)/maxN)-GAP;
  var cs=getComputedStyle(M),hdr=M.querySelector("header");
  var avail=innerHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-hdr.offsetHeight-(parseFloat(cs.rowGap)||0)
    -(PETA.offsetHeight-G.offsetHeight)-COLGAP-CHART_MIN;
  var hS=Math.floor((avail+RG)/rows.length)-RG;
  G.style.setProperty("--pc",Math.max(MIN,Math.min(MAX,wS,hS))+"px");
  if(typeof buildChart=="function")buildChart();
}
var raf=0;function sch(){cancelAnimationFrame(raf);raf=requestAnimationFrame(fit)}
addEventListener("resize",sch);addEventListener("load",sch);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(sch);
window.layoutFit=sch;sch();
})();
