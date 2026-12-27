/* Texte, Karten und Pakete. Alles hier ist Beispielinhalt, das Restaurant ersetzt ihn. */
const PLAN=["Standard","Prime","VIP"],PRICE=["399","799","1.299"],EMPF=1;
const SATZ={einmal:["Einmal zahlen. Keine monatlichen Abogebühren.","تدفع مرة وحدة. ماكو اشتراك شهري."],acht:["Alle 8 Designs frei wählbar.","تختار أي واحد من الـ8 تصاميم."],extern:["Domain, Hosting und kostenpflichtige externe Dienste werden bei Bedarf separat abgerechnet.","الدومين والاستضافة والخدمات الخارجية المدفوعة تنحسب وحدها إذا تحتاجها."]};
const KONTAKT={wa:""}; // eigene WhatsApp-Nummer für Anfragen, zum Beispiel 49151…
/* Funktion, ab Paket 0 Standard, 1 Prime, 2 VIP, Schlüssel */
const FEAT=[
 ["Dein Design mit Namen, Logo und Farben","تصميمك باسمك وشعارك وألوانك",0,"design"],["3D-Modell und Scroll-Animation","مجسم 3D وحركة ويا السكرول",0,"3d"],["Passt auf Handy, Tablet und Computer","يشتغل زين عالموبايل والتابلت والكمبيوتر",0,"mobil"],["Digitale Speisekarte mit Filter und Allergenen","منيو رقمي ويا فلتر ومعلومات الحساسية",0,"karte"],["Bildergalerie","معرض صور",0,"galerie"],["Öffnungszeiten, Kontakt und Google Maps","أوقات الدوام والتواصل و Google Maps",0,"maps"],["Tischanfrage per WhatsApp","طلب طاولة بالواتساب",0,"whatsapp"],
 ["Tisch online reservieren, ohne Doppelbelegung","حجز طاولة أونلاين بدون تكرار",1,"reservierung"],["Tischplan: Gäste suchen ihren Tisch aus","مخطط الطاولات: الضيف يختار طاولته",1,"tischplan"],["Verwaltung: Tag, Woche und Tischplan live","لوحة إدارة: اليوم والأسبوع والطاولات",1,"tafel"],["Speisekarte selbst ändern, Gericht auf „ausverkauft“","تغيّر المنيو بنفسك وتأشر «خلص»",1,"kartepflege"],["Schließtage und Urlaub","أيام الإغلاق والعطل",1,"schliesstage"],["Deutsch und Arabisch","ألماني وعربي",1,"sprache"],["QR-Code für die Tische zum Ausdrucken","QR للطاولات جاهز للطباعة",1,"qr"],["Fertige WhatsApp-Bestätigung an Gäste","رسالة تأكيد جاهزة بالواتساب",1,"bestaetigung"],
 ["Vorbestellen und abholen mit Warenkorb","طلب واستلام ويا سلة",2,"bestellen"],["Küchenboard: neu, in Arbeit, fertig","شاشة المطبخ: جديد، بالتحضير، جاهز",2,"kueche"],["Tagesangebot auf der Startseite","عرض اليوم بالصفحة الرئيسية",2,"angebot"],["Gästeliste mit Besuchen und Notizen","قائمة الضيوف وزياراتهم وملاحظات",2,"gaeste"],["Umsatz und meistbestellte Gerichte","الدخل وأكثر الأطباق طلباً",2,"umsatz"],["Digitale Stempelkarte","بطاقة أختام رقمية",2,"stempel"],["Gutscheine","قسائم هدايا",2,"gutschein"],["Warteliste an vollen Abenden","قائمة انتظار بالأيام المليانة",2,"warte"]];
const hat=k=>{const f=FEAT.find(f=>f[3]===k);return!f||S.plan>=f[2]};
const ALL={A:["Gluten","غلوتين"],B:["Krebstiere","قشريات"],C:["Eier","بيض"],D:["Fisch","سمك"],E:["Erdnüsse","فول سوداني"],F:["Soja","صويا"],G:["Milch","حليب"],H:["Nüsse","مكسرات"],L:["Sellerie","كرفس"],M:["Senf","خردل"],N:["Sesam","سمسم"],O:["Sulfite","كبريتيت"],R:["Weichtiere","رخويات"]};
const TAG={v:["vegetarisch","نباتي"],vg:["vegan","نباتي صرف"],s:["scharf","حار"]};
/* Gericht: Name | arabisch | Beschreibung | arabisch | Preis | Kennzeichen | Allergene | Farbe (nur Eis) */
const G=x=>x.trim().split("\n").map(z=>{const[de,ar,d,a,p,t,al,f]=z.trim().split("|").map(q=>q.trim());return{de,ar,d,a,p:+p||0,t:t||"",al:al||"",...(f?{f}:{})}});
const Z=(zu,a,b,a2=a,b2=b)=>Object.fromEntries([0,1,2,3,4,5,6].map(d=>[d,zu.includes(d)?null:d===5||d===6?[a2,b2]:[a,b]]));
const M=[
{n:"Pizzeria",ar:"بيتزا",shop:"Teig & Glut",farbe:"#1d5a37",schrift:"#fff3dc",kd:"pizza",zeiten:Z([1],690,1320,690,1380),
 sinn:["Mehr braucht gute Pizza nicht: einen Teig, der Zeit hatte, und echte Glut.","البيتزا الزينة تحتاج شيئين بس: عجينة مرتاحة ونار حقيقية."],
 de:"Basilikumgrün und Tomatenrot, mit Tischplan zum Aussuchen.",nar:"أخضر ريحان وأحمر طماطة، ويا مخطط طاولات.",sd:"Der Belag fällt auf die Pizza, dann löst sich ein Stück.",sa:"المكونات توگع عالبيتزا، وبعدها تطلع قطعة.",xd:"Tisch im Plan antippen",xa:"يضغط عالطاولة بالمخطط",
 sl:["Aus dem Ofen, auf den Tisch.","من الفرن للطاولة."],ab:[["48 Stunden Ruhe, 90 Sekunden Hitze","48 ساعة راحة، 90 ثانية نار"],["Unser Teig geht zwei Tage. Dann muss es schnell gehen: Bei 450 Grad ist eine Pizza in anderthalb Minuten fertig. Darum kommt sie heiß an den Tisch und nicht irgendwann.","عجينتنا ترتاح يومين. بعدها كل شي سريع: بحرارة 450 تنضج البيتزا بدقيقة ونص، وتوصلك حارة."]],
 karte:[{de:"Pizza",ar:"بيتزا",g:G(`Margherita|مارگريتا|Tomate, Mozzarella, Basilikum|طماطة، موزاريلا، ريحان|9.5|v|A G
Diavola|ديافولا|Scharfe Rindersalami, Tomate, Mozzarella|سلامي بقري حار، طماطة، موزاريلا|12.5|s|A G
Orto|أورتو|Zucchini, Aubergine, Paprika, ohne Käse|كوسة، باذنجان، فلفل، بدون جبن|11.9|vg|A
Funghi|فونگي|Champignons, Steinpilzcreme, Petersilie|فطر، كريمة فطر، معدنوس|12.9|v|A G`)},
 {de:"Davor",ar:"المقبلات",g:G(`Bruschetta|بروسكيتا|Geröstetes Brot, Tomate, Knoblauch|خبز محمص، طماطة، ثوم|6.5|vg|A
Burrata|بوراتا|Mit Ofentomaten und Basilikumöl|ويا طماطة مشوية وزيت ريحان|9.9|v|G
Rucola|جرجير|Parmesan, Zitrone, Pinienkerne|بارميزان، ليمون، صنوبر|7.5|v|G H
Oliven|زيتون|Mariniert mit Orange und Fenchel|متبل بالبرتقال والشمر|4.9|vg|`)},
 {de:"Danach",ar:"الحلو والمشروبات",g:G(`Tiramisu|تيراميسو|Ohne Alkohol, jeden Morgen frisch|بدون كحول، طازة كل يوم|6.5|v|A C G
Panna cotta|بانا كوتا|Mit Himbeeren|ويا توت|5.9||G
Limonata|ليموناتا|Zitrone, Minze, wenig Zucker|ليمون، نعناع، سكر قليل|4.5|vg|
Espresso|إسبريسو|Kurz und kräftig|قصير وقوي|2.4|vg|`)}],
 bi:[["Frisch belegt","محضّرة هسه"],["Das erste Stück","أول قطعة"],["Von ganz nah","من قريب"]]},
{n:"Döner",ar:"دونر",shop:"Drehmoment",farbe:"#e9efed",schrift:"#14211c",kd:"spiess",zeiten:Z([],660,1380,660,1440),
 sinn:["Der Moment, in dem sich alles um den Spieß dreht.","اللحظة اللي كل شي يفتر حول السيخ."],
 de:"Weiße Kacheln, Chilirot und Nummern wie an der Theke.",nar:"كاشي أبيض وأحمر حار وأرقام مثل الكاونتر.",sd:"Der Spieß dreht sich, das Messer schneidet, das Fleisch fällt ins Brot.",sa:"السيخ يفتر، السكين تكص، واللحم يوگع بالخبز.",xd:"Drei schnelle Schritte",xa:"ثلاث خطوات سريعة",
 sl:["Dreht sich. Schmeckt.","يفتر ويطيب."],ab:[["Der Spieß kommt morgens, nicht aus der Truhe","السيخ ينعمل الصبح، مو من المجمدة"],["Wir stecken jeden Morgen selbst: Kalb in Scheiben, Zwiebel, Joghurt, Gewürze. Wenn der Spieß leer ist, ist er leer. Am nächsten Tag gibt es einen neuen.","كل يوم الصبح نشك السيخ بنفسنا: شرائح عجل، بصل، لبن وبهارات. من يخلص يخلص، وباچر سيخ جديد."]],
 karte:[{de:"Im Brot",ar:"بالخبز",g:G(`Döner Kalb|دونر عجل|Salat, Zwiebel, drei Soßen|زلاطة، بصل، ثلاث صوصات|7.5||A G
Döner Hähnchen|دونر دجاج|Salat, Rotkohl, Kräutersoße|زلاطة، لهانة، صوص أعشاب|7||A G
Falafel im Brot|فلافل بالخبز|Sechs Falafel, Hummus, Minze|ست حبات فلافل، حمص، نعناع|6.5|vg|A N
Dürüm|دوروم|Dünnes Brot, gerollt und gegrillt|خبز رقيق ملفوف ومشوي|8.5|s|A G`)},
 {de:"Auf dem Teller",ar:"بالماعون",g:G(`Dönerteller|ماعون دونر|Mit Reis oder Pommes und Salat|ويا رز أو فنگر وزلاطة|12.5||A G
Iskender|إسكندر|Brotwürfel, Tomatensoße, Joghurt, Butter|خبز، صوص طماطة، لبن، زبدة|13.9||A G
Falafelteller|ماعون فلافل|Hummus, Taboulé, eingelegtes Gemüse|حمص، تبولة، طرشي|10.9|vg|A N
Dönerbox|بوكس دونر|Fleisch, Pommes, Soße|لحم، فنگر، صوص|7.5||A G`)},
 {de:"Dazu",ar:"وياها",g:G(`Pommes|فنگر|Mit Sumak|ويا سماق|3.9|vg|
Linsensuppe|شوربة عدس|Mit Zitrone und Chili|ويا ليمون وفلفل|4.9|vg s|L
Ayran|عيران|Kalt, leicht gesalzen|بارد ومالح شوي|2|v|G
Künefe|كنافة|Warm, mit Pistazie|حارة ويا فستق|6.5|v|A G H`)}],
 bi:[["Der Spieß","السيخ"],["Vor der Glut","گدام النار"],["Frisch gefüllt","محشي هسه"]]},
{n:"Burger",ar:"برگر",shop:"Stapelweise",farbe:"#8fd0ff",schrift:"#1b1140",kd:"burger",zeiten:Z([],690,1320,690,1410),
 sinn:["Wir bauen Burger in Stockwerken, Lage für Lage und jede mit Grund.","نبني البرگر طوابق، طبقة فوق طبقة وكل وحدة إلها سبب."],
 de:"Himmelblau, laut und in Lagen gestapelt wie der Burger.",nar:"أزرق سما، قوي، ومرتب طبقات مثل البرگر.",sd:"Der Burger zerlegt sich in seine Schichten und klappt wieder zu.",sa:"البرگر يتفكك طبقات ويرجع ينضم.",xd:"Antippen, fertig",xa:"ضغطات بسيطة",
 sl:["Hoch gebaut, tief gebissen.","عالي بالبناء، قوي بالعضة."],ab:[["Neun Lagen, keine zu viel","تسع طبقات ولا وحدة زايدة"],["Brioche vom Bäcker um die Ecke, Rindfleisch, das wir morgens selbst wolfen, Käse, der wirklich schmilzt. Die Gurken legen wir selbst ein. Mehr Geheimnis gibt es nicht.","خبز بريوش من الفرن القريب، لحم بقري نفرمه الصبح، جبن يذوب صدگ، ومخلل نعمله بيدنا. ماكو سر أكثر."]],
 karte:[{de:"Burger",ar:"برگر",g:G(`Erdgeschoss|الطابق الأرضي|Ein Patty, Käse, Gurke, Haussoße|قرص لحم، جبن، خيار، صوصنا|8.9||A C G M
Zwei Etagen|طابقين|Zwei Pattys, doppelt Käse, Tomate, Zwiebel|قرصين لحم، جبن دبل، طماطة، بصل|11.9||A C G M
Dachterrasse|السطح|Zwei Pattys, Spiegelei, Chili, Röstzwiebel|قرصين، بيضة، فلفل، بصل مقرمش|13.9|s|A C G M
Grünes Haus|البيت الأخضر|Patty aus Bohnen, Avocado, Tomate|قرص فاصوليا، أفوكادو، طماطة|10.9|vg|A F M`)},
 {de:"Beilagen",ar:"الجوانب",g:G(`Pommes|فنگر|Mit Schale, zweimal frittiert|بالقشر، مقلية مرتين|3.9|vg|
Süßkartoffel|بطاطا حلوة|Mit Limettendip|ويا صوص لايم|4.9|v|C G
Zwiebelringe|حلقات بصل|Im Backteig, sechs Stück|بالعجينة، ست حبات|4.5|v|A
Krautsalat|زلاطة لهانة|Mit Apfel und Senf|ويا تفاح وخردل|3.5|vg|M`)},
 {de:"Shakes",ar:"شيك",g:G(`Vanille|فانيلا|Aus echtem Eis|من آيس كريم حقيقي|5.5|v|G
Schoko|چوكليت|Mit dunkler Schokolade|چوكليت غامق|5.5|v|G
Erdbeere|فراولة|Frische Beeren, sobald es sie gibt|فراولة طازة بموسمها|5.9|v|G
Limonade|ليمونادة|Zitrone, hausgemacht|ليمون، شغل البيت|4.2|vg|`)}],
 bi:[["Neun Lagen","تسع طبقات"],["Auseinander","مفكك"],["Von oben","من فوق"]]},
{n:"Sushi",ar:"سوشي",shop:"Erste Rolle",farbe:"#ff8a6b",schrift:"#131a3a",kd:"sushi",zeiten:Z([1],720,1320,720,1380),
 sinn:["Hier spielt die erste Rolle, die du vom Band nimmst, auch die Hauptrolle.","أول رول تاخذه من الحزام هو بطل الگعدة."],
 de:"Lachsrosa und Tinte. Die Farbe vom Teller ist der Preis.",nar:"لون سلمون وحبر. لون الماعون هو السعر.",sd:"Das Laufband bringt mit jedem Scrollen den nächsten Teller.",sa:"الحزام يجيب ماعون جديد ويا كل سكرول.",xd:"Freie Zeit in der Wochentafel",xa:"وقت فارغ بجدول الأسبوع",
 sl:["Nimm, was vorbeikommt.","اخذ اللي يمر من يمك."],ab:[["Fünf Farben, fünf Preise","خمس ألوان، خمس أسعار"],["Setz dich ans Band und nimm, was dir gefällt. Am Ende zählen wir die Teller. Der Fisch kommt dienstags und freitags, und wenn er weg ist, ist er weg.","گعد يم الحزام واخذ اللي يعجبك. بالأخير نعد المواعين. السمك يوصل الثلاثاء والجمعة، ومن يخلص يخلص."]],
 karte:[{de:"Blauer Teller",ar:"الماعون الأزرق",f:"#1f5fae",g:G(`Nigiri Lachs|نيگيري سلمون|Zwei Stück|حبتين|4.9||D F
Nigiri Garnele|نيگيري ربيان|Zwei Stück, gekocht|حبتين، مطبوخ|4.9||B F`)},
 {de:"Weißer Teller",ar:"الماعون الأبيض",f:"#ffffff",g:G(`Maki Lachs und Avocado|ماكي سلمون وأفوكادو|Vier Stück|أربع حبات|4.2||D F
Maki Thunfisch|ماكي تونة|Vier Stück, mit Frühlingslauch|أربع حبات ويا بصل أخضر|4.2|s|D F`)},
 {de:"Roter Teller",ar:"الماعون الأحمر",f:"#c8321f",g:G(`Nigiri Thunfisch|نيگيري تونة|Zwei Stück|حبتين|5.9||D F
Sashimi Lachs|ساشيمي سلمون|Fünf Scheiben|خمس شرايح|5.9||D F`)},
 {de:"Schwarzer Teller",ar:"الماعون الأسود",f:"#23262b",g:G(`Nigiri Tamago|نيگيري تاماگو|Süßes Omelett, zwei Stück|بيض حلو، حبتين|3.9|v|C F
Inari|إيناري|Gefüllte Tofutaschen|جيوب توفو محشية|3.9|vg|F N`)},
 {de:"Grüner Teller",ar:"الماعون الأخضر",f:"#2f8a63",g:G(`Maki Gurke|ماكي خيار|Vier Stück, mit Sesam|أربع حبات ويا سمسم|3.2|vg|F N
Edamame|إدامامي|Mit Meersalz|ويا ملح بحر|3.2|vg|F
Misosuppe|شوربة ميسو|Tofu, Wakame|توفو وأعشاب بحر|3.2|vg|F`)}],
 bi:[["Nigiri Lachs","نيگيري سلمون"],["Maki","ماكي"],["Nigiri Thunfisch","نيگيري تونة"]]},
{n:"Café",ar:"كافيه",shop:"Zweite Tasse",farbe:"#d9d2f5",schrift:"#34190e",kd:"tasse",zeiten:Z([],480,1080,540,1080),
 sinn:["Die erste weckt dich. Wegen der zweiten bleibst du sitzen.","الأولى تصحّيك، والثانية تخليك تبقى."],
 de:"Flieder und Espresso, ruhig gesetzt wie eine Buchseite.",nar:"ليلكي وإسبريسو، هادئ مثل صفحة كتاب.",sd:"Die Milch läuft in die Tasse und zeichnet das Muster.",sa:"الحليب ينزل بالكوب ويرسم الشكل.",xd:"Ein Satz zum Ausfüllen",xa:"جملة وحدة تكملها",
 sl:["Bleib noch auf eine.","ابقى لكوب ثاني."],ab:[["Kein Strom an drei Tischen, mit Absicht","ثلاث طاولات بدون كهرباء، عن قصد"],["Am Fenster gibt es Steckdosen, hinten nicht. Dort liegen Zeitungen, und die Leute reden miteinander. Der Kaffee kommt aus einer kleinen Rösterei, der Kuchen aus unserer Küche.","يم الشباك أكو نقاط كهرباء، ورا ماكو. هناك جرايد وناس تسولف. القهوة من محمصة صغيرة والكيك من مطبخنا."]],
 karte:[{de:"Morgens",ar:"الصبح",g:G(`Croissant|كرواسون|Mit Butter und Marmelade|ويا زبدة ومربى|3.9|v|A G
Bircher Müsli|بيرشر موسلي|Apfel, Haselnuss, Joghurt|تفاح، بندق، لبن|6.5|v|A G H
Schakschuka|شكشوكة|Zwei Eier, Tomate, Brot|بيضتين، طماطة، خبز|9.9|v s|A C
Frühstück für zwei|ريوگ لشخصين|Käse, Eier, Obst, Brotkorb|أجبان، بيض، فواكه، سلة خبز|24|v|A C G`)},
 {de:"Aus der Maschine",ar:"من المكينة",g:G(`Espresso|إسبريسو|Schokoladig, wenig Säure|طعم چوكليت، حموضة قليلة|2.4|vg|
Cappuccino|كابتشينو|Mit Muster obendrauf|ويا رسمة من فوق|3.6|v|G
Flat White|فلات وايت|Doppelter Espresso, wenig Milch|إسبريسو دبل، حليب قليل|3.9|v|G
Filterkaffee|قهوة فلتر|Jeden Tag eine andere Bohne|كل يوم حبوب مختلفة|3.2|vg|`)},
 {de:"Aus dem Ofen",ar:"من الفرن",g:G(`Käsekuchen|چيزكيك|Nach Omas Rezept, ohne Boden|على وصفة الجدة، بدون قاعدة|4.5|v|C G
Möhrenkuchen|كيكة جزر|Mit Walnuss|ويا جوز|4.2|vg|A H
Zimtschnecke|سينامون رول|Nur solange warm|طالما حارة بس|3.8|v|A G
Zitronentarte|تارت ليمون|Sauer genug|حامضة بالگد المضبوط|4.6|v|A C G`)}],
 bi:[["Der Moment danach","اللحظة وراها"],["Mit Croissant","ويا كرواسون"],["Vor der Milch","قبل الحليب"]]},
{n:"Orient",ar:"شرقي",shop:"Sufra",farbe:"#1c3f94",schrift:"#fff4d6",kd:"sufra",zeiten:Z([],720,1380,720,1440),
 sinn:["Sufra heißt auf Arabisch der gedeckte Tisch. Und der ist bei uns nie halb leer.","السفرة عدنا ما تنفرش ناقصة."],
 de:"Lapisblau und Ocker, jedes Gericht in beiden Sprachen.",nar:"أزرق لازورد وذهبي، كل طبق باللغتين.",sd:"Der Tisch füllt sich, Schale für Schale, bis zum Tee.",sa:"السفرة تنفرش صحن ورا صحن لحد الچاي.",xd:"Tisch im Plan antippen",xa:"يضغط عالطاولة بالمخطط",
 sl:["Setz dich, es ist genug da.","گعد، الخير واجد."],ab:[["Alles kommt auf einmal, alles in die Mitte","كل شي ينزل سوة وبالنص"],["Bei uns bestellt keiner nur für sich. Reis und Lamm kommen in die Mitte, drumherum Mezze, Turschi und warmes Samoon. Den Tee nach dem Essen gibt es im Istikan, wie zu Hause in Bagdad.","عدنا محد يطلب لنفسه بس. التمن واللحم بالنص، وحواليه المزات والطرشي والصمون الحار. وورا الأكل چاي بالاستكان، مثل بغداد."]],
 karte:[{de:"Mezze",ar:"مزة",g:G(`Hummus|حمص|Kichererbsen, Tahina, Olivenöl|حمص، طحينة، زيت زيتون|6.5|vg|N
Taboulé|تبولة|Petersilie, Bulgur, Zitrone|معدنوس، برغل، ليمون|6.9|vg|A
Mutabbal|متبل|Aubergine aus dem Feuer|باذنجان عالنار|6.9|v|G N
Turschi|طرشي|Eingelegtes Gemüse, scharf|خضار مخللة، حارة|4.5|vg s|`)},
 {de:"Vom Grill",ar:"من الشواية",g:G(`Kebab|كباب عراقي|Lamm und Rind, Sumakzwiebeln|غنم وعجل، بصل بسماق|15.9||A
Tikka|تكة|Lammwürfel, gegrillte Tomate|تكة غنم، طماطة مشوية|16.9||A
Hähnchen|تكة دجاج|In Joghurt und Safran mariniert|متبلة باللبن والزعفران|14.9||G
Masgouf|مسگوف|Ganzer Karpfen am offenen Feuer|سمكة كاملة على النار|24.9||D`)},
 {de:"Topf und Tee",ar:"القدر والچاي",g:G(`Quzi|قوزي|Lamm auf Reis, Mandeln, Rosinen|لحم على تمن، لوز، كشمش|18.9||H
Dolma|دولمة|Gefüllte Zwiebeln und Weinblätter|بصل وورق عنب محشي|14.9|v|
Kleicha|كليچة|Dattelgebäck mit Kardamom|بالتمر والهيل|4.5|v|A G
Tschai|چاي|Im Istikan, mit Kardamom|باستكان ويا هيل|2.5|vg|`)}],
 bi:[["Der gedeckte Tisch","السفرة كاملة"],["Quzi in der Mitte","القوزي بالنص"],["Aus der Nähe","من قريب"]]},
{n:"Fine Dining",ar:"مطعم راقي",shop:"Siebter Gang",farbe:"#2a0f22",schrift:"#f4e3ea",kd:"glocke",zeiten:Z([0,1],1080,1380,1080,1410),
 sinn:["Sechs Gänge stehen auf der Karte. Der siebte steht nirgends.","ست أطباق مكتوبة بالمنيو، والسابع ما مكتوب بأي مكان."],
 de:"Aubergine und Silber, ein Menü in sieben Gängen.",nar:"باذنجاني وفضي، منيو من سبع أطباق.",sd:"Die Glocke hebt sich und gibt den vierten Gang frei.",sa:"الغطا الفضي يرتفع ويبين الطبق الرابع.",xd:"Ein Satz zum Ausfüllen",xa:"جملة وحدة تكملها",
 sl:["Nehmen Sie sich den Abend.","خلّي المسا إلك."],ab:[["Zwölf Stühle, ein Abend","12 كرسي، ومسا واحد"],["Jeder Tisch wird nur einmal am Abend vergeben. Niemand wartet auf Ihren Platz. Die Küche ist offen, und wer Fragen hat, geht einfach hin.","كل طاولة تنحجز مرة وحدة بالمسا. محد ينتظر مكانك. المطبخ مفتوح، واللي عنده سؤال يروح يسأل."]],
 karte:[{de:"Das Menü",ar:"المنيو",preis:98,g:G(`Rote Bete|شوندر|Meerrettich, Apfel, Dill|فجل حار، تفاح، شبت|0|v|G
Makrele|سمك ماكريل|Gurke, Buttermilch, Schnittlauchöl|خيار، لبن، زيت ثوم معمر|0||D G
Sellerie|كرفس|Als klare Suppe, mit Haselnuss|شوربة صافية ويا بندق|0|vg|H L
Jakobsmuschel|محار|Erbse, braune Butter, Kräuter|بزاليا، زبدة محمصة، أعشاب|0||G R
Ravioli|رافيولي|Ricotta, Zitrone, Salbei|ريكوتا، ليمون، ميرمية|0|v|A C G
Rinderfilet|فيليه عجل|Petersilienwurzel, eingekochter Jus|جذر معدنوس، مرق مركز|0||G L
Der siebte Gang|الطبق السابع|Steht nirgends. Fragen Sie nicht, warten Sie.|ما مكتوب. لا تسأل، انتظر.|0||`)},
 {de:"Begleitung und Einzelnes",ar:"مشروبات وأطباق مفردة",g:G(`Alkoholfreie Begleitung|مشروبات بدون كحول|Sechs Gläser, passend zum Menü|ست أكواب حسب الأطباق|42|vg|
Vegetarisches Menü|منيو نباتي|Sieben Gänge ohne Fisch und Fleisch|سبع أطباق بدون لحم وسمك|84|v|A C G
Käse vom Wagen|أجبان من العربة|Fünf Sorten, Früchtebrot|خمس أنواع وخبز فواكه|16|v|A G H
Kaffee und Kleines|قهوة وحلويات صغيرة|Mit drei Pralinen|ويا ثلاث برالين|8|v|G H`)}],
 bi:[["Jakobsmuschel, Erbse","محار وبزاليا"],["Der Moment davor","اللحظة قبلها"],["Aus der Nähe","من قريب"]]},
{n:"Eisdiele",ar:"آيس كريم",shop:"Drei Kugeln",farbe:"#cfe8b4",schrift:"#4a1230",kd:"eis",zeiten:Z([],660,1260,660,1320),
 sinn:["Zwei sind zu wenig, vier fallen runter.","اثنين قليل، وأربعة توگع."],
 de:"Pistazie und Erdbeere. Gäste bauen ihr Eis selbst.",nar:"فستق وفراولة، والزبون يبني آيسكريمه بيده.",sd:"Drei Kugeln fallen auf die Waffel, dann kommen Soße und Streusel.",sa:"ثلاث كرات توگع عالبسكت وبعدها الصوص والرشة.",xd:"Antippen, fertig",xa:"ضغطات بسيطة",
 sl:["Noch eine geht immer.","بعد وحدة دايماً تصير."],ab:[["Morgens gerührt, abends weg","ينعمل الصبح ويخلص بالليل"],["Milch vom Hof, Früchte, Nüsse, Zucker. Pulver haben wir nicht im Haus. Neun Sorten passen in die Theke, und welche das sind, entscheidet die Jahreszeit.","حليب من المزرعة، فواكه، مكسرات، سكر. ماكو بودرة عدنا. تسع نكهات بالواجهة، والموسم يقرر شنو هي."]],
 karte:[{de:"Sorten",ar:"النكهات",kugel:1.8,g:G(`Vanille|فانيلا|Mit echter Schote|من الحبة الحقيقية|1.8|v|C G|#fbeecb
Erdbeere|فراولة|Sorbet, ohne Milch|سوربيه بدون حليب|1.8|vg||#ff8fa8
Pistazie|فستق|Aus gerösteten Nüssen|من فستق محمص|1.8|v|G H|#a9d67c
Schokolade|چوكليت|Siebzig Prozent|سبعين بالمية|1.8|v|G|#6a3420
Haselnuss|بندق|Aus dem Piemont|من بيمونتي|1.8|v|G H|#c99a62
Mango|مانگا|Sorbet, ohne Milch|سوربيه بدون حليب|1.8|vg||#ffb52e
Zitrone|ليمون|Sorbet, sehr sauer|سوربيه، حامض كلش|1.8|vg||#fff27a
Heidelbeere|توت أزرق|Mit Joghurt|ويا لبن|1.8|v|G|#8a7fd6
Halwa|حلاوة|Sesam und Honig|سمسم وعسل|1.8|v|G N|#e6d3a8`)},
 {de:"Becher",ar:"كوب",g:G(`Spaghettieis|سباگيتي آيس|Vanille, Erdbeersoße, Kokos|فانيلا، صوص فراولة، جوز هند|7.5|v|C G
Bananensplit|بنانا سبلت|Drei Kugeln, Banane, Schokolade|ثلاث كرات، موز، چوكليت|8.5|v|C G
Eiskaffee|آيس كوفي|Vanille, kalter Kaffee, Sahne|فانيلا، قهوة باردة، كريمة|5.5|v|C G
Kinderbecher|كوب الأطفال|Eine Kugel mit Gesicht|كرة ويا وجه|3.5|v|C G`)},
 {de:"Warm",ar:"حار",g:G(`Waffel|وافل|Mit Kirschen|ويا كرز|5.5|v|A C G
Affogato|أفوگاتو|Vanille mit Espresso übergossen|فانيلا وفوگها إسبريسو|4.5|v|C G
Kakao|كاكاو|Mit Sahne|ويا كريمة|3.9|v|G
Espresso|إسبريسو|Kurz|قصير|2.2|vg|`)}],
 bi:[["Mit allem","بكل شي"],["Drei Sorten","ثلاث نكهات"],["Von oben","من فوق"]]}
];
