const $=id=>document.getElementById(id);
function design(){return{name:$("name").value,question:$("question").value,evidence:$("evidence").value,criteria:$("criteria").value.split("\n"),threshold:+$("threshold").value,tolerance:+$("tolerance").value,validators:+$("validators").value}}
function render(){
 const d=design(),e=evaluateDesign(d);
 $("thrVal").textContent=d.threshold;$("tolVal").textContent="±"+d.tolerance;
 $("score").textContent=e.score;$("bar").style.width=e.score+"%";
 $("warnings").innerHTML=e.warnings.length?e.warnings.map(w=>`<li>${w}</li>`).join(""):'<li class="ok">Ready to deploy in GenLayer Studio.</li>';
 const pairs=[[{approved:true,score:82},{approved:true,score:82-d.tolerance}],[{approved:true,score:82},{approved:true,score:82-d.tolerance-1}],[{approved:true,score:82},{approved:false,score:80}]];
 $("vectors").innerHTML=pairs.map(([a,b])=>`<div class="vector"><span>Leader ${a.approved?"YES":"NO"} ${a.score} · Validator ${b.approved?"YES":"NO"} ${b.score}</span><b>${equivalent(a,b,d.tolerance)?"✅ equivalent":"❌ appeal / rotate"}</b></div>`).join("");
 $("code").textContent=generateContract(d);
}
Object.entries(TEMPLATES).forEach(([key,t])=>{const b=document.createElement("button");b.textContent=t.label;b.onclick=()=>{$("question").value=t.question;$("evidence").value=t.evidence;$("criteria").value=t.criteria.join("\n");render()};$("templates").appendChild(b)});
document.querySelectorAll("input,textarea").forEach(el=>el.addEventListener("input",render));
$("copy").onclick=async()=>{await navigator.clipboard.writeText($("code").textContent);$("copied").textContent="Copied ✓"};
$("download").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([$("code").textContent],{type:"text/x-python"}));a.download=className(design().name)+".py";a.click()};
document.querySelector("#templates button").click();
