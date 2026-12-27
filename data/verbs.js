// Дієслова з прийменниками. Як додати нове: README.md, розділ «Як додати дієслово».
// У прикладах [квадратні дужки] виділяють прийменник і артикль.
// hint – іменник у Nominativ для вправи з пропуском, gender: m, f, n або pl.
// alt – інші можливі прийменники (не стануть хибними варіантами), also – інші правильні відповіді.
window.VERBS = [
  {
    id: "sich-freuen-auf", verb: "sich freuen", prep: "auf", case: "Akk", level: "B1",
    translation: "радіти тому, що буде",
    examples: [
      { de: "Ich freue mich [auf den] Urlaub.", uk: "Я з нетерпінням чекаю на відпустку." },
      { de: "Die Kinder freuen sich [auf das] Wochenende.", uk: "Діти з нетерпінням чекають на вихідні." }
    ],
    gap: "Wir freuen uns ___ Ferien.", gapUk: "Ми з нетерпінням чекаємо на канікули.",
    answer: "auf die", hint: "die Ferien", gender: "pl",
    note: "auf: подія ще попереду."
  },
  {
    id: "sich-freuen-ueber", verb: "sich freuen", prep: "über", case: "Akk", level: "B1",
    translation: "радіти тому, що вже є",
    examples: [
      { de: "Sie freut sich [über das] Geschenk.", uk: "Вона радіє подарунку." },
      { de: "Er freut sich [über meinen] Besuch.", uk: "Він радіє моєму візиту." }
    ],
    gap: "Er freut sich ___ gute Note.", gapUk: "Він радіє добрій оцінці.",
    answer: "über die", hint: "die Note", gender: "f",
    note: "über: це вже є або вже сталося."
  },
  {
    id: "bestehen-auf", verb: "bestehen", prep: "auf", case: "Dat", level: "B2",
    translation: "наполягати на",
    examples: [
      { de: "Er besteht [auf seinem] Recht.", uk: "Він наполягає на своєму праві." },
      { de: "Der Kunde besteht [auf einer] schriftlichen Antwort.", uk: "Клієнт наполягає на письмовій відповіді." }
    ],
    gap: "Die Chefin besteht ___ Termin.", gapUk: "Керівниця наполягає на призначеній даті.",
    answer: "auf dem", hint: "der Termin", gender: "m",
    note: "bestehen auf: наполягати, bestehen aus: складатися."
  },
  {
    id: "bestehen-aus", verb: "bestehen", prep: "aus", case: "Dat", level: "B1",
    translation: "складатися з",
    examples: [
      { de: "Die Prüfung besteht [aus einem] schriftlichen und einem mündlichen Teil.", uk: "Іспит складається з письмової та усної частин." },
      { de: "Wasser besteht [aus] Wasserstoff und Sauerstoff.", uk: "Вода складається з водню та кисню." }
    ],
    gap: "Das Team besteht ___ Chefin und zwei Assistenten.", gapUk: "Команда складається з керівниці та двох асистентів.",
    answer: "aus einer", hint: "eine Chefin", gender: "f",
    note: "bestehen aus: складатися, bestehen auf: наполягати."
  },
  {
    id: "leiden-an", verb: "leiden", prep: "an", case: "Dat", level: "B2",
    translation: "хворіти на",
    examples: [
      { de: "Mein Großvater leidet [an einer] Herzkrankheit.", uk: "Мій дідусь має хворобу серця." },
      { de: "Viele Menschen leiden [an] Schlafstörungen.", uk: "Багато людей має розлади сну." }
    ],
    gap: "Sie leidet ___ seltenen Krankheit.", gapUk: "Вона хворіє на рідкісну хворобу.",
    answer: "an einer", hint: "eine Krankheit", gender: "f",
    note: "an: назва хвороби."
  },
  {
    id: "leiden-unter", verb: "leiden", prep: "unter", case: "Dat", level: "B2",
    translation: "страждати від",
    examples: [
      { de: "Die Nachbarn leiden [unter dem] Lärm.", uk: "Сусіди страждають від шуму." },
      { de: "Er leidet [unter der] Trennung von seiner Familie.", uk: "Він страждає від розлуки з родиною." }
    ],
    gap: "Viele Tiere leiden ___ Hitze.", gapUk: "Багато тварин страждає від спеки.",
    answer: "unter der", hint: "die Hitze", gender: "f",
    note: "unter: обставини, які завдають страждань."
  },
  {
    id: "warten-auf", verb: "warten", prep: "auf", case: "Akk", level: "B1",
    translation: "чекати на",
    examples: [
      { de: "Ich warte [auf den] Bus.", uk: "Я чекаю на автобус." },
      { de: "Wir warten [auf eine] Antwort.", uk: "Ми чекаємо на відповідь." }
    ],
    gap: "Wir warten ___ nächsten Zug.", gapUk: "Ми чекаємо на наступний поїзд.",
    answer: "auf den", hint: "der Zug", gender: "m"
  },
  {
    id: "denken-an", verb: "denken", prep: "an", case: "Akk", level: "B1",
    translation: "думати про, пам’ятати про",
    examples: [
      { de: "Ich denke oft [an meine] Familie.", uk: "Я часто думаю про свою родину." },
      { de: "Denk bitte [an den] Schlüssel!", uk: "Пам’ятай, будь ласка, про ключ!" }
    ],
    gap: "Er denkt ständig ___ Prüfung.", gapUk: "Він постійно думає про іспит.",
    answer: "an die", hint: "die Prüfung", gender: "f",
    alt: ["über"]
  },
  {
    id: "sich-erinnern-an", verb: "sich erinnern", prep: "an", case: "Akk", level: "B1",
    translation: "пам’ятати, згадувати",
    examples: [
      { de: "Ich erinnere mich gern [an die] Schulzeit.", uk: "Я люблю згадувати шкільні роки." },
      { de: "Erinnerst du dich [an unseren] ersten Urlaub?", uk: "Ти пам’ятаєш нашу першу відпустку?" }
    ],
    gap: "Sie erinnert sich nicht ___ Namen des Arztes.", gapUk: "Вона не пам’ятає імені лікаря.",
    answer: "an den", hint: "der Name", gender: "m"
  },
  {
    id: "teilnehmen-an", verb: "teilnehmen", prep: "an", case: "Dat", level: "B1",
    translation: "брати участь у",
    examples: [
      { de: "Sie nimmt [an einem] Deutschkurs teil.", uk: "Вона бере участь у курсі німецької." },
      { de: "Alle haben [an der] Besprechung teilgenommen.", uk: "Усі взяли участь у нараді." }
    ],
    gap: "Er nimmt ___ Wettbewerb teil.", gapUk: "Він бере участь у конкурсі.",
    answer: "an dem", hint: "der Wettbewerb", gender: "m"
  },
  {
    id: "sich-beschaeftigen-mit", verb: "sich beschäftigen", prep: "mit", case: "Dat", level: "B1",
    translation: "займатися чимось",
    examples: [
      { de: "Ich beschäftige mich [mit der] Geschichte Deutschlands.", uk: "Я вивчаю історію Німеччини." },
      { de: "Er beschäftigt sich viel [mit seinen] Kindern.", uk: "Він багато займається своїми дітьми." }
    ],
    gap: "Wir beschäftigen uns heute ___ Thema Umwelt.", gapUk: "Сьогодні ми займаємося темою довкілля.",
    answer: "mit dem", hint: "das Thema", gender: "n"
  },
  {
    id: "sich-interessieren-fuer", verb: "sich interessieren", prep: "für", case: "Akk", level: "B1",
    translation: "цікавитися",
    examples: [
      { de: "Ich interessiere mich [für] moderne Kunst.", uk: "Я цікавлюся сучасним мистецтвом." },
      { de: "Interessierst du dich [für den] Job?", uk: "Тебе цікавить ця робота?" }
    ],
    gap: "Sie interessiert sich ___ neue Kamera.", gapUk: "Вона цікавиться новою камерою.",
    answer: "für die", hint: "die Kamera", gender: "f"
  },
  {
    id: "sich-bewerben-um", verb: "sich bewerben", prep: "um", case: "Akk", level: "B1",
    translation: "подавати заяву на",
    examples: [
      { de: "Er bewirbt sich [um einen] Studienplatz.", uk: "Він подає заяву на місце в університеті." },
      { de: "Sie hat sich [um die] Stelle beworben.", uk: "Вона подала заяву на цю посаду." }
    ],
    gap: "Ich bewerbe mich ___ Stipendium.", gapUk: "Я подаю заяву на стипендію.",
    answer: "um ein", hint: "ein Stipendium", gender: "n",
    alt: ["auf", "für"],
    also: ["auf ein"],
    note: "Кажуть і sich bewerben auf + Akkusativ, коли йдеться про оголошення."
  },
  {
    id: "sich-gewoehnen-an", verb: "sich gewöhnen", prep: "an", case: "Akk", level: "B1",
    translation: "звикати до",
    examples: [
      { de: "Ich gewöhne mich langsam [an das] Klima.", uk: "Я поступово звикаю до клімату." },
      { de: "Die Katze gewöhnt sich [an die] neue Wohnung.", uk: "Кішка звикає до нової квартири." }
    ],
    gap: "Er gewöhnt sich ___ frühen Arbeitsbeginn.", gapUk: "Він звикає до раннього початку роботи.",
    answer: "an den", hint: "der Arbeitsbeginn", gender: "m"
  },
  {
    id: "achten-auf", verb: "achten", prep: "auf", case: "Akk", level: "B1",
    translation: "звертати увагу на, дбати про",
    examples: [
      { de: "Achten Sie bitte [auf die] Verkehrszeichen!", uk: "Зважайте, будь ласка, на дорожні знаки!" },
      { de: "Sie achtet [auf ihre] Gesundheit.", uk: "Вона дбає про своє здоров’я." }
    ],
    gap: "Beim Schreiben achte ich ___ Rechtschreibung.", gapUk: "Коли пишу, я звертаю увагу на правопис.",
    answer: "auf die", hint: "die Rechtschreibung", gender: "f"
  },
  {
    id: "abhaengen-von", verb: "abhängen", prep: "von", case: "Dat", level: "B1",
    translation: "залежати від",
    examples: [
      { de: "Der Preis hängt [von der] Größe ab.", uk: "Ціна залежить від розміру." },
      { de: "Das hängt [vom] Wetter ab.", uk: "Це залежить від погоди." }
    ],
    gap: "Das Ergebnis hängt ___ Team ab.", gapUk: "Результат залежить від команди.",
    answer: "von dem", hint: "das Team", gender: "n"
  },
  {
    id: "sich-kuemmern-um", verb: "sich kümmern", prep: "um", case: "Akk", level: "B1",
    translation: "піклуватися про, дбати про",
    examples: [
      { de: "Sie kümmert sich [um ihre] kranke Mutter.", uk: "Вона доглядає хвору матір." },
      { de: "Kannst du dich [um die] Tickets kümmern?", uk: "Можеш подбати про квитки?" }
    ],
    gap: "Er kümmert sich ___ Hund der Nachbarn.", gapUk: "Він доглядає собаку сусідів.",
    answer: "um den", hint: "der Hund", gender: "m"
  },
  {
    id: "bitten-um", verb: "bitten", prep: "um", case: "Akk", level: "B1",
    translation: "просити про",
    examples: [
      { de: "Ich bitte Sie [um einen] Rat.", uk: "Я прошу у вас поради." },
      { de: "Er hat mich [um] Hilfe gebeten.", uk: "Він попросив мене про допомогу." }
    ],
    gap: "Darf ich Sie ___ Gefallen bitten?", gapUk: "Можна попросити вас про послугу?",
    answer: "um einen", hint: "ein Gefallen", gender: "m"
  },
  {
    id: "danken-fuer", verb: "danken", prep: "für", case: "Akk", level: "B1",
    translation: "дякувати за",
    examples: [
      { de: "Ich danke dir [für die] Einladung.", uk: "Дякую тобі за запрошення." },
      { de: "Wir danken Ihnen [für Ihre] Unterstützung.", uk: "Дякуємо вам за підтримку." }
    ],
    gap: "Sie dankt ihm ___ Blumen.", gapUk: "Вона дякує йому за квіти.",
    answer: "für die", hint: "die Blumen", gender: "pl"
  },
  {
    id: "sich-entschuldigen-fuer", verb: "sich entschuldigen", prep: "für", case: "Akk", level: "B1",
    translation: "вибачатися за",
    examples: [
      { de: "Ich entschuldige mich [für die] Verspätung.", uk: "Перепрошую за запізнення." },
      { de: "Er hat sich [für seinen] Fehler entschuldigt.", uk: "Він вибачився за свою помилку." }
    ],
    gap: "Die Firma entschuldigt sich ___ Irrtum.", gapUk: "Фірма вибачається за помилку.",
    answer: "für den", hint: "der Irrtum", gender: "m",
    alt: ["bei"],
    note: "Перед ким вибачаються: bei + Dativ."
  },
  {
    id: "sich-aergern-ueber", verb: "sich ärgern", prep: "über", case: "Akk", level: "B1",
    translation: "сердитися на, дратуватися через",
    examples: [
      { de: "Ich ärgere mich [über den] Stau.", uk: "Мене дратує затор." },
      { de: "Sie ärgert sich [über ihren] Chef.", uk: "Вона сердиться на свого начальника." }
    ],
    gap: "Er ärgert sich ___ schlechte Wetter.", gapUk: "Його дратує погана погода.",
    answer: "über das", hint: "das Wetter", gender: "n"
  },
  {
    id: "sich-beschweren-ueber", verb: "sich beschweren", prep: "über", case: "Akk", level: "B1",
    translation: "скаржитися на",
    examples: [
      { de: "Die Gäste beschweren sich [über das] Essen.", uk: "Гості скаржаться на їжу." },
      { de: "Er hat sich [über den] Service beschwert.", uk: "Він поскаржився на обслуговування." }
    ],
    gap: "Sie beschwert sich ___ hohe Rechnung.", gapUk: "Вона скаржиться на високий рахунок.",
    answer: "über die", hint: "die Rechnung", gender: "f",
    alt: ["bei"],
    note: "Кому скаржаться: bei + Dativ."
  },
  {
    id: "sprechen-ueber", verb: "sprechen", prep: "über", case: "Akk", level: "B1",
    translation: "говорити про",
    examples: [
      { de: "Wir sprechen [über die] Zukunft.", uk: "Ми говоримо про майбутнє." },
      { de: "Er spricht nicht gern [über seine] Arbeit.", uk: "Він неохоче говорить про свою роботу." }
    ],
    gap: "Sie sprechen ___ neuen Film.", gapUk: "Вони говорять про новий фільм.",
    answer: "über den", hint: "der Film", gender: "m",
    alt: ["von", "mit"],
    also: ["von dem"],
    note: "Можна й sprechen von + Dativ. З ким говорять: mit + Dativ."
  },
  {
    id: "diskutieren-ueber", verb: "diskutieren", prep: "über", case: "Akk", level: "B1",
    translation: "обговорювати",
    examples: [
      { de: "Wir diskutieren [über den] Klimawandel.", uk: "Ми обговорюємо зміну клімату." },
      { de: "Die Klasse diskutierte [über ein] aktuelles Thema.", uk: "Клас обговорював актуальну тему." }
    ],
    gap: "Das Team diskutiert ___ Vorschlag der Chefin.", gapUk: "Команда обговорює пропозицію керівниці.",
    answer: "über den", hint: "der Vorschlag", gender: "m",
    alt: ["mit"]
  },
  {
    id: "traeumen-von", verb: "träumen", prep: "von", case: "Dat", level: "B1",
    translation: "мріяти про, бачити уві сні",
    examples: [
      { de: "Sie träumt [von einer] Weltreise.", uk: "Вона мріє про навколосвітню подорож." },
      { de: "Ich habe [von meinem] Bruder geträumt.", uk: "Мені наснився мій брат." }
    ],
    gap: "Er träumt ___ eigenen Haus.", gapUk: "Він мріє про власний будинок.",
    answer: "von einem", hint: "ein Haus", gender: "n"
  },
  {
    id: "sich-verlieben-in", verb: "sich verlieben", prep: "in", case: "Akk", level: "B1",
    translation: "закохуватися в",
    examples: [
      { de: "Er hat sich [in eine] Kollegin verliebt.", uk: "Він закохався в колегу по роботі." },
      { de: "Viele Touristen verlieben sich [in die] Stadt.", uk: "Багато туристів закохується в це місто." }
    ],
    gap: "Sie verliebt sich ___ Nachbarn ihrer Freundin.", gapUk: "Вона закохується в сусіда своєї подруги.",
    answer: "in den", hint: "der Nachbar", gender: "m"
  },
  {
    id: "glauben-an", verb: "glauben", prep: "an", case: "Akk", level: "B1",
    translation: "вірити в",
    examples: [
      { de: "Viele Menschen glauben [an ein] Leben nach dem Tod.", uk: "Багато людей вірить у життя після смерті." },
      { de: "Ich glaube [an dich].", uk: "Я вірю в тебе." }
    ],
    gap: "Die Trainerin glaubt ___ Mannschaft.", gapUk: "Тренерка вірить у команду.",
    answer: "an die", hint: "die Mannschaft", gender: "f"
  },
  {
    id: "hoffen-auf", verb: "hoffen", prep: "auf", case: "Akk", level: "B1",
    translation: "сподіватися на",
    examples: [
      { de: "Wir hoffen [auf ein] Wunder.", uk: "Ми сподіваємося на диво." },
      { de: "Die Bauern hoffen [auf] Regen.", uk: "Фермери сподіваються на дощ." }
    ],
    gap: "Er hofft ___ positive Antwort.", gapUk: "Він сподівається на позитивну відповідь.",
    answer: "auf eine", hint: "eine Antwort", gender: "f"
  },
  {
    id: "sich-verlassen-auf", verb: "sich verlassen", prep: "auf", case: "Akk", level: "B1",
    translation: "покладатися на",
    examples: [
      { de: "Du kannst dich [auf mich] verlassen.", uk: "Ти можеш на мене покластися." },
      { de: "Ich verlasse mich [auf dein] Wort.", uk: "Я покладаюся на твоє слово." }
    ],
    gap: "Man kann sich ___ Wetterbericht nicht immer verlassen.", gapUk: "На прогноз погоди не завжди можна покластися.",
    answer: "auf den", hint: "der Wetterbericht", gender: "m"
  },
  {
    id: "reagieren-auf", verb: "reagieren", prep: "auf", case: "Akk", level: "B1",
    translation: "реагувати на",
    examples: [
      { de: "Er reagierte ruhig [auf die] Kritik.", uk: "Він спокійно відреагував на критику." },
      { de: "Meine Haut reagiert [auf diese] Creme.", uk: "Моя шкіра реагує на цей крем." }
    ],
    gap: "Sie hat nicht ___ Brief reagiert.", gapUk: "Вона не відреагувала на лист.",
    answer: "auf den", hint: "der Brief", gender: "m"
  },
  {
    id: "verzichten-auf", verb: "verzichten", prep: "auf", case: "Akk", level: "B2",
    translation: "відмовлятися від",
    examples: [
      { de: "Ich verzichte [auf den] Nachtisch.", uk: "Я відмовляюся від десерту." },
      { de: "Sie verzichtet [auf ihr] Auto und fährt Rad.", uk: "Вона відмовляється від авто і їздить велосипедом." }
    ],
    gap: "Wir verzichten dieses Jahr ___ Urlaub.", gapUk: "Цього року ми відмовляємося від відпустки.",
    answer: "auf den", hint: "der Urlaub", gender: "m"
  },
  {
    id: "antworten-auf", verb: "antworten", prep: "auf", case: "Akk", level: "B1",
    translation: "відповідати на",
    examples: [
      { de: "Bitte antworten Sie [auf meine] Frage.", uk: "Будь ласка, дайте відповідь на моє запитання." },
      { de: "Er hat noch nicht [auf die] E-Mail geantwortet.", uk: "Він ще не відповів на електронний лист." }
    ],
    gap: "Sie antwortet ___ Schreiben vom Amt.", gapUk: "Вона відповідає на лист з установи.",
    answer: "auf das", hint: "das Schreiben", gender: "n"
  },
  {
    id: "sich-vorbereiten-auf", verb: "sich vorbereiten", prep: "auf", case: "Akk", level: "B1",
    translation: "готуватися до",
    examples: [
      { de: "Ich bereite mich [auf die] Prüfung vor.", uk: "Я готуюся до іспиту." },
      { de: "Das Team bereitet sich [auf das] Spiel vor.", uk: "Команда готується до гри." }
    ],
    gap: "Sie bereitet sich ___ Vorstellungsgespräch vor.", gapUk: "Вона готується до співбесіди.",
    answer: "auf das", hint: "das Vorstellungsgespräch", gender: "n"
  },
  {
    id: "sich-konzentrieren-auf", verb: "sich konzentrieren", prep: "auf", case: "Akk", level: "B1",
    translation: "зосереджуватися на",
    examples: [
      { de: "Ich kann mich nicht [auf den] Text konzentrieren.", uk: "Я не можу зосередитися на тексті." },
      { de: "Konzentrier dich [auf deine] Aufgabe!", uk: "Зосередься на своєму завданні!" }
    ],
    gap: "Er konzentriert sich ___ Wesentliche.", gapUk: "Він зосереджується на головному.",
    answer: "auf das", hint: "das Wesentliche", gender: "n"
  },
  {
    id: "fragen-nach", verb: "fragen", prep: "nach", case: "Dat", level: "B1",
    translation: "питати про",
    examples: [
      { de: "Ein Tourist fragte [nach dem] Weg.", uk: "Турист запитав дорогу." },
      { de: "Sie fragt oft [nach dir].", uk: "Вона часто питає про тебе." }
    ],
    gap: "Der Kunde fragt ___ Preis.", gapUk: "Клієнт запитує про ціну.",
    answer: "nach dem", hint: "der Preis", gender: "m"
  },
  {
    id: "suchen-nach", verb: "suchen", prep: "nach", case: "Dat", level: "B1",
    translation: "шукати",
    examples: [
      { de: "Die Polizei sucht [nach dem] Täter.", uk: "Поліція шукає злочинця." },
      { de: "Wir suchen [nach einer] Lösung.", uk: "Ми шукаємо рішення." }
    ],
    gap: "Er sucht ___ Brille.", gapUk: "Він шукає свої окуляри.",
    answer: "nach seiner", hint: "seine Brille", gender: "f"
  },
  {
    id: "sich-erkundigen-nach", verb: "sich erkundigen", prep: "nach", case: "Dat", level: "B2",
    translation: "довідуватися про",
    examples: [
      { de: "Ich möchte mich [nach den] Öffnungszeiten erkundigen.", uk: "Я хочу довідатися про години роботи." },
      { de: "Sie erkundigte sich [nach seiner] Gesundheit.", uk: "Вона поцікавилася його здоров’ям." }
    ],
    gap: "Er erkundigt sich ___ nächsten Kurs.", gapUk: "Він довідується про наступний курс.",
    answer: "nach dem", hint: "der Kurs", gender: "m",
    alt: ["über"]
  },
  {
    id: "riechen-nach", verb: "riechen", prep: "nach", case: "Dat", level: "B1",
    translation: "пахнути чимось",
    examples: [
      { de: "Es riecht [nach] Kaffee.", uk: "Пахне кавою." },
      { de: "Das Zimmer riecht [nach] frischer Farbe.", uk: "У кімнаті пахне свіжою фарбою." }
    ],
    gap: "Hier riecht es ___ Parfüm meiner Oma.", gapUk: "Тут пахне парфумами моєї бабусі.",
    answer: "nach dem", hint: "das Parfüm", gender: "n"
  },
  {
    id: "gehoeren-zu", verb: "gehören", prep: "zu", case: "Dat", level: "B1",
    translation: "належати до, бути частиною",
    examples: [
      { de: "Kritik gehört [zum] Beruf.", uk: "Критика – частина професії." },
      { de: "Er gehört [zu den] besten Spielern.", uk: "Він належить до найкращих гравців." }
    ],
    gap: "Sie gehört ___ Familie.", gapUk: "Вона – частина родини.",
    answer: "zu der", hint: "die Familie", gender: "f"
  },
  {
    id: "einladen-zu", verb: "einladen", prep: "zu", case: "Dat", level: "B1",
    translation: "запрошувати на",
    examples: [
      { de: "Ich lade dich [zu meiner] Party ein.", uk: "Запрошую тебе на свою вечірку." },
      { de: "Wir sind [zur] Hochzeit eingeladen.", uk: "Нас запросили на весілля." }
    ],
    gap: "Sie lädt uns ___ Abendessen ein.", gapUk: "Вона запрошує нас на вечерю.",
    answer: "zu dem", hint: "das Abendessen", gender: "n"
  },
  {
    id: "fuehren-zu", verb: "führen", prep: "zu", case: "Dat", level: "B2",
    translation: "призводити до",
    examples: [
      { de: "Stress führt oft [zu] Krankheiten.", uk: "Стрес часто призводить до хвороб." },
      { de: "Das führte [zu einem] Streit.", uk: "Це призвело до сварки." }
    ],
    gap: "Der Fehler führte ___ Unfall.", gapUk: "Помилка призвела до аварії.",
    answer: "zu einem", hint: "ein Unfall", gender: "m"
  },
  {
    id: "beitragen-zu", verb: "beitragen", prep: "zu", case: "Dat", level: "B2",
    translation: "робити внесок у, сприяти",
    examples: [
      { de: "Jeder kann [zum] Umweltschutz beitragen.", uk: "Кожен може зробити внесок у захист довкілля." },
      { de: "Sie hat viel [zu unserem] Erfolg beigetragen.", uk: "Вона зробила великий внесок у наш успіх." }
    ],
    gap: "Sport trägt ___ Gesundheit bei.", gapUk: "Спорт сприяє здоров’ю.",
    answer: "zu der", hint: "die Gesundheit", gender: "f"
  },
  {
    id: "sich-entschliessen-zu", verb: "sich entschließen", prep: "zu", case: "Dat", level: "B2",
    translation: "зважуватися на",
    examples: [
      { de: "Er hat sich [zu einem] Umzug entschlossen.", uk: "Він зважився на переїзд." },
      { de: "Wir haben uns [zum] Kauf entschlossen.", uk: "Ми зважилися на купівлю." }
    ],
    gap: "Sie entschließt sich ___ Operation.", gapUk: "Вона зважується на операцію.",
    answer: "zu einer", hint: "eine Operation", gender: "f"
  },
  {
    id: "zweifeln-an", verb: "zweifeln", prep: "an", case: "Dat", level: "B2",
    translation: "сумніватися в",
    examples: [
      { de: "Ich zweifle [an seiner] Ehrlichkeit.", uk: "Я сумніваюся в його чесності." },
      { de: "Niemand zweifelt [am] Ergebnis.", uk: "Ніхто не сумнівається в результаті." }
    ],
    gap: "Sie zweifelt ___ Entscheidung.", gapUk: "Вона сумнівається у своєму рішенні.",
    answer: "an ihrer", hint: "ihre Entscheidung", gender: "f"
  },
  {
    id: "arbeiten-an", verb: "arbeiten", prep: "an", case: "Dat", level: "B1",
    translation: "працювати над",
    examples: [
      { de: "Sie arbeitet [an einem] neuen Roman.", uk: "Вона працює над новим романом." },
      { de: "Wir arbeiten [an der] Lösung des Problems.", uk: "Ми працюємо над розв’язанням проблеми." }
    ],
    gap: "Er arbeitet ___ Projekt.", gapUk: "Він працює над проєктом.",
    answer: "an einem", hint: "ein Projekt", gender: "n",
    alt: ["bei", "mit", "für", "in"]
  },
  {
    id: "sich-fuerchten-vor", verb: "sich fürchten", prep: "vor", case: "Dat", level: "B2",
    translation: "боятися",
    examples: [
      { de: "Das Kind fürchtet sich [vor dem] Gewitter.", uk: "Дитина боїться грози." },
      { de: "Viele fürchten sich [vor der] Zukunft.", uk: "Багато хто боїться майбутнього." }
    ],
    gap: "Er fürchtet sich ___ Prüfung.", gapUk: "Він боїться іспиту.",
    answer: "vor der", hint: "die Prüfung", gender: "f"
  },
  {
    id: "warnen-vor", verb: "warnen", prep: "vor", case: "Dat", level: "B2",
    translation: "застерігати від, попереджати про",
    examples: [
      { de: "Der Arzt warnt [vor den] Folgen des Rauchens.", uk: "Лікар застерігає від наслідків куріння." },
      { de: "Sie hat mich [vor ihm] gewarnt.", uk: "Вона застерегла мене щодо нього." }
    ],
    gap: "Das Schild warnt ___ Hund.", gapUk: "Табличка попереджає про собаку.",
    answer: "vor dem", hint: "der Hund", gender: "m"
  },
  {
    id: "schuetzen-vor", verb: "schützen", prep: "vor", case: "Dat", level: "B2",
    translation: "захищати від",
    examples: [
      { de: "Die Creme schützt [vor der] Sonne.", uk: "Крем захищає від сонця." },
      { de: "Eine Impfung schützt [vor] schweren Krankheiten.", uk: "Щеплення захищає від тяжких хвороб." }
    ],
    gap: "Der Schirm schützt uns ___ Regen.", gapUk: "Парасоля захищає нас від дощу.",
    answer: "vor dem", hint: "der Regen", gender: "m",
    alt: ["gegen"],
    also: ["gegen den"],
    note: "Можна й schützen gegen + Akkusativ."
  },
  {
    id: "beginnen-mit", verb: "beginnen", prep: "mit", case: "Dat", level: "B1",
    translation: "починати з, починати щось",
    examples: [
      { de: "Wir beginnen [mit der] Arbeit.", uk: "Ми починаємо роботу." },
      { de: "Sie beginnt den Tag [mit einem] Kaffee.", uk: "Вона починає день із кави." }
    ],
    gap: "Der Lehrer beginnt ___ Unterricht.", gapUk: "Учитель починає урок.",
    answer: "mit dem", hint: "der Unterricht", gender: "m"
  },
  {
    id: "aufhoeren-mit", verb: "aufhören", prep: "mit", case: "Dat", level: "B1",
    translation: "припиняти, кидати",
    examples: [
      { de: "Er hat [mit dem] Rauchen aufgehört.", uk: "Він кинув курити." },
      { de: "Hör bitte [mit diesem] Lärm auf!", uk: "Припини, будь ласка, цей шум!" }
    ],
    gap: "Wann hörst du ___ Arbeit auf?", gapUk: "Коли ти закінчуєш роботу?",
    answer: "mit der", hint: "die Arbeit", gender: "f"
  },
  {
    id: "sich-unterhalten-ueber", verb: "sich unterhalten", prep: "über", case: "Akk", level: "B1",
    translation: "розмовляти про",
    examples: [
      { de: "Wir haben uns lange [über das] Thema unterhalten.", uk: "Ми довго розмовляли на цю тему." },
      { de: "Sie unterhalten sich [über ihre] Reise.", uk: "Вони розмовляють про свою подорож." }
    ],
    gap: "Die Kollegen unterhalten sich ___ neuen Chef.", gapUk: "Колеги розмовляють про нового начальника.",
    answer: "über den", hint: "der Chef", gender: "m",
    alt: ["mit", "von"],
    note: "З ким розмовляють: mit + Dativ."
  },
  {
    id: "kaempfen-fuer", verb: "kämpfen", prep: "für", case: "Akk", level: "B2",
    translation: "боротися за",
    examples: [
      { de: "Sie kämpft [für die] Rechte der Frauen.", uk: "Вона бореться за права жінок." },
      { de: "Wir kämpfen [für eine] bessere Zukunft.", uk: "Ми боремося за краще майбутнє." }
    ],
    gap: "Viele Menschen kämpfen ___ Frieden.", gapUk: "Багато людей бореться за мир.",
    answer: "für den", hint: "der Frieden", gender: "m",
    alt: ["gegen", "um", "mit"],
    also: ["um den"],
    note: "Проти чого борються: gegen + Akkusativ. За здобуття чогось: um + Akkusativ."
  },
  {
    id: "sich-handeln-um", verb: "sich handeln", prep: "um", case: "Akk", level: "B2",
    translation: "ітися про (es handelt sich um)",
    examples: [
      { de: "Es handelt sich [um einen] Irrtum.", uk: "Ідеться про помилку." },
      { de: "Bei dem Film handelt es sich [um eine] Komödie.", uk: "Цей фільм – комедія." }
    ],
    gap: "Es handelt sich ___ wichtige Frage.", gapUk: "Ідеться про важливе питання.",
    answer: "um eine", hint: "eine Frage", gender: "f",
    note: "Вживається лише безособово: es handelt sich um."
  }
];
