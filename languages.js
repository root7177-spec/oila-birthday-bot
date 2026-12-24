// Oila: interface translations. First column is the Uzbek source.
(() => {
    "use strict";
    const languages = [["uz", "🇺🇿 Özbekça"], ["ru", "🇷🇺 Русский"], ["tr", "🇹🇷 Türkçe"], ["en", "🇬🇧 English"], ["kk", "🇰🇿 Қазақша"], ["az", "🇦🇿 Azərbaycanca"], ["tg", "🇹🇯 Тоҷикӣ"]];
    const rows = [
        ["Boş sahifa", "Главная", "Ana sayfa", "Home", "Басты бет", "Ana səhifə", "Саҳифаи асосӣ"],
        ["Men", "Я", "Ben", "Me", "Мен", "Mən", "Ман"],
        ["Özimni röyxatdan ötkaziş", "Моя регистрация", "Kayıt ol", "Register myself", "Өзімді тіркеу", "Qeydiyyatdan keç", "Сабти номи ман"],
        ["Oila a’zolarim", "Члены моей семьи", "Aile üyelerim", "My family", "Отбасы мүшелерім", "Ailə üzvlərim", "Аъзои оилаам"],
        ["Oila a’zomni qöşiş", "Добавить члена семьи", "Aile üyesi ekle", "Add a family member", "Отбасы мүшесін қосу", "Ailə üzvü əlavə et", "Иловаи узви оила"],
        ["Qarindoş qöşiş", "Добавить родственника", "Akraba ekle", "Add a relative", "Туыс қосу", "Qohum əlavə et", "Иловаи хешованд"],
        ["Qarindoşlarim", "Мои родственники", "Akrabalarım", "My relatives", "Туыстарым", "Qohumlarım", "Хешовандонам"],
        ["Oilamiz körinişi", "Семейное дерево", "Aile ağacımız", "Family tree", "Шежіреміз", "Ailə ağacımız", "Шаҷараи оила"],
        ["Tuğilgan kunlar", "Дни рождения", "Doğum günleri", "Birthdays", "Туған күндер", "Ad günləri", "Зодрӯзҳо"],
        ["Xotira kunlari", "Дни памяти", "Anma günleri", "Memorial days", "Еске алу күндері", "Anım günləri", "Рӯзҳои ёдбуд"],
        ["Boğlaniş sörovlari", "Запросы родства", "Akrabalık istekleri", "Relationship requests", "Туыстық байланыс сұраулары", "Qohumluq sorğuları", "Дархостҳои хешутаборӣ"],
        ["Sozlamalar", "Настройки", "Ayarlar", "Settings", "Баптаулар", "Tənzimləmələr", "Танзимот"],
        ["Menyu", "Меню", "Menü", "Menu", "Мәзір", "Menyu", "Меню"],
        ["Oilaviy guruh", "Семейная группа", "Aile grubu", "Family group", "Отбасылық топ", "Ailə qrupu", "Гурӯҳи оилавӣ"],
        ["Guruh tanlanmagan", "Группа не выбрана", "Grup seçilmedi", "No group selected", "Топ таңдалмаған", "Qrup seçilməyib", "Гурӯҳ интихоб нашудааст"],
        ["Oila ilovasiga xuş kelibsiz!", "Добро пожаловать в Oila!", "Oila uygulamasına hoş geldiniz!", "Welcome to Oila!", "Oila қолданбасына қош келдіңіз!", "Oila tətbiqinə xoş gəlmisiniz!", "Ба барномаи Oila хуш омадед!"],
        ["Qarindoşlar", "Родственники", "Akrabalar", "Relatives", "Туыстар", "Qohumlar", "Хешовандон"],
        ["Oilalar", "Семьи", "Aileler", "Families", "Отбасылар", "Ailələr", "Оилаҳо"],
        ["Avlodlar", "Поколения", "Nesiller", "Generations", "Ұрпақтар", "Nəsillər", "Наслҳо"],
        ["Yaqin tuğilgan kunlar", "Ближайшие дни рождения", "Yaklaşan doğum günleri", "Upcoming birthdays", "Алдағы туған күндер", "Yaxınlaşan ad günləri", "Зодрӯзҳои наздик"],
        ["Ma’lumotlar mavjud emas.", "Нет данных.", "Veri bulunamadı.", "No data available.", "Деректер жоқ.", "Məlumat yoxdur.", "Маълумот мавҷуд нест."],
        ["Oila a’zolari va qarindoşlik aloqalari", "Члены семьи и родственные связи", "Aile üyeleri ve akrabalık bağları", "Family members and relationships", "Отбасы мүшелері мен туыстық байланыстар", "Ailə üzvləri və qohumluq əlaqələri", "Аъзои оила ва робитаҳои хешутаборӣ"],
        ["Oilani köriş", "Посмотреть семью", "Aileyi görüntüle", "View family", "Отбасын көру", "Ailəyə bax", "Дидани оила"],
        ["Surat", "Фото", "Fotoğraf", "Photo", "Сурет", "Şəkil", "Акс"],
        ["Surat yuklaş", "Загрузить фото", "Fotoğraf yükle", "Upload photo", "Сурет жүктеу", "Şəkil yüklə", "Боргузории акс"],
        ["Suratga oliş", "Сделать фото", "Fotoğraf çek", "Take photo", "Суретке түсіру", "Şəkil çək", "Акс гирифтан"],
        ["Suratni tahrirlaş", "Редактирование фото", "Fotoğrafı düzenle", "Edit photo", "Суретті өңдеу", "Şəkli redaktə et", "Таҳрири акс"],
        ["Suratni ramka içida siljiting va ölçamini sozlang.", "Переместите фото в рамке и настройте масштаб.", "Fotoğrafı çerçeve içinde kaydırın ve boyutunu ayarlayın.", "Move the photo within the frame and adjust its size.", "Суретті жақтау ішінде жылжытып, өлшемін реттеңіз.", "Şəkli çərçivədə sürüşdürün və ölçüsünü tənzimləyin.", "Аксро дар чорчӯба ҳаракат диҳед ва андозаашро танзим кунед."],
        ["Suratni siljitiş uçun yönaliş tugmalaridan foydalaning", "Для перемещения фото используйте клавиши со стрелками", "Fotoğrafı taşımak için yön tuşlarını kullanın", "Use the arrow keys to move the photo", "Суретті жылжыту үшін бағыттау пернелерін пайдаланыңыз", "Şəkli hərəkət etdirmək üçün ox düymələrindən istifadə edin", "Барои ҳаракат додани акс аз тугмаҳои самт истифода баред"],
        ["Masştab", "Масштаб", "Yakınlaştırma", "Zoom", "Масштаб", "Miqyas", "Миқёс"],
        ["Çapga", "Влево", "Sola", "Left", "Солға", "Sola", "Ба чап"],
        ["Öngga", "Вправо", "Sağa", "Right", "Оңға", "Sağa", "Ба рост"],
        ["Tiklaş", "Сбросить", "Sıfırla", "Reset", "Қалпына келтіру", "Sıfırla", "Барқарор кардан"],
        ["Bekor qiliş", "Отмена", "İptal", "Cancel", "Болдырмау", "Ləğv et", "Бекор кардан"],
        ["Saqlaş", "Сохранить", "Kaydet", "Save", "Сақтау", "Saxla", "Захира кардан"],
        ["Familiya", "Фамилия", "Soyadı", "Last name", "Тегі", "Soyad", "Насаб"],
        ["Ism", "Имя", "Adı", "First name", "Аты", "Ad", "Ном"],
        ["Otasining ismi", "Отчество", "Baba adı", "Patronymic", "Әкесінің аты", "Ata adı", "Номи падар"],
        ["Jinsi", "Пол", "Cinsiyet", "Gender", "Жынысы", "Cins", "Ҷинс"],
        ["Tanlang", "Выберите", "Seçin", "Select", "Таңдаңыз", "Seçin", "Интихоб кунед"],
        ["Erkak", "Мужской", "Erkek", "Male", "Ер", "Kişi", "Мард"],
        ["Ayol", "Женский", "Kadın", "Female", "Әйел", "Qadın", "Зан"],
        ["Tuğilgan sana", "Дата рождения", "Doğum tarihi", "Date of birth", "Туған күні", "Doğum tarixi", "Санаи таваллуд"],
        ["Telefon raqami", "Номер телефона", "Telefon numarası", "Phone number", "Телефон нөмірі", "Telefon nömrəsi", "Рақами телефон"],
        ["Telefon raqami boşqalarga körinmaydi.", "Номер телефона скрыт от других.", "Telefon numarası başkalarına gösterilmez.", "Phone number is hidden from others.", "Телефон нөмірі басқаларға көрсетілмейді.", "Telefon nömrəsi başqalarına görünmür.", "Рақами телефон ба дигарон нишон дода намешавад."],
        ["Qarindoşlik turi", "Степень родства", "Akrabalık türü", "Relationship type", "Туыстық түрі", "Qohumluq növü", "Навъи хешовандӣ"],
        ["Ota", "Отец", "Baba", "Father", "Әке", "Ata", "Падар"],
        ["Ona", "Мать", "Anne", "Mother", "Ана", "Ana", "Модар"],
        ["Aka", "Старший брат", "Ağabey", "Older brother", "Аға", "Böyük qardaş", "Бародари калонӣ"],
        ["Uka", "Младший брат", "Erkek kardeş", "Younger brother", "Іні", "Kiçik qardaş", "Бародари хурдӣ"],
        ["Opa", "Старшая сестра", "Abla", "Older sister", "Әпке", "Böyük bacı", "Хоҳари калонӣ"],
        ["Singil", "Младшая сестра", "Kız kardeş", "Younger sister", "Қарындас / сіңлі", "Kiçik bacı", "Хоҳари хурдӣ"],
        ["Er", "Муж", "Eş (erkek)", "Husband", "Күйеу", "Ər", "Шавҳар"],
        ["Rafiqa", "Жена", "Eş (kadın)", "Wife", "Жұбайы (әйел)", "Həyat yoldaşı (qadın)", "Завҷа"],
        ["Öğil", "Сын", "Oğul", "Son", "Ұл", "Oğul", "Писар"],
        ["Qiz", "Дочь", "Kız", "Daughter", "Қыз", "Qız", "Духтар"],
        ["Bobo", "Дедушка", "Dede", "Grandfather", "Ата", "Baba", "Бобо"],
        ["Buvi", "Бабушка", "Büyükanne", "Grandmother", "Әже", "Nənə", "Бибӣ"],
        ["Amaki", "Дядя (по отцу)", "Amca", "Paternal uncle", "Әкесінің ағасы/інісі", "Əmi", "Амак"],
        ["Amma", "Тётя (по отцу)", "Hala", "Paternal aunt", "Әкесінің әпкесі/қарындасы", "Bibi", "Амма"],
        ["Toğa", "Дядя (по матери)", "Dayı", "Maternal uncle", "Нағашы аға", "Dayı", "Тағо"],
        ["Xola", "Тётя (по матери)", "Teyze", "Maternal aunt", "Нағашы әпке", "Xala", "Хола"],
        ["Jiyan", "Племянник/племянница", "Yeğen", "Nephew/niece", "Жиен", "Bacı/qardaş uşağı", "Ҷиян"],
        ["Amakivaçça", "Двоюродный брат/сестра (по дяде)", "Amca çocuğu", "Paternal cousin (uncle’s child)", "Немере туыс", "Əmi uşağı", "Амакбача"],
        ["Opa-singilning turmuş örtoği", "Муж сестры", "Enişte", "Sister’s husband", "Жезде", "Bacının həyat yoldaşı", "Шавҳари хоҳар"],
        ["Qaynota", "Свёкор/тесть", "Kayınpeder", "Father-in-law", "Қайын ата", "Qayınata", "Хусур"],
        ["Qaynona", "Свекровь/тёща", "Kayınvalide", "Mother-in-law", "Қайын ене", "Qayınana", "Хушдоман"],
        ["Boşqa (qölda yoziş)", "Другое (ввести вручную)", "Diğer (elle yaz)", "Other (enter manually)", "Басқа (қолмен енгізу)", "Digər (əl ilə yaz)", "Дигар (дастӣ нависед)"],
        ["Qarindoşlik turini yozing", "Укажите родство", "Akrabalık türünü yazın", "Enter relationship type", "Туыстық түрін жазыңыз", "Qohumluq növünü yazın", "Навъи хешовандиро нависед"],
        ["Qarindoşlik turini kiriting", "Введите степень родства", "Akrabalık türünü girin", "Enter relationship type", "Туыстық түрін енгізіңіз", "Qohumluq növünü daxil edin", "Навъи хешовандиро ворид кунед"],
        ["Qöşimça ma’lumotlar", "Дополнительные сведения", "Ek bilgiler", "Additional information", "Қосымша мәліметтер", "Əlavə məlumat", "Маълумоти иловагӣ"],
        ["Holati", "Статус", "Durumu", "Status", "Мәртебесі", "Vəziyyəti", "Ҳолат"],
        ["Hayot", "Жив(а)", "Hayatta", "Alive", "Тірі", "Sağdır", "Зинда"],
        ["Vafot etgan", "Умер(ла)", "Vefat etmiş", "Deceased", "Қайтыс болған", "Vəfat edib", "Вафот кардааст"],
        ["Vafot etgan sana", "Дата смерти", "Vefat tarihi", "Date of death", "Қайтыс болған күні", "Vəfat tarixi", "Санаи вафот"],
        ["Şaxsiy ma’lumotlar", "Личные данные", "Kişisel bilgiler", "Personal information", "Жеке мәліметтер", "Şəxsi məlumatlar", "Маълумоти шахсӣ"],
        ["Orqaga", "Назад", "Geri", "Back", "Артқа", "Geri", "Бозгашт"],
        ["Qidiriş", "Поиск", "Ara", "Search", "Іздеу", "Axtar", "Ҷустуҷӯ"],
        ["Oila a’zolarini qidiriş...", "Поиск членов семьи...", "Aile üyelerini ara...", "Search family members...", "Отбасы мүшелерін іздеу...", "Ailə üzvlərini axtar...", "Ҷустуҷӯи аъзои оила..."],
        ["Qarindoşlarni qidiriş...", "Поиск родственников...", "Akrabaları ara...", "Search relatives...", "Туыстарды іздеу...", "Qohumları axtar...", "Ҷустуҷӯи хешовандон..."],
        ["Oila bölimini tanlang", "Выберите ветвь семьи", "Aile bölümünü seçin", "Select a family branch", "Отбасы тармағын таңдаңыз", "Ailə qolunu seçin", "Шохаи оиларо интихоб кунед"],
        ["Butun oila", "Вся семья", "Tüm aile", "Whole family", "Бүкіл отбасы", "Bütün ailə", "Тамоми оила"],
        ["Ota tomoni", "По отцу", "Baba tarafı", "Father’s side", "Әке жағы", "Ata tərəfi", "Тарафи падар"],
        ["Ona tomoni", "По матери", "Anne tarafı", "Mother’s side", "Ана жағы", "Ana tərəfi", "Тарафи модар"],
        ["Turmuş örtoğim tomoni", "По супругу/супруге", "Eşimin tarafı", "Spouse’s side", "Жұбайымның жағы", "Həyat yoldaşımın tərəfi", "Тарафи ҳамсар"],
        ["Tanlangan qarindoşlar", "Выбранные родственники", "Seçilen akrabalar", "Selected relatives", "Таңдалған туыстар", "Seçilmiş qohumlar", "Хешовандони интихобшуда"],
        ["PNG formatida saqlaş", "Сохранить в PNG", "PNG olarak kaydet", "Save as PNG", "PNG ретінде сақтау", "PNG kimi saxla", "Дар формати PNG захира кунед"],
        ["Yaqin tuğilgan kunlar mavjud emas.", "Нет ближайших дней рождения.", "Yaklaşan doğum günü yok.", "No upcoming birthdays.", "Алдағы туған күндер жоқ.", "Yaxınlaşan ad günü yoxdur.", "Зодрӯзҳои наздик вуҷуд надоранд."],
        ["Xotira sanalari mavjud emas.", "Нет памятных дат.", "Anma tarihi yok.", "No memorial dates.", "Еске алу күндері жоқ.", "Anım tarixləri yoxdur.", "Санаҳои ёдбуд вуҷуд надоранд."],
        ["Kelgan sörovlar", "Входящие запросы", "Gelen istekler", "Incoming requests", "Келген сұраулар", "Gələn sorğular", "Дархостҳои воридшуда"],
        ["Yangi sörovlar mavjud emas.", "Нет новых запросов.", "Yeni istek yok.", "No new requests.", "Жаңа сұраулар жоқ.", "Yeni sorğu yoxdur.", "Дархости нав нест."],
        ["Yuborilgan sörovlar", "Отправленные запросы", "Gönderilen istekler", "Sent requests", "Жіберілген сұраулар", "Göndərilmiş sorğular", "Дархостҳои фиристодашуда"],
        ["Yuborilgan sörovlar mavjud emas.", "Нет отправленных запросов.", "Gönderilen istek yok.", "No sent requests.", "Жіберілген сұраулар жоқ.", "Göndərilmiş sorğu yoxdur.", "Дархости фиристодашуда нест."],
        ["Bildirişnomalar", "Уведомления", "Bildirimler", "Notifications", "Хабарландырулар", "Bildirişlər", "Огоҳиномаҳо"],
        ["Xabar yuboriş vaqti", "Время отправки сообщений", "Mesaj gönderme saati", "Message sending time", "Хабар жіберу уақыты", "Mesaj göndərmə vaxtı", "Вақти фиристодани паём"],
        ["Maxfiylik", "Конфиденциальность", "Gizlilik", "Privacy", "Құпиялылық", "Məxfilik", "Махфият"],
        ["Telefon raqamlari yaşirilgan.", "Номера телефонов скрыты.", "Telefon numaraları gizlidir.", "Phone numbers are hidden.", "Телефон нөмірлері жасырылған.", "Telefon nömrələri gizlədilib.", "Рақамҳои телефон пинҳонанд."],
        ["Yaratuvçi:", "Создатель:", "Geliştirici:", "Creator:", "Жасаушы:", "Yaradıcı:", "Офаранда:"],
        ["Ma’lumotlar bazasi hali ulanmagan.", "База данных пока не подключена.", "Veritabanı henüz bağlı değil.", "The database is not connected yet.", "Деректер базасы әлі қосылмаған.", "Verilənlər bazası hələ qoşulmayıb.", "Пойгоҳи додаҳо ҳанӯз пайваст нашудааст."],
        ["Suratni oçib bölmadi. JPG, PNG yoki WebP formatini tanlang.", "Не удалось открыть фото. Выберите JPG, PNG или WebP.", "Fotoğraf açılamadı. JPG, PNG veya WebP seçin.", "Could not open the photo. Select JPG, PNG or WebP.", "Суретті ашу мүмкін болмады. JPG, PNG немесе WebP таңдаңыз.", "Şəkli açmaq mümkün olmadı. JPG, PNG və ya WebP seçin.", "Акс кушода нашуд. JPG, PNG ё WebP интихоб кунед."],
        ["Iltimos, surat qöşing va saqlang!", "Добавьте и сохраните фотографию!", "Lütfen fotoğraf ekleyip kaydedin!", "Please add and save a photo!", "Сурет қосып, сақтаңыз!", "Zəhmət olmasa, şəkil əlavə edib saxlayın!", "Лутфан акс илова карда, захира кунед!"],
        ["Ilova tili", "Язык приложения", "Uygulama dili", "App language", "Қолданба тілі", "Tətbiq dili", "Забони барнома"]
    ];
    const dictionaries = Object.fromEntries(languages.map(([id], i) => [
        id, Object.fromEntries(rows.map(row => [row[0], row[i]]))
    ]));
    const prefixes = ["📁 ", "📷 ", "↶ ", "↷ ", "🌳 ", "🎂 ", "🕯 ", "🔗 ", "⚙️ ", "← ", "+ "];
    const suffixes = [" *", " 🔒"];
    function translate(text, lang = "uz") {
        const dictionary = dictionaries[lang] || dictionaries.uz;
        if (Object.hasOwn(dictionary, text)) return dictionary[text];
        let bare = text, prefix = "", suffix = "";
        for (const candidate of prefixes) {
            if (bare.startsWith(candidate)) {
                bare = bare.slice(candidate.length);
                prefix = candidate;
                break;
            }
        }
        for (const candidate of suffixes) {
            if (bare.endsWith(candidate)) {
                bare = bare.slice(0, -candidate.length);
                suffix = candidate;
                break;
            }
        }
        return Object.hasOwn(dictionary, bare) ? prefix + dictionary[bare] + suffix : text;
    }

    // Translate only newly rendered interface elements, never entered values or group names.
    function apply(root, lang) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            const parent = node.parentElement;
            if (!parent || parent.closest("[data-no-translate], script, style")) continue;
            const raw = node.nodeValue;
            const trimmed = raw.trim();
            if (!trimmed) continue;
            const translated = translate(trimmed, lang);
            if (translated !== trimmed) {
                node.nodeValue = raw.replace(trimmed, () => translated);
            }
        }
        for (const el of root.querySelectorAll("[placeholder], [aria-label], [alt], [title]")) {
            if (el.closest("[data-no-translate]")) continue;
            for (const attribute of ["placeholder", "aria-label", "alt", "title"]) {
                if (el.hasAttribute(attribute)) {
                    el.setAttribute(attribute, translate(el.getAttribute(attribute), lang));
                }
            }
        }
    }
    window.OilaI18n = { languages, translate, apply };
})();
