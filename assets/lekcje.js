// Lekcje startowe. Własny materiał dodaje się w apce albo z pliku .json (opis formatu w README).
// w: słówka [es, pl, uwaga?], s: zdania [es, pl], d: luki [zdanie z ___, dobra, [złe], dlaczego], f: poprawianie [źle, dobrze, dlaczego]
// Znak | oddziela równorzędne odpowiedzi; pierwsza jest pokazywana.
const LEKCJE = [
{id:"wymowa", t:"Jak to przeczytać", o:"Litery, które czyta się inaczej niż po polsku",
 g:[
  {t:"Hiszpański czyta się prawie tak, jak się pisze. Wystarczy zapamiętać kilka liter."},
  {tab:[["Litera","Czytaj","Przykład"],["h","nic, jest niema","huevos"],["j, ge, gi","h, mocne","jabón"],["ll, y","j","lluvia"],["ñ","ń","mañana"],["ch","cz","noche"],["qu","k","queso"],["c przed e, i oraz z","th jak w angielskim think","cerveza"],["v","prawie jak b","verano"],["rr, r na początku","długie, warczące r","arroz"]]},
  {t:"W Ameryce Łacińskiej c przed e, i oraz z to zwykłe s. W większości Hiszpanii usłyszysz th. Obie wersje są poprawne."},
  {t:"Akcent: słowo zakończone samogłoską, n lub s akcentujesz na przedostatniej sylabie, pozostałe na ostatniej. Kreska nad literą (é, ó) pokazuje wyjątek. W zapisie wymowy sylaba akcentowana jest WIELKIMI literami."}],
 w:[["el huevo","jajko"],["la leche","mleko"],["la cerveza","piwo"],["el queso","ser"],["el arroz","ryż"],["el jabón","mydło"],["la lluvia","deszcz"],["la mañana","rano, poranek"],["la noche","noc"],["el verano","lato"],["el año","rok"],["la calle","ulica"],["la naranja","pomarańcza"],["el ajo","czosnek"]],
 s:[["Buenos días","Dzień dobry"],["Buenas noches","Dobranoc"],["Muchas gracias","Dziękuję bardzo"],["Hablo un poco de español","Mówię trochę po hiszpańsku"],["¿Cómo se dice en español?","Jak to się mówi po hiszpańsku?"],["Más despacio, por favor","Wolniej, proszę"],["No entiendo","Nie rozumiem"],["Me gusta el arroz","Lubię ryż"]],
 d:[["Litera h w słowie huevo jest ___","niema",["czytana jak h","czytana jak g"],"H nigdy się nie czyta."],["ll w słowie calle czytasz jak ___","j",["l","w"],"Podwójne ll brzmi jak polskie j."],["j w słowie jabón czytasz jak ___","h",["j","ż"],"Hiszpańskie j to mocne h."],["ñ w słowie año czytasz jak ___","ń",["n","m"],"Falka nad n zmienia je w ń."],["qu w słowie queso czytasz jak ___","k",["kw","ku"],"U po q jest nieme przed e oraz i."],["W słowie jabón akcent pada na ___","ostatnią sylabę",["pierwszą sylabę"],"Pokazuje to kreska nad ó."]],
 f:[]},

{id:"powitania", t:"Pierwsza rozmowa", o:"Powitania i kilka słów o sobie",
 g:[{t:"Buenos días mówisz mniej więcej do obiadu, potem buenas tardes, a po zmroku buenas noches."},
  {tab:[["Osoba","llamarse (nazywać się)","vivir (mieszkać)"],["yo","me llamo","vivo"],["tú","te llamas","vives"],["él, ella","se llama","vive"]]},
  {t:"Pytanie zaczyna się od odwróconego znaku: ¿Cómo te llamas?"}],
 w:[["hola","cześć"],["adiós","do widzenia"],["hasta luego","na razie"],["por favor","proszę (gdy o coś prosisz)"],["perdón","przepraszam"],["el nombre","imię"],["el amigo","przyjaciel"],["la ciudad","miasto"],["yo vivo","mieszkam"],["encantado","miło mi (mówi mężczyzna)","Kobieta powie encantada"]],
 s:[["Hola, me llamo Ana","Cześć, nazywam się Ana"],["¿Cómo te llamas?","Jak się nazywasz?"],["¿De dónde eres?","Skąd jesteś?"],["Vivo en una ciudad pequeña|Yo vivo en una ciudad pequeña","Mieszkam w małym mieście"],["¿Qué tal estás hoy?","Jak się dziś masz?"],["Estoy muy bien, gracias","Mam się bardzo dobrze, dziękuję"]],
 d:[["Hola, me ___ Pablo.","llamo",["llamas","llama"],"Yo me llamo."],["¿Cómo te ___?","llamas",["llamo","llaman"],"Tú te llamas."],["Yo ___ en Madrid.","vivo",["vives","vive"],"Yo vivo."],["¿Dónde ___ tú?","vives",["vivo","vive"],"Tú vives."],["Hasta ___.","luego",["hola","favor"],"Hasta luego: na razie."]],
 f:[["Yo vive en Madrid","Yo vivo en Madrid|Vivo en Madrid","Yo ma końcówkę o: vivo."],["Como te llamas?","¿Cómo te llamas?","Cómo w pytaniu ma kreskę."]]},

{id:"kawiarnia", t:"W kawiarni", o:"Zamów, zapytaj o cenę i zapłać",
 g:[{t:"Najprościej: Un café, por favor. Uprzejmiej: Quería un café."},
  {t:"Un stoi przed rodzajem męskim (un café), una przed żeńskim (una tostada)."}],
 w:[["el café solo","mała czarna kawa"],["el té","herbata"],["la tostada","grzanka"],["el azúcar","cukier"],["el camarero","kelner"],["el desayuno","śniadanie"],["la botella de agua","butelka wody"],["pagar","płacić"],["caliente","gorący"],["frío","zimny"]],
 s:[["Un té con limón, por favor","Herbatę z cytryną, proszę"],["Quería una tostada con tomate","Poproszę grzankę z pomidorem (chciałem)"],["¿Cuánto es todo?","Ile za wszystko?"],["El café está frío","Kawa jest zimna"],["¿Tienen leche sin lactosa?","Macie mleko bez laktozy?"],["Quiero pagar con tarjeta","Chcę zapłacić kartą"]],
 d:[["___ tostada, por favor.","Una",["Un","El"],"Tostada jest żeńska: una."],["___ té, por favor.","Un",["Una","La"],"Té jest męski: un."],["¿Cuánto ___ todo?","es",["son","eres"],"Wszystko razem, jedna suma: es."],["La sopa está ___.","caliente",["frío","calientes"],"Sopa jest żeńska. Caliente ma jedną formę, a zimna byłaby fría."],["Quiero ___ con tarjeta.","pagar",["pago","pagas"],"Po quiero stoi bezokolicznik."]],
 f:[["Una café, por favor","Un café, por favor","Café jest męskie: un café."],["La leche está frío","La leche está fría","Leche jest żeńska: fría."]]}
];

const DODATEK = {id:"navidad", t:"Święta w Hiszpanii", o:"Dodatek, otwarty od razu",
 g:[{t:"O północy w sylwestra Hiszpanie jedzą 12 winogron, po jednym na każde uderzenie zegara. Prezenty dzieci dostają głównie 6 stycznia, od Trzech Króli."},
  {t:"Wigilia to Nochebuena, sylwester to Nochevieja."}],
 w:[["la Navidad","Boże Narodzenie"],["la Nochebuena","Wigilia"],["la Nochevieja","sylwester"],["los Reyes Magos","Trzej Królowie"],["Papá Noel","Święty Mikołaj"],["el villancico","kolęda"],["los fuegos artificiales","fajerwerki"],["las uvas","winogrona"],["el regalo","prezent"]],
 s:[["Feliz Navidad","Wesołych Świąt"],["Feliz Año Nuevo","Szczęśliwego Nowego Roku"],["Felices fiestas","Wesołych świąt (ogólnie, na cały okres)"],["Me gustan los villancicos","Lubię kolędy"],["Comemos doce uvas a medianoche","O północy jemy dwanaście winogron"],["¿Qué haces en Navidad?","Co robisz w święta?"]],
 d:[["En Nochevieja comemos doce ___.","uvas",["huevos","naranjas"],"Dwanaście winogron."],["___ Navidad.","Feliz",["Felices","Bueno"],"Jedna Navidad: feliz."],["Los Reyes Magos traen ___.","regalos",["uvas","fuegos"],"Trzej Królowie przynoszą prezenty."],["Me ___ los fuegos artificiales.","gustan",["gusta","gusto"],"Liczba mnoga: gustan."]],
 f:[["Papa Noel","Papá Noel","Papá z kreską to tata. Papa bez kreski to papież albo ziemniak."]]};
if (typeof module !== "undefined") module.exports = {LEKCJE, DODATEK};
