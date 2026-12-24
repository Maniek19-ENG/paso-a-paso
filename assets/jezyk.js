// Funkcje językowe: porównywanie odpowiedzi, zapis wymowy, liczby, ocena mówienia.
const bezZnakow = s => s.toLowerCase().replace(/[¿?¡!.,;:„”"'()]/g," ").replace(/\s+/g," ").trim();
const bezKresek = s => bezZnakow(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const bezOsoby = s => s.replace(/^(yo|tú|tu|nosotros|nosotras) /,"");
const bezTu = s => s.replace(/^(yo|tú|nosotros|nosotras) /,"");
const bezRodzajnika = s => s.replace(/^(el|la|los|las|un|una) /,"");
const warianty = es => es.split("|");
const glowna = es => warianty(es)[0];

// zwraca {ok, uwaga}
function ocenTekst(wpis, es, scisle){
  const a = bezZnakow(wpis); if(!a) return {ok:false};
  const v = warianty(es);
  for(const x of v) if(bezZnakow(x)===a) return {ok:true, trafiony:x};
  for(const x of v) if(bezTu(bezZnakow(x))===bezTu(a)) return {ok:true, trafiony:x};
  if(scisle) return {ok:false};
  for(const x of v) if(bezOsoby(bezKresek(x))===bezOsoby(bezKresek(wpis))) return {ok:true, trafiony:x, uwaga:"Pilnuj kresek nad literami."};
  for(const x of v) if(/^(el|la|los|las) /.test(x) && bezRodzajnika(bezKresek(x))===bezKresek(wpis)) return {ok:true, trafiony:x, uwaga:"Dodawaj rodzajnik, ucz się słowa razem z nim."};
  return {ok:false};
}

/* ---- zapis wymowy po polsku ---- */
const WYJATKI = {"méxico":"MEhiko","router":"RUter","halloween":"HAlołin","sándwich":"SANdłicz","clubs":"klubs","m":"EMe","y":"i","tiktok":"TIKtok"};
const SAM="aeiouáéíóúü", MOCNE="aeoáéóíú", KRESKI="áéíóú";
function sylaby(w){
  // dzieli słowo na sylaby, dwuznaki ch ll rr qu gu traktuje jako jedną spółgłoskę
  const t=[]; let i=0;
  while(i<w.length){
    const d=w.substr(i,2);
    if(d==="ch"||d==="ll"||d==="rr"){t.push({c:d});i+=2;}
    else if((d==="qu"||d==="gu")&&"eiéí".includes(w[i+2]||"-")){t.push({c:d});i+=2;}
    else if(SAM.includes(w[i])||(w[i]==="y"&&(i===w.length-1))){t.push({v:w[i]});i++;}
    else {t.push({c:w[i]});i++;}
  }
  const jadra=[]; // indeksy grup samogłosek
  for(let k=0;k<t.length;k++) if(t[k].v){
    const p=jadra[jadra.length-1];
    if(p&&p[1]===k-1){
      const a=t[k-1].v,b=t[k].v;
      if(!(MOCNE.includes(a)&&MOCNE.includes(b))&&!("íú".includes(a)||"íú".includes(b))){p[1]=k;continue;}
    }
    jadra.push([k,k]);
  }
  if(!jadra.length) return [t];
  const out=[]; let start=0;
  for(let j=0;j<jadra.length;j++){
    let end;
    if(j===jadra.length-1) end=t.length;
    else{
      const a=jadra[j][1]+1,b=jadra[j+1][0],n=b-a; let on=n===0?0:1;
      if(n>=2){const x=t[b-2].c,y=t[b-1].c; if("lr".includes(y)&&"pbtdkcgf".includes(x)&&!(y==="l"&&"td".includes(x))) on=2;}
      end=b-on;
    }
    out.push(t.slice(start,end)); start=end;
  }
  return out;
}
function wymowaSlowa(slowo){
  const w=slowo.toLowerCase().replace(/[^a-záéíóúüñ]/g,"");
  if(!w) return slowo.replace(/[¿?¡!.,]/g,"");
  if(WYJATKI[w]) return WYJATKI[w];
  const sy=sylaby(w);
  let ak=sy.findIndex(s=>s.some(x=>x.v&&KRESKI.includes(x.v)));
  if(ak<0) ak=sy.length<2?0:(/[aeiouns]$/.test(w)?sy.length-2:sy.length-1);
  const plain=c=>({á:"a",é:"e",í:"i",ó:"o",ú:"u",ü:"u"}[c]||c);
  const flat=sy.flat();
  let n=0;
  const cz=sy.map((s,si)=>{
    let o="";
    s.forEach((x,k)=>{
      const nx=flat[n+1], nv=nx&&nx.v?plain(nx.v):""; const first=n===0; n++;
      if(x.v){
        const pv=k>0&&s[k-1].v, nn=s[k+1]&&s[k+1].v; let c=x.v;
        const slaba=pv&&"uüi".includes(pv); // ui, iu: druga samogłoska jest pełna
        if(slaba&&!nn){o+=c==="y"?"i":plain(c);return;}
        if(c==="y") {o+=pv?"j":"i";return;}
        if(c==="i"&&nn) {o+="j";return;}
        if((c==="u"||c==="ü")&&nn) {o+="ł";return;}
        if(c==="i"&&pv) {o+="j";return;}
        if(c==="u"&&pv) {o+="ł";return;}
        o+=plain(c);
      } else {
        const c=x.c;
        if(c==="h") return;
        o+= c==="ch"?"cz": c==="ll"||c==="y"?"j": c==="rr"?"rr": c==="qu"?"k": c==="gu"?"g": c==="ñ"?"ń":
            c==="j"?"h": c==="v"?"b": c==="z"?"th": c==="x"?"ks":
            c==="c"?("ei".includes(nv||"-")?"th":"k"):
            c==="g"?("ei".includes(nv||"-")?"h":"g"):
            c==="r"&&first?"rr": c;
      }
    });
    return si===ak&&sy.length>1?o.toUpperCase():o;
  });
  return cz.join("");
}
const wymowa = t => glowna(t).split(/\s+/).map(wymowaSlowa).join(" ");

/* ---- liczby na słowa (rozpoznawanie mowy zwraca cyfry) ---- */
function liczba(n){
  const j=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve","veinte","veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"];
  const d=["","","","treinta","cuarenta","cincuenta","sesenta","setenta","ochenta","noventa"];
  const s=["","ciento","doscientos","trescientos","cuatrocientos","quinientos","seiscientos","setecientos","ochocientos","novecientos"];
  if(n<30) return j[n];
  if(n<100) return d[Math.floor(n/10)]+(n%10?" y "+j[n%10]:"");
  if(n===100) return "cien";
  if(n<1000) return s[Math.floor(n/100)]+(n%100?" "+liczba(n%100):"");
  return String(n);
}
const cyfryNaSlowa = t => t.replace(/[€$]/g," ").replace(/(\d+)[.,:](\d\d)\b/g,(m,a,b)=>liczba(+a)+" con "+liczba(+b)).replace(/\d+/g,m=>liczba(+m));

/* ---- ocena mówienia ---- */
const dzwiek = w => bezKresek(w).replace(/ch/g,"#").replace(/h/g,"").replace(/#/g,"ch").replace(/v/g,"b").replace(/ll/g,"y").replace(/z/g,"s").replace(/c(?=[ei])/g,"s").replace(/qu/g,"k").replace(/c(?!h)/g,"k");
function odleglosc(a,b){
  let p=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}
  return p[b.length];
}
function ocenMowe(es, slyszane){
  let best={wynik:-1};
  for(const cel of warianty(es)){
    const slowa=cel.split(/\s+/);
    const cs=slowa.map(x=>dzwiek(x));
    for(const h of slyszane){
      const hs=bezZnakow(cyfryNaSlowa(h)).split(" ").map(dzwiek);
      const eq=(a,b)=>a===b||(a.length>=5&&b.length>=4&&odleglosc(a,b)<=1);
      const L=Array.from({length:cs.length+1},()=>new Array(hs.length+1).fill(0));
      for(let i=cs.length-1;i>=0;i--)for(let j=hs.length-1;j>=0;j--)L[i][j]=eq(cs[i],hs[j])?1+L[i+1][j+1]:Math.max(L[i+1][j],L[i][j+1]);
      const traf=new Array(cs.length).fill(false);let i=0,j=0;
      while(i<cs.length&&j<hs.length){if(eq(cs[i],hs[j])){traf[i]=true;i++;j++;}else if(L[i+1][j]>=L[i][j+1])i++;else j++;}
      // rodzajnik przed pojedynczym słowem łatwo ginie w rozpoznawaniu
      if(slowa.length===2&&/^(el|la|los|las)$/i.test(slowa[0])&&traf[1])traf[0]=true;
      const wynik=traf.filter(Boolean).length/cs.length;
      if(wynik>best.wynik)best={wynik,slowa,traf,slyszane:h};
    }
  }
  best.ok=best.wynik>=0.75; return best;
}
if (typeof module !== "undefined") module.exports={ocenTekst,wymowa,ocenMowe,bezZnakow,bezOsoby,liczba,cyfryNaSlowa,warianty};
