/* =====================================================================
   INHALT: Preise, Pakete und alle Texte der acht Designs
   Alles hier sind Vorschläge und Beispiele für die Vorschau.
   ===================================================================== */
const PRICE=[349,599,899]; // einmalig
const PLAN=["Standard","Prime","VIP"],EMPF=1; // EMPF: Paket mit dem Schild „Unsere Empfehlung“
const KONTAKT={wa:""}; // WhatsApp-Nummer für Anfragen, z. B. "4915100000000". Leer: Kunde wählt den Kontakt selbst.
const SATZ={
  einmal:["Einmal zahlen. Keine monatlichen Abogebühren.","تدفع مرة وحدة. بدون أي اشتراك شهري."],
  acht:["Alle 8 Designs frei wählbar.","كل التصاميم الثمانية متاحة إلك."],
  extern:["Domain, Hosting und kostenpflichtige externe Dienste werden bei Bedarf separat abgerechnet.","الدومين والاستضافة والخدمات الخارجية المدفوعة تنحسب لوحدها إذا احتجتها."]};
/* [Deutsch, Arabisch, ab Paket, Schlüssel]. Der Schlüssel schaltet die Funktion in der Vorschau frei. */
const FEAT=[
 ["Eins von 8 Designs, frei wählbar","واحد من 8 تصاميم، إنت تختار",0,"design"],
 ["Dein Name, dein Logo, deine Farben","اسمك وشعارك وألوانك",0,"marke"],
 ["Läuft auf Handy, Tablet und Computer","يشتغل على الموبايل والتابلت والكمبيوتر",0,"responsiv"],
 ["3D-Animationen","انميشن ثلاثي الأبعاد",0,"dreid"],
 ["Leistungen und Preisliste","الخدمات وقائمة الأسعار",0,"preise"],
 ["Fotogalerie","معرض صور",0,"galerie"],
 ["Google Maps","خرائط Google",0,"karte"],
 ["Terminanfrage über WhatsApp","طلب موعد بالواتساب",0,"anfrage"],
 ["Kontakt und Öffnungszeiten","معلومات التواصل وأوقات الدوام",0,"kontakt"],
 ["Termine online buchen","حجز مواعيد أونلاين",1,"buchung"],
 ["Kunde wählt seinen Barber","الزبون يختار حلاقه",1,"barberwahl"],
 ["Verwaltung für den Barber","لوحة إدارة للحلاق",1,"tafel"],
 ["Kalender für Tag und Woche","كاليندر يومي وأسبوعي",1,"kalender"],
 ["Termine eintragen, ändern, absagen","تضيف وتغير وتلغي المواعيد",1,"termine"],
 ["Arbeitszeiten je Mitarbeiter","أوقات الدوام لكل موظف",1,"arbeitszeit"],
 ["Pausen, Urlaub und Feiertage","الاستراحات والإجازات والعطل",1,"pausen"],
 ["Website auf Deutsch, Englisch und Arabisch","الموقع ألماني وإنكليزي وعربي",1,"sprache"],
 ["Fertige WhatsApp-Bestätigungen","رسائل تأكيد جاهزة للواتساب",1,"wabest"],
 ["Kundenverwaltung","إدارة الزباين",2,"kunden"],
 ["Besuche je Kunde","سجل زيارات كل زبون",2,"verlauf"],
 ["Digitale Warteliste","قائمة انتظار رقمية",2,"warte"],
 ["Digitale Stempelkarte","بطاقة أختام رقمية",2,"stempel"],
 ["Gutscheine","بطاقات هدية",2,"gutschein"],
 ["Umsatz auf einen Blick","الدخل بنظرة وحدة",2,"umsatz"],
 ["Auswertung je Mitarbeiter","أداء كل موظف",2,"leistung"],
 ["Terminerinnerungen vorbereiten","تحضير تذكير المواعيد",2,"erinnern"],
 ["Kundenbindung: wer kommt nicht mehr?","ولاء الزباين: منو ما يرجع؟",2,"bindung"]];
const hat=k=>S.plan>=(FEAT.find(f=>f[3]===k)?.[2]??0);
const price=()=>PRICE;

/* n Name, shop Beispielname, de/ar Kurzbeschreibung, xd/xa so bucht man,
   ab: Über den Laden [Überschrift, Text], sl: Slogan im Fuß, r: welche Beispielbewertungen */
const M=[
 {n:"Säule",shop:"Zur Säule",sinn:["Die gestreifte Säule zeigt seit Jahrhunderten: Hier arbeitet ein Barbier.","العمود المخطط من مئات السنين علامة تكول: هنا اكو حلاق."],farbe:"#c8102e",schrift:"#fff",
  de:"Der klassische Barbershop. Rot, Creme und Blau, sofort erkennbar.",ar:"الحلاق الكلاسيكي. أحمر وكريمي وأزرق، ينعرف من أول نظرة.",
  xd:"Vier Zeilen, die nacheinander aufgehen.",xa:"أربع خطوات تنفتح ورا بعض.",sd:"Die Kamera fährt in die drehende Säule hinein.",sa:"الكاميرا تدخل بنص العمود وهو يفتر.",
  ab:[["Hier wird noch mit der Hand gearbeitet.","هنا الشغل بعده بالإيد."],["Drei Stühle, ein Spiegel über die ganze Wand und eine Säule, die sich dreht, solange offen ist. Wir schneiden Haare, stutzen Bärte und rasieren mit dem Messer. Kein Schnickschnack, dafür sitzt jede Kante.","ثلاث كراسي ومراية على طول الحايط وعمود يفتر طول ما إحنا فاتحين. نقص شعر ونرتب لحى ونحلق بالموس. بدون زوايد، بس كل خط بمكانه."]],
  sl:["Solange sie sich dreht, ist offen.","طول ما يفتر، إحنا فاتحين."],r:[0,1,2]},
 {n:"Block",shop:"Fade Block",sinn:["Fade ist der saubere Übergang, Block ist die Nachbarschaft.","Fade يعني التدريج النظيف، وBlock يعني المنطقة مالتنا."],farbe:"#ff7a1a",schrift:"#17110d",
  de:"Street und laut. Riesige Schrift, Orange und Schwarz.",ar:"ستايل شارع وصوته عالي. خط كبير، برتقالي وأسود.",
  xd:"Eine Frage pro Bild, wie in einer Story.",xa:"سؤال واحد بكل شاشة، مثل الستوري.",sd:"Die Maschine rasiert den Namen des Ladens frei.",sa:"المكينة تحلق اسم المحل قدامك.",
  ab:[["Fades sind hier Handwerk.","الفيد عدنا صنعة."],["Laut, eng, immer voll. Bei uns läuft Musik, die Maschinen sind geladen und die Übergänge weich. Du kommst rein, sagst eine Zahl und gehst mit einer Kontur raus, die hält.","صوت عالي ومكان ضيق ومليان دايماً. الموسيقى شغالة والمكاين مشحونة والتدريج ناعم. تدخل وتكول رقم، وتطلع بتحديد يثبت."]],
  sl:["Null auf eins. Eins auf fresh.","من الصفر للواحد. ومن الواحد للمرتب."],r:[3,4,0]},
 {n:"Herrenzimmer",shop:"Herrenzimmer",sinn:["So hieß früher der Raum im Haus, in dem Männer ihre Ruhe hatten.","هيج چان يسمون غرفة الرجال بالبيت، مكان الراحة والهدوء."],farbe:"#2b120b",schrift:"#f0d3ae",
  de:"Der Luxus-Salon. Dunkles Leder, Messing und warmes Licht.",ar:"الصالون الفخم. جلد غامق ونحاس وضوه دافي.",
  xd:"Ein einziger Satz, in dem man die Wörter antippt.",xa:"جملة وحدة، والزبون يضغط على الكلمات ويغيرها.",sd:"Eine langsame Kamerafahrt um den Lederstuhl.",sa:"كاميرا هادئة تفتر حوالين كرسي الجلد.",
  ab:[["Eine Stunde, die dir gehört.","ساعة إلك وحدك."],["Hinter der Tür wird es leise. Leder, Messing, ein warmes Tuch. Für jeden Gast ist ein Stuhl und ein Barber reserviert, niemand wartet, niemand drängt. Wer einmal so rasiert wurde, macht es zu Hause ungern selbst.","ورا الباب يصير هدوء. جلد ونحاس ومنشفة دافية. لكل ضيف كرسي وحلاق محجوزين إله، محد ينتظر ومحد يستعجل. اللي ينحلق هيج مرة، ما يحب يحلق بالبيت بعد."]],
  sl:["Bitte Platz zu nehmen.","تفضّل بالجلوس."],r:[5,6,7]},
 {n:"Kante",shop:"Scharfe Kante",sinn:["So nennt man die saubere Kontur an Stirn, Schläfe und Bart.","هيج يسمون التحديد النظيف عالجبين والصدغ واللحية."],farbe:"#ffdd00",schrift:"#111",
  de:"Alles für den schnellen Termin. Gelb, Schwarz, keine Umwege.",ar:"كل شي للموعد السريع. أصفر وأسود وبدون لف.",
  xd:"Stuhl antippen, Tag wählen, Uhrzeit vom Zettel reißen.",xa:"تضغط على الكرسي، تختار اليوم، وتشلع الوقت من الورقة.",sd:"Erst drehen sich die Stühle, dann fällt der Zettel mit den Uhrzeiten ins Bild.",sa:"أول شي تفتر الكراسي، وبعدها تنزل ورقة الأوقات.",
  ab:[["Pünktlich ist auch eine Leistung.","الالتزام بالوقت هم خدمة."],["Wir vergeben Zeiten, keine Wartenummern. Wer um 10:30 dran ist, sitzt um 10:30 im Stuhl und ist um elf wieder draußen. So bleibt der Tag, wie du ihn geplant hast.","إحنا ننطي أوقات، مو أرقام انتظار. اللي موعده 10:30 يگعد على الكرسي 10:30 ويطلع بالـ11. يومك يبقى مثل ما رتبته."]],
  sl:["Sitzt. Passt. Pünktlich.","مرتب. مضبوط. بوقته."],r:[8,1,4]},
 {n:"Schaum",shop:"Schaumwerk",sinn:["Schaum für die Rasur, Werk für das Handwerk.","Schaum رغوة الحلاقة، وWerk يعني صنعة."],farbe:"#bfe8dc",schrift:"#0b3d2e",
  de:"Hell, frisch und freundlich. Passt in jede Straße.",ar:"فاتح ومنعش ولطيف. يناسب أي شارع.",
  xd:"Ein großer Monatskalender: Tag antippen, Uhrzeit antippen.",xa:"كاليندر شهري كبير، يضغط اليوم وبعده الوقت.",sd:"Der Schaum steigt mit dem Scrollen, bis alles weiß ist.",sa:"الرغوة تصعد ويا السكرول لحد ما يصير كل شي أبيض.",
  ab:[["Frisch gewaschen, frisch gelaunt.","نظيف ومزاجك حلو."],["Viel Licht, große Fenster und der Geruch von Seife. Wir schlagen den Schaum für jede Rasur frisch auf, und während er wirkt, darfst du einfach nichts tun. Kinder sind willkommen, der Hund auch.","ضوه هواي وشبابيك كبيرة وريحة صابون. نسوي الرغوة جديدة لكل حلاقة، وبينما تشتغل، إنت بس ارتاح. الأطفال على راسنا، والكلب هم."]],
  sl:["Läuft glatt, jeden Tag.","نعومة كل يوم."],r:[2,9,6]},
 {n:"Schere",shop:"Schnittig",sinn:["Schnittig heißt schick, und der Schnitt steckt schon drin.","Schnittig يعني أنيق، وبنص الكلمة Schnitt يعني القصة."],farbe:"#2340ff",schrift:"#fff",
  de:"Verspielt und jung. Die Schere schneidet die Seite auf.",ar:"مرح وشبابي. المقص يكص الصفحة قدامك.",
  xd:"Wie ein Chat: der Laden fragt, man tippt die Antwort an.",xa:"مثل المحادثة: المحل يسأل والزبون يضغط الجواب.",sd:"Mit jedem Scroll schneidet die Schere ein Stück weiter.",sa:"كل ما تنزل، المقص يكص شوية أكثر.",
  ab:[["Wir reden gern. Wir hören besser zu.","نحب نسولف. بس نسمع أكثر."],["Bei uns fängt jeder Schnitt mit einer Frage an, nicht mit der Schere. Was nervt dich morgens? Wie viel Zeit hast du? Danach schnippeln wir los, und du erklärst uns, warum dein Verein schon wieder verloren hat.","كل قصة عدنا تبدي بسؤال، مو بالمقص. شنو يضوجك الصبح؟ شكد عندك وقت؟ وبعدين نبدي نكص، وإنت تشرح النا ليش فريقك خسر مرة ثانية."]],
  sl:["Schnipp. Fertig. Schön.","قصّة. خلصت. حلوة."],r:[4,9,3]},
 {n:"Klinge",shop:"Messerscharf",sinn:["So scharf wie das Messer, mit dem wir rasieren.","حاد مثل الموس اللي نحلق بيه."],farbe:"#0c0c0d",schrift:"#fff",
  de:"Schwarz, Weiß, sonst nichts. Für den präzisen Laden.",ar:"أسود وأبيض وبس. للمحل الدقيق.",
  xd:"Die nächsten freien Zeiten stehen schon da. Antippen, Name, fertig.",xa:"أقرب الأوقات الفارغة جاهزة. ضغطة، اسم، وخلص.",sd:"Die Klinge klappt auf und zieht das Bild frei.",sa:"الموس ينفتح ويكشف الصورة.",
  ab:[["Weniger. Genauer.","أقل. وأدق."],["Eine Klinge, ein Stuhl, ein Licht. Wir lassen alles weg, was nicht zum Schnitt gehört. Übrig bleibt Handwerk auf den Zehntelmillimeter.","موس واحد وكرسي واحد وضوه واحد. نشيل كل شي ما إله علاقة بالقصة. اللي يبقى صنعة على أعشار المليمتر."]],
  sl:["Schärfe ist eine Haltung.","الدقة موقف."],r:[7,5,8]},
 {n:"Kamm",shop:"Kamm & Locke",sinn:["Kamm für glatt, Locke für wild. Beides ist willkommen.","Kamm المشط للشعر العدل، وLocke للكيرلي. الاثنين على راسنا."],farbe:"#ffb1cd",schrift:"#43091f",
  de:"Siebziger, warm und auffällig. Auch für Damen und Herren.",ar:"ستايل السبعينات، دافي وملفت. للرجال والنساء.",
  xd:"Der Tag ist ein Kamm: jeder lange Zahn ist eine freie Zeit.",xa:"اليوم مثل المشط: كل سن طويل هو وقت فارغ.",sd:"Der Kamm zieht wilde Strähnen glatt.",sa:"المشط يمشط الشعر المكركب ويخليه عدل.",
  ab:[["Haare dürfen Spaß machen.","الشعر لازم يونّس."],["Orange Tapete, Schallplatten und eine Haube, unter der man alles besprechen kann. Wir schneiden, föhnen und formen für alle, die den Kopf nicht nur zum Denken haben.","ورق جدران برتقالي واسطوانات ومكان تسولف بيه عن كل شي. نكص ونسشور ونرتب لكل واحد يحب شعره."]],
  sl:["Und morgen früh sitzt es immer noch.","وباچر الصبح هم يبقى مضبوط."],r:[9,2,6]}];

/* Beispielbewertungen: erfunden, auf jeder Seite als Beispiel gekennzeichnet */
const BEW=[
 ["Rein, Kaffee, Kontur, raus. Genau so.","دخلت، شربت گهوة، ترتبت وطلعت. هيج أريد.","Jonas"],
 ["Mein Bart sah noch nie so gerade aus.","لحيتي ولا مرة صارت هيج مرتبة.","Murat"],
 ["Mein Sohn will nirgendwo anders mehr hin.","ابني ما يقبل يروح لمكان ثاني.","Petra"],
 ["Der Übergang war nach zwei Wochen noch sauber.","التدريج بقى نظيف حتى بعد أسبوعين.","Yusuf"],
 ["Am Handy gebucht, zehn Minuten später im Stuhl.","حجزت بالموبايل وبعد عشر دقايق گعدت على الكرسي.","Leon"],
 ["Die Rasur ist wie ein kurzer Urlaub.","الحلاقة مثل إجازة قصيرة.","Thomas"],
 ["Man merkt, dass sich hier jemand Zeit nimmt.","تحس اكو واحد ينطيك وقته.","Hassan"],
 ["Ruhig, genau, kein Wort zu viel.","هدوء ودقة وبدون حچي زايد.","Felix"],
 ["Termin um halb elf, dran um halb elf.","موعدي عشرة ونص، وگعدت عشرة ونص.","David"],
 ["Ich gehe jedes Mal lachend raus.","كل مرة أطلع وآني أضحك.","Selin"]];
