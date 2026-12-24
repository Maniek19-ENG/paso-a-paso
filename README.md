# Paso a Paso

Apka na Androida do nauki hiszpańskiego z własnych notatek. Wklejasz słówka i zdania z zajęć, a ona układa z nich lekcje z wymową, ćwiczeniami i testem. Następna lekcja otwiera się dopiero po zaliczeniu poprzedniej.

*An Android app that turns your own Spanish class notes into step-by-step lessons with pronunciation checks and tests. The interface is in Polish.*

<p>
<img src="zrzuty/start.png" width="24%" alt="Ekran startowy z listą lekcji">
<img src="zrzuty/mow.png" width="24%" alt="Ćwiczenie wymowy z mikrofonem">
<img src="zrzuty/dodaj.png" width="24%" alt="Dodawanie własnych słówek i zdań">
<img src="zrzuty/program.png" width="24%" alt="Program z dodanymi lekcjami">
</p>

## Instalacja

[Pobierz Paso-a-Paso.apk](https://github.com/Maniek19-ENG/paso-a-paso/raw/main/pobierz/Paso-a-Paso.apk) i otwórz na telefonie z Androidem 8 lub nowszym. Telefon poprosi o zgodę na instalację spoza sklepu.

Apka używa hiszpańskiego głosu i rozpoznawania mowy z telefonu. Samo rozpoznawanie może potrzebować internetu. Bez niego możesz ocenić swoją wymowę samodzielnie.

## Jak wygląda lekcja

1. Zasada: krótkie wyjaśnienie i tabela.
2. Słówka po pięć naraz, potem sprawdzian. Próg to 80%.
3. Wymowa: mówisz, a apka podkreśla słowa, których nie rozpoznała. Próg 70%.
4. Ćwiczenia: luki, układanie zdań, pisanie ze słuchu.
5. Test na 80%, z pytaniami z wcześniejszych lekcji. Po oblanym najpierw ćwiczysz swoje błędy.

Co pięć lekcji jest egzamin. Słówka wracają w powtórkach po 1, 3, 7, 16 i 35 dniach. Jeśli coś już umiesz, możesz od razu podejść do testu na 90%.

Na start są trzy krótkie lekcje i dodatek o świętach. Reszta programu to Twoje notatki.

## Dodawanie notatek

Naciśnij „Dodaj materiał” i wpisz każdą rzecz w nowej linii, co najmniej pięć:

```
la receta - recepta
el zumo / el jugo - sok
Me duele la garganta. - Boli mnie gardło.
```

Przed zapisaniem zobaczysz, co apka rozpoznała. Nie sprawdza ona poprawności hiszpańskiego, więc błąd z notatek trafi do lekcji.

Drugi sposób to plik `.json`. Można w nim dodać własne wyjaśnienia, luki i zdania do poprawienia. Gotowy przykład: [`przyklady/u-lekarza.json`](przyklady/u-lekarza.json).

| Pole | Zawartość |
|---|---|
| `id` | małe litery, cyfry, `-` i `_`; to samo `id` podmienia lekcję |
| `t`, `o` | nazwa i podtytuł |
| `g` | wyjaśnienia: `{"t": "tekst"}` albo `{"tab": [["nagłówek", ...], ["wiersz", ...]]}` |
| `w` | słówka `[hiszpański, polski]`, co najmniej 4 |
| `s` | zdania `[hiszpański, polski]` |
| `d` | luki `[zdanie z ___, dobra odpowiedź, [złe], wyjaśnienie]` |
| `f` | poprawianie błędów `[źle, dobrze, dlaczego]` |

Znak `|` oddziela równorzędne odpowiedzi, np. `el zumo|el jugo`.

## Budowanie

Ekrany są w HTML i JavaScripcie (`assets/`), a jedna klasa w Javie obsługuje głos, mikrofon i zapis postępu. Nie ma Gradle ani bibliotek. Potrzebujesz JDK 17 i Android SDK, zmienne opisuje początek skryptu:

```
./buduj.sh
```

Test, który przechodzi cały program w przeglądarce: `python testy/przejscie.py`.

Wersja 1.0 przeszła testy ekranów w przeglądarce. Wczytywanie pliku `.json` nie było jeszcze sprawdzone na prawdziwym telefonie.

## Prywatność

Postęp i notatki zostają w telefonie. Apka nie ma zgody na internet i nie ma kont ani reklam. Jedyna zgoda to mikrofon. Nagrania obsługuje systemowe rozpoznawanie mowy, zwykle od Google, które może je przetwarzać w chmurze.

## Czcionki

Bricolage Grotesque i Atkinson Hyperlegible Next, licencja SIL OFL, treść w [`assets/FONT-LICENSE.txt`](assets/FONT-LICENSE.txt).

## Prawa autorskie

© 2026 Maniek19-ENG. Wszelkie prawa zastrzeżone.

Apkę możesz pobrać i używać jej do własnej nauki. Bez pisemnej zgody autora nie wolno przerabiać kodu, publikować go ani rozpowszechniać zmienionych wersji. Nie dotyczy to czcionek, które mają własną licencję.

*All rights reserved. You may download and use the app for personal study. Modifying or redistributing the code requires the author's written permission.*
