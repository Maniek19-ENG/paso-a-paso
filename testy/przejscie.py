"""Przechodzi cały program w przeglądarce, razem z dodawaniem własnego materiału.
pip install playwright && playwright install chromium, potem: python testy/przejscie.py [folder na zrzuty]"""
import pathlib, sys
from playwright.sync_api import sync_playwright
KAT = pathlib.Path(__file__).resolve().parent.parent
ZRZUTY = sys.argv[1] if len(sys.argv) > 1 else None
ODPOWIEDZ = r'''()=>{const q=Q&&Q.pyt[Q.i];if(ekran!=="sesja"||!q)return ekran;const c=s=>document.querySelector(s),d=c("[data-a=dalej]");
 if(d&&(Q.stan||q.typ==="karta"||q.typ==="mow")){d.click();return "ok"}
 if(q.typ==="mow"){c(".mik").click();return "mow"}
 if(q.typ==="wybor")document.querySelectorAll(".odp button")[q.opcje.indexOf(q.ans)].click();
 else if(q.typ==="pisz"){c("#pole").value=glowna(q.es);c("[data-a=spr]").click()}
 else{for(const w of glowna(q.es).split(/\s+/).map(x=>x.replace(/[¿?¡!.,]/g,""))){const i=q.kaf.findIndex((x,n)=>x.toLowerCase()===w.toLowerCase()&&!Q.ul.includes(n));document.querySelectorAll("#kaf button")[i].click()}c("[data-a=spr]").click()}
 if(Q.stan!=="ok")throw new Error("Poprawna odpowiedź odrzucona: "+JSON.stringify(q));return "odp"}'''
with sync_playwright() as p:
    b = p.chromium.launch(); s = b.new_context(viewport={"width": 390, "height": 800}, device_scale_factor=2).new_page()
    bledy = []; s.on("pageerror", lambda e: bledy.append(str(e)))
    s.goto((KAT / "assets/index.html").as_uri()); s.evaluate("window.__mik=x=>[x]"); s.wait_for_timeout(300)
    def zrzut(n):
        if ZRZUTY: s.screenshot(path=f"{ZRZUTY}/{n}.png")
    def sesja(n=None):
        for i in range(400):
            if s.evaluate("ekran") == "miedzy": s.click("[data-a=miedzy]"); continue
            if s.evaluate("ekran") != "sesja": return
            if n and s.evaluate("Q.pyt[Q.i].typ") == n: zrzut(n); n = None
            if s.evaluate(ODPOWIEDZ) == "mow": s.wait_for_timeout(70)
        raise Exception("sesja się nie kończy")
    def lekcja(i):
        id = s.evaluate(f"LEKCJE[{i}].id"); assert s.evaluate(f"otwarta({i})")
        if i + 1 < s.evaluate("LEKCJE.length"): assert not s.evaluate(f"otwarta({i + 1})")
        s.evaluate(f"etap('{id}','zas')"); s.click("[data-a=zasOk]"); sesja()
        for e in ("wym", "cwi", "test"): s.evaluate(f"etap('{id}','{e}')"); sesja({"wym": "mow", "cwi": "uloz"}.get(e) if i == 1 else None)
        assert s.evaluate(f"st('{id}').test") == 1
    zrzut("start")
    for i in range(s.evaluate("BAZA")): lekcja(i)
    s.evaluate("dodajEkran()"); s.fill("#tyt", "U lekarza"); s.fill("#mat", "la receta - recepta\nla farmacia - apteka\nla tos - kaszel\nel jarabe - syrop\nMe duele la garganta. - Boli mnie gardło.\nTengo fiebre desde ayer. - Mam gorączkę od wczoraj.")
    zrzut("dodaj"); s.click("[data-a=sprMat]"); s.click("[data-a=zapiszMat]"); s.click("[data-a=zamknij]")
    s.evaluate("t=>onPlik(t)", (KAT / "przyklady/u-lekarza.json").read_text(encoding="utf-8")); s.click("[data-a=zapiszMat]"); s.click("[data-a=zamknij]"); zrzut("program")
    for i in range(3, 5): lekcja(i)
    s.evaluate("egzamin(1)"); sesja(); assert s.evaluate("egzZal(1) && nastepny() === null")
    s.evaluate("lekcja('navidad')"); assert not bledy, bledy
    print("Wszystko przeszło")
