// Culture ROADmap shared content and scoring for the Organization Assessment.
// Culture ROADmap was developed by Jan Johnson and Travis Lozier, Jordan Johnson, Inc.
(function(){
const S=['Connected','Pioneering','Steady','Driven'];
const H=['Candor','Trust','Learning'];
const A=[
['People look out for one another.','People are encouraged to try new ideas.','Work follows clear, proven processes.','Everyone knows the goals and how they are measured.'],
['Decisions are made together.','Plans change quickly when a better option appears.','Roles and responsibilities are clearly defined.','People are held accountable for results.'],
['Success is celebrated as a team.','Smart risks are rewarded, even when they fail.','Quality comes from doing things the right way every time.','Strong performance is recognized and rewarded.'],
['People feel like they belong.','People have room to shape their own work.','Things are well organized and predictable.','The pace is fast and standards are high.'],
['Leaders care about people as whole persons.','Leaders challenge people to imagine what’s next.','Leaders make careful decisions based on data.','Leaders set ambitious targets and expect them to be met.'],
['Relationships matter more than quick wins.','Being first matters more than being perfect.','Getting it right matters more than getting it fast.','Results for the people we serve matter most.']];
const B=[[0,'People say what they really think, even to leaders.'],[0,'Feedback is honest, specific and given early.'],[0,'Disagreements are worked out in the open.'],[1,'People admit mistakes and ask for help.'],[1,'Information is shared freely across departments.'],[1,'People assume good intentions in one another.'],[2,'Errors are reported and studied, not punished.'],[2,'The people who do the work regularly improve how it gets done.'],[2,'Setbacks lead to learning, not blame.']];
const ANCH=['Rarely','Sometimes','About half the time','Often','Almost always'];
const W={
Connected:[['Caring','Close-knit','Collaborative','Diverse','Family','Joyful','Nurturing','Team'],['Cliquish','Cult','Insular']],
Pioneering:[['Adaptive','Agile','Creative','Curious','Entrepreneurial','Experimental','Innovative','Visionary'],['Chaotic','Erratic','Reactive']],
Steady:[['Analytical','Consistent','Disciplined','Efficient','Practical','Predictable','Reliable','Structured'],['Bureaucratic','Perfectionist','Rigid']],
Driven:[['Accountable','Ambitious','Competitive','Customer-focused','Goal-driven','Proactive','Productive','Results'],['Cutthroat','Heroics','Stressful']],
Candor:[['Candid','Open','Transparent'],['Conflict-avoidant','Defensive','Groupthink']],
Trust:[['Empowered','Respectful','Trusting'],['Cynical','Silos','Territorial']],
Learning:[['Improving','Reflective','Resilient'],['Blaming','Complacent','Resistant']]};
const WORDS=[];for(const d in W){W[d][0].forEach(w=>WORDS.push({w,d,h:1}));W[d][1].forEach(w=>WORDS.push({w,d,h:0}))}
const wordOf=w=>WORDS.find(x=>x.w===w);
const OPEN=[
['open_results','Results','Which of our results are you most proud of, and which concern you?'],
['open_behaviors','Observable behaviors','What do you see people do day to day that shows what our culture is really like?'],
['open_accelerators','Accelerators','What is helping our culture move in a good direction?'],
['open_decelerators','Decelerators','What is holding our culture back?'],
['open_desired','Desired state','In the culture we need, what would people be doing differently?']];

// answers.A: [{tm,tl,nm,nl}] style names; answers.B: 9 ratings; answers.today / answers.needed: word lists
function styleScores(blocks,mk,lk,words){
  const out={};
  S.forEach(s=>{
    let a=0;blocks.forEach(b=>{if(b[mk]===s)a++;if(b[lk]===s)a--});
    let c=0;(words||[]).forEach(w=>{const x=wordOf(w);if(x&&x.d===s&&x.h)c++});
    out[s]=Math.round(((a+6)/12*100+Math.min(c,8)/8*100)/2);
  });
  return out;
}
function scoreResponse(ans){
  const health={};
  H.forEach((h,i)=>{const v=B.map((b,j)=>b[0]===i?ans.B[j]:null).filter(v=>v!=null);health[h]=v.reduce((p,q)=>p+q,0)/v.length});
  return {today:styleScores(ans.A,'tm','tl',ans.today),needed:styleScores(ans.A,'nm','nl',ans.needed),health};
}

const LIB={
today:{
Connected:'Your people describe a culture built on relationships. People care about each other and about the mission, and many stay because of the people they work with. This is a real strength to protect as you change.',
Pioneering:'Your people describe a culture that moves fast and welcomes new ideas. People are willing to try things, and the organization can respond quickly to change. The question is whether that energy is pointed at the right priorities.',
Steady:'Your people describe a culture that values doing things right. Processes and roles are defined, and people can count on the system. That foundation makes disciplined improvement possible.',
Driven:'Your people describe a culture focused on results. Goals are visible and performance matters. That focus is an advantage when it is matched with care for the people doing the work.'},
needed:{
Connected:'Your people believe your goals require stronger relationships: more collaboration, more trust across teams, and more care for each other.',
Pioneering:'Your people believe your goals require more innovation: faster learning, more experimentation, and more willingness to change how work gets done.',
Steady:'Your people believe your goals require more discipline: clearer processes, clearer roles, and more consistent execution.',
Driven:'Your people believe your goals require a sharper focus on results: clearer goals, real accountability, and better use of data.'},
build:{
Connected:['Build connection.','Create regular ways for people to work across departments, recognize each other, and have a say in decisions that affect them.'],
Pioneering:['Build room to innovate.','Give teams permission and a simple process to test small improvements, and celebrate what is learned, not just what succeeds.'],
Steady:['Build discipline.','Define and document your key processes, clarify decision rights, and set a steady operating rhythm for reviewing performance.'],
Driven:['Build focus on results.','Narrow to a few organization-wide goals, connect every team’s measures to them, and review progress in the open.']},
letgo:{
Connected:['Ease off comfort over candor.','Keep the care, but stop letting closeness excuse avoided conversations or tolerated poor performance.'],
Pioneering:['Ease off constant change.','Finish what is started before launching the next initiative, and protect priorities from week-to-week shifts.'],
Steady:['Ease off process for its own sake.','Remove approval steps and rules that no longer serve the people they were meant to help.'],
Driven:['Ease off pressure without support.','Keep high standards, but stop relying on heroics and internal competition to hit targets.']},
over:{
Connected:['Warning sign: closed circles.','chose words like Cliquish, Insular or Cult. Strong bonds may be shutting out new people and new ideas.','closed circles'],
Pioneering:['Warning sign: churn.','chose words like Chaotic, Erratic or Reactive. Energy may be going into constant change rather than finished work.','churn'],
Steady:['Warning sign: red tape.','chose words like Bureaucratic, Rigid or Perfectionist. Structure may be slowing the organization more than it helps.','red tape'],
Driven:['Warning sign: corrosive pressure.','chose words like Cutthroat, Heroics or Stressful. Results may be coming at a cost to people that will not last.','corrosive pressure']},
health:{
Candor:['People say what they think, including to leaders, and disagreements get worked out in the open. Protect this as you grow.','Honest conversation happens, but not reliably. People may speak up with peers and hold back with leaders, or agree in the meeting and disagree after it.','Many people do not feel able to say what they think. Problems are likely surfacing late or not at all, and “nice” may be covering real issues.'],
Trust:['People admit mistakes, share information across teams, and assume good intentions. This makes almost every other improvement easier.','Trust is uneven. It is likely strong inside some teams and weaker between departments or levels.','Silos, turf protection and assumptions of bad intent are getting in the way. Improvement efforts will struggle until trust is rebuilt.'],
Learning:['Errors are reported and studied, and the people closest to the work improve it. This is the engine of lasting improvement.','People learn from setbacks, but not always openly or systematically. Some errors are likely hidden or repeated.','Mistakes tend to bring blame rather than learning. People are likely to hide problems, resist change, and settle for the way things are.']},
rec:{
'low-Candor':['Train leaders and teams in holding crucial conversations, then practice on real issues.','Open every leadership meeting by asking what is not being said, and thank the first person who answers.','Agree on team norms for disagreement, write them down, and review them quarterly.'],
'low-Trust':['Have the leadership team go first: share a recent mistake and what was learned.','Set up cross-department improvement teams on a shared problem.','Make decisions and the reasons for them visible through a regular communication rhythm.'],
'low-Learning':['Adopt a simple improvement cycle (Plan, Do, Check, Act) and use it on one visible process.','Run blame-free reviews after misses: what happened, why, and what changes.','Recognize people who surface problems early, not only those who solve them.'],
'build-Connected':['Start a peer recognition practice that ties recognition to your values.','Involve frontline staff in decisions that affect their work, and close the loop on their input.','Create regular cross-team time focused on the mission.'],
'build-Pioneering':['Create a simple way for anyone to submit and test a small improvement idea.','Set aside time or budget for experiments, and report what was learned.','Share stories of smart risks, including ones that did not work.'],
'build-Steady':['Map and document your few most important processes, with an owner for each.','Clarify decision rights: who decides, who is consulted, who is informed.','Set an operating rhythm of regular performance reviews at each level.'],
'build-Driven':['Narrow to three to five organization-wide goals with clear measures.','Connect each team’s goals and measures to the organization’s goals.','Review a visible scorecard monthly, and act on what it shows.'],
'over-Connected':['Bring in outside perspectives: new hires, partners and customers, and act on what they notice.'],
'over-Pioneering':['Freeze new initiatives for one quarter and finish or stop the ones underway.'],
'over-Steady':['List every approval step in one key process and remove any that do not add value.'],
'over-Driven':['Look at workload and turnover alongside results, and reset targets that rely on heroics.']}};

window.CR={S,H,A,B,ANCH,W,WORDS,wordOf,OPEN,scoreResponse,LIB,COLORS:{Connected:'#6B5BA6',Pioneering:'#ED842D',Steady:'#2E7D86',Driven:'#A5AE55'},
  esc:s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  shuffle:a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}};
})();
