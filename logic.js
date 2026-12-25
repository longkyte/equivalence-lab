"use strict";
const TEMPLATES={
 grant:{label:"Grant milestone",question:"Did the team ship the promised milestone?",evidence:"https://example.com/release-notes",criteria:["Release is publicly accessible","Deliverable matches the funded scope","Evidence is dated after funding"]},
 prediction:{label:"Prediction resolution",question:"Did the stated event happen before the deadline?",evidence:"https://example.com/official-result",criteria:["Source is the named official authority","Event date is unambiguous","No later correction reverses the result"]},
 moderation:{label:"Content moderation",question:"Does this post violate the community policy?",evidence:"https://example.com/post",criteria:["Quoted text is present in evidence","Policy clause is cited","Context does not change the meaning"]},
 factcheck:{label:"Web fact check",question:"Is the claim supported by the cited source?",evidence:"https://example.com/source",criteria:["Claim is quoted accurately","Source directly supports it","Numbers and dates match"]}
};
function clamp(n,a,b){return Math.max(a,Math.min(b,Number(n)||0))}
function evaluateDesign(d){
 const criteria=(d.criteria||[]).map(s=>String(s).trim()).filter(Boolean);
 const warnings=[];let score=100;
 if(!String(d.question||"").trim()){score-=30;warnings.push("Add one yes/no question validators can answer independently.")}
 if(!/^https?:\/\//.test(d.evidence||"")){score-=25;warnings.push("Evidence must be a public http(s) URL validators can fetch.")}
 if(criteria.length<3){score-=20;warnings.push("Use at least three hard criteria; vague single-criterion prompts drift.")}
 if(criteria.some(c=>c.length<18)){score-=10;warnings.push("One criterion is too vague — name the observable fact to check.")}
 const tol=clamp(d.tolerance,0,50),thr=clamp(d.threshold,1,100);
 if(tol>25){score-=12;warnings.push("Score tolerance above 25 lets materially different verdicts settle.")}
 if(thr<50||thr>90){score-=8;warnings.push("Threshold outside 50–90 makes approval rare or trivial.")}
 if(clamp(d.validators,1,21)%2===0){score-=5;warnings.push("Prefer an odd validator count to avoid tied rounds.")}
 return{score:clamp(score,0,100),warnings,criteria,tolerance:tol,threshold:thr};
}
function equivalent(a,b,tolerance){return a.approved===b.approved&&Math.abs(a.score-b.score)<=tolerance}
function className(name){const c=String(name||"EquivalenceJudge").replace(/[^a-zA-Z0-9 ]/g," ").split(/\s+/).filter(Boolean).map(w=>w[0].toUpperCase()+w.slice(1)).join("");return c||"EquivalenceJudge"}
function generateContract(d){
 const e=evaluateDesign(d),cls=className(d.name);
 const crit=e.criteria.map((c,i)=>`# ${i+1}. ${c}`).join("\n");
 return `# v0.1.0\n# { "Depends": "py-genlayer:latest" }\n"""\n${cls} — generated with Equivalence Lab.\nQuestion: ${d.question}\nHard criteria:\n${crit}\nEquivalence: same decision, scores within ${e.tolerance} points.\n"""\nfrom genlayer import *\nimport json\n\nTHRESHOLD = ${e.threshold}\nTOLERANCE = ${e.tolerance}\nQUESTION = ${JSON.stringify(d.question||"")}\nCRITERIA = ${JSON.stringify(e.criteria)}\n\ndef normalize(data):\n    score = max(0, min(100, int(round(float(data.get("score", 0))))))\n    approved = bool(data.get("approved")) and score >= THRESHOLD\n    return {"approved": approved, "score": score,\n            "reason": str(data.get("reason", ""))[:500]}\n\nclass ${cls}(gl.Contract):\n    verdicts: TreeMap[str, str]\n\n    @gl.public.write\n    def judge(self, case_id: str, evidence_url: str) -> str:\n        if case_id in self.verdicts:\n            raise ValueError("case already judged")\n        def evaluate():\n            evidence = gl.nondet.web.render(evidence_url, mode="text")\n            prompt = (\n                f"Question: {QUESTION}\\nCriteria: {CRITERIA}\\n"\n                f"Evidence:\\n{str(evidence)[:6000]}\\n"\n                'Reply ONLY JSON: {"approved": bool, "score": 0-100, "reason": str}'\n            )\n            raw = gl.nondet.exec_prompt(prompt)\n            return normalize(raw if isinstance(raw, dict) else json.loads(str(raw)))\n        def validator(leader_result):\n            if not isinstance(leader_result, gl.vm.Return):\n                return False\n            mine = evaluate()\n            lead = leader_result.calldata\n            return lead["approved"] == mine["approved"] and abs(lead["score"] - mine["score"]) <= TOLERANCE\n        verdict = gl.vm.run_nondet(evaluate, validator)\n        stored = json.dumps(verdict)\n        self.verdicts[case_id] = stored\n        return stored\n\n    @gl.public.view\n    def get_verdict(self, case_id: str) -> str:\n        return self.verdicts[case_id] if case_id in self.verdicts else ""\n`;
}
if(typeof module!=="undefined")module.exports={TEMPLATES,evaluateDesign,equivalent,generateContract,className};
