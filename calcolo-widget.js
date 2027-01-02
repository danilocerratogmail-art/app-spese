/*SPESE-CALCOLO-WIDGET*/
// App Spese — regole di calcolo dei widget, versione v286. Le usa lo script Google «Widget Spese». Generato dall'app: non modificare a mano.
function calcolaWidget_(DATA) {
  var expenses,recurrences,budgetPlan,cycleStart,giacAnchor,revAnchor,giacHistory,_anchorStampPersisted=true;
  function widgetPayload(){const f=freeCalc();return {v:1,ts:Date.now(),giorno:todayStr(),oggi:Math.round(f.spT*100)/100,budgetOggi:Math.round(f.bOggi*100)/100,resto:Math.round((f.lim-f.sp)*100)/100,disponibile:Math.round(f.lim),fine:f.e0,ini:(()=>{try{const c=currentCycle();return ymd(cycleBoundsYM(c.y,c.m).start)}catch(e){return null}})(),stip:f.stip||null,...sigPayload(f),sett:weekPayload(f),libere:liberePayload(f),gf:giacFinePayload(),avvisi:avvisiPayload(f),ap:apPayload(),idx:indexPayload(),rv:(()=>{try{const r=revPayload(),g=dGiacToday();if(!r||r.oggi==null)return null;const t=todayStr(),gn=giroDates(ymd(new Date(parseYMD(t).getTime()-86400000)),ymd(new Date(parseYMD(t).getFullYear()+1,0,31)))[0]||null;return {oggi:r.oggi,ing:g==null?null:Math.round(g*100)/100,dal:r.dal,fine:r.fine,data:r.data,giro:gn?{d:gn,a:giroCfg().amount}:null,w:revWidget(r)};}catch(e){return null;}})()};}
  function processRecurrences(){
      if(!recurrences.length)return false;
      let changed=recMigrateDec();if(recMigrateMoto())changed=true;if(recMigrateDropbox())changed=true;if(recMigrateAcqua())changed=true;if(recMigrateGas())changed=true;if(recMigrateBollo27())changed=true;if(recMigrateTari())changed=true;if(recMigrateConto())changed=true;if(recMigrateAffRev())changed=true;if(recMigrateDays())changed=true;if(recMigrateGiro())changed=true;if(fixMojibake())changed=true;if(fixLuce0102())changed=true;if(fixVarie())changed=true;if(fixMerchRules())changed=true;if(fixAffittoLoc())changed=true;const today=parseYMD(todayStr());
      recurrences.forEach(r=>{
        if(!r.active)return;
        const start=parseYMD(r.startDate);const anchorDay=start.getDate();const step=STEP[r.freq]||1;
        let occ=new Date(start),guard=0,newLast=r.generatedUntil||null;
        while(guard<1500){
          const eff=recEff(r,occ);if(eff>today)break;
          guard++;const key=ymd(eff);
          if(!r.generatedUntil || key>r.generatedUntil){
            const mk=key.slice(0,7);const exists=expenses.some(e=>e.recurrenceId===r.id && (e.date===key||String(e.date).slice(0,7)===mk));
            if(!exists&&!recSkip(r,key)){expenses.push({id:r.id+"-"+key,amount:r.amount,sub:r.sub,date:key,note:r.note||"",merchant:r.merchant||"",type:r.type||"out",recurrenceId:r.id,...(recRev(r,key)?{conto:"rev"}:{})});changed=true;}
            newLast=key;
          }
          occ=addMonthsClamped(occ,step,anchorDay);
        }
        if(newLast && newLast!==r.generatedUntil){r.generatedUntil=newLast;changed=true;}
      });
      if(fixLuce0102())changed=true;return changed;
    }
  function dEnsureGiacHistory(){
      if(!dGiacAnchor())return false;
      try{processRecurrences();}catch(e){} // materializza stipendio e ricorrenti scaduti PRIMA di fotografare la giacenza
      let changed=false;const t=todayStr();
      if(giacHistory.fineperiodo!==1){Object.keys(giacHistory).forEach(k=>{if(/^\d{4}-\d{2}-\d{2}$/.test(k))delete giacHistory[k];});giacHistory.fineperiodo=1;changed=true;}
      // (v160) sempre, non solo una volta: una foto con un giorno diverso dal 22 (es. del 23, scritta da un dispositivo con una versione vecchia dell'app) si toglie
      Object.keys(giacHistory).forEach(k=>{if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&+k.slice(8,10)!==cycleStart-1){delete giacHistory[k];changed=true;}});
      let first=null;expenses.forEach(e=>{if(e.date&&(!first||e.date<first))first=e.date;});if(!first)first=DSTART;
      const fd=parseYMD(first);let d=new Date(fd.getFullYear(),fd.getMonth(),cycleStart-1);if(d<fd)d=new Date(fd.getFullYear(),fd.getMonth()+1,cycleStart-1);
      let guard=0;
      while(ymd(d)<t&&guard<80){guard++;const ds=ymd(d);if(!(ds in giacHistory)){const v=dGiacAt(ds);if(v!=null){giacHistory[ds]=v;changed=true;}}d=new Date(d.getFullYear(),d.getMonth()+1,cycleStart-1);}
      if(changed){try{cacheLocal();}catch(e){}persist();}
      return changed;
    }
  function recMigrateDec(){
      const st=recurrences.find(r=>r.active&&r.type==="in"&&r.sub==="stipendio");if(!st||("decDay" in st))return false;
      st.decDay=15;
      if(!recurrences.some(r=>r.id==="r-tredicesima"||(r.type==="in"&&/tredicesima/i.test(r.note||""))))
        recurrences.push({id:"r-tredicesima",amount:1330,sub:"entrate_extra",type:"in",freq:"yearly",startDate:"2026-12-15",note:"Tredicesima",merchant:"",active:true,generatedUntil:null});
      return true;
    }
  function recMigrateMoto(){let ch=false;
      recurrences.forEach(r=>{if(r.active&&r.type!=="in"&&r.sub==="assic_moto"&&!r.next2028&&String(r.startDate)<"2028-03-31"){
        r.startDate="2028-03-31";r.next2028=1;ch=true;}});return ch;}
  function parseYMD(s){return new Date(s+"T00:00:00");}
  function todayStr(){return ymd(new Date());}
  function ymd(d){const p=n=>String(n).padStart(2,"0");return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;}
  var STEP={monthly:1,bimonthly:2,quarterly:3,yearly:12};
  function recEff(r,d){if(r&&r.decDay&&d.getMonth()===11)return new Date(d.getFullYear(),11,Math.min(+r.decDay,31));return d;}
  function addMonthsClamped(date,n,anchorDay){const d=new Date(date.getFullYear(),date.getMonth()+n,1);const dim=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(anchorDay,dim));return d;}
  function freeCalc(){const c=currentCycle(),b=cycleBoundsYM(c.y,c.m),s0=ymd(b.start),last=new Date(b.endExcl.getTime()-86400000),e0=ymd(last);
      let fx=0,ac=0,vb=0;BUD_GROUPS.forEach(g=>{if(g.fixed)fx+=bVal(g);else if(g.acc)ac+=bVal(g);else vb+=bVal(g);});
      const per={};let sp=0,spT=0,spB=0;const td=todayStr();const add=(sub,a,dt)=>{const g=bGrpOf(sub);per[g.id]=(per[g.id]||0)+a;if(!g.fixed&&!g.acc){sp+=a;if(dt===td)spT+=a;else if(dt&&dt<td)spB+=a;}};
      expenses.forEach(x=>{if(isIn(x)||!x.date||x.date<s0||x.date>e0)return;add(x.sub,x.amount,x.date);});
      try{plannedItemsFor(c.y,c.m).forEach(x=>{if(x.type!=="in")add(x.sub,x.amount);});}catch(e){}
      let inc=0;try{inc=(dSimulate()||{}).incM||0;}catch(e){}if(!inc)inc=1750;
      const can=inc-t13InInc()+t13Monthly()-fx-ac;
      let stip=null;try{stip=dNextStipendioDate(td);}catch(e){}
      const days=Math.max(1,Math.round((new Date(last.getFullYear(),last.getMonth(),last.getDate())-parseYMD(td))/86400000)+1);
      // (v158) il limite delle voci libere è la somma dei loro budget (come Budget e widget); «can» resta quello che lo stipendio permette
      const lim=vb>0?vb:can;
      // (v158) budget di oggi come nei widget: matura giorno per giorno (limite × giorni passati ÷ giorni del periodo) − speso prima di oggi
      const N=Math.round((new Date(last.getFullYear(),last.getMonth(),last.getDate())-b.start)/86400000)+1,g=N-days+1;
      const bOggi=Math.max(0,lim*g/N-spB);
      return {can,lim,vb,sp,per,last,spT,spB,days,bOggi,e0,stip,payEnd:!stip||stip===ymd(b.endExcl)};}
  function currentCycle(){return cycleOfDate(new Date());}
  function cycleOfDate(d){const day=d.getDate();if(day>=cycleStart)return {y:d.getFullYear(),m:d.getMonth()};const p=new Date(d.getFullYear(),d.getMonth()-1,1);return {y:p.getFullYear(),m:p.getMonth()};}
  function cycleBoundsYM(y,m){return {start:new Date(y,m,cycleStart,0,0,0,0),endExcl:new Date(y,m+1,cycleStart,0,0,0,0)};}
  var BUD_GROUPS=[
      {id:"affitto",col:"#7AA7F5",label:"Affitto",icon:"🏠",subs:["affitto"],def:600,fixed:true},
      {id:"paghetta",col:"#E58AC9",label:"Paghetta Giulia",icon:"💳",subs:["postepay"],def:100,fixed:true},
      {id:"abbonamenti",col:"#D9873F",label:"Abbonamenti mensili e Claude",icon:"🔁",subs:["netflix","icloud","google","claude","netlify"],def:60,fixed:true},
      {id:"luce",col:"#F2C14E",label:"Luce",icon:"💡",subs:["luce"],def:52,fixed:true},
      {id:"telefoni",col:"#8FB8FF",label:"Telefoni",icon:"📱",subs:["tel_danilo","tel_giulia","tel_cisterna","tel_massa5g"],def:69,fixed:true},
      {id:"coro",col:"#A9C7A0",label:"Coro",icon:"🎶",subs:["coro"],def:20,fixed:true},
      {id:"utenze",col:"#F29A5E",label:"Utenze Cairoli",icon:"🚿",subs:["acqua","gas","tari","ztl"],def:96,acc:true,per:"bollette e permesso ZTL"},
      {id:"abbannuali",col:"#E0A36B",label:"Abbonamenti annuali",icon:"📅",subs:["amazon_prime","apple_music","dropbox","ms_office"],def:16,acc:true,per:"addebito una volta l'anno"},
      {id:"assic",col:"#B48CF2",label:"Assicurazioni auto e moto",icon:"🛡️",subs:["assic_auto","assic_moto"],def:100,acc:true,per:"auto ogni anno, moto il 31/03/2028"},
      {id:"garage",col:"#5FD3D3",label:"Garage",icon:"🅿️",subs:["garage"],def:85,acc:true,per:"addebito ogni 3 mesi"},
      {id:"manut",col:"#C7A27A",label:"Manutenzione auto e moto",icon:"🔧",subs:["manut_auto","manut_moto"],def:50,acc:true,per:"tagliandi, gomme, revisioni"},
      {id:"bolli",col:"#C9D66B",label:"Bolli",icon:"🧾",subs:["bollo_auto","bollo_moto"],def:25,acc:true,per:"auto e moto, una volta l'anno"},
      {id:"telepass",col:"#6FD0FF",label:"Telepass",icon:"🛣️",subs:["telepass"],def:15,acc:true,per:"addebito ogni 3 mesi"},
      {id:"alimentari",col:"#4BE6A0",label:"Alimentari",icon:"🥦",subs:["alimentari"],def:190},
      {id:"sigarette",col:"#D06F6F",label:"Sigarette",icon:"🚬",subs:["sigarette"],def:90},
      {id:"carburante",col:"#F0C85E",label:"Carburante auto e moto",icon:"⛽",subs:["carb_auto","carb_moto"],def:75},
      {id:"pranzi",col:"#E59A5B",label:"Pranzi, cene e bar",icon:"🍽️",subs:["pranzi_cene","bar"],def:40},
      {id:"giulia",col:"#C2508F",label:"Giulia extra",icon:"🎓",subs:["liceo_giulia","universita_giulia","inglese_giulia","varie_giulia"],def:40},
      {id:"casa",col:"#9DE0C4",label:"Casa e detersivi",icon:"🧼",subs:["detersivi","pulizie","lavanderia"],def:20},
      {id:"salute",col:"#FF9A8F",label:"Salute",icon:"💊",subs:["farmacia","spese_mediche"],def:25},
      {id:"barbiere",col:"#9BB0C9",label:"Barbiere e cura",icon:"💈",subs:["barbiere","cura"],def:20},
      {id:"vacanze",col:"#6EC6B8",label:"Vacanze",icon:"🏖️",subs:["vacanze"],def:0},
      {id:"resto",col:"#FFD3CE",label:"Tutto il resto",icon:"✨",subs:null,def:40}
    ];
  function bVal(g){const v=budgetPlan&&budgetPlan[g.id];return typeof v==="number"?v:g.def;}
  function isIn(e){return e.type==="in";}
  function bGrpOf(k){return BUD_GROUPS.find(g=>g.subs&&g.subs.includes(k))||BUD_GROUPS.find(g=>!g.subs);}
  function t13InInc(){const r=t13Rec();return r&&r.freq==="yearly"?r.amount/12:0;}
  function t13Rec(){return recurrences.find(r=>r.active&&r.type==="in"&&/tredicesima/i.test(r.note||""));}
  function t13Monthly(){const r=t13Rec();return r?r.amount/12:TREDICESIMA/12;}
  function sigPayload(f){try{const g=BUD_GROUPS.find(x=>x.id==="sigarette");if(!g)return {};const td=todayStr();let t=0;expenses.forEach(x=>{if(!isIn(x)&&x.date===td&&bGrpOf(x.sub).id==="sigarette")t+=x.amount;});return {sigSpeso:Math.round(((f.per||{}).sigarette||0)*100)/100,sigOggi:Math.round(t*100)/100,sigBudget:Math.round(bVal(g))};}catch(e){return {};}}
  function weekPayload(f){try{const td=parseYMD(todayStr()),mon=new Date(td.getFullYear(),td.getMonth(),td.getDate()-((td.getDay()+6)%7));
      const dk=k=>ymd(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+k)),lo=dk(-28),hi=dk(6);const out={inizio:dk(0)};
      ["alimentari","carburante","pranzi"].forEach(id=>{const g=BUD_GROUPS.find(x=>x.id===id);if(!g)return;const giorni=[0,0,0,0,0,0,0],prev=[0,0,0,0];
        expenses.forEach(x=>{if(isIn(x)||!x.date||x.date<lo||x.date>hi||bGrpOf(x.sub).id!==id)return;const n=Math.round((parseYMD(x.date)-mon)/86400000);
          if(n>=0&&n<7)giorni[n]+=x.amount;else if(n<0)prev[Math.floor((-n-1)/7)]+=x.amount;});
        const r2=v=>Math.round(v*100)/100;out[id]={mese:Math.round(bVal(g)),giorni:giorni.map(r2),prev:prev.map(r2),periodo:r2((f&&f.per&&f.per[id])||0),fine:f?f.e0:null};});
      return out;}catch(e){return null;}}
  function liberePayload(f){try{
      // (v156) per il widget «Oggi per voce»: p = speso registrato nel periodo prima di oggi, t = speso oggi
      const c=currentCycle(),bb=cycleBoundsYM(c.y,c.m),s0=ymd(bb.start),td=todayStr(),P={},T={},Q={};
      // (v202) q = speso negli ultimi 14 giorni (oggi compreso), per la freccia del widget «Ritmo del periodo»
      const tq=parseYMD(td);tq.setDate(tq.getDate()-13);const q0=ymd(tq);
      // (v220) w = speso nella settimana in corso (da lunedì, ma non prima dell'inizio del periodo) fino a oggi, per il widget «Dove sto risparmiando»
      const tw=parseYMD(td);tw.setDate(tw.getDate()-((tw.getDay()+6)%7));const w0=ymd(tw)>s0?ymd(tw):s0,W={};
      expenses.forEach(x=>{if(isIn(x)||!x.date||x.date>td)return;const g=bGrpOf(x.sub);if(x.date>=q0)Q[g.id]=(Q[g.id]||0)+x.amount;if(x.date<s0)return;if(x.date>=w0)W[g.id]=(W[g.id]||0)+x.amount;if(x.date===td)T[g.id]=(T[g.id]||0)+x.amount;else P[g.id]=(P[g.id]||0)+x.amount;});
      const r2=v=>Math.round((v||0)*100)/100;
      return BUD_GROUPS.filter(g=>!g.fixed&&!g.acc&&bVal(g)>0).map(g=>({id:g.id,n:g.label,s:r2((f.per||{})[g.id]),b:Math.round(bVal(g)),p:r2(P[g.id]),t:r2(T[g.id]),q:r2(Q[g.id]),w:r2(W[g.id])}));}catch(e){return null;}}
  function giacFinePayload(){try{try{dEnsureGiacHistory();}catch(e){}const t=todayStr(),gt=dGiacToday();if(gt==null)return null;const fp=dFutureGiacPoints(1)[0];if(!fp)return null;const e0=fp.d;let inc=0,out=0,spesa=0;const items=[];
      const start=parseYMD(t),base=new Date(start.getFullYear(),start.getMonth()-1,1);
      for(let k=0;k<=3;k++){const dt=new Date(base.getFullYear(),base.getMonth()+k,1),y=dt.getFullYear(),mo=dt.getMonth();recurrences.filter(r=>r.active).forEach(r=>{occurrencesInMonth(r,y,mo).forEach(o=>{if(o.date>t&&o.date<=e0&&!expenses.some(e=>e.recurrenceId===r.id&&e.date===o.date)){if(o.type!=="in")spesa+=o.amount;if(o.rev)return;if(o.type==="in")inc+=o.amount;else{out+=o.amount;items.push({d:o.date,n:((SUBS.find(x=>x.key===r.sub)||{}).label)||r.note||r.sub,a:Math.round(o.amount*100)/100});}}});});}
      giroDates(t,e0).forEach(ds=>{out+=giroCfg().amount;items.push({d:ds,n:"Bonifico a Revolut",a:giroCfg().amount});});
      expenses.forEach(e=>{if(e.date>t&&e.date<=e0){if(!isIn(e))spesa+=e.amount;if(isRev(e))return;if(isIn(e))inc+=e.amount;else{out+=e.amount;items.push({d:e.date,n:e.merchant||((SUBS.find(x=>x.key===e.sub)||{}).label)||e.sub,a:Math.round(e.amount*100)/100});}}});
      items.sort((x,y)=>x.d<y.d?-1:1);
      const foto=Object.keys(giacHistory||{}).filter(k=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&k<t).sort().slice(-5).map(k=>({d:k,v:Math.round(giacHistory[k])}));
      const r2=v=>Math.round(v*100)/100;return {oggi:r2(gt),fine:r2(fp.v),data:e0,uscite:r2(out),spesa:r2(spesa),entrate:r2(inc),voci:items.slice(0,8),foto};}catch(e){return null;}}
  function dNextStipendioDate(fromStr){
      let best=null;const base=new Date();base.setDate(1);
      for(let k=0;k<=13;k++){const dt=new Date(base.getFullYear(),base.getMonth()+k,1),y=dt.getFullYear(),mo=dt.getMonth();
        recurrences.filter(r=>r.active&&r.type==="in").forEach(r=>{occurrencesInMonth(r,y,mo).forEach(o=>{if(o.date>fromStr&&(!best||o.date<best))best=o.date;});});}
      return best;
    }
  function occurrencesInMonth(r,y,m){
      const res=[];const start=parseYMD(r.startDate);const anchorDay=start.getDate();const step=STEP[r.freq]||1;
      const b=cycleBoundsYM(y,m);let occ=new Date(start),guard=0;
      while(guard<6000){const ef=recEff(r,occ);if(ef>=b.endExcl)break;guard++;if(ef>=b.start&&!recSkip(r,ymd(ef))){const ds=ymd(ef);res.push({date:ds,amount:r.amount,sub:r.sub,type:r.type||"out",rev:recRev(r,ds)});}occ=addMonthsClamped(occ,step,anchorDay);}
      return res;
    }
  function dGiacToday(){
      const a=dGiacAnchor();if(!a)return null;
      const t=todayStr();let bal=a.amount;
      expenses.forEach(e=>{if(!e.date||e.date>t||isRev(e))return;
        const ets=dMovTs(e);const after=(a.ts&&ets)?(ets>a.ts):(e.date>a.date);
        if(after)bal+=isIn(e)?e.amount:-e.amount;});
      // ricorrenti maturate dopo l'ancora e non già registrate: stipendio alza (+), spese fisse abbassano (−)
      const ad=parseYMD(a.date),base=new Date(ad.getFullYear(),ad.getMonth()-1,1);
      for(let k=0;k<=15;k++){const dt=new Date(base.getFullYear(),base.getMonth()+k,1),y=dt.getFullYear(),mo=dt.getMonth();
        recurrences.filter(r=>r.active).forEach(r=>{occurrencesInMonth(r,y,mo).forEach(o=>{
          if(!o.rev&&o.date>a.date&&o.date<=t&&!expenses.some(e=>e.recurrenceId===r.id&&e.date===o.date)){bal+=(o.type==="in"?o.amount:-o.amount);}
        });});}
      giroDates(a.date,t).forEach(()=>{bal-=giroCfg().amount;});
      return Math.round(bal*100)/100;
    }
  function dGiacAnchor(){
      if(giacAnchor&&typeof giacAnchor.amount==="number"&&giacAnchor.date){
        if(!giacAnchor.ts){giacAnchor.ts=Date.now();if(!_anchorStampPersisted){_anchorStampPersisted=true;try{cacheLocal();}catch(e){}try{persist();}catch(e){}}}
        return giacAnchor;
      }
      return null;
    }
  function dMovTs(e){if(e&&typeof e.ts==="number")return e.ts;const p=parseInt((e&&e.id||"").split("-")[0],10);return isFinite(p)?p:null;}
  function dFutureGiacPoints(n){
      const t=todayStr(),gt=dGiacToday();if(gt==null)return [];
      const ev={};const start=parseYMD(t),base=new Date(start.getFullYear(),start.getMonth()-1,1);
      for(let k=0;k<=15;k++){const dt=new Date(base.getFullYear(),base.getMonth()+k,1),y=dt.getFullYear(),mo=dt.getMonth();
        recurrences.filter(r=>r.active).forEach(r=>{occurrencesInMonth(r,y,mo).forEach(o=>{if(!o.rev&&o.date>t&&!expenses.some(e=>e.recurrenceId===r.id&&e.date===o.date))ev[o.date]=(ev[o.date]||0)+(o.type==="in"?o.amount:-o.amount);});});}
      expenses.forEach(e=>{if(e.date>t&&!isRev(e))ev[e.date]=(ev[e.date]||0)+(isIn(e)?e.amount:-e.amount);});
      giroDates(t,ymd(new Date(start.getFullYear(),start.getMonth()+16,28))).forEach(ds=>{ev[ds]=(ev[ds]||0)-giroCfg().amount;});
      const cur=currentCycle();let d=new Date(cycleBoundsYM(cur.y,cur.m).start);d=new Date(d.getFullYear(),d.getMonth()+1,cycleStart-1);
      const out=[];for(let i=0;i<n;i++){const target=ymd(d);let b=gt;Object.keys(ev).forEach(ds=>{if(ds>t&&ds<=target)b+=ev[ds];});out.push({d:target,v:Math.round(b*100)/100,proj:true});d=new Date(d.getFullYear(),d.getMonth()+1,cycleStart-1);}
      return out;
    }
  function dGiacAt(dstr){const gt=dGiacToday();if(gt==null)return null;const t=todayStr();let bal=gt;expenses.forEach(e=>{if(!e.date||isRev(e))return;if(e.date>dstr&&e.date<=t)bal-=(isIn(e)?e.amount:-e.amount);});bal+=giroDates(dstr,t).length*giroCfg().amount;return Math.round(bal*100)/100;}
  function persist(){}
  var SUBS=[
      {key:"affitto",label:"Affitto",icon:"🏠",macro:"affitto"},
      {key:"garage",label:"Garage",icon:"🅿️",macro:"garage"},
      {key:"pulizie",label:"Pulizie",icon:"🧽",macro:"casa"},
      {key:"gas",label:"Gas",icon:"🔥",macro:"utenze"},
      {key:"luce",label:"Luce",icon:"💡",macro:"luce"},
      {key:"acqua",label:"Acqua",icon:"💧",macro:"utenze"},
      {key:"tari",label:"Tari",icon:"♻️",macro:"utenze"},
      {key:"tel_giulia",label:"Telefonia Giulia",icon:"📱",macro:"telefoni"},
      {key:"tel_cisterna",label:"Telefonia Cisterna",icon:"📱",macro:"telefoni"},
      {key:"tel_danilo",label:"Telefonia Danilo",icon:"📱",macro:"telefoni"},
      {key:"tel_massa5g",label:"Telefonia Massa 5G",icon:"📶",macro:"telefoni"},
      {key:"ztl",label:"ZTL",icon:"🚦",macro:"utenze"},
      {key:"alimentari",label:"Alimentari",icon:"🥦",macro:"alimentari"},
      {key:"detersivi",label:"Detersivi",icon:"🧼",macro:"casa"},
      {key:"telepass",label:"Telepass",icon:"🛣️",macro:"telepass"},
      {key:"carb_auto",label:"Carburante Auto",icon:"⛽",macro:"carburante"},
      {key:"carb_moto",label:"Carburante Moto",icon:"🏍️",macro:"carburante"},
      {key:"manut_auto",label:"Manutenzione Auto",icon:"🔧",macro:"manut"},
      {key:"manut_moto",label:"Manutenzione Moto",icon:"🔩",macro:"manut"},
      {key:"assic_auto",label:"Assicurazione Auto",icon:"🛡️",macro:"assic"},
      {key:"assic_moto",label:"Assicurazione Moto",icon:"🪖",macro:"assic"},
      {key:"bollo_auto",label:"Bollo Auto",icon:"🧾",macro:"bolli"},
      {key:"bollo_moto",label:"Bollo Moto",icon:"🧾",macro:"bolli"},
      {key:"parcheggi",label:"Parcheggi",icon:"🅿️",macro:"resto"},
      {key:"treni",label:"Treni",icon:"🚆",macro:"resto"},
      {key:"aerei",label:"Aerei",icon:"✈️",macro:"resto"},
      {key:"netflix",label:"Netflix",icon:"🎬",macro:"abbonamenti"},
      {key:"dropbox",label:"Dropbox",icon:"🗄️",macro:"abbannuali"},
      {key:"ms_office",label:"MS Office",icon:"📊",macro:"abbannuali"},
      {key:"icloud",label:"Apple iCloud",icon:"☁️",macro:"abbonamenti"},
      {key:"apple_music",label:"Apple Music",icon:"🎵",macro:"abbannuali"},
      {key:"google",label:"Google",icon:"🔍",macro:"abbonamenti"},
      {key:"amazon_prime",label:"Amazon Prime",icon:"🛒",macro:"abbannuali"},
      {key:"claude",label:"Claude",icon:"🤖",macro:"abbonamenti"},
      {key:"netlify",label:"Netlify",icon:"🚀",macro:"abbonamenti"},
      {key:"cura",label:"Cura della persona",icon:"🧴",macro:"barbiere"},
      {key:"barbiere",label:"Barbiere",icon:"💈",macro:"barbiere"},
      {key:"abbigliamento",label:"Abbigliamento",icon:"👕",macro:"resto"},
      {key:"lavanderia",label:"Lavanderia",icon:"🧺",macro:"casa"},
      {key:"pranzi_cene",label:"Pranzi & Cene",icon:"🍽️",macro:"pranzi"},
      {key:"svago",label:"Svago",icon:"🎉",macro:"resto"},
      {key:"cinema",label:"Cinema",icon:"🎬",macro:"resto"},
      {key:"teatro",label:"Teatro",icon:"🎭",macro:"resto"},
      {key:"mostre",label:"Mostre",icon:"🖼️",macro:"resto"},
      {key:"concerti",label:"Concerti",icon:"🎤",macro:"resto"},
      {key:"sigarette",label:"Sigarette",icon:"🚬",macro:"sigarette"},
      {key:"bar",label:"Bar",icon:"☕",macro:"pranzi"},
      {key:"spese_mediche",label:"Spese mediche",icon:"🩺",macro:"salute"},
      {key:"palestra",label:"Palestra",icon:"🏋️",macro:"resto"},
      {key:"farmacia",label:"Farmacia",icon:"💊",macro:"salute"},
      {key:"vacanze",label:"Vacanze",icon:"🏖️",macro:"vacanze"},
      {key:"amazon",label:"Amazon",icon:"📦",macro:"resto"},
      {key:"aliexpress",label:"Aliexpress",icon:"🛒",macro:"resto"},
      {key:"mastercard_gold",label:"Mastercard Gold",icon:"💳",macro:"resto"},
      {key:"postepay",label:"Paghetta",icon:"💶",macro:"paghetta"},
      {key:"liceo_giulia",label:"Liceo Giulia",icon:"🏫",macro:"giulia"},
      {key:"universita_giulia",label:"Università Giulia",icon:"🎓",macro:"giulia"},
      {key:"inglese_giulia",label:"Inglese Giulia",icon:"🇬🇧",macro:"giulia"},
      {key:"varie_giulia",label:"Varie Giulia",icon:"📦",macro:"giulia"},
      {key:"coro",label:"Coro",icon:"🎵",macro:"coro"},
      {key:"varie",label:"Varie",icon:"📦",macro:"resto"},
      {key:"casa_arredo",label:"Casa e arredamento",icon:"🛋️",macro:"resto"},
      {key:"regali",label:"Regali",icon:"🎁",macro:"resto"},
      {key:"scuola_lavoro",label:"Scuola e lavoro",icon:"🏫",macro:"resto"},
      {key:"libri_giornali",label:"Libri e giornali",icon:"📚",macro:"resto"},
      {key:"pratiche",label:"Pratiche e multe",icon:"📄",macro:"resto"},
      {key:"animali",label:"Animali",icon:"🐾",macro:"resto"},
      {key:"software",label:"Software",icon:"💻",macro:"resto"},
      {key:"cura_persona",label:"Cura della persona",icon:"🧴",macro:"resto"},
    ];
  function fixMojibake(){let ch=false;const fx=o=>{["merchant","note"].forEach(k=>{if(o&&typeof o[k]==="string"){const v=fixTxt(o[k]);if(v!==o[k]){o[k]=v;ch=true;}}});};
      expenses.forEach(e=>{fx(e);if(e&&e.loc&&typeof e.loc.label==="string"){const v=fixTxt(e.loc.label);if(v!==e.loc.label){e.loc={...e.loc,label:v};ch=true;}}});recurrences.forEach(fx);return ch;}
  function fixTxt(s){if(typeof s!=="string")return s;if(!/[ÃÂâ][ \u0080-\u00BF\u2018-\u203A€™]/.test(s)){const z=s.replace(/([àèéìòùÀÈÉÌÒÙ])[’‘]+(?=[\s.,;:!?)]|$)/g,"$1");return z;}
      const tail=x=>x.replace(/([àèéìòùÀÈÉÌÒÙ])(?:[âÂ][\u0080-\u00BF]*|[’‘])+(?=[\s.,;:!?)]|$)/g,"$1");
      try{const t=decodeURIComponent(escape(s));if(t&&t!==s&&!/\uFFFD/.test(t))return tail(t);}catch(e){}
      const M={"Ã ":"à","Ã¨":"è","Ã©":"é","Ã¬":"ì","Ã²":"ò","Ã³":"ó","Ã¹":"ù","Ãˆ":"È","Ã‰":"É","Ã€":"À","â€™":"’","â€˜":"‘","â€œ":"“","â€":"”","â€“":"–","â€”":"—","â‚¬":"€","Â°":"°","Â ":" "};
      let t=s;Object.keys(M).sort((a,b)=>b.length-a.length).forEach(k=>{t=t.split(k).join(M[k]);});
      // resti di caratteri spezzati dopo una vocale accentata (es. «Sofàâ» → «Sofà»)
      return tail(t);}
  function fixAffittoLoc(){let ch=false,need=false;const c=geoCache();
      PLACE_RULES.forEach(r=>{const co=r.lat!==undefined?{lat:r.lat,lng:r.lng}:c[r.label];
        expenses.forEach((e,i)=>{if(!e||isIn(e)||(r.sub&&e.sub!==r.sub)||(r.not&&r.not.includes(String(e.id))))return;if(r.ids?!r.ids.includes(String(e.id)):r.lre?!(e.loc&&r.lre.test(e.loc.label||"")):!r.re.test((e.merchant||"")+" "+(e.note||"")))return;
          if(!co){if(!e.loc||e.loc.label!==r.label)need=true;return;}
          if(!e.loc||e.loc.label!==r.label||e.loc.lat!==co.lat||e.loc.lng!==co.lng){expenses[i]={...e,loc:{...(e.loc&&e.loc.time?{time:e.loc.time}:{}),lat:co.lat,lng:co.lng,label:r.label}};ch=true;}});});
      if(need)setTimeout(geocodePlaces,1500);return ch;}
  function geoCache(){try{return JSON.parse(localStorage.getItem("spese-geo")||"{}");}catch(e){return {};}}
  var PLACE_RULES=[
      {re:/cancogni/i,sub:"affitto",label:"Via Cairoli 24 - 54100 Massa (MS)",lat:44.03698,lng:10.14365},
      // v196: le spese con posizione «Massa, Via Cairoli» (presa dal telefono) prendono l'indirizzo completo di casa (richiesta di Danilo)
      {lre:/^\s*massa,\s*via cairoli\s*$/i,label:"Via Cairoli 24 - 54100 Massa (MS)",lat:44.03698,lng:10.14365},
      {re:/ducati\s*carrara/i,label:"Via 20 Settembre 177/E/5 - Carrara (MS)",q:"Viale XX Settembre 177, Carrara, Toscana, Italia"},
      {re:/poltrone\s*e\s*sof/i,label:"Via Variante Aurelia, 47 – 19038 Sarzana (SP)",q:"Via Variante Aurelia 47, 19038 Sarzana, Italia"},
      // festa di Giulia del 14/06/2026 (Naboo Beach e autista): solo queste due spese
      // v187: bar sotto casa (le spese Bar da 1,30 a 3,60 € senza esercente prendono «Arcobar» in fixMerchRules)
      {re:/arcobar/i,label:"Via XXVII Aprile, 2/6, 54100 Massa MS",q:["Via XXVII Aprile 2, 54100 Massa, Italia","Via XXVII Aprile, Massa, Toscana, Italia","Via Ventisette Aprile, Massa, Italia"]},
      {ids:["1782064724361-sjaq0","1782064683164-5d69r"],label:"Viale Sibilla, 12, 80078 Lido di Licola NA",q:["Viale Sibilla 12, Licola, Pozzuoli, Napoli, Italia","Viale Sibilla, Licola, Italia","Lido di Licola, Pozzuoli, Italia"]},
      // v221: tutte le spese Esselunga e Conad (esercente o nota) con il punto vendita di Massa indicato da Danilo; coordinate = mediana delle posizioni già salvate lì dal telefono
      {re:/esselunga/i,label:"Viale Roma 191 - 54100 Massa (MS)",lat:44.02034,lng:10.12531},
      {re:/\bconad\b/i,not:["1792766146219-e85u4","1793376649636-14w41","1795193434032-of0xs","1796054749773-8xqw1"],label:"Via Simon Musico 8 - 54100 Massa (MS)",lat:44.03903,lng:10.14121},
      // v222: le 4 spese Conad registrate in Viale Democrazia (ottobre–novembre) restano in quel punto vendita
      {ids:["1792766146219-e85u4","1793376649636-14w41","1795193434032-of0xs","1796054749773-8xqw1"],label:"Viale Democrazia 3 - 54100 Massa (MS)",lat:44.0346,lng:10.14048},
      // v223: NaturaSi (ex «Natura Bio») e Puntolino (richiesta di Danilo); coordinate = mediana delle posizioni già salvate in Via Bastione e Piazza Aranci
      {re:/natura\s*(bio|s[iì])/i,label:"Via Bastione, 43, 54100 Massa MS",lat:44.03606,lng:10.14109},
      {re:/punto\s*lino/i,label:"Piazza Aranci, 26, 54100 Massa MS",lat:44.03682,lng:10.14177}];
  function setTimeout(){}
  async function geocodePlaces(){if(_geoBusy)return;_geoBusy=true;const c=geoCache();let got=false;
      for(const r of PLACE_RULES){if(r.lat!==undefined||!r.q||c[r.label])continue;
        for(const q of [].concat(r.q)){try{const res=await fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=it&accept-language=it&q="+encodeURIComponent(q));
          if(res.ok){const d=await res.json();if(d&&d[0]){c[r.label]={lat:Math.round(+d[0].lat*1e5)/1e5,lng:Math.round(+d[0].lon*1e5)/1e5};got=true;break;}}}catch(e){}await new Promise(z=>setTimeout(z,1100));}}
      if(got){try{localStorage.setItem("spese-geo",JSON.stringify(c));}catch(e){}if(fixAffittoLoc())persist();}_geoBusy=false;}
  function fixVarie(){let ch=false;expenses.forEach((e,i)=>{if(!e)return;const id=String(e.id);
      if(e.sub==="varie"&&VARIE_MAP[id]){expenses[i]={...e,sub:VARIE_MAP[id]};ch=true;}
      if(["1795023946120-fu91d"].includes(id)&&e.note==="Ombtello"){expenses[i]={...expenses[i],note:"Ombrello"};ch=true;}});return ch;}
  var VARIE_MAP={"1782064316068-57nhb":"scuola_lavoro","1782064402568-3fa2a":"scuola_lavoro","1791014682898-1zxsp":"scuola_lavoro","1791016582606-kmdyy":"scuola_lavoro","1791215189937-hhigu":"scuola_lavoro","1792163159307-o7zvh":"scuola_lavoro","1792406929263-sprd8":"scuola_lavoro","1792596626640-hp9ph":"scuola_lavoro","1792676656413-tpn4q":"scuola_lavoro","1796100580570-vckb5":"scuola_lavoro","1797005703783-vvgd1":"scuola_lavoro","1797070920785-s7mkz":"scuola_lavoro","1782470342482-45wxx":"animali","1782492503628-ooogk":"parcheggi","1786296727104-xww2b":"parcheggi","1788947194779-9ctsz":"parcheggi","1790407360265-sjlkv":"parcheggi","1790438833124-8tnau":"parcheggi","1782664310285-hl1fx":"casa_arredo","1783341024245-x2j5t":"casa_arredo","1783409217348-l94b1":"casa_arredo","1786706036136-7rd88":"casa_arredo","1786979521075-q9kod":"casa_arredo","1787815083905-kge7o":"casa_arredo","1789034739435-vybna":"casa_arredo","1789492049994-jhexj":"casa_arredo","1789750782694-4em6h":"casa_arredo","1789981381795-q5g1d":"casa_arredo","1789981627913-z0apl":"casa_arredo","1790080095239-bia3j":"casa_arredo","1791108785695-tzqzq":"casa_arredo","1793874303728-2c71j":"casa_arredo","1794654537645-lzz22":"casa_arredo","1794825956684-78f5p":"casa_arredo","1794836857173-trjwj":"casa_arredo","1795023946120-fu91d":"casa_arredo","1795430969487-kqey0":"casa_arredo","1795887378751-5sk46":"casa_arredo","1783502723584-lugql":"libri_giornali","1789921830636-a6my9":"libri_giornali","1792054228468-2efma":"libri_giornali","1792596610821-8as5q":"libri_giornali","1783930622604-oz8gb":"mostre","1783952761329-mzkjn":"regali","1784053792950-1f83t":"regali","1787674379065-xmw2i":"regali","1790419384814-8msgt":"regali","1784552984608-klyr1":"pratiche","1784553002792-bg0fw":"pratiche","1784650076573-x0yer":"pratiche","1789207192293-7xxrt":"pratiche","1789798282428-6bqbn":"pratiche","1794501227276-1mqgq":"pratiche","1789806892720-bvrsq":"teatro","r-1794283319888-7dal-2026-11-10":"software","1784133880802-uwz30":"cura_persona","1785160264752-1yaxp":"cura_persona","1780937970521-a4bor":"netlify","1780951820999-grkiu":"liceo_giulia","1784740048813-k7bek":"vacanze","1784991142007-nk44w":"vacanze","1786963840943-i2vqb":"alimentari"};
  function fixMerchRules(){let ch=false;const fx=(arr,isRec)=>arr.forEach((e,i)=>{if(!e||e.type==="in")return;const m=merchRuleFor(e.sub);if(m&&e.merchant!==m){arr[i]={...e,merchant:m};ch=true}});
      fx(expenses);fx(recurrences,true);
      // v223: «Natura Bio» (esercente o nota) si chiama NaturaSi (richiesta di Danilo), anche nelle spese future
      const ren=arr=>arr.forEach((e,i)=>{if(!e||e.type==="in")return;const m=String(e.merchant||"");if(/natura\s*bio/i.test(m)||(!m.trim()&&/natura\s*bio/i.test(e.note||""))){arr[i]={...e,merchant:"NaturaSi"};ch=true}});ren(expenses);ren(recurrences);
      // v187: caffè al bar da 1,30 a 3,60 € senza esercente = Arcobar (richiesta di Danilo); esclusi quelli con posizione fuori Massa (autostrada, Lucca, Sarzana…)
      expenses.forEach((e,i)=>{if(e&&e.type!=="in"&&e.sub==="bar"&&e.amount>=1.3&&e.amount<=3.6&&!String(e.merchant||"").trim()&&(!e.loc||!e.loc.label||/^massa\b/i.test(e.loc.label)||/arcobar|xxvii aprile/i.test(e.loc.label))){expenses[i]={...e,merchant:"Arcobar"};ch=true}});
      // v197: bar e sigarette con posizione in Via Ventisette Aprile (Massa) = Arcobar (richiesta di Danilo), qualunque importo
      expenses.forEach((e,i)=>{if(e&&e.type!=="in"&&(e.sub==="bar"||e.sub==="sigarette")&&!String(e.merchant||"").trim()&&e.loc&&/(ventisette|xxvii)\s+aprile/i.test(e.loc.label||"")){expenses[i]={...e,merchant:"Arcobar"};ch=true}});return ch}
  function merchRuleFor(sub){if(MERCH_SUB[sub])return MERCH_SUB[sub];const sb=SUBS.find(x=>x.key===sub);return sb&&MERCH_RULES[sb.macro]||null}
  var MERCH_RULES={telefoni:"Vodafone",affitto:"Cancogni",luce:"Fastweb",paghetta:"Giulia",coro:"Le Voci Del 48"};
  var MERCH_SUB={claude:"Anthropic"};
  function avvisiPayload(f){try{const out={},sett=weekPayload(f)||{},lib=liberePayload(f)||[],dn=s=>{const a=String(s).split("-");return Date.UTC(+a[0],+a[1]-1,+a[2])/86400000;};
      const today=dn(todayStr()),c=currentCycle(),S=dn(ymd(cycleBoundsYM(c.y,c.m).start)),E=dn(f.e0),N=E-S+1;
      const nx=new Date((E+1)*86400000),Nn=Math.round((Date.UTC(nx.getUTCFullYear(),nx.getUTCMonth()+1,22)/86400000)-E);
      const nm={alimentari:"Alimentari",carburante:"Carburante",pranzi:"Pranzi, cene e bar"};
      Object.keys(nm).forEach(id=>{const s=sett[id];if(!s||!(s.mese>0))return;const L=lib.find(x=>x.id===id),mon=dn(sett.inizio),sun=mon+6,idx=today-mon,G=s.giorni;
        const spent=G.reduce((a,b)=>a+b,0),used=L?(L.p||0)+(L.t||0):s.periodo,quota=s.mese/N,qn=s.mese/Nn;
        const firstIn=Math.max(mon,S),lastIn=Math.min(sun,E),cross=sun>E;
        const weekToday=G.reduce((a,v,i)=>a+(i<=idx&&mon+i>=S?v:0),0),carry=quota*(firstIn-S)-(used-weekToday);
        const weekPer=quota*(lastIn-firstIn+1)+carry,weekNew=cross?qn*(sun-E):0;
        const shown=mon<S?G.reduce((a,v,i)=>a+(mon+i>=S?v:0),0):spent,week=mon<S?weekPer:weekPer+weekNew,r=Math.round((week-shown)*100)/100;
        out[id]={resta:r,sp:Math.round(shown*100)/100,wk:Math.round(week*100)/100,testo:nm[id]+": "+(r>=0?"ti restano "+eur.format(r)+" questa settimana.":"sei oltre di "+eur.format(-r)+" questa settimana.")+" Spesi "+eur.format(shown)+" su "+eur.format(week)+"."};});
      const sg=sigToday(f);if(sg)out.sigarette={ok:sg.ok,next:sg.next,testo:sg.ok?"Sigarette: oggi sì, puoi comprare un pacchetto.":"Sigarette: oggi no. Di nuovo dal "+sg.next+"."};
      return out;}catch(e){return {};}}
  function sigToday(f){const g=BUD_GROUPS.find(x=>x.id==="sigarette");if(!g)return null;const B=bVal(g);if(!(B>0))return null;
      const c=currentCycle(),bb=cycleBoundsYM(c.y,c.m),st=parseYMD(ymd(bb.start)),N=Math.round((parseYMD(f.e0)-st)/86400000)+1,e=Math.round((parseYMD(todayStr())-st)/86400000)+1;
      const S=(f.per&&f.per.sigarette)||0,ok=S+SIG_PACK<=B*e/N+0.005&&S+SIG_PACK<=B+0.005;
      // (v155) se nel periodo non c'è più posto per un pacchetto, nel periodo dopo la quota riparte da zero: il primo giorno buono è quando matura € 5,50 (con € 90 su 31 giorni il 2° giorno, non il 1°)
      const ne=Math.ceil((S+SIG_PACK)*N/B-1e-9);let nd;if(ne<=N)nd=new Date(st.getFullYear(),st.getMonth(),st.getDate()+Math.max(ne,e+1)-1);else{const ns=new Date(bb.endExcl),ne2=new Date(ns.getFullYear(),ns.getMonth()+1,ns.getDate()),N2=Math.round((ne2-ns)/86400000),k=Math.max(1,Math.ceil(SIG_PACK*N2/B-1e-9));nd=new Date(ns.getFullYear(),ns.getMonth(),ns.getDate()+k-1);}
      return {ok,next:nd.getDate()+" "+MESI3[nd.getMonth()]};}
  var eur={format:v=>{v=Number(v)||0;const a=Math.abs(v),c=Math.round(a*100),i=Math.floor(c/100),d=c%100;return (v<-0.004?"− ":"")+"€\u00a0"+String(i).replace(/\B(?=(\d{3})+(?!\d))/g,".")+","+String(d).padStart(2,"0");}};
  var SIG_PACK=5.5;
  var MESI3=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"];
  function apPayload(){try{const k=splashStipCalc(),q=ricPeriodo(),r2=v=>Math.round(v*100)/100;if(!k)return null;return {stip:r2(k.stip),sp:r2(k.sp),ric:q?r2(q.tot):null,ricUp:q?r2(q.up):null};}catch(e){return null;}}
  function splashStipCalc(){
      const f=freeCalc();if(!f)return null;
      const c=currentCycle(),bb=cycleBoundsYM(c.y,c.m),s0=ymd(bb.start),t=todayStr(),e0=f.e0;
      const r=recurrences.find(x=>x.active&&x.type==="in"&&x.sub==="stipendio");const stip=r?r.amount:1750;
      let sp=expenses.filter(e=>!isIn(e)&&e.date>=s0&&e.date<=t).reduce((a,e)=>a+e.amount,0);
      try{const g=giacFinePayload();if(g)sp+=(g.spesa!=null?g.spesa:g.uscite);}catch(e){}
      return {f,stip,sp,diff:stip-sp};
    }
  function ricPeriodo(){const c=currentCycle(),bb=cycleBoundsYM(c.y,c.m),s0=ymd(bb.start),t=todayStr(),f=freeCalc(),e0=f&&f.e0;if(!e0)return null;let paid=0,up=0;
      expenses.forEach(e=>{if(isIn(e)||!e.recurrenceId||e.date<s0||e.date>e0)return;if(e.date<=t)paid+=e.amount;else up+=e.amount;});
      const start=parseYMD(s0);for(let k=-1;k<=2;k++){const dt=new Date(start.getFullYear(),start.getMonth()+k,1);recurrences.filter(r=>r.active&&r.type!=="in").forEach(r=>{occurrencesInMonth(r,dt.getFullYear(),dt.getMonth()).forEach(o=>{if(o.type!=="in"&&o.date>t&&o.date<=e0&&!expenses.some(e=>e.recurrenceId===r.id&&e.date===o.date))up+=o.amount;});});}
      return {paid,up,tot:paid+up};}
  function indexPayload(){try{
      const f=freeCalc();if(!f)return null;const REF=1750;
      const c=currentCycle(),bb=cycleBoundsYM(c.y,c.m),s0=ymd(bb.start),td=todayStr();
      const N=Math.round((bb.endExcl-bb.start)/864e5),g=Math.min(N,Math.max(1,Math.round((parseYMD(td)-bb.start)/864e5)+1)),R=N-g;
      const k=splashStipCalc();if(!k)return null;const base=k.sp;
      const t30=parseYMD(td);t30.setDate(t30.getDate()-29);const a30=ymd(t30);
      let libP=0,lib30=0;expenses.forEach(x=>{if(isIn(x)||!x.date||x.date>td)return;const gr=bGrpOf(x.sub);if(gr.fixed||gr.acc)return;if(x.date>=s0)libP+=x.amount;if(x.date>=a30)lib30+=x.amount;});
      /*v231: ritmo del periodo, come la livella*/const rate=libP/g,libRest=rate*R,proj=base+libRest,over=proj/REF-1;
      const p1=over<=0?40:Math.max(0,40-over/0.025*4);
      let inc=sumCycle(c.y,c.m).i;try{const gf=giacFinePayload();if(gf&&gf.entrate)inc+=gf.entrate;}catch(e){}
      if(!inc)inc=k.stip||REF;const av=inc-proj,p2=av>=0?30:Math.max(0,30*(1+av/500));
      const d0=parseYMD(td),dB=new Date(d0);dB.setDate(dB.getDate()-89);const dA=new Date(d0);dA.setDate(dA.getDate()-179);const sB=ymd(dB),sA=ymd(dA);
      let A=0,B=0;expenses.forEach(x=>{if(isIn(x)||!x.date||x.date>td)return;if(x.date>=sB)B+=x.amount;else if(x.date>=sA)A+=x.amount;});
      const tp=A>0?B/A-1:0,p3=tp<=0.08?20:Math.max(0,20*(1-(tp-0.08)/0.22));
      const fr=firstRealCycle();const P=[];let y=c.y,m=c.m;for(let i=0;i<6;i++){const d=new Date(y,m-1,1);y=d.getFullYear();m=d.getMonth();if(fr&&y*12+m<fr.y*12+fr.m)break;P.push(sumCycle(y,m).o);}
      const ok=P.filter(o=>o<=REF).length,p4=P.length?10*ok/P.length:0;
      const libBud=f.lim||0,projB=base+libBud*R/N,avB=inc-projB;
      const sc=(pr,a)=>{const o=pr/REF-1;return Math.round((o<=0?40:Math.max(0,40-o/0.025*4))+(a>=0?30:Math.max(0,30*(1+a/500)))+p3+p4)};
      const r0=v=>Math.round(v),r1=v=>Math.round(v*10)/10;
      return {t:r0(p1+p2+p3+p4),p:[r1(p1),r1(p2),r1(p3),r1(p4)],ref:REF,g,N,base:r0(base),rate:r1(rate),libRest:r0(libRest),proj:r0(proj),inc:r0(inc),av:r0(av),A:r0(A),B:r0(B),tp:Math.round(tp*1000)/10,ok,np:P.length,pmin:P.length?r0(Math.min(...P)):0,pmax:P.length?r0(Math.max(...P)):0,bud:{t:sc(projB,avB),proj:r0(projB),av:r0(avB),lib:r0(libBud*R/N)}};
    }catch(e){return null;}}
  function sumCycle(y,m){let i=0,o=0;expenses.forEach(e=>{if(!e.date)return;if(isIn(e)){const c=flowCycleOf(e);if(c.y===y&&c.m===m)i+=e.amount;}else if(inCycleYM(e,y,m))o+=e.amount;});return {i,o};}
  function firstRealCycle(){let fi=null;expenses.forEach(e=>{if(isIn(e)&&e.date){const c=flowCycleOf(e);if(!fi||c.y*12+c.m<fi.y*12+fi.m)fi=c;}});return fi;}
  function flowCycleOf(e){const d=parseYMD(e.date),c=cycleOfDate(d);if(isIn(e)&&e.sub==="stipendio"){const dd=d.getDate();if(dd<cycleStart&&dd>=cycleStart-12)return nextCycle(c.y,c.m);}return c;}
  function nextCycle(y,m){const d=new Date(y,m+1,1);return {y:d.getFullYear(),m:d.getMonth()};}
  function inCycleYM(e,y,m){const d=parseYMD(e.date),b=cycleBoundsYM(y,m);return d>=b.start&&d<b.endExcl;}
  function recMigrateGas(){
      if(todayStr()>="2027-03-24")return false;
      if(recurrences.some(r=>r.id==="r-gas-a2a"||r.sub==="gas"))return false;
      recurrences.push({id:"r-gas-a2a",amount:71.5,sub:"gas",type:"out",freq:"quarterly",startDate:"2027-03-24",note:"Bolletta gas (trimestrale)",merchant:"A2a",active:true,generatedUntil:null});
      return true;
    }
  function recMigrateDropbox(){let ch=false;
      recurrences.forEach(r=>{if(r.active&&r.type!=="in"&&r.sub==="dropbox"&&!r.p120&&Math.abs((+r.amount||0)-125)<0.005){r.amount=120;r.p120=1;ch=true;}});return ch;}
  function recMigrateAcqua(){
      // v237: Danilo paga appena arriva la bolletta → 25 mar, giu, set, dic (non le scadenze Gaia)
      let ch=false;recurrences.forEach(r=>{if(r.id==="r-gaia-acqua"&&r.startDate==="2027-04-25"&&!r.generatedUntil){r.startDate="2027-03-25";ch=true;}
        if(r.id==="r-gaia-acqua"&&!r.decDay){r.decDay=28;ch=true;}});/*v238: a dicembre il 28, non a Natale*/
      if(todayStr()>="2027-03-25")return ch;
      if(recurrences.some(r=>r.id==="r-gaia-acqua"||(r.sub==="acqua"&&r.active)))return ch;
      recurrences.push({id:"r-gaia-acqua",amount:120,sub:"acqua",type:"out",freq:"quarterly",startDate:"2027-03-25",decDay:28,note:"Bolletta acqua (trimestrale, stima)",merchant:"Gaia",active:true,generatedUntil:null});
      return true;
    }
  function recRev(r,ds){return !!r&&r.conto==="rev"&&(!r.contoDal||ds>=r.contoDal);}
  function isRev(e){return !!e&&e.conto==="rev";}
  function giroDates(fromExcl,toIncl){const out=[],G=giroCfg();if(!G||!G.amount||!toIncl)return out;const f0=parseYMD(G.from);let d=new Date(f0.getFullYear(),f0.getMonth(),G.day),g=0;if(d<f0)d=new Date(f0.getFullYear(),f0.getMonth()+1,G.day);while(g<600){const ds=ymd(d);if(ds>toIncl)break;if(!fromExcl||ds>fromExcl)out.push(ds);g++;d=new Date(d.getFullYear(),d.getMonth()+1,G.day);}return out;}
  var CONTO_MAP={netflix:"2026-12-29",icloud:"2026-12-29",claude:"2026-12-29",netlify:"2026-12-29",amazon_prime:"2026-12-29",apple_music:"2026-12-29",dropbox:"2026-12-29",
      affitto:"2027-01-25",postepay:"2027-01-25",coro:"2027-01-25",garage:"2027-01-25",luce:"2027-01-25",gas:"2027-01-25",acqua:"2027-01-25",bollo_auto:"2027-01-25",bollo_moto:"2027-01-25",assic_auto:"2027-01-25",assic_moto:"2027-01-25",ztl:"2027-01-12"};
  function recMigrateConto(){let ch=false;recurrences.forEach(r=>{if(r.contoV)return;r.contoV=1;ch=true;if(r.type!=="in"&&CONTO_MAP[r.sub]){r.conto="rev";r.contoDal=CONTO_MAP[r.sub];}});return ch;}
  function revLabel(sub,note){return ((SUBS.find(x=>x.key===sub)||{}).label)||note||sub||"spesa";}
  function revEvents(fromExcl,toIncl){const ev=[];if(!toIncl)return ev;const s=parseYMD(fromExcl),e=parseYMD(toIncl),base=new Date(s.getFullYear(),s.getMonth()-1,1),n=(e.getFullYear()-s.getFullYear())*12+e.getMonth()-s.getMonth()+2;
      for(let k=0;k<=n;k++){const dt=new Date(base.getFullYear(),base.getMonth()+k,1),y=dt.getFullYear(),mo=dt.getMonth();
        recurrences.filter(r=>r.active&&r.type!=="in").forEach(r=>{occurrencesInMonth(r,y,mo).forEach(o=>{if(o.rev&&o.date>fromExcl&&o.date<=toIncl&&!expenses.some(x=>x.recurrenceId===r.id&&x.date===o.date))ev.push({d:o.date,n:revLabel(r.sub,r.note),a:-o.amount,k:"ric",f:r.freq,s:r.sub});});});}
      expenses.forEach(x=>{if(isRev(x)&&x.date>fromExcl&&x.date<=toIncl)ev.push({d:x.date,n:x.merchant||revLabel(x.sub,x.note),a:isIn(x)?x.amount:-x.amount,k:"reg",s:x.sub});});
      giroDates(fromExcl,toIncl).forEach(d=>ev.push({d,n:"Bonifico da Ing Direct",a:giroCfg().amount,k:"giro"}));
      return ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(b.a-a.a));}
  function dRevToday(){const a=revAnc();if(!a||typeof a.amount!=="number"||!a.date)return null;const t=todayStr();let bal=a.amount;
      expenses.forEach(x=>{if(!isRev(x)||!x.date||x.date>t)return;const ets=dMovTs(x);const after=(a.ts&&ets)?(ets>a.ts):(x.date>a.date);if(after)bal+=isIn(x)?x.amount:-x.amount;});
      revEvents(a.date,t).forEach(x=>{if(x.k!=="reg")bal+=x.a;});return Math.round(bal*100)/100;}
  function revPayload(){try{const t=todayStr(),g=dRevToday(),c=currentCycle(),b=cycleBoundsYM(c.y,c.m),e0=ymd(new Date(b.endExcl-86400000));
      const h=new Date(parseYMD(t));h.setFullYear(h.getFullYear()+1);const H=ymd(h),ev=revEvents(t,H),r2=v=>Math.round(v*100)/100;
      let bal=g||0,fine=bal,min=null,ends=[],nx=null;let nextEnd=e0;
      ev.forEach(x=>{while(x.d>nextEnd&&ends.length<12){ends.push({d:nextEnd,v:r2(bal)});const nd=parseYMD(nextEnd);nextEnd=ymd(new Date(nd.getFullYear(),nd.getMonth()+1,cycleStart-1));}
        bal+=x.a;if(x.d<=e0)fine=bal;if(min===null||bal<min.v)min={d:x.d,v:r2(bal)};if(!nx&&x.d>e0&&x.a<=-200&&x.f!=="monthly")nx={d:x.d,n:x.n,a:r2(-x.a)};});
      while(ends.length<12&&nextEnd<=H){ends.push({d:nextEnd,v:r2(bal)});const nd=parseYMD(nextEnd);nextEnd=ymd(new Date(nd.getFullYear(),nd.getMonth()+1,cycleStart-1));}
      // (v248) foto di fine periodo (22) del saldo Revolut dal giorno in cui è stato impostato: oggi meno i movimenti Revolut avvenuti dopo quella data
      const foto=[];const an=revAnc();if(g!=null&&an){let d=new Date(parseYMD(an.date).getFullYear(),parseYMD(an.date).getMonth(),cycleStart-1);if(ymd(d)<an.date)d=new Date(d.getFullYear(),d.getMonth()+1,cycleStart-1);
        while(ymd(d)<t){const ds=ymd(d);let v=g;expenses.forEach(x=>{if(isRev(x)&&x.date>ds&&x.date<=t)v-=isIn(x)?x.amount:-x.amount;});v-=giroDates(ds,t).length*giroCfg().amount;foto.push({d:ds,v:r2(v)});d=new Date(d.getFullYear(),d.getMonth()+1,cycleStart-1);}}
      let sb=g||0;const serie=[{d:t,v:r2(sb)}];ev.forEach(x=>{sb+=x.a;serie.push({d:x.d,v:r2(sb)});});
      // (v255) serie lunga 36 mesi per il Margine di Sicurezza a 24 mesi (ogni giorno guarda avanti almeno 12 mesi)
      const h3=new Date(parseYMD(t));h3.setFullYear(h3.getFullYear()+3);let s3=g||0;const serie3=[{d:t,v:r2(s3)}];revEvents(t,ymd(h3)).forEach(x=>{s3+=x.a;serie3.push({d:x.d,v:r2(s3)});});
      return {oggi:g==null?null:r2(g),dal:(revAnc()||{}).date||null,fine:r2(fine),data:e0,serie,serie3,foto,cal:ev.map(x=>({d:x.d,n:x.n,a:r2(x.a),k:x.k,f:x.f||"",s:x.s||""})),voci:ev.filter(x=>x.d<=e0).map(x=>({d:x.d,n:x.n,a:r2(x.a),k:x.k})),fini:ends,min,grande:nx,giro:giroCfg()};}catch(e){return null;}}
  function revAnc(){if(revAnchor&&typeof revAnchor.amount==="number")return revAnchor;const h=giacHistory&&giacHistory.rev;return (h&&typeof h.amount==="number"&&h.date)?h:null;}
  var GIRO_DEF={amount:1160,day:25,from:"2027-01-25"};
  function giroCfg(){const g=budgetPlan&&budgetPlan.__giro;if(g&&typeof g.amount==="number"&&g.amount>=0)return {amount:g.amount,day:Math.min(28,Math.max(1,+g.day||25)),from:g.from||GIRO_DEF.from};return GIRO_DEF;}
  function recMigrateAffRev(){let ch=false;recurrences.forEach(r=>{if((r.sub==="affitto"||r.sub==="postepay"||r.sub==="coro")&&r.type!=="in"&&r.conto==="rev"&&r.contoDal==="2027-01-25"&&!r.affRev){r.contoDal="2026-12-29";r.affRev=1;ch=true;}});return ch;}
  function recMigrateGiro(){const g=budgetPlan&&budgetPlan.__giro;if(g&&g.amount===1140&&!g.v1160){budgetPlan=Object.assign({},budgetPlan,{__giro:Object.assign({},g,{amount:1160,v1160:1})});return true;}return false;}
  function recMigrateDays(){let ch=false;const D={netlify:{d:8},bollo_moto:{d:5,a:69.13},coro:{d:25},luce:{d:2}};
      recurrences.forEach(r=>{const x=D[r.sub];if(!x||r.dayFix||r.active===false||r.type==="in"||!r.startDate)return;r.dayFix=1;ch=true;
        const p=r.startDate.split("-");r.startDate=p[0]+"-"+p[1]+"-"+String(x.d).padStart(2,"0");if(x.a)r.amount=x.a;r.generatedUntil=recKeepHistory(r.id);});return ch;}
  function recKeepHistory(rid){const t=todayStr();const own=expenses.filter(e=>e.recurrenceId===rid);
      expenses=expenses.filter(e=>e.recurrenceId!==rid||String(e.date)<=t);
      const last=own.filter(e=>String(e.date)<=t).reduce((m,e)=>String(e.date)>m?String(e.date):m,"");return last||null;}
  function revWidget(rp){let MSJ=null;try{if(!rp||rp.oggi==null)return null;const t=todayStr(),G=giroCfg(),r2=v=>Math.round(v*100)/100,S3=rp.serie3||rp.serie,C=rp.cal||[];
      // recipienti
      let d0=null,items=[];if(G&&G.amount){const f0=parseYMD(G.from);d0=new Date(f0.getFullYear(),f0.getMonth(),G.day);if(d0<f0)d0=new Date(f0.getFullYear(),f0.getMonth()+1,G.day);const T=parseYMD(t);while(d0<T)d0=new Date(d0.getFullYear(),d0.getMonth()+1,G.day);
        const PER={monthly:12,bimonthly:6,quarterly:4,yearly:1,annual:1},by={};
        recurrences.forEach(r=>{if(!r.active||r.type==="in"||r.conto!=="rev"||r.freq==="monthly")return;const o=by[r.sub]||(by[r.sub]={k:r.sub,q:0,pays:[]});o.q+=r.sub==="assic_moto"?r.amount*12/15/12:r.amount*(PER[r.freq]||1)/12;
          for(let k=0;k<=37;k++){const dt=new Date(d0.getFullYear(),d0.getMonth()+k-1,1);occurrencesInMonth(r,dt.getFullYear(),dt.getMonth()).forEach(oc=>{if(oc.rev&&oc.date>=ymd(d0)&&!o.pays.some(p=>p.d===oc.date))o.pays.push({d:oc.date,a:oc.amount});});}});
        expenses.forEach(e=>{if(e.recLink&&isRev(e)&&e.date>=ymd(d0)){const r=recurrences.find(x=>x.id===e.recLink.r);if(r&&by[r.sub])by[r.sub].pays.push({d:e.date,a:e.amount});}});
        items=Object.values(by);items.forEach(o=>o.pays.sort((a,b)=>a.d<b.d?-1:1));if(!items.some(o=>o.k==="tari"))items.push({k:"tari",q:25,pays:[]});
        items.forEach(o=>{if(o.k==="tari")o.est=1;});MSJ=Array.from({length:24},(_,mi)=>ymd(new Date(d0.getFullYear(),d0.getMonth()+mi,G.day)));jarAlloc(items,MSJ,S3,G.day);items.forEach(o=>{o.st=o.st.map(x=>x.bal);});}
      // (v272) una busta che paga lo stesso giorno del bonifico (TARI 25/01, acqua il 25) è già uscita dal saldo di quel giorno: non va contata di nuovo
      const jr=k=>items.reduce((a,o)=>{if(!o.st)return a;const i=Math.max(0,Math.min(k,o.st.length-1)),d=MSJ?MSJ[i]:null,pd0=d&&o.pays?o.pays.filter(p=>p.d===d).reduce((x,p)=>x+p.a,0):0;return a+Math.max(0,(o.st[i]||0)-pd0);},0);
      // cuscinetto sicuro
      const h=parseYMD(t);h.setFullYear(h.getFullYear()+1);const H=ymd(h),mx=k=>Math.max(0,...C.filter(x=>x.s===k&&x.a<0&&x.d<=H).map(x=>-x.a));
      const cus=Math.max(200,Math.ceil((0.3*(mx("luce")*3+mx("gas")+mx("acqua"))+0.1*(mx("tari")||300)+50)/50)*50);
      // salvadanaio: finestra mobile di 12 mesi
      const win=(from,k)=>{const f=parseYMD(from),to=ymd(new Date(f.getFullYear()+1,f.getMonth(),f.getDate()));let lo=Infinity,last=null,end=null;for(const p of S3){if(p.d<from){last=p;continue;}if(p.d>to)break;if(last){lo=Math.min(lo,last.v);last=null;}lo=Math.min(lo,p.v);}if(last)lo=Math.min(lo,last.v);for(const p of S3){if(p.d<=to)end=p.v;else break;}return Math.max(0,Math.min(lo,(end==null?lo:end)-jr(k+11))-cus);};
      const gi=C.filter(x=>x.k==="giro").slice(0,12),vals=gi.map((x,k)=>win(x.d,k+1));for(let k=vals.length-2;k>=0;k--)vals[k]=Math.min(vals[k],vals[k+1]);
      const sal=Math.min(win(t,0),vals.length?vals[0]:Infinity),inc=vals.length?Math.max(0,vals[0]-sal):0;
      // margine: saldo più basso da oggi in poi
      let lo=null;S3.forEach(p=>{if(lo===null||p.v<lo.v)lo=p;});const le=lo?C.filter(x=>x.d===lo.d&&x.a<0).sort((a,b)=>a.a-b.a)[0]:null;
      // prossime uscite con saldo dopo
      let b=rp.oggi;const nx=[];for(const x of C){b+=x.a;if(nx.length<6)nx.push({d:x.d,n:x.n,a:r2(x.a),k:x.k,b:r2(b)});else break;}
      const g0=gi[0];let pre=null;if(g0){pre=rp.oggi;for(const x of C){if(x.d>=g0.d)break;pre+=x.a;}}
      const ser=[];for(let i=0;i<=60;i+=2){const ds=ymd(new Date(parseYMD(t).getFullYear(),parseYMD(t).getMonth(),parseYMD(t).getDate()+i));let v=rp.oggi;for(const p of S3){if(p.d<=ds)v=p.v;else break;}ser.push(r2(v));}
      // (v262) speso con Revolut nel periodo (registrato fino a oggi), quanto deve ancora uscire fino a fine periodo, salvadanaio dopo ogni bonifico, saldo ai prossimi 22
      const sv=gi.map((x,k)=>({d:x.d,v:r2(vals[k])})),fini=(rp.fini||[]).slice(0,6);let sp=null;try{const cy=currentCycle(),s0=ymd(cycleBoundsYM(cy.y,cy.m).start),V={};let tot=0,lib=0;
        const mie=expenses.filter(x=>isRev(x)&&!isIn(x)&&x.date>=s0&&x.date<=t).map(x=>{const g=bGrpOf(x.sub),gl=g.fixed||g.acc?"fisse":"libere";tot+=x.amount;if(gl==="libere")lib+=x.amount;const o=V[g.id]||(V[g.id]={n:g.label,g:gl,a:0});o.a+=x.amount;return {d:x.date,n:x.merchant||revLabel(x.sub,x.note),a:r2(x.amount),g:gl};});
        mie.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);sp={ini:s0,fine:rp.data,tot:r2(tot),lib:r2(lib),n:mie.length,arr:r2(-C.filter(x=>x.a<0&&x.d<=rp.data).reduce((a,x)=>a+x.a,0)),voci:Object.values(V).map(o=>({n:o.n,g:o.g,a:r2(o.a)})).sort((a,b)=>b.a-a.a).slice(0,10),ult:mie.slice(0,12)};}catch(e){}
      return {sal:r2(sal),inc:r2(inc),cus,mar:lo?r2(lo.v):null,marD:lo?lo.d:null,marN:le?le.n:"",nx,giro:g0?{d:g0.d,a:r2(g0.a),pre:r2(pre),dopo:r2(pre+g0.a)}:null,ser,sp,sv,fini};}catch(e){return null;}}
  var MACROS=[
      {key:"affitto",label:"Affitto",icon:"🏠",color:"#3560C4",grp:"fisse"},
      {key:"paghetta",label:"Paghetta Giulia",icon:"💳",color:"#C2508F",grp:"fisse"},
      {key:"abbonamenti",label:"Abbonamenti mensili e Claude",icon:"🔁",color:"#C7773A",grp:"fisse"},
      {key:"luce",label:"Luce",icon:"💡",color:"#B8860B",grp:"fisse"},
      {key:"telefoni",label:"Telefoni",icon:"📱",color:"#5B86D6",grp:"fisse"},
      {key:"coro",label:"Coro",icon:"🎶",color:"#6F8F5E",grp:"fisse"},
      {key:"utenze",label:"Utenze Cairoli",icon:"💡",color:"#D2862A",grp:"acc"},
      {key:"abbannuali",label:"Abbonamenti annuali",icon:"📅",color:"#B07A3A",grp:"acc"},
      {key:"assic",label:"Assicurazioni auto e moto",icon:"🛡️",color:"#7457C8",grp:"acc"},
      {key:"garage",label:"Garage",icon:"🅿️",color:"#2B8FA8",grp:"acc"},
      {key:"manut",label:"Manutenzione auto e moto",icon:"🔧",color:"#8C6E4E",grp:"acc"},
      {key:"bolli",label:"Bolli",icon:"🧾",color:"#8E9A2E",grp:"acc"},
      {key:"telepass",label:"Telepass",icon:"🛣️",color:"#3C9BC9",grp:"acc"},
      {key:"alimentari",label:"Alimentari",icon:"🥦",color:"#2F8F5B",grp:"libere"},
      {key:"sigarette",label:"Sigarette",icon:"🚬",color:"#B5544A",grp:"libere"},
      {key:"carburante",label:"Carburante auto e moto",icon:"⛽",color:"#B8862A",grp:"libere"},
      {key:"pranzi",label:"Pranzi, cene e bar",icon:"🍽️",color:"#D08A3E",grp:"libere"},
      {key:"giulia",label:"Giulia extra",icon:"🎓",color:"#A0466F",grp:"libere"},
      {key:"casa",label:"Casa e detersivi",icon:"🧼",color:"#4E9C83",grp:"libere"},
      {key:"salute",label:"Salute",icon:"💊",color:"#D46A5E",grp:"libere"},
      {key:"barbiere",label:"Barbiere e cura",icon:"💈",color:"#6A7F99",grp:"libere"},
      {key:"vacanze",label:"Vacanze",icon:"🏖️",color:"#3E9C8E",grp:"libere"},
      {key:"resto",label:"Tutto il resto",icon:"✨",color:"#8A8276",grp:"libere"}
    ];
  function jarAlloc(items,ms,S3,day){const nd=s=>{const a=s.split("-").map(Number);return new Date(a[0],a[1]-1,a[2])},ys=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
      const left=(md,until)=>{let c=0,x=nd(md);while(ys(x)<until&&c<60){c++;x=new Date(x.getFullYear(),x.getMonth()+1,day)}return Math.max(1,c)};
      const P=(S3||[]).filter(p=>p&&p.d).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
      const sAt=d=>{let v=null;for(const p of P){if(p.d<=d)v=p.v;else break}return v};
      items.forEach(o=>{o.bal=0;o.pi=0;o.st=[]});
      ms.forEach((md,mi)=>{
        items.forEach(o=>{o.paid=null;o.before=null;while(o.pi<o.pays.length&&o.pays[o.pi].d<md){if(mi>0){o.paid=o.pays[o.pi];o.before=o.bal}o.bal=Math.max(0,o.bal-o.pays[o.pi].a);o.pi++}
          o.next=o.pays[o.pi]||null;o.tg=o.next?o.next.a:(o.est?300:o.q*12);
          const want=o.next?Math.max(0,o.next.a-o.bal)/left(md,o.next.d):o.q;o.want=Math.max(0,Math.min(want,o.tg-o.bal))});
        // posto libero: saldo previsto − recipienti (con i loro pagamenti) in ogni giorno da questo bonifico in poi
        const D=[md].concat(P.filter(p=>p.d>md).map(p=>p.d)),sl=D.map(d=>{let v=sAt(d);if(v==null)return Infinity;items.forEach(o=>{let b=o.bal;for(let i=o.pi;i<o.pays.length&&o.pays[i].d<=d;i++)b=Math.max(0,b-o.pays[i].a);v-=b});return v});
        items.slice().sort((a,b)=>(a.next?a.next.d:"9999")<(b.next?b.next.d:"9999")?-1:1).forEach(o=>{if(!(o.want>0)){o.q1=0;return}const until=o.next?o.next.d:"9999";let room=Infinity;
          D.forEach((d,i)=>{if(d<until)room=Math.min(room,sl[i])});const q=Math.max(0,Math.floor(Math.min(o.want,room)*100)/100);o.q1=q;if(q>0)D.forEach((d,i)=>{if(d<until)sl[i]-=q})});
        items.forEach(o=>{o.bal+=o.q1||0;o.st.push({bal:o.bal,q:o.q1||0,next:o.next,target:o.tg,paid:o.paid,before:o.before})})});
      items.forEach(o=>{delete o.bal;delete o.pi;delete o.paid;delete o.before;delete o.next;delete o.tg;delete o.want;delete o.q1});return items}
  function recMigrateTari(){
      if(todayStr()>="2028-01-25")return false;
      if(recurrences.some(r=>r.id==="r-tari"||r.sub==="tari"))return false;
      recurrences.push({id:"r-tari",amount:300,sub:"tari",type:"out",freq:"yearly",startDate:"2028-01-25",note:"TARI rata unica (stima, da correggere con l'avviso)",merchant:"Comune di Massa",active:true,generatedUntil:null,conto:"rev",contoDal:"2028-01-25",contoV:1});
      return true;
    }
  function recSkip(r,ds){return Array.isArray(r.skip)&&r.skip.includes(ds);}
  function recMigrateBollo27(){
      // (v284) esenzione bollo auto nel 2027 (Danilo, 02/01/2027): la ricorrente riparte dal 2028 (19/08/2028); gli addebiti passati restano
      if(todayStr()>="2027-12-31")return false;let ch=false;
      recurrences.forEach(r=>{if(r.sub==="bollo_auto"&&r.active!==false&&!r.b27&&r.startDate&&r.startDate<"2028-01-01"){r.startDate="2028-"+r.startDate.slice(5);r.b27=1;ch=true;}});
      return ch;
    }
  function fixLuce0102(){let ch=false;expenses.forEach(e=>{if(e&&e.date==="2027-01-02"&&e.sub==="luce"&&e.recurrenceId&&Math.abs(e.amount-52)<0.005){e.amount=52.13;ch=true;}});return ch;}
  expenses = DATA.expenses; recurrences = DATA.recurrences; budgetPlan = DATA.budgetPlan || {};
  cycleStart = DATA.cycleStart || 23; giacAnchor = DATA.giacAnchor; revAnchor = DATA.revAnchor || null; giacHistory = DATA.giacHistory || {};
  processRecurrences();
  try { dEnsureGiacHistory(); } catch (e) {}
  return widgetPayload();
}
