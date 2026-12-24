"use strict";
/* ---------- most do Androida (w przeglądarce działa zastępczo) ---------- */
const N = window.Native || null;
let glosStan = N ? 0 : 1;             // 0 ładuje się, 1 działa, 2 brak hiszpańskiego
const mow = (t, wolno) => { const x=glowna(t); if(N) N.speak(x, wolno?0.6:S.tempo); else window.__mow=x; };
const jestMik = () => N ? N.canListen() : !!window.__mik;
window.onGlos = s => { glosStan=s; if(ekran==="start") start(); };

/* ---------- zapis postępu ---------- */
const PUSTY = {v:1, l:{}, egz:{}, srs:{}, dni:[], tempo:0.9, moje:[]};
let S = (()=>{ try{ const t=N?N.load():localStorage.getItem("pap"); return Object.assign(JSON.parse(JSON.stringify(PUSTY)), t?JSON.parse(t):{}); }catch(e){ return JSON.parse(JSON.stringify(PUSTY)); } })();
const zapisz = () => { const t=JSON.stringify(S); try{ N?N.save(t):localStorage.setItem("pap",t); }catch(e){} };
const st = id => S.l[id] || (S.l[id]={zas:0,slo:0,wym:0,cwi:0,test:0,best:0,bledy:[]});
const BAZA = LEKCJE.length; // lekcje wbudowane; dodane przez Ciebie idą za nimi
let WSZ, poId;
function odswiez(){ LEKCJE.length=BAZA; LEKCJE.push(...S.moje); WSZ=[...LEKCJE,DODATEK]; poId=Object.fromEntries(WSZ.map(l=>[l.id,l])); }
odswiez();
const PROG = 80, PROG_SKROT = 90;

const dzis = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const nrDnia = s => { const [y,m,d]=s.split("-").map(Number); return Math.round(Date.UTC(y,m-1,d)/864e5); };
function seria(){ let n=0, t=nrDnia(dzis()); const z=new Set(S.dni.map(nrDnia)); if(!z.has(t)) t--; while(z.has(t)){n++;t--;} return n; }

/* egzamin po każdych 5 lekcjach */
const ileEgz = () => Math.floor(LEKCJE.length/5);
const egzZal = k => !!(S.egz[k]&&S.egz[k].ok);
function otwarta(i){ // i: indeks lekcji
  if(i===0) return true;
  if(!st(LEKCJE[i-1].id).test) return false;
  return i%5===0 ? egzZal(i/5) : true;
}
const egzOtw = k => LEKCJE.slice((k-1)*5,k*5).every(l=>st(l.id).test) && (k===1||egzZal(k-1));
const lekOtw = l => l===DODATEK || otwarta(LEKCJE.indexOf(l));

/* ---------- narzędzia ---------- */
const $ = s => document.querySelector(s), app = $("#app");
const h = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const mieszaj = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const losuj = (a,n) => mieszaj(a).slice(0,n);
const odm = (n,a,b,c) => n===1?a:(n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?b:c);
const IK = {
 glos:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
 mik:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 zamek:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', plus:'<path d="M12 5v14M5 12h14"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>', wstecz:'<path d="M15 5l-7 7 7 7"/>', dalej:'<path d="M9 5l7 7-7 7"/>'};
const ik = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`;
const bGlos = (t,k="") => `<button class="gl2 ${k}" data-a="mow" data-t="${h(glowna(t))}" aria-label="Posłuchaj">${ik("glos")}</button>`;
const bWolno = t => `<button class="wolno" data-a="wolno" data-t="${h(glowna(t))}">${ik("glos")}Posłuchaj wolniej</button>`;

/* ---------- mozaika z Explanady: układa się z każdą zaliczoną lekcją ---------- */
function fala(ile, z){
  const W=560,H=150,kol=["var(--czerw)","var(--kosc)","var(--grafit)"]; let p="";
  const linia=y=>{let d="";for(let x=0;x<=W;x+=10)d+=(x?"L":"M")+x+" "+(y+13*Math.sin(x/38)).toFixed(1);return d;};
  const rev=y=>{let d="";for(let x=W;x>=0;x-=10)d+="L"+x+" "+(y+13*Math.sin(x/38)).toFixed(1);return d;};
  for(let i=-1,y=-20;y<H+20;y+=22,i++) p+=`<path d="${linia(y)}${rev(y+22.4)}Z" fill="${kol[(i+3)%3]}"/>`;
  let s=""; for(let y=-20;y<H+20;y+=11) s+=linia(y); for(let x=0;x<=W;x+=11) s+=`M${x} 0V${H}`;
  const w=W*ile/z;
  return `<svg class="fala" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Ułożone ${ile} z ${z} części mozaiki"><defs><clipPath id="k"><rect width="${w}" height="${H}"/></clipPath></defs>
  <rect width="${W}" height="${H}" fill="var(--pole)"/><g opacity=".16">${p}</g><g clip-path="url(#k)">${p}</g><path d="${s}" fill="none" stroke="var(--tlo)" stroke-width="1" opacity=".55"/></svg>`;
}

/* ---------- ekran startowy ---------- */
let ekran="start", biezaca=null;
const ETAPY = [["zas","Zasada"],["slo","Słówka"],["wym","Wymowa"],["cwi","Ćwiczenia"],["test","Test"]];
const etapNast = l => { const s=st(l.id); for(const [k] of ETAPY) if(!s[k]||(k==="wym"&&s.wym===-1&&s.cwi)) return k; return null; };
function nastepny(){
  for(let i=0;i<LEKCJE.length;i++){
    if(i&&i%5===0&&!egzZal(i/5)) return {egz:i/5};
    if(!st(LEKCJE[i].id).test) return {l:LEKCJE[i],i};
  }
  return LEKCJE.length%5||egzZal(ileEgz())?null:{egz:ileEgz()};
}
const doPowt = () => { const d=nrDnia(dzis()); return Object.keys(S.srs).filter(k=>S.srs[k].d<=d&&zRef(k)); };

function start(){
  ekran="start"; biezaca=null;
  const zal=LEKCJE.filter(l=>st(l.id).test).length, n=nastepny(), p=doPowt().length, s=seria();
  let o=fala(zal,LEKCJE.length)+`<main class="start"><h1>Paso a Paso</h1><p class="stan c">Zaliczone lekcje: ${zal} z ${LEKCJE.length}${s>1?`. Uczysz się ${s} dni z rzędu.`:"."}</p>`;
  if(glosStan===2) o+=`<div class="uwg"><p>Telefon nie ma hiszpańskiego głosu, więc nie usłyszysz wymowy.</p><button class="ln" data-a="instGlos">Pobierz głos hiszpański</button></div>`;
  if(n&&n.l){ const e=etapNast(n.l), t=Object.fromEntries(ETAPY)[e];
    o+=`<div class="nast"><h2>${h(n.l.t)}</h2><p class="c">Lekcja ${n.i+1}, teraz: ${t.toLowerCase()}</p></div><button class="gl" data-a="etap" data-l="${n.l.id}" data-e="${e}">${zal||st(n.l.id).zas?"Ucz się dalej":"Zacznij naukę"}</button>`;
  } else if(n){ o+=`<div class="nast"><h2>Egzamin ${n.egz}</h2><p class="c">Sprawdza lekcje ${n.egz*5-4} do ${n.egz*5}</p></div><button class="gl" data-a="egz" data-k="${n.egz}">Zacznij egzamin</button>`;
  } else o+=`<div class="nast"><h2>Wszystko zaliczone</h2><p class="c">Dodaj materiał z nowych lekcji albo wracaj do powtórek.</p></div>`;
  if(p) o+=`<button class="pas" data-a="powt"><span><b>Powtórka</b><span class="c">${p} ${odm(p,"rzecz","rzeczy","rzeczy")} do odświeżenia</span></span>${ik("dalej")}</button>`;
  if(!S.moje.length) o+=`<p class="c" style="margin-top:20px">Lekcje startowe pokazują, jak działa apka. Resztę programu tworzysz z własnych notatek.</p>`;
  o+=`<ol class="lista">`;
  LEKCJE.forEach((l,i)=>{
    const q=st(l.id),ot=otwarta(i);
    o+=`<li><button class="wiersz ${q.test?"zal":ot?"":"zamk"}" data-a="lekcja" data-l="${l.id}"><span class="nr">${i+1}</span><span class="tx"><b>${h(l.t)}</b><small>${h(l.o)}</small></span>${q.test?ik("ok"):ot?ik("dalej"):ik("zamek")}</button></li>`;
    if(i%5===4){const k=(i+1)/5,z=egzZal(k),e=egzOtw(k);
      o+=`<li><button class="wiersz egz ${z?"zal":e?"":"zamk"}" data-a="egz" data-k="${k}"><span class="nr"></span><span class="tx"><b>Egzamin ${k}</b><small>${z?`Zdany na ${S.egz[k].best}%`:`Lekcje ${i-3} do ${i+1}`}</small></span>${z?ik("ok"):e?ik("dalej"):ik("zamek")}</button></li>`;}
  });
  const q=st(DODATEK.id);
  o+=`<li><button class="wiersz ${q.test?"zal":""}" data-a="lekcja" data-l="navidad"><span class="nr"></span><span class="tx"><b>${h(DODATEK.t)}</b><small>${h(DODATEK.o)}</small></span>${q.test?ik("ok"):ik("dalej")}</button></li></ol>
  <button class="pas" data-a="dodaj" style="margin-top:22px"><span><b>Dodaj materiał</b><span class="c">Nowe słówka i zdania dołączą na koniec programu</span></span>${ik("plus")}</button>
  <div class="stopka"><button class="ln" data-a="slownik">Moje słówka</button><button class="ln" data-a="ust">Ustawienia</button></div></main>`;
  app.innerHTML=o;
}

/* ---------- ekran lekcji ---------- */
function lekcja(id){
  const l=poId[id]; if(!lekOtw(l)){ const i=LEKCJE.indexOf(l);
    const e=i%5===0&&st(LEKCJE[i-1].id).test; return arkusz("Ta lekcja jest jeszcze zamknięta",e?`Najpierw zdaj egzamin ${i/5}.`:`Otworzy się, gdy zdasz test z lekcji ${i}.`,[["Rozumiem","zamknij",1]]); }
  ekran="lekcja"; biezaca=id; const s=st(id);
  const opis={zas:"Krótkie wyjaśnienie z tabelą",slo:`${l.w.length} słówek, po 5 naraz`,wym:s.wym===-1?"Odłożona. Zrób ją przed testem.":"Mówisz do telefonu, a on sprawdza",cwi:"Luki, układanie zdań"+(l.f.length?", poprawianie błędów":""),test:s.test?`Zdany na ${s.best}%`:`Potrzebujesz ${PROG}%${s.best?`. Ostatnio najlepiej: ${s.best}%`:""}`};
  let o=`<div class="gora"><button data-a="dom" aria-label="Wróć">${ik("wstecz")}</button></div><main class="str"><h1>${h(l.t)}</h1><p class="c">${h(l.o)}. ${l.z?h(l.z)+".":""}</p><ol class="etapy">`;
  ETAPY.forEach(([k,n])=>{ const z=s[k]===1,ot=etapOtw(id,k);
    o+=`<li><button class="wiersz ${z?"zal":ot?"":"zamk"}" data-a="etap" data-l="${id}" data-e="${k}"><span class="tx"><b>${n}</b><small>${opis[k]}</small></span>${z?ik("ok"):ot?ik("dalej"):ik("zamek")}</button></li>`; });
  o+=`</ol>`;
  if(s.bledy.length) o+=`<div class="uwg"><p>Przed kolejnym podejściem przećwicz to, co poszło źle w teście (${s.bledy.length}).</p></div><button class="gl" data-a="bledy" data-l="${id}">Przećwicz błędy</button>`;
  else { const e=etapNast(l); if(e) o+=`<button class="gl" data-a="etap" data-l="${id}" data-e="${e}">${Object.fromEntries(ETAPY)[e]}: zacznij</button>`; }
  if(!s.test&&!s.skrot&&!s.slo) o+=`<button class="ln" data-a="skrot" data-l="${id}">Znam to już, chcę od razu test (${PROG_SKROT}%)</button>`;
  if(l.moja) o+=`<div class="stopka">${l.src?`<button class="ln" data-a="popraw" data-l="${id}">Popraw materiał</button>`:""}<button class="ln" data-a="usun" data-l="${id}">Usuń lekcję</button></div>`;
  app.innerHTML=o+`</main>`; scrollTo(0,0);
}
function etapOtw(id,k){
  const s=st(id); if(s.test) return true;
  if(k==="zas") return true;
  if(k==="slo") return !!s.zas;
  if(k==="wym") return !!s.slo;
  if(k==="cwi") return !!s.wym;
  return s.wym===1&&!!s.cwi&&!s.bledy.length;
}
function etap(id,k){
  const l=poId[id],s=st(id);
  if(k!=="zas"&&!etapOtw(id,k)){
    if(k==="test"&&s.bledy.length) return arkusz("Najpierw błędy z testu","Przećwicz to, co ostatnio poszło źle. Potem test się otworzy.",[["Przećwicz błędy","bledy",1,{l:id}],["Wróć","zamknij"]]);
    if(k==="test"&&s.wym===-1&&s.cwi) return arkusz("Została wymowa","Odłożyłeś ją na później. Zrób ją, a test się otworzy.",[["Zrób wymowę","etap",1,{l:id,e:"wym"}],["Wróć","zamknij"]]);
    return arkusz("Ten etap jest zamknięty","Etapy idą po kolei. Skończ najpierw poprzedni.",[["Rozumiem","zamknij",1]]);
  }
  ({zas:zasada,slo:slowka,wym:wymowaS,cwi:cwiczenia,test:testL})[k](l);
}

/* ---------- 1. zasada ---------- */
const tabela = t => `<div class="tabw"><table><tr>${t[0].map(x=>`<th>${h(x)}</th>`).join("")}</tr>${t.slice(1).map(r=>`<tr>${r.map(x=>`<td>${h(x)}</td>`).join("")}</tr>`).join("")}</table></div>`;
function zasada(l){
  ekran="zasada"; biezaca=l.id;
  app.innerHTML=`<div class="gora"><button data-a="lekcja" data-l="${l.id}" aria-label="Wróć">${ik("wstecz")}</button></div><main class="str zas"><h1 style="margin-bottom:18px">${h(l.t)}</h1>${l.g.map(b=>b.tab?tabela(b.tab):`<p>${h(b.t)}</p>`).join("")}
  <h3 style="margin:8px 0 0">Przykłady</h3><ul class="bl">${(l.s.length?l.s:l.w).slice(0,3).map(x=>`<li><div><b>${h(glowna(x[0]))}</b><span class="c">${h(x[1])}</span></div>${bGlos(x[0])}</li>`).join("")}</ul>
  <button class="gl" data-a="zasOk" data-l="${l.id}">Rozumiem, dalej słówka</button></main>`; scrollTo(0,0);
}

/* ---------- pytania ---------- */
// odnośnik do materiału: "lekcja:rodzaj:numer"
const ref = (l,k,i) => `${l.id}:${k}:${i}`;
const zRef = r => { const [a,k,i]=r.split(":"); const l=poId[a]; const m=l&&l[k]&&l[k][+i]; return m?{l,k,i:+i,m}:null; };
const wszystkie = (l,k) => l[k].map((_,i)=>ref(l,k,i));
function inne(l,pole,dobre,n){ // złe odpowiedzi z tej samej lekcji, w razie potrzeby z innych
  const bez=x=>x!==dobre; const a=mieszaj(l.w.map(x=>pole?x[1]:glowna(x[0])).filter(bez));
  if(a.length<n) a.push(...mieszaj(LEKCJE[1].w.map(x=>pole?x[1]:glowna(x[0]))).filter(bez));
  return [...new Set(a)].slice(0,n);
}
function pytanie(r,tryb){
  const {l,k,m}=zRef(r);
  if(k==="w"){
    let t=tryb||losuj(["espl","ples","audio","pisz"],1)[0];
    if(t==="audio"&&glosStan!==1) t="espl";
    if(t==="espl") return {r,typ:"wybor",pol:"Co to znaczy?",pyt:glowna(m[0]),mowPyt:m[0],opcje:mieszaj([m[1],...inne(l,1,m[1],3)]),ans:m[1],es:m[0],pl:m[1]};
    if(t==="ples") return {r,typ:"wybor",pol:"Jak to powiesz po hiszpańsku?",pyt:m[1],opcje:mieszaj([glowna(m[0]),...inne(l,0,glowna(m[0]),3)]),ans:glowna(m[0]),es:m[0],pl:m[1]};
    if(t==="audio") return {r,typ:"wybor",pol:"Posłuchaj i wybierz znaczenie",audio:m[0],opcje:mieszaj([m[1],...inne(l,1,m[1],3)]),ans:m[1],es:m[0],pl:m[1]};
    return {r,typ:"pisz",pol:"Napisz po hiszpańsku",pyt:m[1],es:m[0],pl:m[1]};
  }
  if(k==="s"){
    let t=tryb||"uloz"; if(t==="dykt"&&glosStan!==1) t="pisz";
    if(t==="dykt") return {r,typ:"pisz",pol:"Napisz, co słyszysz",audio:m[0],es:glowna(m[0]),pl:m[1]};
    if(t==="pisz") return {r,typ:"pisz",pol:"Napisz po hiszpańsku",pyt:m[1],es:m[0],pl:m[1]};
    const cz=x=>x.replace(/[¿?¡!.,]/g,""); const sl=glowna(m[0]).split(/\s+/).map(cz);
    const wlasne=/^(Hiszpania|El Barrio)/; if(!wlasne.test(m[0])) sl[0]=sl[0][0].toLowerCase()+sl[0].slice(1);
    const ma=new Set(sl.map(x=>x.toLowerCase()));
    const obce=[...new Set(l.s.flatMap(x=>glowna(x[0]).split(/\s+/)).map(x=>cz(x).toLowerCase()))].filter(x=>x&&!ma.has(x));
    return {r,typ:"uloz",pol:"Ułóż zdanie",pyt:m[1],es:m[0],pl:m[1],kaf:mieszaj([...sl,...losuj(obce,2)])};
  }
  if(k==="d") return {r,typ:"wybor",pol:"Uzupełnij lukę",luka:m[0],podp:m[4],opcje:mieszaj([m[1],...m[2]]),ans:m[1],es:/^(Litera|ll|j|ñ|qu|W słowie|\d)/.test(m[0])?null:m[0].replace("___",m[1]),dl:m[3]};
  return {r,typ:"pisz",pol:"To zdanie ma błąd. Popraw je.",wzor:m[0],scisle:1,es:m[1],dl:m[2]};
}

/* ---------- powtórki (pudełka Leitnera) ---------- */
const ODST=[0,1,3,7,16,35];
function srs(r,ok){ const t=nrDnia(dzis()), x=S.srs[r]||{b:0,d:t}; x.b=ok?Math.min(5,x.b+1):0; x.d=t+(ok?ODST[x.b]:0); S.srs[r]=x; }
const dzienNauki = () => { const d=dzis(); if(!S.dni.includes(d)){S.dni.push(d); S.dni=S.dni.slice(-400);} };

/* ---------- sesja ---------- */
let Q=null; // {pyt:[], i, tryb, bledy:Set, koniec, wroc}
function sesja(o){ Q=Object.assign({i:0,dobre:0,bledy:[],poprawki:true,tytul:""},o); Q.wszystkich=Q.pyt.length; ekran="sesja"; pokaz(); }
function pasek(){ const p=Q.i/Q.pyt.length*100;
  return `<div class="gora"><button data-a="przerwij" aria-label="Przerwij">${ik("x")}</button><div class="post" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div></div>`; }
function pokaz(){
  const q=Q.pyt[Q.i]; if(!q) return Q.koniec();
  Q.stan=null; Q.ul=[]; Q.prob=0;
  if(q.typ==="karta"){
    const m=zRef(q.r).m;
    app.innerHTML=pasek()+`<main class="ses"><div class="kar"><p class="pol">Nowe słowo</p><div class="pyt" lang="es">${h(glowna(m[0]))}</div><div class="wym">${h(wymowa(m[0]))}</div><div class="zn2">${h(m[1])}</div>
    ${warianty(m[0]).length>1?`<p class="uw">Także: ${h(warianty(m[0]).slice(1).join(", "))}</p>`:""}${m[2]?`<p class="uw">${h(m[2])}</p>`:""}</div>
    <div class="dol">${bGlos(m[0],"duzy")}<button class="gl" data-a="dalej">Dalej</button></div></main>`;
    mow(m[0]); return;
  }
  if(q.typ==="mow") return pokazMow(q);
  let o=pasek()+`<main class="ses"><p class="pol">${h(q.pol)}</p>`;
  if(q.audio) o+=bGlos(q.audio,"duzy")+(q.typ==="pisz"?`<div>${bWolno(q.audio)}</div>`:"");
  else if(q.luka) o+=`<div class="pyt" style="margin-bottom:24px">${h(q.luka).replace("___",'<span class="luka">&nbsp;</span>')}</div>${q.podp?`<p class="c" style="margin:-12px 0 20px">${h(q.podp)}</p>`:""}`;
  else if(q.wzor) o+=`<div class="pyt" lang="es" style="margin-bottom:18px">${h(q.wzor)}</div>`;
  else o+=`<div class="rz"><div><div class="pyt">${h(q.pyt)}</div></div>${q.mowPyt?bGlos(q.mowPyt):""}</div>`;
  if(q.typ==="wybor") o+=`<div class="odp">${q.opcje.map((x,i)=>`<button data-a="wyb" data-i="${i}">${h(x)}</button>`).join("")}</div><div id="wer"></div>`;
  if(q.typ==="pisz") o+=`<textarea id="pole" rows="${q.scisle?3:2}" lang="es" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Twoja odpowiedź">${q.wzor?h(q.wzor):""}</textarea><div class="zn">${[..."áéíóúñü¿"].map(z=>`<button data-a="znak" data-z="${z}">${z}</button>`).join("")}</div><div class="dol" id="wer"><button class="gl" data-a="spr">Sprawdź</button><button class="dr" data-a="nieWiem">Nie wiem</button></div>`;
  if(q.typ==="uloz") o+=`<div class="ukl" id="ukl"></div><div class="kaf" id="kaf">${q.kaf.map((x,i)=>`<button data-a="kaf" data-i="${i}">${h(x)}</button>`).join("")}</div><div class="dol" id="wer"><button class="gl" data-a="spr" disabled>Sprawdź</button></div>`;
  app.innerHTML=o+"</main>"; scrollTo(0,0);
  if(q.audio) mow(q.audio); else if(q.mowPyt) mow(q.mowPyt);
}
function rozstrzygnij(ok,uwaga){
  const q=Q.pyt[Q.i]; if(Q.stan) return; Q.stan=ok?"ok":"zle";
  if(!q.bis){ if(ok) Q.dobre++; else if(!Q.bledy.includes(q.r)) Q.bledy.push(q.r); srs(q.r,ok); }
  if(!ok&&Q.poprawki){ const [,k]=q.r.split(":"); const n=Object.assign(k==="w"?pytanie(q.r):{...q},{bis:1}); if(n.opcje) n.opcje=mieszaj(n.opcje); if(n.kaf) n.kaf=mieszaj(n.kaf); Q.pyt.splice(Math.min(Q.pyt.length,Q.i+4),0,n); }
  const pokazOdp=q.es&&(!ok||uwaga||q.typ!=="wybor"||q.audio||q.luka);
  let o=`<div class="wer ${ok?"":"z"}" role="status"><h3>${ok?"Dobrze":"Jeszcze nie"}</h3>`;
  if(pokazOdp) o+=`<p><b lang="es">${h(q.trafiony||glowna(q.es))}</b>${q.pl?`<br><span>${h(q.pl)}</span>`:""}</p>`;
  if(uwaga) o+=`<p>${h(uwaga)}</p>`;
  if(q.dl) o+=`<p>${h(q.dl)}</p>`;
  o+=`<button class="gl" data-a="dalej">Dalej</button></div>`;
  const w=$("#wer"); w.className="dol"; w.innerHTML=o; const z=$("#wer .wer"); z.scrollIntoView({block:"end"});
  if($("#pole")){$("#pole").readOnly=true;$("#pole").blur();}
  const zn=$(".zn"); if(zn) zn.remove();
  if(q.es) mow(q.trafiony||q.es);
}
function sprawdz(){
  const q=Q.pyt[Q.i];
  if(q.typ==="pisz"){ const w=$("#pole").value; if(!w.trim()) return $("#pole").focus(); const r=ocenTekst(w,q.es,q.scisle); q.trafiony=r.trafiony; rozstrzygnij(r.ok,r.uwaga); }
  else { const r=ocenTekst(Q.ul.map(i=>q.kaf[i]).join(" "),q.es); q.trafiony=r.trafiony; rozstrzygnij(r.ok); }
}
function rysujUklad(){ const q=Q.pyt[Q.i];
  $("#ukl").innerHTML=Q.ul.map((i,n)=>`<button data-a="cofnij" data-n="${n}">${h(q.kaf[i])}</button>`).join("");
  document.querySelectorAll("#kaf button").forEach((b,i)=>b.classList.toggle("uz",Q.ul.includes(i)));
  $("[data-a=spr]").disabled=!Q.ul.length; }

/* ---------- 2. słówka: po 5, potem sprawdzian ze wszystkich ---------- */
function slowka(l){
  // po niezdanym sprawdzianie wracają same słowa z błędami
  const s=st(l.id), all=wszystkie(l,"w"), zle=(s.sloB||[]).filter(zRef), ucz=zle.length?zle:all, pyt=[];
  for(let i=0;i<ucz.length;i+=5){
    let g=ucz.slice(i,i+5); if(ucz.length-i-5<=2&&ucz.length-i>5){g=ucz.slice(i);i=ucz.length;}
    g.forEach(r=>pyt.push({r,typ:"karta"}));
    mieszaj(g).forEach(r=>pyt.push(pytanie(r,"espl"))); mieszaj(g).forEach(r=>pyt.push(pytanie(r,"ples")));
  }
  sesja({pyt,wroc:l.id,koniec:()=>{
    const spr=losuj(all,Math.min(12,all.length)).map((r,i)=>pytanie(r,i%3===0?"audio":"pisz"));
    ekranMiedzy("Sprawdzian słówek",`Teraz ${spr.length} słówek z całej lekcji, większość piszesz z pamięci. Potrzebujesz ${PROG}%.`,()=>sesja({pyt:spr,poprawki:false,wroc:l.id,koniec:()=>{
      const p=proc(); if(p>=PROG){ s.slo=1; s.sloB=[]; } else s.sloB=[...Q.bledy]; zakoncz(p>=PROG,p,"Słówka umiesz. Teraz wymowa.",`Potrzebujesz ${PROG}%. Powtórz słowa z błędami i podejdź do sprawdzianu jeszcze raz.`,l.id,p>=PROG?"wym":"slo");
    }}));
  }});
}
const proc = () => !Q.wszystkich?100:Math.round(100*Q.dobre/Q.wszystkich);
let miedzy=null;
function ekranMiedzy(t,o,f){ miedzy=f; ekran="miedzy"; app.innerHTML=`<main class="ses"><div class="kar"><h1>${h(t)}</h1><p style="margin-top:14px;font-size:19px">${h(o)}</p></div><div class="dol"><button class="gl" data-a="miedzy">Zaczynam</button></div></main>`; }

/* ---------- 3. wymowa ---------- */
function wymowaS(l){
  const pyt=[...losuj(wszystkie(l,"w"),4),...losuj(wszystkie(l,"s"),Math.min(5,l.s.length))].map(r=>({r,typ:"mow"}));
  sesja({pyt,wroc:l.id,mowa:1,sam:!jestMik(),koniec:()=>{ const p=proc(),ok=p>=70,s=st(l.id); if(ok) s.wym=1; const n=etapNast(l);
    zakoncz(ok,p,"Wymowa zaliczona.","Potrzebujesz 70%. Posłuchaj trudnych słów i spróbuj jeszcze raz.",l.id,ok?n:"wym"); }});
}
function pokazMow(q){
  const m=zRef(q.r).m;
  app.innerHTML=pasek()+`<main class="ses"><p class="pol">${Q.sam?"Posłuchaj i powtórz na głos":"Posłuchaj i powiedz to samo"}</p>
  <div class="rz"><div><div class="pyt" lang="es" id="cel">${h(glowna(m[0]))}</div><div class="wym">${h(wymowa(m[0]))}</div><p style="margin-top:8px">${h(m[1])}</p></div>${bGlos(m[0])}</div>${bWolno(m[0])}
  <div class="dol srd" id="wer">${Q.sam?`<p class="c">Oceń się uczciwie: porównaj swój głos z nagraniem.</p><button class="gl" data-a="samOk">Brzmi tak samo</button><button class="dr" data-a="samNie">Jeszcze nie</button>`
   :`<p id="mst" class="c" role="status">Dotknij mikrofonu i mów</p><button class="mik" data-a="mik" aria-label="Mów">${ik("mik")}</button><button class="ln" data-a="odloz">Teraz nie mogę mówić</button>`}</div></main>`;
  scrollTo(0,0); mow(m[0]);
}
let slucham=false;
function mikrofon(){
  if(slucham){ if(N) N.stopListen(); return; }
  slucham=true; $(".mik").classList.add("slu"); $("#mst").textContent="Słucham...";
  if(N) N.listen(); else setTimeout(()=>window.onMowa("ok",JSON.stringify(window.__mik(glowna(zRef(Q.pyt[Q.i].r).m[0])))),50);
}
window.onMowa=(typ,dane)=>{
  if(!Q||!Q.mowa||ekran!=="sesja") {slucham=false;return;}
  const q=Q.pyt[Q.i], ms=$("#mst"), mb=$(".mik"); slucham=false; if(!ms||!mb) return; mb.classList.remove("slu");
  if(typ==="blad"){
    const k=+dane;
    if(k===9){ ms.textContent="Apka nie ma zgody na mikrofon."; return arkusz("Potrzebny mikrofon","Zezwól na mikrofon w ustawieniach apki. Możesz też oceniać się samodzielnie.",[["Otwórz ustawienia","ustApp",1],["Będę oceniać się sam","trybSam"]]); }
    if(k===1||k===2||k===4) ms.textContent="Rozpoznawanie mowy potrzebuje internetu. Sprawdź połączenie.";
    else if(k===12||k===13) return arkusz("Brak hiszpańskiego w rozpoznawaniu mowy","Pobierz hiszpański w ustawieniach rozpoznawania mowy Google albo oceniaj się samodzielnie.",[["Będę oceniać się sam","trybSam",1],["Wróć","zamknij"]]);
    else ms.textContent="Nic nie usłyszałem. Dotknij i powiedz jeszcze raz.";
    return;
  }
  const m=zRef(q.r).m, r=ocenMowe(m[0],JSON.parse(dane)); Q.prob++;
  $("#cel").innerHTML=r.slowa.map((x,i)=>`<span class="${r.traf[i]?"tr":"pd"}">${h(x)}</span>`).join(" ");
  if(r.ok||Q.prob>=3){
    if(r.ok) Q.dobre++; else Q.bledy.push(q.r);
    $("#wer").classList.remove("srd");
    $("#wer").innerHTML=`<div class="wer ${r.ok?"":"z"}" role="status"><h3>${r.ok?"Zrozumiałem Cię":"To jeszcze poćwicz"}</h3><p>Usłyszałem: ${h(r.slyszane)}</p><button class="gl" data-a="dalej">Dalej</button></div>`;
  } else ms.innerHTML=`Usłyszałem: ${h(r.slyszane)}. Podkreślone słowa powiedz wyraźniej.`;
};

/* ---------- 4. ćwiczenia ---------- */
function cwiczenia(l){
  const s=losuj(wszystkie(l,"s"),7), pyt=[...mieszaj(wszystkie(l,"d")).map(r=>pytanie(r)),...s.slice(0,4).map(r=>pytanie(r,"uloz")),...s.slice(4,6).map(r=>pytanie(r,"dykt")),...s.slice(6).map(r=>pytanie(r,"pisz")),...wszystkie(l,"f").map(r=>pytanie(r))];
  if(pyt.length<8) pyt.push(...losuj(wszystkie(l,"w"),10-pyt.length).map((r,i)=>pytanie(r,i%2?"audio":"pisz"))); // lekcja z samych słówek
  sesja({pyt,wroc:l.id,koniec:()=>{ st(l.id).cwi=1; const p=proc(),n=etapNast(l); zakoncz(true,p,n==="wym"?"Ćwiczenia zrobione. Przed testem została odłożona wymowa.":"Ćwiczenia zrobione. Możesz zdawać test.","",l.id,n||"test","Dobrze za pierwszym razem"); }});
}

/* ---------- 5. test, skrót, egzamin, powtórka ---------- */
function stareRefy(l,n){ const i=l===DODATEK?-1:LEKCJE.indexOf(l); if(i<1) return [];
  const w=LEKCJE.slice(0,i).flatMap(x=>[...wszystkie(x,"w"),...wszystkie(x,"d")]);
  return mieszaj(w).sort((a,b)=>((S.srs[a]||{b:3}).b)-((S.srs[b]||{b:3}).b)).slice(0,n*4).sort(()=>Math.random()-.5).slice(0,n); }
const testPyt=(r,i)=>{const k=r.split(":")[1]; return k==="w"?pytanie(r,["pisz","audio","ples"][i%3]):k==="s"?pytanie(r,["uloz","dykt","pisz"][i%3]):pytanie(r);};
function zestaw(l,a,b,c,d){ return [...losuj(wszystkie(l,"w"),a).map(testPyt),...losuj(wszystkie(l,"d"),b).map(testPyt),...losuj(wszystkie(l,"s"),c).map(testPyt),...losuj(wszystkie(l,"f"),d).map(testPyt)]; }
function testL(l,skrot){
  const s=st(l.id), prog=skrot?PROG_SKROT:PROG, st3=stareRefy(l,3);
  const pyt=mieszaj([...zestaw(l,skrot?7:5,skrot?5:4,skrot?4:3,2),...st3.map(testPyt)]);
  ekranMiedzy(skrot?"Test bez nauki":"Test",`${pyt.length} pytań bez poprawek${st3.length?`, w tym ${st3.length} z wcześniejszych lekcji`:""}. Potrzebujesz ${prog}%.`+(skrot?" Masz jedno podejście, potem lekcja idzie normalnym trybem.":""),()=>sesja({pyt,poprawki:false,test:1,wroc:l.id,koniec:()=>{
    const p=proc(),ok=p>=prog; if(skrot) s.skrot=1; if(!skrot||ok) s.best=Math.max(s.best,p);
    if(ok){ s.test=1; s.zas=1; s.slo=1; s.cwi=1; s.bledy=[]; if(!skrot) s.wym=1; else dodajSrs(l); }
    else if(!skrot&&!s.test) s.bledy=[...Q.bledy];
    const i=LEKCJE.indexOf(l), nx=nastepny();
    let msg="Test zdany."; if(ok&&i>=0) msg+= nx&&nx.egz?` Otworzył się egzamin ${nx.egz}.`: nx&&nx.l?` Następna lekcja: ${nx.l.t}.`:"";
    zakoncz(ok,p,msg,skrot?"Zabrakło trochę. Przejdź lekcję krok po kroku.":`Potrzebujesz ${prog}%. Przećwicz błędy, a potem test otworzy się znowu.`,l.id,ok?"start":skrot?"zas":s.bledy.length?"bledy":"test");
  }}));
}
function dodajSrs(l){ const t=nrDnia(dzis()); wszystkie(l,"w").forEach((r,i)=>{ if(!S.srs[r]) S.srs[r]={b:2,d:t+2+i%5}; }); }
function cwiczBledy(id){
  const s=st(id); if(!s.bledy.length) return lekcja(id);
  sesja({pyt:s.bledy.filter(zRef).map(r=>pytanie(r)),wroc:id,koniec:()=>{ s.bledy=[]; zakoncz(true,proc(),"Błędy przećwiczone. Test znowu otwarty.","",id,"test","Dobrze za pierwszym razem"); }});
}
function egzamin(k){
  if(!egzOtw(k)&&!egzZal(k)) return arkusz(`Egzamin ${k} jest zamknięty`,`Zalicz najpierw lekcje ${k*5-4} do ${k*5}.`,[["Rozumiem","zamknij",1]]);
  const pyt=mieszaj(LEKCJE.slice(k*5-5,k*5).flatMap((l,i)=>{const o=zestaw(l,l.s.length?2:4,1,1,i%2?1:0); if(o[1]&&o[1].typ!=="pisz") o[1]=pytanie(o[1].r,"pisz"); return o;}));
  ekranMiedzy(`Egzamin ${k}`,`${pyt.length} pytań z lekcji ${k*5-4} do ${k*5}. Potrzebujesz ${PROG}%, żeby otworzyć dalszą część.`,()=>sesja({pyt,poprawki:false,test:1,koniec:()=>{
    const p=proc(),ok=p>=PROG,e=S.egz[k]||(S.egz[k]={ok:0,best:0}); e.best=Math.max(e.best,p); if(ok) e.ok=1;
    zakoncz(ok,p,k*5<LEKCJE.length?"Egzamin zdany. Dalsze lekcje są otwarte.":"Egzamin zdany. Masz za sobą cały program.",`Potrzebujesz ${PROG}%. Zajrzyj do lekcji, z których były błędy, i podejdź jeszcze raz.`,null,ok?"start":"egz"+k);
  }}));
}
function powtorka(){
  const r=mieszaj(doPowt()).sort((a,b)=>S.srs[a].b-S.srs[b].b).slice(0,20); if(!r.length) return start();
  sesja({pyt:mieszaj(r).map((x,i)=>testPyt(x,i)),koniec:()=>zakoncz(true,proc(),"Powtórka zrobiona.","",null,"start","Dobrze za pierwszym razem")});
}

/* ---------- wynik ---------- */
let poWyniku=null;
function zakoncz(ok,p,dobrze,zle,id,dalej,opis){
  dzienNauki(); const bl=Q.bledy.filter(zRef); zapisz(); ekran="wynik"; biezaca=id; poWyniku={id,dalej};
  const et=Object.fromEntries(ETAPY), nap=dalej==="start"?"Wróć do programu":dalej==="bledy"?"Przećwicz błędy":dalej&&dalej.startsWith("egz")?"Spróbuj jeszcze raz":ok?`Dalej: ${(et[dalej]||"").toLowerCase()}`:dalej==="zas"?"Zacznij lekcję":"Spróbuj jeszcze raz";
  app.innerHTML=`<main class="ses"><div class="wynik" style="color:var(--${ok?"dobrze":"zle"})">${p}%</div>${opis?`<p class="c">${opis}</p>`:""}<h2 style="margin-top:14px">${h(ok?dobrze:zle)}</h2>
  ${bl.length?`<h3 style="margin-top:28px">Do zapamiętania</h3><ul class="bl">${bl.map(r=>{const {k,m}=zRef(r);const es=k==="d"?m[0].replace("___",m[1]):glowna(k==="f"?m[1]:m[0]);return `<li><div><b>${h(es)}</b><span class="c">${h(k==="d"?m[3]:k==="f"?m[2]:m[1])}</span></div>${k==="d"&&!pytanie(r).es?"":bGlos(es)}</li>`;}).join("")}</ul>`:""}
  <div class="dol"><button class="gl" data-a="poWyniku">${nap}</button>${id&&dalej!=="start"?`<button class="dr" data-a="lekcja" data-l="${id}">Wróć do lekcji</button>`:dalej!=="start"?`<button class="dr" data-a="dom">Wróć do programu</button>`:""}</div></main>`; scrollTo(0,0); Q=null;
}

/* ---------- słownik i ustawienia ---------- */
function slownik(){
  ekran="slownik"; const lz=WSZ.filter(l=>st(l.id).slo);
  app.innerHTML=`<div class="gora"><button data-a="dom" aria-label="Wróć">${ik("wstecz")}</button></div><main class="str"><h1>Moje słówka</h1>${lz.length?lz.map(l=>`<h3 style="margin-top:26px">${h(l.t)}</h3><ul class="bl" style="margin-top:8px">${l.w.map(m=>`<li><div><b>${h(warianty(m[0]).join(" / "))}</b><span class="c">${h(m[1])}</span></div>${bGlos(m[0])}</li>`).join("")}</ul>`).join(""):`<p style="margin-top:12px">Tu pojawią się słówka z lekcji, w których zdasz sprawdzian słówek.</p>`}</main>`; scrollTo(0,0);
}
function ustawienia(){
  ekran="ust"; const t=[[0.75,"Wolno"],[0.9,"Spokojnie"],[1,"Normalnie"]];
  app.innerHTML=`<div class="gora"><button data-a="dom" aria-label="Wróć">${ik("wstecz")}</button></div><main class="str"><h1>Ustawienia</h1><h3 style="margin-top:26px">Tempo głosu</h3><div class="wyb">${t.map(x=>`<button class="${S.tempo===x[0]?"on":""}" aria-pressed="${S.tempo===x[0]}" data-a="tempo" data-v="${x[0]}">${x[1]}</button>`).join("")}</div>
  <h3>Głos hiszpański</h3><p class="c" style="margin:6px 0 12px">Apka używa głosu z telefonu. Lepszy głos pobierzesz w ustawieniach syntezy mowy.</p><button class="dr" data-a="probaGlos">Posłuchaj próbki</button><button class="dr" style="margin-top:10px" data-a="ustGlos">Ustawienia głosu w telefonie</button>
  <h3 style="margin-top:34px">Postęp</h3><p class="c" style="margin:6px 0 12px">Zapisuje się tylko w tym telefonie.</p><button class="ln" data-a="reset">Zacznij program od nowa</button></main>`; scrollTo(0,0);
}

/* ---------- dodawanie materiału ---------- */
const ZDANIE = es => /[¿?¡!.]$|^[¿¡]/.test(es) || bezRodzajnika(es.toLowerCase()).split(/\s+/).length>=4;
// linia "po hiszpańsku - po polsku"; odwrotna kolejność jest rozpoznawana po polskich literach
function czytajLinie(txt){
  const w=[],s=[],zle=[],dubel=[],byly=new Set(); const znane=new Set(WSZ.filter(l=>l.id!==szkic.id).flatMap(l=>l.w.flatMap(x=>warianty(x[0]).map(bezZnakow))));
  for(let ln of txt.split(/\r?\n/)){
    ln=ln.replace(/^\s*(\d+[.)]|[\u2022*])\s+/,"").trim(); if(!ln) continue;
    const m=ln.match(/^(.+?)(?:\s+[-\u2013\u2014]\s+|\t+|\s*=\s*|\s*;\s*)(.+)$/);
    if(!m){zle.push(ln);continue;}
    let [es,pl]=[m[1].trim(),m[2].trim()]; const pol=/[ąęłśżźć]/i; if(pol.test(es)&&!pol.test(pl)) [es,pl]=[pl,es];
    es=es.split(/\s*[|/]\s*/).filter(Boolean).join("|"); if(!bezZnakow(glowna(es)||"")){zle.push(ln);continue;}
    const k=bezZnakow(glowna(es)); if(byly.has(k)) continue; byly.add(k);
    if(ZDANIE(glowna(es))) s.push([es,pl]); else if(znane.has(k)) dubel.push(glowna(es)); else w.push([es,pl]);
  }
  return {w,s,zle,dubel};
}
function lukiZeZdan(s){
  const cz=x=>x.replace(/[¿?¡!.,;:]/g,""), pula=[...new Set(s.flatMap(x=>glowna(x[0]).split(/\s+/).slice(1).map(cz)))].filter(x=>x.length>2);
  return s.map(([es,pl])=>{ const sl=glowna(es).split(/\s+/), ma=new Set(sl.map(x=>cz(x).toLowerCase()));
    const kand=sl.map((x,i)=>i).filter(i=>cz(sl[i]).length>2&&(i>0||sl.length<3)); if(!kand.length||sl.length<2) return null;
    const i=losuj(kand,1)[0], ans=cz(sl[i]);
    const zle=mieszaj(pula.filter(x=>!ma.has(x.toLowerCase()))).sort((a,b)=>odleglosc(a,ans)-odleglosc(b,ans)).slice(0,3); if(zle.length<2) return null;
    return [sl.map((x,n)=>n===i?x.replace(ans,"___"):x).join(" "),ans,zle,"",pl]; }).filter(Boolean).slice(0,8);
}
function zbudujLekcje(t,c){ // duży materiał dzieli się na lekcje po najwyżej 18 słówek
  const slowka=c.w.length>=4?c.w:[...c.w,...c.s], n=szkic.id?1:Math.max(1,Math.ceil(slowka.length/18)), data=dzis().split("-").reverse().join("."), id0="m"+Date.now().toString(36);
  return Array.from({length:n},(_,i)=>{ const cz=a=>a.slice(Math.round(i*a.length/n),Math.round((i+1)*a.length/n)), w=cz(slowka), s=cz(c.s);
    return {id:id0+(n>1?"-"+(i+1):""),moja:1,t:n>1?`${t} (${i+1})`:t,o:`${w.length} ${odm(w.length,"słówko","słówka","słówek")}, ${s.length} ${odm(s.length,"zdanie","zdania","zdań")}`,z:"Dodane "+data,
      g:[{t:"Najpierw przejrzyj całość. Za chwilę nauczysz się tego po kawałku."},{tab:[["Po hiszpańsku","Po polsku"],...[...w,...s.filter(x=>!w.includes(x))].map(x=>[warianty(x[0]).join(" / "),x[1]])]}],
      w,s,d:lukiZeZdan(s),f:[],src:1}; });
}
let szkic={id:null,t:"",txt:""};
function dodajEkran(blad){
  ekran="dodaj"; biezaca=null;
  app.innerHTML=`<div class="gora"><button data-a="${szkic.id?"lekcja":"dom"}" data-l="${szkic.id||""}" aria-label="Wróć">${ik("wstecz")}</button></div><main class="str"><h1>${szkic.id?"Popraw materiał":"Dodaj materiał"}</h1>
  ${szkic.id?"":`<button class="pas" data-a="plik" style="margin:16px 0 26px"><span><b>Wczytaj plik z lekcjami</b><span class="c">Gotowy plik .json</span></span>${ik("dalej")}</button><h3>Albo wpisz sam</h3>`}
  ${blad?`<div class="uwg" style="margin-top:14px"><p>${h(blad)}</p></div>`:""}
  <label for="tyt" style="display:block;margin:14px 0 6px;font-weight:600">Nazwa lekcji</label><input id="tyt" class="pw" value="${h(szkic.t)}" placeholder="np. U lekarza" maxlength="60">
  <label for="mat" style="display:block;margin:16px 0 6px;font-weight:600">Słówka i zdania, każde w nowej linii</label>
  <textarea id="mat" rows="9" autocapitalize="off" autocorrect="off" spellcheck="false" style="font-size:17px" placeholder="la receta - recepta&#10;Me duele la garganta. - Boli mnie gardło.">${h(szkic.txt)}</textarea>
  <p class="c" style="margin:8px 0 20px">Najpierw hiszpański, potem myślnik i polski. Drugą poprawną wersję dopisz po ukośniku: el zumo / el jugo - sok.</p>
  <button class="gl" data-a="sprMat">Sprawdź materiał</button></main>`; scrollTo(0,0);
}
let gotowe=null;
function podgladMat(){
  szkic.t=$("#tyt").value.trim(); szkic.txt=$("#mat").value; const c=czytajLinie(szkic.txt), ile=c.w.length+c.s.length;
  if(!szkic.t) return dodajEkran("Wpisz nazwę lekcji.");
  if(ile<5) return dodajEkran(`Potrzebuję co najmniej 5 nowych słówek lub zdań, a rozpoznałem ${ile}.`+(c.dubel.length?` Te już są w programie: ${c.dubel.join(", ")}.`:"")+(c.zle.length?` Bez tłumaczenia: ${c.zle.slice(0,4).join(" / ")}.`:""));
  gotowe=zbudujLekcje(szkic.t,c); if(szkic.id){ gotowe[0].id=szkic.id; }
  podglad(gotowe,c);
}
function podglad(l,c){
  ekran="podglad"; const poz=(a,b)=>a.length?`<h3 style="margin-top:24px">${b}</h3><ul class="bl" style="margin-top:8px">${a.map(x=>`<li><div><b>${h(warianty(x[0]).join(" / "))}</b><span class="c">${h(x[1])}</span></div>${bGlos(x[0])}</li>`).join("")}</ul>`:"";
  app.innerHTML=`<div class="gora"><button data-a="wrocMat" aria-label="Wróć">${ik("wstecz")}</button></div><main class="str"><h1>Sprawdź, zanim dodasz</h1><p class="c">${l.length===1?"Powstanie jedna lekcja.":`Powstaną ${l.length} ${odm(l.length,"lekcja","lekcje","lekcji")}.`} Apka będzie uczyć dokładnie tego, co widzisz.</p>
  ${c&&c.zle.length?`<div class="uwg" style="margin-top:16px"><p>Pomijam linie bez tłumaczenia: ${h(c.zle.slice(0,6).join(" / "))}${c.zle.length>6?" i inne":""}</p></div>`:""}${c&&c.dubel.length?`<p style="margin-top:14px">Te słówka już są w programie, więc ich nie powtarzam: ${h(c.dubel.join(", "))}.</p>`:""}
  ${l.map(x=>`<h2 style="margin-top:28px">${h(x.t)}</h2>${poz(x.w,"Słówka")}${poz(x.s,"Zdania")}`).join("")}
  <button class="gl" data-a="zapiszMat">Dodaj do programu</button></main>`; scrollTo(0,0);
}
function zapiszMat(){
  if(!gotowe) return; let nowe=0;
  for(const l of gotowe){ const i=S.moje.findIndex(x=>x.id===l.id);
    if(i>=0){ S.moje[i]=l; st(l.id).bledy=[]; st(l.id).sloB=[]; for(const k in S.srs) if(k.startsWith(l.id+":")) delete S.srs[k]; } else { S.moje.push(l); nowe++; } }
  const pierwsza=gotowe[0].id; gotowe=null; szkic={id:null,t:"",txt:""}; odswiez(); zapisz(); start();
  const l=poId[pierwsza], nr=LEKCJE.indexOf(l)+1;
  arkusz(nowe?"Dodane do programu":"Zapisane",lekOtw(l)?`Lekcja ${nr} jest już otwarta.`:`To lekcja ${nr}. Otworzy się, gdy zaliczysz wszystko przed nią.`,[["Dobrze","zamknij",1]]);
}
// plik z lekcjami: {"paso":1,"lekcje":[{id,t,o,g,w,s,d,f}]}
function czytajPlik(txt){
  let j; try{ j=JSON.parse(txt.replace(/^\uFEFF/,"")); }catch(e){ return null; }
  if(!j||j.paso!==1||!Array.isArray(j.lekcje)||!j.lekcje.length||j.lekcje.length>60) throw new Error("To nie jest plik z lekcjami do tej apki.");
  const t=(x,n=400)=>typeof x==="string"&&x.trim()&&x.length<=n, wb=new Set([...LEKCJE.slice(0,BAZA),DODATEK].map(l=>l.id)), ids=new Set();
  return j.lekcje.map((l,i)=>{
    const zly=co=>{throw new Error(`Lekcja ${i+1} w pliku ma błąd: ${co}.`);};
    if(!l||!t(l.t,80)) zly("brak nazwy"); if(!/^[a-z0-9_-]{2,40}$/.test(l.id||"")||wb.has(l.id)||ids.has(l.id)) zly("zły identyfikator"); ids.add(l.id);
    const para=x=>Array.isArray(x)&&t(x[0])&&t(x[1]), lista=k=>l[k]===undefined?[]:Array.isArray(l[k])?l[k]:zly(k);
    const w=lista("w"),s=lista("s"),d=lista("d"),f=lista("f"),g=lista("g");
    if(w.length<4||!w.every(para)) zly("słówka"); if(!s.every(para)) zly("zdania");
    if(!d.every(x=>para(x)&&x[0].includes("___")&&Array.isArray(x[2])&&x[2].length&&x[2].every(y=>t(y)&&y!==x[1])&&(x[3]===undefined||typeof x[3]==="string"))) zly("luki");
    if(!f.every(x=>para(x)&&(x[2]===undefined||typeof x[2]==="string"))) zly("poprawianie błędów");
    if(!g.every(b=>b&&(t(b.t,1500)||(Array.isArray(b.tab)&&b.tab.length&&b.tab.every(r=>Array.isArray(r)&&r.every(y=>typeof y==="string")))))) zly("zasada");
    return {id:l.id,moja:1,t:l.t,o:t(l.o,120)?l.o:`${w.length} słówek`,z:t(l.z,120)?l.z:"Dodane "+dzis().split("-").reverse().join("."),g:g.length?g:[{tab:[["Po hiszpańsku","Po polsku"],...w.map(x=>[glowna(x[0]),x[1]])]}],w,s,d:d.length?d:lukiZeZdan(s),f};
  });
}
// tekst z pliku albo udostępniony z innej aplikacji
window.onPlik=txt=>{
  const wez=()=>{ szkic={id:null,t:"",txt:""};
    try{ const l=czytajPlik(txt); if(l){ gotowe=l; return podglad(l); } szkic.txt=txt.slice(0,20000); dodajEkran(); }
    catch(e){ dodajEkran(e.message); } };
  if(ekran==="sesja"){ poPliku=wez; return arkusz("Masz otwarte ćwiczenie","Przejść do dodawania materiału? Ten etap zaczniesz od początku.",[["Dodaj materiał","plikTak",1],["Zostaję","zamknij"]]); }
  zamknij(); wez();
};
window.onPlikBlad=()=>dodajEkran("Nie udało się odczytać pliku.");
let poPliku=null;

/* ---------- okno na dole ---------- */
function arkusz(t,o,przyc){ const a=$("#arkusz"); a.hidden=false;
  a.innerHTML=`<div role="dialog" aria-modal="true"><h2>${h(t)}</h2><p>${h(o)}</p>${przyc.map(([n,ak,g,d])=>`<button class="${g?"gl":"dr"}" data-a="${ak}" ${Object.entries(d||{}).map(([k,v])=>`data-${k}="${v}"`).join(" ")}>${h(n)}</button>`).join("")}</div>`; $("#arkusz button").focus(); }
const zamknij = () => { $("#arkusz").hidden=true; };

/* ---------- zdarzenia ---------- */
const AK={
  mow:d=>mow(d.t), wolno:d=>mow(d.t,1), dom:start, zamknij(){}, lekcja:d=>lekcja(d.l), etap:d=>etap(d.l,d.e),
  zasOk(d){ st(d.l).zas=1; zapisz(); etap(d.l,"slo"); }, skrot:d=>testL(poId[d.l],true), bledy:d=>cwiczBledy(d.l),
  egz:d=>egzamin(+d.k), powt:powtorka, slownik, ust:ustawienia, miedzy(){ const f=miedzy; miedzy=null; f&&f(); },
  dalej(){ Q.i++; pokaz(); },
  wyb(d,b){ const q=Q.pyt[Q.i]; if(Q.stan) return; const x=q.opcje[+d.i], ok=x===q.ans;
    document.querySelectorAll(".odp button").forEach((e,i)=>{ if(q.opcje[i]===q.ans) e.classList.add("ok"); else if(e===b) e.classList.add("nie"); });
    if(q.luka) $(".luka").textContent=q.ans; rozstrzygnij(ok); },
  spr:sprawdz, nieWiem(){ rozstrzygnij(false); },
  znak(d){ const p=$("#pole"),a=p.selectionStart,b=p.selectionEnd; p.value=p.value.slice(0,a)+d.z+p.value.slice(b); p.focus(); p.setSelectionRange(a+1,a+1); },
  kaf(d){ if(Q.stan||Q.ul.includes(+d.i)) return; Q.ul.push(+d.i); rysujUklad(); }, cofnij(d){ if(Q.stan) return; Q.ul.splice(+d.n,1); rysujUklad(); },
  mik:mikrofon, trybSam(){ Q.sam=true; pokazMow(Q.pyt[Q.i]); }, samOk(){ Q.dobre++; Q.i++; pokaz(); }, samNie(){ Q.bledy.push(Q.pyt[Q.i].r); Q.i++; pokaz(); },
  odloz(){ const id=Q.wroc,s=st(id); if(!s.wym) s.wym=-1; zapisz(); Q=null; lekcja(id); },
  przerwij(){ arkusz("Przerwać?",Q.test?"Ten test trzeba będzie zacząć od początku.":"Ten etap zaczniesz od początku.",[["Zostaję","zamknij",1],["Przerwij","przerwijTak"]]); },
  przerwijTak(){ if(N) N.stopListen(); zapisz(); const w=Q&&Q.wroc; Q=null; w?lekcja(w):start(); },
  poWyniku(){ const {id,dalej}=poWyniku; if(dalej==="start") start(); else if(dalej==="bledy") cwiczBledy(id); else if(dalej.startsWith("egz")) egzamin(+dalej.slice(3)); else etap(id,dalej); },
  tempo(d){ S.tempo=+d.v; zapisz(); ustawienia(); mow("Buenos días, me llamo Ana"); }, probaGlos:()=>mow("Buenos días. Me gustaría un café con leche, por favor."),
  dodaj(){ szkic={id:null,t:"",txt:""}; dodajEkran(); }, sprMat:podgladMat, zapiszMat, wrocMat(){ dodajEkran(); },
  plik(){ szkic.t=$("#tyt").value; szkic.txt=$("#mat").value; if(N) N.pickFile(); }, plikTak(){ Q=null; const f=poPliku; poPliku=null; f&&f(); },
  popraw(d){ const l=poId[d.l]; szkic={id:l.id,t:l.t,txt:[...l.w,...l.s.filter(x=>!l.w.some(y=>y[0]===x[0]))].map(x=>warianty(x[0]).join(" / ")+" - "+x[1]).join("\n")}; dodajEkran(); },
  usun(d){ arkusz("Usunąć tę lekcję?","Zniknie razem z postępem i słówkami z tej lekcji.",[["Zostaw","zamknij",1],["Usuń lekcję","usunTak",0,{l:d.l}]]); },
  usunTak(d){ S.moje=S.moje.filter(l=>l.id!==d.l); delete S.l[d.l]; for(const k in S.srs) if(k.startsWith(d.l+":")) delete S.srs[k]; odswiez(); zapisz(); start(); },
  instGlos:()=>N&&N.installVoice(), ustGlos:()=>N&&N.ttsSettings(), ustApp:()=>N&&N.appSettings(),
  reset(){ arkusz("Zacząć od nowa?","Cały postęp zniknie i nie da się go odzyskać. Dodane przez Ciebie lekcje zostaną.",[["Zostaw postęp","zamknij",1],["Skasuj postęp","resetTak"]]); },
  resetTak(){ const m=S.moje; S=JSON.parse(JSON.stringify(PUSTY)); S.moje=m; odswiez(); zapisz(); start(); }
};
document.addEventListener("click",e=>{ const b=e.target.closest("[data-a]"); if(!b){ if(e.target.id==="arkusz") zamknij(); return; } if(b.closest("#arkusz")) zamknij(); AK[b.dataset.a](b.dataset,b); });
document.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.id==="pole"){ e.preventDefault(); if(!Q.stan) sprawdz(); } });
// przycisk wstecz w telefonie; false zamyka apkę
window.wstecz=()=>{ if(!$("#arkusz").hidden){zamknij();return true;} if(ekran==="start") return false;
  if(ekran==="podglad"){dodajEkran();return true;} if(ekran==="dodaj"&&szkic.id){lekcja(szkic.id);return true;}
  if(ekran==="sesja"){AK.przerwij();return true;} if((ekran==="zasada"||ekran==="wynik"||ekran==="miedzy")&&biezaca){lekcja(biezaca);return true;} start(); return true; };
if(N) glosStan=N.voiceState();
start();
if(N&&N.pending){ const t=N.pending(); if(t) window.onPlik(t); }
