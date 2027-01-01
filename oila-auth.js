(() => {
    "use strict";

    const API_BASE = "https://oila-api.root7177.workers.dev";
    const API_URL = API_BASE + "/api/auth";
    const messages = {
        uz: ["Brauzerda sinov rejimi", "Telegram tekşirilmoqda…", "Telegram tasdiqlandi", "Telegram tasdiqlanmadi", "Server bilan aloqa yo‘q. Qayta oçing."],
        ru: ["Режим просмотра в браузере", "Проверяем Telegram…", "Telegram подтверждён", "Telegram не подтверждён", "Нет связи с сервером. Откройте заново."],
        tr: ["Tarayıcı önizleme modu", "Telegram doğrulanıyor…", "Telegram doğrulandı", "Telegram doğrulanamadı", "Sunucuya ulaşılamıyor. Yeniden açın."],
        en: ["Browser preview mode", "Checking Telegram…", "Telegram verified", "Telegram not verified", "Server unavailable. Reopen the app."],
        kk: ["Браузердегі сынақ режимі", "Telegram тексерілуде…", "Telegram расталды", "Telegram расталмады", "Сервермен байланыс жоқ. Қайта ашыңыз."],
        az: ["Brauzerdə sınaq rejimi", "Telegram yoxlanılır…", "Telegram təsdiqləndi", "Telegram təsdiqlənmədi", "Serverlə əlaqə yoxdur. Yenidən açın."],
        tg: ["Реҷаи санҷишӣ дар браузер", "Telegram санҷида мешавад…", "Telegram тасдиқ шуд", "Telegram тасдиқ нашуд", "Сервер дастрас нест. Аз нав кушоед."]
    };
    // The active group name is supplied only by the authenticated API.
    const groupLabels = {
        uz: ["Guruh tanlanmagan", "Guruh tasdiqlandi", "Guruhga kiriş rad etildi", "Guruhni tekşirib bölmadi", "Guruh egasi", "A’zo", "Administrator"],
        ru: ["Группа не выбрана", "Группа подтверждена", "Нет доступа к группе", "Не удалось проверить группу", "Владелец", "Участник", "Администратор"],
        tr: ["Grup seçilmedi", "Grup doğrulandı", "Gruba erişim reddedildi", "Grup doğrulanamadı", "Grup sahibi", "Üye", "Yönetici"],
        en: ["No group selected", "Group verified", "Group access denied", "Could not verify group", "Group owner", "Member", "Administrator"],
        kk: ["Топ таңдалмаған", "Топ расталды", "Топқа кіруге рұқсат жоқ", "Топты тексеру мүмкін болмады", "Топ иесі", "Мүше", "Әкімші"],
        az: ["Qrup seçilməyib", "Qrup təsdiqləndi", "Qrupa giriş qadağandır", "Qrupu yoxlamaq mümkün olmadı", "Qrup sahibi", "Üzv", "Administrator"],
        tg: ["Гурӯҳ интихоб нашудааст", "Гурӯҳ тасдиқ шуд", "Дастрасӣ ба гурӯҳ рад шуд", "Санҷиши гурӯҳ имконнопазир шуд", "Соҳиби гурӯҳ", "Аъзо", "Маъмур"]
    };
    const icons = ["🌐", "…", "✅", "⚠️", "⚠️"];
    const colors = ["#526e83", "#286ca8", "#227345", "#a23b24", "#a23b24"];
    const backgrounds = ["#e1edf5", "#e1efff", "#e3f5ed", "#fff0dd", "#fff0dd"];
    let state = 1;
    let verifiedGroup = null;
    // Set from the signed Telegram API response, never from browser user data.
    let verifiedCreator = false;
    const isProductionGroup = () => verifiedGroup?.mode === "production";
    const canManageGroup = () => verifiedGroup?.canManage === true;
    // Production labels are selected only after the server verifies group mode.
    const liveCopy = {
        uz:["Haqiqiy ma’lumotlarni kiriting. Surat va şaxsiy ma’lumotlarni rozilik bilan qöşing.","Anketani töldiring.","Ism va familiyani tekşiring.","Telefon raqamingizni xalqaro formatda yoki 9 xonali raqam sifatida kiriting. Raqam odatda yaşirin.","Töğri telefon raqamini kiriting yoki maydonni böş qoldiring.","Familiya, ism va tuğilgan sanani anketadagidek kiriting."],
        ru:["Введите настоящие данные. Добавляйте фотографии и личные данные с согласия человека.","Заполните анкету.","Проверьте имя и фамилию.","Введите номер в международном формате или 9 цифр узбекского номера. По умолчанию номер скрыт.","Введите корректный номер или оставьте поле пустым.","Введите фамилию, имя и дату рождения как в анкете."],
        en:["Enter real information. Add photos and personal details with consent.","Complete your profile.","Check the first and last names.","Use international format or 9 digits for an Uzbek number. The number is hidden by default.","Enter a valid number or leave the field empty.","Enter the surname, first name and birth date exactly as in the profile."],
        tr:["Gerçek bilgileri girin. Fotoğraf ve kişisel bilgileri izin alarak ekleyin.","Profili doldurun.","Adı ve soyadı kontrol edin.","Uluslararası biçimde veya Özbek numarası için 9 rakam girin. Numara varsayılan olarak gizlidir.","Geçerli bir numara girin veya alanı boş bırakın.","Soyadı, adı ve doğum tarihini profildeki gibi girin."],
        kk:["Нақты деректерді енгізіңіз. Фотосурет пен жеке деректерді келісіммен қосыңыз.","Сауалнаманы толтырыңыз.","Аты мен тегін тексеріңіз.","Халықаралық форматты немесе өзбек нөмірінің 9 цифрын енгізіңіз. Нөмір әдепкіде жасырын.","Дұрыс нөмірді енгізіңіз немесе бос қалдырыңыз.","Тегін, атын және туған күнін сауалнамадағыдай енгізіңіз."],
        az:["Həqiqi məlumatları daxil edin. Şəkil və şəxsi məlumatları razılıqla əlavə edin.","Anketi doldurun.","Adı və soyadı yoxlayın.","Beynəlxalq formatda və ya Özbəkistan nömrəsinin 9 rəqəmini daxil edin. Nömrə ilkin olaraq gizlidir.","Düzgün nömrə daxil edin və ya sahəni boş saxlayın.","Soyadı, adı və doğum tarixini anketdəki kimi daxil edin."],
        tg:["Маълумоти воқеиро ворид кунед. Аксҳо ва маълумоти шахсиро бо розигӣ илова кунед.","Саволномаро пур кунед.","Ном ва насабро санҷед.","Рақамро дар шакли байналмилалӣ ё 9 рақами Ӯзбекистон ворид кунед. Рақам ба таври пешфарз пинҳон аст.","Рақами дурустро ворид кунед ё майдонро холӣ гузоред.","Насаб, ном ва санаи таваллудро мисли саволнома ворид кунед."]
    };
    const liveLabels = () => liveCopy[document.documentElement.lang] || liveCopy.uz;
    let groupError = null;

    function renderHome() {
        const home = document.getElementById("home-page");
        const banner = home?.querySelector(".group-banner");
        if (!banner) return;

        let status = home.querySelector("#oila-auth-status");
        if (!status) {
            status = document.createElement("div");
            status.id = "oila-auth-status";
            status.setAttribute("role", "status");
            status.setAttribute("aria-live", "polite");
            status.setAttribute("data-no-translate", "");
            Object.assign(status.style, {
                padding: "9px 12px",
                margin: "10px 0",
                fontSize: "14px",
                lineHeight: "1.4",
                fontWeight: "600",
                borderRadius: "9px"
            });
            banner.insertAdjacentElement("afterend", status);
        }
        const language = document.documentElement.lang || "uz";
        const labels = groupLabels[language] || groupLabels.uz;
        const groupName = home.querySelector("#group-name");
        if (groupName) {
            groupName.setAttribute("data-no-translate", "");
            const name = verifiedGroup?.name || labels[0];
            if (groupName.textContent !== name) groupName.textContent = name;
        }
        let label = icons[state] + " " + (messages[language] || messages.uz)[state];
        let styleState = state;
        if (state === 2 && verifiedGroup) {
            label += " · " + labels[1] + " (" + labels[verifiedGroup.role === "owner" ? 4 : verifiedGroup.role === "admin" ? 6 : 5] + ")";
        } else if (state === 2 && groupError) {
            label += " · ⚠️ " + labels[groupError === "access_denied" ? 2 : 3];
            styleState = 3;
        }
        if (status.textContent !== label) status.textContent = label;
        status.style.color = colors[styleState];
        status.style.backgroundColor = backgrounds[styleState];
    }

    // Owner-only settings panel. The server still checks the current Telegram
    // creator status, signed group link and membership for every operation.
    const adminText = {
        uz: ["Administratorlar", "Ilovani şu guruhda oçgan a’zolar.", "Yangilaş", "Yuklanmoqda…", "Hozirça a’zolar yöq.", "Administrator qiliş", "Huquqni olib taşlaş", "Tasdiqlaysizmi?", "Huquqlar yangilandi.", "Amal bajarilmadi. Qayta urinib köring.", "Yana", "A’zo faol emas"],
        ru: ["Администраторы", "Участники, открывшие приложение в этой группе.", "Обновить", "Загрузка…", "Пока нет участников.", "Назначить администратором", "Снять права", "Подтвердить изменение прав?", "Права обновлены.", "Не удалось выполнить действие. Попробуйте снова.", "Ещё", "Участник неактивен"],
        tr: ["Yöneticiler", "Bu grupta uygulamayı açan üyeler.", "Yenile", "Yükleniyor…", "Henüz üye yok.", "Yönetici yap", "Yetkiyi kaldır", "Değişikliği onaylıyor musunuz?", "Yetkiler güncellendi.", "İşlem başarısız. Tekrar deneyin.", "Daha fazla", "Üye etkin değil"],
        en: ["Administrators", "Members who opened the app in this group.", "Refresh", "Loading…", "No members yet.", "Make administrator", "Revoke access", "Confirm the role change?", "Role updated.", "Action failed. Try again.", "More", "Member inactive"],
        kk: ["Әкімшілер", "Осы топта қолданбаны ашқан мүшелер.", "Жаңарту", "Жүктелуде…", "Әзірге мүшелер жоқ.", "Әкімші ету", "Құқықты алып тастау", "Өзгерісті растайсыз ба?", "Құқықтар жаңартылды.", "Әрекет орындалмады. Қайталап көріңіз.", "Тағы", "Мүше белсенді емес"],
        az: ["Administratorlar", "Bu qrupda tətbiqi açan üzvlər.", "Yenilə", "Yüklənir…", "Hələ üzv yoxdur.", "Administrator et", "Səlahiyyəti ləğv et", "Dəyişikliyi təsdiq edirsiniz?", "Səlahiyyət yeniləndi.", "Əməliyyat alınmadı. Yenidən cəhd edin.", "Daha çox", "Üzv aktiv deyil"],
        tg: ["Маъмурон", "Аъзое, ки барномаро дар ин гурӯҳ кушодаанд.", "Навсозӣ", "Бор мешавад…", "Ҳоло аъзо нест.", "Маъмур кардан", "Ҳуқуқро бекор кардан", "Тағйиротро тасдиқ мекунед?", "Ҳуқуқҳо нав шуданд.", "Иҷро нашуд. Аз нав кӯшиш кунед.", "Бештар", "Аъзо ғайрифаъол аст"]
    };

    function node(tag, value = "", className = "") {
        const element = document.createElement(tag);
        if (value) element.textContent = value;
        if (className) element.className = className;
        return element;
    }

    function makeButton(label, onClick, primary = true) {
        const button = node("button", label, primary ? "primary-button" : "back-button");
        button.type = "button";
        Object.assign(button.style, { minHeight: "44px", whiteSpace: "normal" });
        button.addEventListener("click", onClick);
        return button;
    }

    const accessText={
        uz:["Kirişni töxtatiş","Kirişni tiklaş","Kiriş töxtatildi","Faqat akkaunt egasini tekşirgandan keyin kirişni tiklang.","Bu guruhda Oila ilovasiga kirişingiz töxtatilgan. Guruh egasiga murojaat qiling."],
        ru:["Заморозить доступ","Вернуть доступ","Доступ заморожен","Восстановите доступ только после проверки владельца аккаунта.","Доступ к Oila в этой группе заморожен. Обратитесь к владельцу группы."],
        en:["Freeze access","Restore access","Access frozen","Verify the account owner before restoring access.","Access is frozen in this group. Contact the group owner."],
        tr:["Erişimi durdur","Erişimi geri ver","Erişim durduruldu","Önce hesap sahibini doğrulayın.","Bu grupta erişiminiz durduruldu. Grup sahibiyle iletişime geçin."],
        kk:["Кіруді тоқтату","Кіруді қалпына келтіру","Кіру тоқтатылды","Алдымен аккаунт иесін тексеріңіз.","Бұл топқа кіру тоқтатылды. Топ иесіне хабарласыңыз."],
        az:["Girişi dayandır","Girişi bərpa et","Giriş dayandırıldı","Əvvəlcə hesab sahibini yoxlayın.","Bu qrupda girişiniz dayandırılıb. Qrup sahibi ilə əlaqə saxlayın."],
        tg:["Бастани дастрасӣ","Барқарор кардани дастрасӣ","Дастрасӣ баста шуд","Аввал соҳиби ҳисобро санҷед.","Дастрасӣ ба ин гурӯҳ баста шуд. Ба соҳиби гурӯҳ муроҷиат кунед."]
    };
    function accessStopped(){
        verifiedGroup=null;
        groupError="access_denied";
        forgetKinPages();
        kinImages=new WeakMap();
        const content=document.getElementById("content");
        if(content){
            const warning=node("p",(accessText[document.documentElement.lang]||accessText.uz)[4],"panel");
            warning.setAttribute("data-no-translate","");
            content.replaceChildren(warning);
        }
    }
    async function adminRequest(path, payload = {}) {
        const initData = window.Telegram?.WebApp?.initData;
        if (!["owner","admin"].includes(verifiedGroup?.role) || !initData) throw new Error("owner_required");
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), path==="/api/admin/send-missed"?60000:20000);
        try {
            const response = await fetch(API_BASE + path, {
                method: "POST", headers: { "Content-Type": "application/json" },
                credentials: "omit", cache: "no-store", redirect: "error",
                referrerPolicy: "no-referrer", signal: controller.signal,
                body: JSON.stringify({ initData, ...payload })
            });
            const result = await response.json();
            if(response.status===403 && result.error==="member_inactive" && path!=="/api/admin/role")accessStopped();
            if (!response.ok) throw new Error("request_failed");
            if (result.ok !== true) throw new Error("request_failed");
            return result;
        } finally {
            clearTimeout(timer);
        }
    }

    async function confirmChange(text) {
        const tg = window.Telegram?.WebApp;
        try {
            if (tg?.showConfirm && tg?.isVersionAtLeast?.("6.2")) {
                return await new Promise(resolve => tg.showConfirm(text, resolve));
            }
        } catch { /* Fall back if native confirmation is unavailable. */ }
        try {
            return window.confirm(text);
        } catch {
            return false;
        }
    }

    const trashWords={
        uz:"Savatcha|Öçirişga sörov yuboriş|Sörov yuborildi. Anketa tasdiqlangunga qadar röyxatda qoladi.|Sörovlar|Savatchaga ötkaziş|Rad etiş|Tiklaş|kun qoldi|Böş|Anketa boğlangan, özgargan yoki boşqa aloqalari bor. Sörovni tekşiring.|30 kundan keyin anketa va surat butunlay öçiriladi.|Boşqa administrator tasdiqlaşi kerak.|Surat|Muddat tugadi",
        ru:"Корзина|Запросить удаление|Заявка отправлена. До подтверждения анкета остаётся в списке.|Заявки|В корзину|Отклонить|Восстановить|дн. осталось|Пусто|Проверьте привязку, изменения анкеты и другие связи.|Через 30 дней анкета и фото будут удалены окончательно.|Нужно решение другого администратора.|Фото|Срок истёк",
        en:"Trash|Request removal|Requested. The profile stays until approval.|Requests|Move to trash|Reject|Restore|days left|Empty|Check identity links, changes and other relationships.|The profile and photo will be permanently removed after 30 days.|Another administrator must approve.|Photo|Expired",
        tr:"Çöp kutusu|Silme talebi gönder|Talep gönderildi. Onaya kadar profil kalır.|Talepler|Çöpe taşı|Reddet|Geri yükle|gün kaldı|Boş|Bağlantıları ve değişiklikleri kontrol edin.|Profil ve fotoğraf 30 gün sonra kalıcı olarak silinir.|Başka bir yönetici onaylamalı.|Fotoğraf|Süre doldu",
        az:"Səbət|Silinmə sorğusu|Sorğu göndərildi. Təsdiqə qədər profil qalır.|Sorğular|Səbətə at|Rədd et|Bərpa et|gün qalıb|Boş|Əlaqələri və dəyişiklikləri yoxlayın.|Profil və şəkil 30 gündən sonra silinir.|Başqa idarəçi təsdiqləməlidir.|Şəkil|Vaxt bitdi",
        kk:"Себет|Өшіруге өтініш беру|Өтініш жіберілді. Расталғанша профиль қалады.|Өтініштер|Себетке салу|Қабылдамау|Қалпына келтіру|күн қалды|Бос|Байланыстар мен өзгерістерді тексеріңіз.|30 күннен кейін профиль мен фото жойылады.|Басқа әкімші растауы керек.|Фото|Мерзімі өтті",
        tg:"Сабад|Дархости ҳазф|Дархост фиристода шуд. То тасдиқ профил мемонад.|Дархостҳо|Ба сабад|Рад кардан|Барқарор кардан|рӯз монд|Холӣ|Робитаҳо ва тағйиротро санҷед.|Баъди 30 рӯз профил ва акс ҳазф мешаванд.|Маъмури дигар бояд тасдиқ кунад.|Акс|Муҳлат гузашт"
    };
    function trashLabels(){return (trashWords[document.documentElement.lang]||trashWords.uz).split("|");}
    async function trashCall(action,id=null){
        try{return await profileRequest("/api/trash",{action,id});}
        finally{if(action==="approve"||action==="restore"){forgetKinPages();kinImages=new WeakMap();}}
    }
    function greetingLabels(){
        const words={
          uz:["Yoqilgan","Öçirilgan","Ötkazib yuborilgan tabriklarni yuboriş","Bugungi vaqti ötgan, faol tabriklarni shu guruhga yuborasizmi?","Yuborildi","Xatolar yoki noaniq natijalar","Yuboriş natijasi noma’lum. Guruhni tekşiring."],
          ru:["Включено","Выключено","Отправить пропущенные поздравления","Отправить в эту группу сегодняшние включённые поздравления, время которых уже наступило?","Отправлено","Ошибки или неопределённые результаты","Результат не получен. Проверьте сообщения в группе."],
          en:["On","Off","Send missed greetings","Send today's enabled greetings whose scheduled time has passed to this group?","Sent","Errors or uncertain results","Result unavailable. Check the group."],
          tr:["Açık","Kapalı","Kaçırılan kutlamaları gönder","Bugünün zamanı geçmiş etkin kutlamaları bu gruba gönderilsin mi?","Gönderildi","Hatalar veya belirsiz sonuçlar","Sonuç alınamadı. Grubu kontrol edin."],
          kk:["Қосулы","Өшірулі","Өткізілген құттықтауларды жіберу","Бүгінгі уақыты өткен құттықтауларды осы топқа жіберу керек пе?","Жіберілді","Қателер немесе белгісіз нәтиже","Нәтиже белгісіз. Топты тексеріңіз."],
          az:["Aktiv","Sönülü","Buraxılmış təbrikləri göndər","Bu gün vaxtı keçmiş aktiv təbriklər bu qrupa göndərilsin?","Göndərildi","Xətalar və ya qeyri-müəyyən nəticələr","Nəticə alınmadı. Qrupu yoxlayın."],
          tg:["Фаъол","Хомӯш","Табрикоти гузаштаро фиристодан","Табрикоти фаъоли имрӯза, ки вақти онҳо гузаштааст, ба ин гурӯҳ фиристода шаванд?","Фиристода шуд","Хатоҳо ё натиҷаҳои номуайян","Натиҷа дастрас нест. Гурӯҳро санҷед."]
        };return words[document.documentElement.lang]||words.uz;
    }
    function greetingSwitch(enabled,action,label){
        const b=makeButton("",action,false),t=greetingLabels();
        b.setAttribute("role","switch");b.setAttribute("aria-checked",String(enabled));b.setAttribute("aria-label",label);
        Object.assign(b.style,{display:"flex",alignItems:"center",justifyContent:"space-between",minHeight:"54px",width:"100%",margin:"0",gap:"12px",textAlign:"left",padding:"10px 14px",color:"#193d32"});
        const caption=node("strong",enabled?t[0]:t[1]),track=node("span"),thumb=node("span");
        Object.assign(track.style,{display:"flex",alignItems:"center",justifyContent:enabled?"flex-end":"flex-start",padding:"3px",width:"50px",height:"28px",borderRadius:"99px",background:enabled?"#116948":"#81929e",flexShrink:"0",boxSizing:"border-box"});
        Object.assign(thumb.style,{width:"22px",height:"22px",borderRadius:"50%",background:"#fff",boxShadow:"0 1px 4px #0003"});
        track.append(thumb);b.replaceChildren(caption,track);return b;
    }
    function compactGreetingDetails(label,...children){
        const details=node("details"),summary=node("summary",label),body=node("div");
        Object.assign(details.style,{borderTop:"1px solid #bfd3df",minWidth:"0"});
        Object.assign(summary.style,{fontWeight:"600",cursor:"pointer",padding:"14px 0",overflowWrap:"anywhere"});
        Object.assign(body.style,{display:"grid",gap:"10px",paddingBottom:"10px",minWidth:"0"});
        body.append(...children);details.append(summary,body);return details;
    }
    function compactGreetingText(key){
        const labels={
            uz:["Tabrik matnlari","Qoşımça sozlamalar","Bayram holati"],
            ru:["Тексты поздравлений","Дополнительные настройки","Статус праздника"],
            en:["Greeting texts","Advanced settings","Holiday status"],
            tr:["Kutlama metinleri","Ek ayarlar","Bayram durumu"],
            kk:["Құттықтау мәтіндері","Қосымша баптаулар","Мереке күйі"],
            az:["Təbrik mətnləri","Əlavə ayarlar","Bayram vəziyyəti"],
            tg:["Матни табрикот","Танзимоти иловагӣ","Ҳолати ид"]
        };
        return (labels[document.documentElement.lang]||labels.uz)[key];
    }

    function renderBirthdayAdmin(){
        const anchor=document.getElementById("oila-admin-panel"), old=document.getElementById("oila-birthday");
        const placeholder=document.querySelector('#content input[type="time"][value="08:00"]')?.closest(".panel");
        if(placeholder?.querySelector("button[disabled]")&&!placeholder.closest("#oila-birthday"))placeholder.hidden=true;
        if(!anchor || state!==2 || !["owner","admin"].includes(verifiedGroup?.role)){old?.remove();return;}
        if(old?.dataset.lang===anchor.dataset.lang)return;
        old?.remove();
        const box=node("details","","panel");
        box.id="oila-birthday";box.dataset.lang=anchor.dataset.lang;
        box.setAttribute("data-no-translate","");
        const title=node("summary","🎉 Tabriklar"), status=node("div"), main=node("div");
        Object.assign(title.style,{cursor:"pointer",fontSize:"20px",fontWeight:"600",padding:"12px 0"});
        status.setAttribute("role","status");
        Object.assign(status.style,{margin:"8px 0",fontWeight:"600"});
        Object.assign(main.style,{display:"grid",gap:"14px",gridTemplateColumns:"minmax(0,1fr)",overflowWrap:"anywhere"});
        box.append(title,status,main);
        anchor.before(box);
        const kinds={family:"❤️ Oilaviy",islamic:"🌙 Islomiy",senior:"🌳 Katta yoşdagilar (60+)",male:"👨 Erkaklar (18+)",female:"👩 Ayollar (18+)",child:"🎈 Bolalar (18 yoşgaça)"};
        let busy=false,data=null;
        function button(label,fn,primary=false){
            const b=makeButton(label,()=>{if(!busy)fn();},primary);
            Object.assign(b.style,{width:"100%",margin:"0",minHeight:"48px",fontSize:"16px"});
            return b;
        }
        function note(text,error=false){
            status.style.color=error?"#ad3024":"#16734b";status.textContent=text;
        }
        function top(){if(box.open)title.scrollIntoView({block:"nearest"});}
        async function run(action,fields={}){
            if(busy||!box.isConnected)return;
            busy=true;main.inert=true;note(action==="list"?"Yuklanmoqda…":"Saqlanmoqda…");
            try{
                const r=await adminRequest("/api/admin/birthday",{action,...fields});
                if(!box.isConnected)return;
                if(!Array.isArray(r.items))throw Error();
                if(action==="settings"&&(r.time!==fields.time||r.enabled!==fields.enabled))throw Error();
                data=r;draw();note(action==="list"?"":action==="archive"?"Tabrik öçirildi.":"✅ Saqlandi.");
                if(action!=="list")top();
            }catch{
                note("Amal bajarilganini tekşirib bölmadi. Röyxatni yangilang.",true);
                if(!data)main.replaceChildren(button("Yangilaş",()=>run("list")));
                top();
            }finally{busy=false;main.inert=false;}
        }
        function edit(item){
            note("");
            const select=node("select"),text=node("textarea"),count=node("div"),preview=node("div");
            for(const [key,label] of Object.entries(kinds))select.add(new Option(label,key));
            select.value=item?.kind||"family";
            select.setAttribute("aria-label","Tabrik turi");
            text.value=item?.text||"";text.rows=8;text.setAttribute("aria-label","Tabrik matni");
            text.placeholder="Aziz {ism}, tuğilgan kuningiz muborak!";
            for(const el of [select,text])Object.assign(el.style,{width:"100%",minWidth:"0",boxSizing:"border-box",fontSize:"16px",padding:"12px",lineHeight:"1.5",border:"1px solid #afc5d5",borderRadius:"10px"});
            Object.assign(preview.style,{whiteSpace:"pre-wrap",lineHeight:"1.5",padding:"14px",background:"#e7f7ee",borderRadius:"12px",color:"#193d32"});
            const save=button("Saqlaş",()=>run(item?"edit":"add",{...(item?{id:item.id}:{}),kind:select.value,text:text.value.trim()}),true);
            function update(){
                const value=text.value.trim(),n=[...value].length;
                count.textContent=n+" / 700";count.style.color=n>700?"#ad3024":"inherit";
                save.disabled=!n||n>700;
                preview.textContent=value.replaceAll("{ism}",select.value==="male"?"Azizbek":"Dilnoza")||"…";
            }
            text.oninput=select.onchange=update;
            function cancel(){if(text.value!==(item?.text||"")||select.value!==(item?.kind||"family")){
                confirmChange("Özgartirişlar saqlanmaydi. Bekor qilinsinmi?").then(ok=>{if(ok&&!busy)draw();});
            }else draw();}
            main.replaceChildren(node("strong",item?"Tabrikni tahrirlaş":"Yangi tabrik"),select,
                node("div","{ism} örniga tuğilgan kun egasining ismi yoziladi."),text,count,
                save,button("Bekor qiliş",cancel),node("strong","👁 Oldindan köriş · namuna"),preview);
            update();top();
        }
        async function compressCard(file){
            const src=URL.createObjectURL(file),image=new Image(),canvas=document.createElement("canvas");
            try{
                image.src=src;
                await image.decode();
                const w=image.naturalWidth,h=image.naturalHeight;
                if(!w||!h)throw Error();
                for(const limit of [1280,1080,900,720,540]){
                    const scale=Math.min(1,limit/Math.max(w,h));
                    canvas.width=Math.max(1,Math.round(w*scale));
                    canvas.height=Math.max(1,Math.round(h*scale));
                    const ctx=canvas.getContext("2d");
                    ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);
                    ctx.imageSmoothingQuality="high";
                    ctx.drawImage(image,0,0,canvas.width,canvas.height);
                    for(const quality of [.88,.76,.64]){
                        const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
                        if(!blob||blob.type!=="image/jpeg")throw Error();
                        if(blob.size>307200)continue;
                        const photo=await new Promise((resolve,reject)=>{
                            const reader=new FileReader();
                            reader.onload=()=>resolve(reader.result);reader.onerror=reject;
                            reader.readAsDataURL(blob);
                        });
                        return {photo,info:canvas.width+" × "+canvas.height+" · "+Math.ceil(blob.size/1024)+" KB"};
                    }
                }
                throw Error();
            }finally{URL.revokeObjectURL(src);canvas.width=canvas.height=0;}
        }
        function testScreen(){
            const path="/api/admin/test-greeting";
            const back=button("← Tabriklar",draw);
            const audience=node("select"),preview=node("div");
            audience.setAttribute("aria-label","Tabrik kim uçun?");
            for(const [id,name] of [["male","👨 Erkaklar"],["female","👩 Ayollar"],["child","🎈 Bolalar"]])
                audience.add(new Option(name,id));
            Object.assign(audience.style,{width:"100%",minHeight:"48px",fontSize:"17px",padding:"10px",borderRadius:"10px"});
            Object.assign(preview.style,{display:"grid",gap:"12px",gridTemplateColumns:"minmax(0,1fr)"});
            const refresh=button("Boşqa namuna",load);
            async function load(){
                if(busy)return;
                busy=true;main.inert=true;note("Yuklanmoqda…");preview.replaceChildren();
                const kind=audience.value;
                try{
                    if(!data.items.some(t=>t.enabled&&["family","islamic",kind].includes(t.kind))){
                        note("Mos faol tabrik yöq. Avval tabrikni faollaştiring.",true);return;
                    }
                    const p=await adminRequest(path,{action:"preview",audience:kind});
                    if(!preview.isConnected)return;
                    note("");
                    const message=node("div",p.text);
                    Object.assign(message.style,{whiteSpace:"pre-wrap",padding:"14px",borderRadius:"12px",background:"#e7f7ee",color:"#193d32",lineHeight:"1.5"});
                    preview.append(node("strong","Guruh: "+p.group));
                    if(p.photo){
                        const img=node("img");img.alt="Tabrik surati";
                        Object.assign(img.style,{width:"100%",maxHeight:"46vh",objectFit:"contain",borderRadius:"10px"});
                        img.src=p.photo;await img.decode();preview.append(img);
                    }else preview.append(node("div","Bu bölimda surat yöq. Faqat matn yuboriladi."));
                    const send=button("Guruhga yuboriş",async()=>{
                        if(busy||kind!==audience.value||!preview.isConnected)return;
                        busy=true;main.inert=true;
                        try{
                            if(!await confirmChange("Sinov tabrigini «"+p.group+"» guruhiga yuborasizmi? Guruh a’zolari uni köradi.")||!preview.isConnected)return;
                            send.disabled=true;send.textContent="Yuborilmoqda…";
                            const result=await adminRequest(path,{action:"send",audience:kind,group:p.group,
                                confirmed:true,previewText:p.text,templateId:p.templateId,cardId:p.cardId});
                            if(!result.sent)throw Error();
                            send.replaceWith(node("strong","✅ Sinov tabrigi yuborildi."));
                            note("✅ "+p.group+" · Yuborildi.");
                        }catch{
                            send.replaceWith(node("strong","Yuborilgani tasdiqlanmadi. Qayta urinişdan oldin guruhni tekşiring."));
                        }finally{busy=false;main.inert=false;}
                    },true);
                    preview.append(message,send);
                }catch{note("Namuna yuklanmadi. Qayta urinib köring.",true);}
                finally{busy=false;main.inert=false;}
            }
            audience.onchange=load;
            main.replaceChildren(back,node("strong","🧪 Sinov tabrigi"),audience,preview,refresh);
            top();load();
        }
        function gallery(){
            const labels={male:"👨 Erkaklar",female:"👩 Ayollar",child:"🎈 Bolalar (18 yoşgaça)"};
            const api=(action,params={})=>adminRequest("/api/admin/cards",{action,...params});
            const pick=node("input"),category=node("select"),view=node("div"),summary=node("div");
            pick.type="file";pick.accept="image/*";pick.multiple=true;pick.hidden=true;pick.style.display="none";
            category.setAttribute("aria-label","Surat turi");
            Object.assign(category.style,{width:"100%",minWidth:"0",minHeight:"48px",borderRadius:"12px",padding:"10px",fontSize:"17px"});
            let rows=[],observer,serial=0,active=0,queue=[];
            const cache=new Map(),pending=new Map();
            const remember=(id,photo)=>{
                cache.set(id,photo);
                if(cache.size>24)cache.delete(cache.keys().next().value);
            };
            function fetchPhoto(id){
                if(cache.has(id))return Promise.resolve(cache.get(id));
                if(!pending.has(id))pending.set(id,api("get",{id}).then(r=>{
                    if(!r.photo?.startsWith("data:image/jpeg;base64,"))throw Error();
                    remember(id,r.photo);return r.photo;
                }).finally(()=>pending.delete(id)));
                return pending.get(id);
            }
            function grid(){
                const el=node("div");
                Object.assign(el.style,{display:"grid",gap:"7px",gridTemplateColumns:"repeat(3,minmax(0,1fr))"});
                return el;
            }
            function picture(src,large=false){
                const img=node("img");img.alt=labels[category.value];img.src=src;
                Object.assign(img.style,{display:"block",width:"100%",height:large?"auto":"100%",objectFit:large?"contain":"cover",
                    maxHeight:large?"62vh":"none",borderRadius:"10px"});
                return img;
            }
            function tile(label,click){
                const el=button("…",click);
                el.setAttribute("aria-label",label);
                Object.assign(el.style,{aspectRatio:"1",minWidth:"0",padding:"0",overflow:"hidden",borderRadius:"10px"});
                return el;
            }
            function reset(){
                observer?.disconnect();queue=[];serial++;
            }
            const lifecycle=new MutationObserver(()=>{
                if(!main.isConnected||(!category.isConnected&&!main.contains(pick)&&!main.querySelector("[data-selecting]"))){reset();lifecycle.disconnect();}
            });
            lifecycle.observe(document.getElementById("content"),{childList:true,subtree:true});
            function fill(){
                const selected=category.value||"male";
                category.replaceChildren();
                for(const [key,label] of Object.entries(labels))
                    category.add(new Option(label+" · "+rows.filter(r=>r.kind===key).length,key));
                category.value=selected;
            }
            function pump(){
                while(active<2&&queue.length){
                    const el=queue.shift();
                    if(!el.isConnected||!box.open)continue;
                    active++;
                    fetchPhoto(el.dataset.id).then(src=>{
                        if(el.isConnected){observer?.unobserve(el);el.replaceChildren(picture(src));}
                    }).catch(()=>{el.textContent="↻";}).finally(()=>{active--;pump();});
                }
            }
            function show(){
                reset();view.replaceChildren();choose.disabled=refresh.disabled=category.disabled=false;
                const group=rows.filter(r=>r.kind===category.value);
                if(!group.length){view.append(node("div","Bu bölimda hali surat yöq."));return;}
                const selected=new Set(),marks=[],bar=node("div");

                Object.assign(bar.style,{display:"grid",gap:"8px",marginBottom:"12px"});
                const cancel=button("Bekor qiliş",()=>{selected.clear();sync();});
                const all=button("",()=>{
                    if(selected.size===group.length)selected.clear();
                    else for(const row of group)selected.add(row.id);
                    sync();
                });
                const remove=button("",async()=>{
                    const ids=group.map(r=>r.id).filter(id=>selected.has(id));
                    if(!ids.length||seq!==serial)return;
                    busy=true;main.inert=true;
                    try{
                        const prompt=labels[category.value]+"\n"+ids.length+" ta surat butunlay öçirilsinmi?\nUlarni tiklab bölmaydi.";
                        if(!await confirmChange(prompt)||!main.isConnected||seq!==serial)return;
                        reset();
                        const done=new Set();
                        let cursor=0,finished=0;
                        const progress=()=>{remove.textContent="Öçirilmoqda… "+finished+" / "+ids.length;};
                        progress();
                        async function worker(){
                            while(cursor<ids.length&&main.isConnected){
                                const id=ids[cursor++];
                                try{
                                    await api("remove",{id});
                                    done.add(id);cache.delete(id);
                                }catch{ /* Unconfirmed removals must not be reported as successful. */ }
                                finished++;progress();
                            }
                        }
                        await Promise.all([worker(),worker()]);
                        rows=rows.filter(r=>!done.has(r.id));
                        if(!main.isConnected)return;
                        fill();show();summary.replaceChildren();
                        const partial=done.size!==ids.length;
                        note("Öçirildi: "+done.size+" / "+ids.length+(partial?". Qolganlarini tekşiriş uçun röyxatni yangilang.":""),partial);
                        top();
                    }finally{busy=false;main.inert=false;}
                });
                function sync(){
                    const selecting=selected.size>0;
                    choose.disabled=refresh.disabled=category.disabled=selecting;
                    if(!bar.contains(all))bar.append(all,remove,cancel);
                    cancel.hidden=remove.hidden=!selecting;
                    all.textContent=selected.size===group.length?"Tanlovni tozalaş":"Hammasini tanlaş";
                    remove.disabled=!selected.size;
                    remove.textContent="🗑 Öçiriş ("+selected.size+")";
                    Object.assign(remove.style,{background:selected.size?"#b3252e":"#e4ecf2",color:selected.size?"white":"#415263"});
                    for(const {el,mark} of marks){
                        const on=selected.has(el.dataset.id);
                        mark.checked=on;

                        el.style.outline=on?"3px solid #116baf":"none";
                        if(selecting)el.setAttribute("aria-pressed",String(on));
                        else el.removeAttribute("aria-pressed");
                    }
                }
                view.append(bar);
                const tiles=grid();view.append(tiles);
                const seq=serial;
                if(window.IntersectionObserver&&group.length)observer=new IntersectionObserver(entries=>{
                    if(seq!==serial)return;
                    for(const e of entries){
                        if(!e.isIntersecting)queue=queue.filter(x=>x!==e.target);
                        else if(!e.target.firstElementChild)queue.push(e.target);
                    }
                    pump();
                },{rootMargin:"80px"});
                group.forEach((r,i)=>{
                    function toggle(){
                        if(busy)return;
                        note("");
                        if(selected.has(r.id))selected.delete(r.id);else selected.add(r.id);
                        sync();
                    }
                    const el=tile("Surat "+(i+1),()=>selected.size?toggle():viewer(group,i));
                    const wrap=node("div"),mark=node("input"),hit=node("label");
                    mark.type="checkbox";mark.setAttribute("aria-label","Surat "+(i+1)+" ni tanlaş");
                    mark.onchange=toggle;
                    Object.assign(wrap.style,{position:"relative",minWidth:"0"});
                    Object.assign(hit.style,{display:"grid",placeItems:"center",width:"44px",height:"44px",margin:"0",
                        position:"absolute",top:"0",right:"0",cursor:"pointer",padding:"0",zIndex:"1"});
                    Object.assign(mark.style,{width:"26px",height:"26px",minHeight:"0",margin:"0",padding:"0",
                        cursor:"pointer",accentColor:"#0966aa",appearance:"auto",boxShadow:"0 1px 5px #0006"});
                    hit.append(mark);marks.push({el,mark});
                    el.style.display="block";el.dataset.id=r.id;wrap.append(el,hit);tiles.append(wrap);
                    if(cache.has(r.id))el.replaceChildren(picture(cache.get(r.id)));
                    else if(observer)observer.observe(el);else queue.push(el);
                });
                sync();pump();
            }
            function viewer(group,i){
                const dlg=node("dialog"),area=node("div"),nav=node("div"),count=node("strong");
                Object.assign(dlg.style,{width:"min(95vw,520px)",boxSizing:"border-box",border:"0",borderRadius:"18px",padding:"14px",margin:"auto",maxHeight:"92vh",overflowY:"auto",background:"#fff",color:"#19364a"});
                Object.assign(area.style,{touchAction:"pan-y pinch-zoom",minHeight:"90px",display:"grid",placeItems:"center"});
                Object.assign(nav.style,{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:"12px",alignItems:"center",margin:"10px 0"});
                let start,version=0,locked=false;
                const prev=button("←",()=>openAt(i-1)),next=button("→",()=>openAt(i+1)),close=button("Yopiş",()=>dlg.close());
                prev.setAttribute("aria-label","Oldingi surat");next.setAttribute("aria-label","Keyingi surat");
                const del=button("🗑 Suratni öçiriş",async()=>{
                    if(locked)return;
                    const id=group[i].id;
                    locked=true;dlg.inert=true;
                    try{
                        if(!await confirmChange("Bu suratni butunlay öçirasizmi?")||!dlg.open)return;
                        await api("remove",{id});
                        rows=rows.filter(r=>r.id!==id);cache.delete(id);
                        dlg.close();fill();show();note("Surat öçirildi.");
                    }catch{dlg.close();note("Natijani tekşiriş uçun röyxatni yangilang.",true);top();}
                    finally{locked=false;dlg.inert=false;}
                });
                Object.assign(del.style,{color:"#a52824",marginBottom:"8px"});
                async function openAt(n){
                    if(locked||n<0||n>=group.length)return;
                    i=n;const current=++version;
                    count.textContent=(i+1)+" / "+group.length;
                    prev.disabled=!i;next.disabled=i===group.length-1;del.disabled=true;area.textContent="Yuklanmoqda…";
                    try{
                        const src=await fetchPhoto(group[i].id);
                        if(current!==version||!dlg.open)return;
                        area.replaceChildren(picture(src,true));del.disabled=false;
                    }catch{if(current===version)area.replaceChildren(button("Qayta uriniş",()=>openAt(i)));}
                }
                area.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null;};
                area.ontouchend=e=>{
                    if(!start||!e.changedTouches.length)return;
                    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
                    start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)openAt(i+(dx<0?1:-1));
                };
                dlg.onkeydown=e=>{if(e.key==="ArrowLeft")openAt(i-1);if(e.key==="ArrowRight")openAt(i+1);};
                dlg.oncancel=e=>{if(locked)e.preventDefault();};
                dlg.onclose=()=>dlg.remove();
                nav.append(prev,count,next);dlg.append(area,nav,del,close);box.append(dlg);dlg.showModal();openAt(i);
            }
            const back=button("← Tabriklar",()=>{reset();draw();});
            const choose=button("＋ Surat qöşiş",()=>{pick.value="";pick.click();},true);
            const refresh=button("Yangilaş",reload);
            function controls(){
                fill();
                main.replaceChildren(back,node("strong","🖼 Tabrik suratlari"),category,choose,pick,
                    node("div","Suratni tanlaş uçun burçagidagi katakçani bosing."),summary,view,refresh);
                show();
            }
            async function reload(){
                if(busy)return;
                busy=true;main.inert=true;note("Yuklanmoqda…");
                try{
                    const result=await api("list");
                    if(!Array.isArray(result.items)||!main.isConnected)return;
                    rows=result.items;summary.replaceChildren();fill();show();note("");
                }catch{note("Röyxat yuklanmadi. Qayta urinib köring.",true);}
                finally{main.inert=false;busy=false;}
            }
            category.onchange=()=>{note("");summary.replaceChildren();show();};
            pick.onchange=async()=>{
                const files=Array.from(pick.files||[]);
                if(!files.length||busy)return;
                pick.value="";reset();view.replaceChildren();summary.replaceChildren();
                const kind=category.value,batch=[],errors=[],tiles=grid(),progress=node("strong"),detail=node("div");
                progress.dataset.selecting="";
                const cancel=button("Bekor qiliş",()=>{controls();note("");top();});
                const save=button("Saqlaş",async()=>{
                    busy=true;main.inert=true;let done=0;
                    try{
                        top();
                        for(let i=0;i<batch.length&&main.isConnected;i++){
                            const entry=batch[i];
                            progress.textContent="Saqlanmoqda… "+(i+1)+" / "+batch.length;
                            try{
                                const res=await api("add",{kind,photo:entry.photo});
                                if(!res.id)throw Error();
                                rows.unshift({kind,id:res.id});remember(res.id,entry.photo);done++;
                                entry.el.style.opacity=".4";
                            }catch{errors.push(entry.name+" — saqlanganini tekşirib bölmadi. Röyxatni yangilang.");}
                        }
                    }finally{
                        busy=false;main.inert=false;
                        if(main.isConnected){
                            controls();note("Saqlandi: "+done+" / "+batch.length,!!errors.length);
                            summary.replaceChildren(...errors.map(x=>node("div",x)));top();
                        }
                    }
                },true);
                function update(){
                    save.disabled=!batch.length;
                    save.textContent="Saqlaş ("+batch.length+")";
                    detail.replaceChildren(...errors.map(x=>node("div",x)));
                    if(batch.length===1)detail.prepend(node("div",batch[0].info));
                }
                busy=true;main.inert=true;note("");save.disabled=true;
                main.replaceChildren(node("strong",labels[kind]),progress,save,cancel,tiles,detail);top();
                try{
                    for(let i=0;i<files.length&&main.isConnected;i++){
                        progress.textContent="Tayyorlanmoqda… "+(i+1)+" / "+files.length;
                        const file=files[i];
                        try{
                            const {photo,info}=await compressCard(file);
                            const el=tile("Tanlovdan oliş: "+file.name,()=>{
                                const pos=batch.findIndex(x=>x.el===el);
                                if(pos>=0){batch.splice(pos,1);el.remove();update();}
                            });
                            el.style.position="relative";
                            const x=node("span","×");
                            Object.assign(x.style,{position:"absolute",top:"3px",right:"3px",background:"#182932dd",color:"white",borderRadius:"50%",width:"26px",lineHeight:"26px",fontSize:"21px"});
                            el.replaceChildren(picture(photo),x);
                            batch.push({photo,info,el,name:file.name});tiles.append(el);
                        }catch{errors.push(file.name+" — oçib bölmadi. JPG yoki PNG tanlang.");}
                    }
                    progress.textContent="Keraksiz suratni tanlovdan oliş uçun ustiga bosing.";
                    if(files.length===1&&batch.length===1){
                        progress.textContent="Oldindan köriş";
                        main.replaceChildren(node("strong",labels[kind]),progress,picture(batch[0].photo,true),detail,save,cancel);
                    }
                    update();
                }finally{busy=false;main.inert=false;}
            };
            controls();top();reload();
        }
        function draw(){
            note("");
            const choices=node("div"),hint=node("div"),groupName=verifiedGroup.name;
            choices.setAttribute("role","group");
            choices.setAttribute("aria-label","Avtomatik tabriklar · Toşkent vaqti");
            Object.assign(choices.style,{display:"grid",gap:"8px"});
            const initial=data.time==="11:00"||data.time==="20:00"?"11:00":"08:00";
            let selected=initial;
            const toggle=greetingSwitch(data.enabled,()=>{if(!busy)run("settings",{enabled:!data.enabled,time:initial});},"Avtomatik tabriklar");
            const saveTime=button("Saqlaş",()=>run("settings",{enabled:data.enabled,time:selected}),true);
            const options=[["08:00","🌅 Ertalab · 08:00"],["11:00","☀️ Kunduz · 11:00"]];
            const buttons=options.map(([value,text])=>{
                const b=button(text,()=>{selected=value;paint();});choices.append(b);return b;
            });
            function paint(){
                buttons.forEach((b,i)=>{const [value,text]=options[i],on=selected===value;
                    b.setAttribute("aria-pressed",String(on));b.textContent=(on?"✓  ":"")+text;
                    Object.assign(b.style,{textAlign:"left",padding:"12px 16px",fontWeight:on?"700":"500",
                        background:on?"#116948":"#eaf3fc",color:on?"white":"#204b70"});
                });
                saveTime.disabled=selected===initial;saveTime.hidden=saveTime.disabled;
                hint.hidden=saveTime.disabled;hint.textContent="Tanlovni saqlaş uçun «Saqlaş» tugmasini bosing.";
            }
            paint();
            const words=greetingLabels();
            const sendMissed=button("📨 "+words[2],async()=>{
                if(busy||!await confirmChange(words[3])||busy||!box.isConnected)return;
                busy=true;main.inert=true;note("Yuborilmoqda…");
                try{
                    const r=await adminRequest("/api/admin/send-missed",{action:"send",confirmed:true,group:groupName});
                    if(!Number.isInteger(r.sent)||!Number.isInteger(r.failures))throw Error();
                    note(words[4]+": "+r.sent+" · "+words[5]+": "+r.failures,r.failures>0);
                }catch{note(words[6],true);}
                finally{busy=false;main.inert=false;}
            },true);
            const texts=compactGreetingDetails(compactGreetingText(0)+" · "+data.items.length,
                button("＋ Tabrik qöşiş",()=>edit(null),true));
            const textBody=texts.lastElementChild;
            main.replaceChildren(node("div","Avtomatik tabriklar · Toşkent vaqti"),toggle,choices,hint,saveTime,sendMissed,texts,
                button("🖼 Tabrik suratlari",gallery),
                compactGreetingDetails(compactGreetingText(1),button("🧪 Sinov tabrigi",testScreen),button("Yangilaş",()=>run("list"))));
            if(!data.items.length)textBody.append(node("div","Hozirça tabriklar yöq."));
            for(const [key,label] of Object.entries(kinds)){
                const rows=data.items.filter(item=>item.kind===key);
                if(!rows.length)continue;
                const group=node("details"),head=node("summary",label+" · "+rows.length);
                Object.assign(head.style,{fontWeight:"600",cursor:"pointer",padding:"14px 0",fontSize:"17px"});
                group.style.borderTop="1px solid #bfd3df";group.append(head);
                for(const row of rows){
                    const card=node("div"),body=node("div",row.text);
                    Object.assign(card.style,{display:"grid",gap:"10px",padding:"12px 0",borderTop:"1px solid #dce7ed"});
                    Object.assign(body.style,{whiteSpace:"pre-wrap",lineHeight:"1.5"});
                    const del=button("Öçiriş",async()=>{
                        if(await confirmChange("Bu tabrik öçirilsinmi?"))await run("archive",{id:row.id});
                    });
                    del.style.color="#aa2b24";
                    card.append(body,greetingSwitch(row.enabled,()=>{if(!busy)run("toggle",{id:row.id,enabled:!row.enabled});},"Tabrik"),
                        button("Tahrirlaş",()=>edit(row),true),del);
                    group.append(card);
                }
                textBody.append(group);
            }
            top();
        }
        box.addEventListener("toggle",e=>{if(e.target===box&&box.open&&!busy&&!data)run("list");});
    }

    function renderHolidayAdmin(){
        const anchor=document.getElementById("oila-admin-panel"),old=document.getElementById("oila-holidays");
        if(!anchor||state!==2||!["owner","admin"].includes(verifiedGroup?.role)){old?.remove();return;}
        if(old?.dataset.lang===anchor.dataset.lang)return;
        old?.remove();
        const box=node("details","","panel"),title=node("summary","🎉 Bayramlar"),status=node("div"),main=node("div");
        box.id="oila-holidays";box.dataset.lang=anchor.dataset.lang;
        box.setAttribute("data-no-translate","");
        status.setAttribute("role","status");status.setAttribute("aria-live","polite");
        Object.assign(title.style,{cursor:"pointer",fontSize:"20px",fontWeight:"600",padding:"12px 0"});
        Object.assign(status.style,{margin:"8px 0",fontWeight:"600"});
        Object.assign(main.style,{display:"grid",gap:"12px",gridTemplateColumns:"minmax(0,1fr)",overflowWrap:"anywhere"});
        box.append(title,status,main);anchor.before(box);
        const names={new_year:"🎄 Yangi yil",defenders_day:"🛡 Vatan himoyaçilari kuni",womens_day:"🌷 Xalqaro xotin-qizlar kuni",
            navruz:"🌱 Navröz bayrami",memory_day:"🕊 Xotira va qadrlash kuni",independence_day:"🇺🇿 Mustaqillik kuni",
            teachers_day:"📚 Öqituvçi va murabbiylar kuni",constitution_day:"📖 Konstitutsiya kuni",
            ramadan_hayit:"🌙 Ramazon hayiti",qurbon_hayit:"🌙 Qurbon hayiti"};
        const path="/api/admin/holidays",group=verifiedGroup.name;
        let data=null,busy=false,selected=null,screen="list";
        function button(label,fn,primary=false){
            const el=makeButton(label,()=>{if(!busy&&box.isConnected)fn();},primary);
            Object.assign(el.style,{width:"100%",margin:"0",minHeight:"48px",fontSize:"16px"});
            return el;
        }
        function note(message,error=false){status.textContent=message;status.style.color=error?"#ad3024":"#16734b";}
        function top(){if(box.open)title.scrollIntoView({block:"nearest"});}
        function field(el){
            Object.assign(el.style,{width:"100%",minWidth:"0",boxSizing:"border-box",minHeight:"48px",fontSize:"16px",
                padding:"12px",lineHeight:"1.5",border:"1px solid #afc5d5",borderRadius:"10px"});return el;
        }
        function block(text){
            const el=node("div",text);
            Object.assign(el.style,{whiteSpace:"pre-wrap",lineHeight:"1.5",padding:"14px",background:"#e7f7ee",color:"#193d32",borderRadius:"12px"});
            return el;
        }
        const name=code=>names[code]||data?.holidays.find(x=>x.code===code)?.name||code;
        async function run(action,fields={}){
            if(busy||!box.isConnected)return;
            busy=true;main.inert=true;note(action==="list"?"Yuklanmoqda…":"Saqlanmoqda…");
            try{
                const result=await adminRequest(path,{action,...fields});
                if(!box.isConnected)return;
                if(!Array.isArray(result.items)||!Array.isArray(result.holidays))throw Error();
                if(action==="settings"&&result.enabled!==fields.enabled)throw Error();
                if(action==="holiday"&&result.holidays.find(h=>h.code===fields.code)?.enabled!==fields.enabled)throw Error();
                data=result;draw();note(action==="list"?"":action==="archive"?"Tabrik öçirildi.":"✅ Saqlandi.");
            }catch{
                note("Amal natijasini tekşirib bölmadi. Röyxatni yangilang.",true);
                main.replaceChildren(button("Yangilaş",()=>run("list"),true));
            }finally{busy=false;main.inert=false;}
        }
        function edit(item){
            screen="edit";note("");
            const code=selected,text=field(node("textarea")),count=node("div"),preview=block("");
            text.rows=8;text.value=item?.text||"";text.setAttribute("aria-label","Tabrik matni");
            const save=button("Saqlaş",()=>run(item?"edit":"add",{code,...(item?{id:item.id}:{}),text:text.value.trim()}),true);
            function update(){
                const n=[...text.value.trim()].length;
                count.textContent=n+" / 700";count.style.color=n>700?"#ad3024":"inherit";
                preview.textContent=text.value.trim()||"…";save.disabled=!n||n>700;
            }
            text.oninput=update;
            main.replaceChildren(node("strong",name(code)),node("strong",item?"Tabrikni tahrirlaş":"Yangi tabrik"),text,count,save,
                button("Bekor qiliş",async()=>{if(text.value===(item?.text||"")||await confirmChange("Özgartirişlar saqlanmaydi. Bekor qilinsinmi?")){if(!busy&&box.isConnected)draw();}}),
                node("strong","👁 Oldindan köriş"),preview);
            update();top();
        }
        async function confirmRun(message,action,fields){
            if(busy)return;
            busy=true;main.inert=true;
            let ok=false;
            try{ok=await confirmChange(message);}finally{busy=false;main.inert=false;}
            if(ok&&box.isConnected)await run(action,fields);
        }
        async function compressCard(file){
            const src=URL.createObjectURL(file),image=new Image(),canvas=document.createElement("canvas");
            try{
                image.src=src;
                await image.decode();
                const w=image.naturalWidth,h=image.naturalHeight;
                if(!w||!h)throw Error();
                for(const limit of [1280,1080,900,720,540]){
                    const scale=Math.min(1,limit/Math.max(w,h));
                    canvas.width=Math.max(1,Math.round(w*scale));
                    canvas.height=Math.max(1,Math.round(h*scale));
                    const ctx=canvas.getContext("2d");
                    ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);
                    ctx.imageSmoothingQuality="high";
                    ctx.drawImage(image,0,0,canvas.width,canvas.height);
                    for(const quality of [.88,.76,.64]){
                        const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
                        if(!blob||blob.type!=="image/jpeg")throw Error();
                        if(blob.size>307200)continue;
                        const photo=await new Promise((resolve,reject)=>{
                            const reader=new FileReader();
                            reader.onload=()=>resolve(reader.result);reader.onerror=reject;
                            reader.readAsDataURL(blob);
                        });
                        return {photo,info:canvas.width+" × "+canvas.height+" · "+Math.ceil(blob.size/1024)+" KB"};
                    }
                }
                throw Error();
            }finally{URL.revokeObjectURL(src);canvas.width=canvas.height=0;}
        }
        function gallery(){
            screen="gallery";note("");
            const labels=Object.fromEntries(data.holidays.map(h=>[h.code,name(h.code)]));
            const api=(action,params={})=>adminRequest("/api/admin/holiday-cards",{action,...params});
            const pick=node("input"),category=node("select"),view=node("div"),summary=node("div");
            pick.type="file";pick.accept="image/*";pick.multiple=true;pick.hidden=true;pick.style.display="none";
            category.setAttribute("aria-label","Bayramni tanlaş");
            Object.assign(category.style,{width:"100%",minWidth:"0",minHeight:"48px",borderRadius:"12px",padding:"10px",fontSize:"17px"});
            let rows=[],observer,serial=0,active=0,queue=[];
            const cache=new Map(),pending=new Map();
            const remember=(id,photo)=>{
                cache.set(id,photo);
                if(cache.size>24)cache.delete(cache.keys().next().value);
            };
            function fetchPhoto(id){
                if(cache.has(id))return Promise.resolve(cache.get(id));
                if(!pending.has(id))pending.set(id,api("get",{id}).then(r=>{
                    if(!r.photo?.startsWith("data:image/jpeg;base64,"))throw Error();
                    remember(id,r.photo);return r.photo;
                }).finally(()=>pending.delete(id)));
                return pending.get(id);
            }
            function grid(){
                const el=node("div");
                Object.assign(el.style,{display:"grid",gap:"7px",gridTemplateColumns:"repeat(3,minmax(0,1fr))"});
                return el;
            }
            function picture(src,large=false){
                const img=node("img");img.alt=labels[category.value];img.src=src;
                Object.assign(img.style,{display:"block",width:"100%",height:large?"auto":"100%",objectFit:large?"contain":"cover",
                    maxHeight:large?"62vh":"none",borderRadius:"10px"});
                return img;
            }
            function tile(label,click){
                const el=button("…",click);
                el.setAttribute("aria-label",label);
                Object.assign(el.style,{aspectRatio:"1",minWidth:"0",padding:"0",overflow:"hidden",borderRadius:"10px"});
                return el;
            }
            function reset(){
                observer?.disconnect();queue=[];serial++;
            }
            const lifecycle=new MutationObserver(()=>{
                if(!main.isConnected||screen!=="gallery"||(!category.isConnected&&!main.contains(pick)&&!main.querySelector("[data-selecting]"))){reset();lifecycle.disconnect();}
            });
            lifecycle.observe(document.getElementById("content"),{childList:true,subtree:true});
            function fill(){
                const current=category.value||selected||Object.keys(labels)[0];
                category.replaceChildren();
                for(const [key,label] of Object.entries(labels))
                    category.add(new Option(label+" · "+rows.filter(r=>r.kind===key).length,key));
                category.value=current;
            }
            function pump(){
                while(active<2&&queue.length){
                    const el=queue.shift();
                    if(!el.isConnected||!box.open)continue;
                    active++;
                    fetchPhoto(el.dataset.id).then(src=>{
                        if(el.isConnected){observer?.unobserve(el);el.replaceChildren(picture(src));}
                    }).catch(()=>{el.textContent="↻";}).finally(()=>{active--;pump();});
                }
            }
            function show(){
                reset();view.replaceChildren();choose.disabled=refresh.disabled=category.disabled=false;
                const group=rows.filter(r=>r.kind===category.value);
                if(!group.length){view.append(node("div","Bu bölimda hali surat yöq."));return;}
                const selected=new Set(),marks=[],bar=node("div");

                Object.assign(bar.style,{display:"grid",gap:"8px",marginBottom:"12px"});
                const cancel=button("Bekor qiliş",()=>{selected.clear();sync();});
                const all=button("",()=>{
                    if(selected.size===group.length)selected.clear();
                    else for(const row of group)selected.add(row.id);
                    sync();
                });
                const remove=button("",async()=>{
                    const ids=group.map(r=>r.id).filter(id=>selected.has(id));
                    if(!ids.length||seq!==serial)return;
                    busy=true;main.inert=true;
                    try{
                        const prompt=labels[category.value]+"\n"+ids.length+" ta surat butunlay öçirilsinmi?\nUlarni tiklab bölmaydi.";
                        if(!await confirmChange(prompt)||!main.isConnected||seq!==serial)return;
                        reset();
                        const done=new Set();
                        let cursor=0,finished=0;
                        const progress=()=>{remove.textContent="Öçirilmoqda… "+finished+" / "+ids.length;};
                        progress();
                        async function worker(){
                            while(cursor<ids.length&&main.isConnected){
                                const id=ids[cursor++];
                                try{
                                    await api("remove",{id});
                                    done.add(id);cache.delete(id);
                                }catch{ /* Unconfirmed removals must not be reported as successful. */ }
                                finished++;progress();
                            }
                        }
                        await Promise.all([worker(),worker()]);
                        rows=rows.filter(r=>!done.has(r.id));
                        if(!main.isConnected)return;
                        fill();show();summary.replaceChildren();
                        const partial=done.size!==ids.length;
                        note("Öçirildi: "+done.size+" / "+ids.length+(partial?". Qolganlarini tekşiriş uçun röyxatni yangilang.":""),partial);
                        top();
                    }finally{busy=false;main.inert=false;}
                });
                function sync(){
                    const selecting=selected.size>0;
                    choose.disabled=refresh.disabled=category.disabled=selecting;
                    if(!bar.contains(all))bar.append(all,remove,cancel);
                    cancel.hidden=remove.hidden=!selecting;
                    all.textContent=selected.size===group.length?"Tanlovni tozalaş":"Hammasini tanlaş";
                    remove.disabled=!selected.size;
                    remove.textContent="🗑 Öçiriş ("+selected.size+")";
                    Object.assign(remove.style,{background:selected.size?"#b3252e":"#e4ecf2",color:selected.size?"white":"#415263"});
                    for(const {el,mark} of marks){
                        const on=selected.has(el.dataset.id);
                        mark.checked=on;

                        el.style.outline=on?"3px solid #116baf":"none";
                        if(selecting)el.setAttribute("aria-pressed",String(on));
                        else el.removeAttribute("aria-pressed");
                    }
                }
                view.append(bar);
                const tiles=grid();view.append(tiles);
                const seq=serial;
                if(window.IntersectionObserver&&group.length)observer=new IntersectionObserver(entries=>{
                    if(seq!==serial)return;
                    for(const e of entries){
                        if(!e.isIntersecting)queue=queue.filter(x=>x!==e.target);
                        else if(!e.target.firstElementChild)queue.push(e.target);
                    }
                    pump();
                },{rootMargin:"80px"});
                group.forEach((r,i)=>{
                    function toggle(){
                        if(busy)return;
                        note("");
                        if(selected.has(r.id))selected.delete(r.id);else selected.add(r.id);
                        sync();
                    }
                    const el=tile("Surat "+(i+1),()=>selected.size?toggle():viewer(group,i));
                    const wrap=node("div"),mark=node("input"),hit=node("label");
                    mark.type="checkbox";mark.setAttribute("aria-label","Surat "+(i+1)+" ni tanlaş");
                    mark.onchange=toggle;
                    Object.assign(wrap.style,{position:"relative",minWidth:"0"});
                    Object.assign(hit.style,{display:"grid",placeItems:"center",width:"44px",height:"44px",margin:"0",
                        position:"absolute",top:"0",right:"0",cursor:"pointer",padding:"0",zIndex:"1"});
                    Object.assign(mark.style,{width:"26px",height:"26px",minHeight:"0",margin:"0",padding:"0",
                        cursor:"pointer",accentColor:"#0966aa",appearance:"auto",boxShadow:"0 1px 5px #0006"});
                    hit.append(mark);marks.push({el,mark});
                    el.style.display="block";el.dataset.id=r.id;wrap.append(el,hit);tiles.append(wrap);
                    if(cache.has(r.id))el.replaceChildren(picture(cache.get(r.id)));
                    else if(observer)observer.observe(el);else queue.push(el);
                });
                sync();pump();
            }
            function viewer(group,i){
                const dlg=node("dialog"),area=node("div"),nav=node("div"),count=node("strong");
                Object.assign(dlg.style,{width:"min(95vw,520px)",boxSizing:"border-box",border:"0",borderRadius:"18px",padding:"14px",margin:"auto",maxHeight:"92vh",overflowY:"auto",background:"#fff",color:"#19364a"});
                Object.assign(area.style,{touchAction:"pan-y pinch-zoom",minHeight:"90px",display:"grid",placeItems:"center"});
                Object.assign(nav.style,{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:"12px",alignItems:"center",margin:"10px 0"});
                let start,version=0,locked=false;
                const prev=button("←",()=>openAt(i-1)),next=button("→",()=>openAt(i+1)),close=button("Yopiş",()=>dlg.close());
                prev.setAttribute("aria-label","Oldingi surat");next.setAttribute("aria-label","Keyingi surat");
                const del=button("🗑 Suratni öçiriş",async()=>{
                    if(locked)return;
                    const id=group[i].id;
                    locked=true;dlg.inert=true;
                    try{
                        if(!await confirmChange("Bu suratni butunlay öçirasizmi?")||!dlg.open)return;
                        await api("remove",{id});
                        rows=rows.filter(r=>r.id!==id);cache.delete(id);
                        dlg.close();fill();show();note("Surat öçirildi.");
                    }catch{dlg.close();note("Natijani tekşiriş uçun röyxatni yangilang.",true);top();}
                    finally{locked=false;dlg.inert=false;}
                });
                Object.assign(del.style,{color:"#a52824",marginBottom:"8px"});
                async function openAt(n){
                    if(locked||n<0||n>=group.length)return;
                    i=n;const current=++version;
                    count.textContent=(i+1)+" / "+group.length;
                    prev.disabled=!i;next.disabled=i===group.length-1;del.disabled=true;area.textContent="Yuklanmoqda…";
                    try{
                        const src=await fetchPhoto(group[i].id);
                        if(current!==version||!dlg.open)return;
                        area.replaceChildren(picture(src,true));del.disabled=false;
                    }catch{if(current===version)area.replaceChildren(button("Qayta uriniş",()=>openAt(i)));}
                }
                area.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null;};
                area.ontouchend=e=>{
                    if(!start||!e.changedTouches.length)return;
                    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
                    start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)openAt(i+(dx<0?1:-1));
                };
                dlg.onkeydown=e=>{if(e.key==="ArrowLeft")openAt(i-1);if(e.key==="ArrowRight")openAt(i+1);};
                dlg.oncancel=e=>{if(locked)e.preventDefault();};
                dlg.onclose=()=>dlg.remove();
                nav.append(prev,count,next);dlg.append(area,nav,del,close);box.append(dlg);dlg.showModal();openAt(i);
            }
            const back=button("← Bayramlar",()=>{reset();selected=category.value||selected;draw();note("");});
            const choose=button("＋ Surat qöşiş",()=>{pick.value="";pick.click();},true);
            const refresh=button("Yangilaş",reload);
            function controls(){
                fill();
                main.replaceChildren(back,node("strong","🖼 Bayram suratlari"),category,choose,pick,
                    node("div","Suratni tanlaş uçun burçagidagi katakçani bosing."),summary,view,refresh);
                show();
            }
            async function reload(){
                if(busy)return;
                busy=true;main.inert=true;note("Yuklanmoqda…");
                try{
                    const result=await api("list");
                    if(!Array.isArray(result.items)||!main.isConnected)return;
                    rows=result.items.filter(r=>Object.hasOwn(labels,r.kind)&&typeof r.id==="string");summary.replaceChildren();fill();show();note("");
                }catch{note("Röyxat yuklanmadi. Qayta urinib köring.",true);}
                finally{main.inert=false;busy=false;}
            }
            category.onchange=()=>{selected=category.value;note("");summary.replaceChildren();show();};
            pick.onchange=async()=>{
                const files=Array.from(pick.files||[]);
                if(!files.length||busy)return;
                pick.value="";reset();view.replaceChildren();summary.replaceChildren();
                const kind=category.value,batch=[],errors=[],tiles=grid(),progress=node("strong"),detail=node("div");
                progress.dataset.selecting="";
                const cancel=button("Bekor qiliş",()=>{controls();note("");top();});
                const save=button("Saqlaş",async()=>{
                    busy=true;main.inert=true;let done=0;
                    try{
                        top();
                        for(let i=0;i<batch.length&&main.isConnected;i++){
                            const entry=batch[i];
                            progress.textContent="Saqlanmoqda… "+(i+1)+" / "+batch.length;
                            try{
                                const res=await api("add",{kind,photo:entry.photo});
                                if(!res.id)throw Error();
                                rows.unshift({kind,id:res.id});remember(res.id,entry.photo);done++;
                                entry.el.style.opacity=".4";
                            }catch{errors.push(entry.name+" — saqlanganini tekşirib bölmadi. Röyxatni yangilang.");}
                        }
                    }finally{
                        busy=false;main.inert=false;
                        if(main.isConnected){
                            controls();note("Saqlandi: "+done+" / "+batch.length,!!errors.length);
                            summary.replaceChildren(...errors.map(x=>node("div",x)));top();
                        }
                    }
                },true);
                function update(){
                    save.disabled=!batch.length;
                    save.textContent="Saqlaş ("+batch.length+")";
                    detail.replaceChildren(...errors.map(x=>node("div",x)));
                    if(batch.length===1)detail.prepend(node("div",batch[0].info));
                }
                busy=true;main.inert=true;note("");save.disabled=true;
                main.replaceChildren(node("strong",labels[kind]),progress,save,cancel,tiles,detail);top();
                try{
                    for(let i=0;i<files.length&&main.isConnected;i++){
                        progress.textContent="Tayyorlanmoqda… "+(i+1)+" / "+files.length;
                        const file=files[i];
                        try{
                            const {photo,info}=await compressCard(file);
                            const el=tile("Tanlovdan oliş: "+file.name,()=>{
                                const pos=batch.findIndex(x=>x.el===el);
                                if(pos>=0){batch.splice(pos,1);el.remove();update();}
                            });
                            el.style.position="relative";
                            const x=node("span","×");
                            Object.assign(x.style,{position:"absolute",top:"3px",right:"3px",background:"#182932dd",color:"white",borderRadius:"50%",width:"26px",lineHeight:"26px",fontSize:"21px"});
                            el.replaceChildren(picture(photo),x);
                            batch.push({photo,info,el,name:file.name});tiles.append(el);
                        }catch{errors.push(file.name+" — oçib bölmadi. JPG yoki PNG tanlang.");}
                    }
                    progress.textContent="Keraksiz suratni tanlovdan oliş uçun ustiga bosing.";
                    if(files.length===1&&batch.length===1){
                        progress.textContent="Oldindan köriş";
                        main.replaceChildren(node("strong",labels[kind]),progress,picture(batch[0].photo,true),detail,save,cancel);
                    }
                    update();
                }finally{busy=false;main.inert=false;}
            };
            controls();top();reload();
        }
        function test(){
            screen="test";note("");
            const code=selected,view=node("div");
            Object.assign(view.style,{display:"grid",gap:"12px"});
            async function preview(){
                if(busy||!view.isConnected)return;
                busy=true;main.inert=true;note("Yuklanmoqda…");view.replaceChildren();
                try{
                    const p=await adminRequest(path,{action:"preview",code,withCards:true});
                    if(!view.isConnected)return;
                    if(p.code!==code||p.group!==group||typeof p.text!=="string"||typeof p.templateId!=="string"||
                        (p.cardId!==null&&typeof p.cardId!=="string")||Boolean(p.photo)!==Boolean(p.cardId))throw Error();
                    view.append(node("strong","Guruh: "+p.group));
                    if(p.photo){
                        if(!p.photo.startsWith("data:image/jpeg;base64,"))throw Error();
                        const img=node("img");img.alt="Bayram surati";img.src=p.photo;
                        Object.assign(img.style,{display:"block",width:"100%",maxHeight:"46vh",objectFit:"contain",borderRadius:"10px"});
                        await img.decode();
                        if(!view.isConnected)return;
                        view.append(img);
                    }else view.append(node("div","Bu bayram uçun namuna faqat matn bilan yuboriladi."));
                    const send=button("Guruhga yuboriş",async()=>{
                        if(busy||!view.isConnected)return;
                        busy=true;main.inert=true;
                        try{
                            if(!await confirmChange("Sinov tabrigini «"+p.group+"» guruhiga yuborasizmi?")||!view.isConnected)return;
                            send.disabled=true;send.textContent="Yuborilmoqda…";
                            const r=await adminRequest(path,{action:"send",code,confirmed:true,group:p.group,templateId:p.templateId,previewText:p.text,withCards:true,cardId:p.cardId});
                            if(r.sent!==true)throw Error();
                            send.replaceWith(node("strong","✅ Sinov tabrigi yuborildi."));
                            note("✅ Yuborildi.");
                        }catch{send.replaceWith(node("strong","Yuborilgani tasdiqlanmadi. Qayta urinişdan oldin guruhni tekşiring."));note("",true);}
                        finally{busy=false;main.inert=false;}
                    },true);
                    view.append(block(p.text),send);note("");
                }catch{note("Namuna yuklanmadi. Qayta urinib köring.",true);}
                finally{busy=false;main.inert=false;}
            }
            main.replaceChildren(button("← Bayramlar",draw),node("strong","🧪 "+name(code)),view,button("Boşqa namuna",preview));
            top();preview();
        }
        function draw(){
            screen="list";
            if(!data)return;
            if(!data.holidays.some(h=>h.code===selected))selected=data.holidays[0]?.code||null;
            const h=data.holidays.find(x=>x.code===selected);
            const toggle=greetingSwitch(data.enabled,()=>{if(!busy)confirmRun(
                data.enabled?"Bu guruhda avtomatik bayram tabriklari öçirilsinmi?":"«"+group+"» guruhida avtomatik bayram tabriklari yoqilsinmi?",
                "settings",{enabled:!data.enabled});},"Bayram tabriklari");
            main.replaceChildren(node("div","Avtomatik tabriklar · "+data.time+" (Toşkent vaqti)"),toggle);
            if(!h)return;
            const pick=field(node("select"));
            pick.setAttribute("aria-label","Bayramni tanlaş");
            for(const holiday of data.holidays){
                const date=holiday.month&&holiday.day?String(holiday.day).padStart(2,"0")+"."+String(holiday.month).padStart(2,"0"):"";
                pick.add(new Option((holiday.enabled?"✓ ":"○ ")+name(holiday.code)+(date?" · "+date:""),holiday.code));
            }
            pick.value=selected;pick.onchange=()=>{selected=pick.value;note("");draw();};
            const holidayToggle=greetingSwitch(h.enabled,()=>{if(!busy)run("holiday",{code:h.code,enabled:!h.enabled});},name(h.code));
            main.append(pick);
            if(!h.month||!h.day)main.append(node("div","Hayit sanasi rasmiy tasdiqlangandan keyin belgilanadi."));
            const items=data.items.filter(t=>t.code===h.code);
            const trial=button("🧪 Sinov tabrigi",test);trial.disabled=!items.some(t=>t.enabled);
            const texts=compactGreetingDetails(compactGreetingText(0)+" · "+items.length,button("＋ Tabrik qöşiş",()=>edit(null),true));
            const textBody=texts.lastElementChild;
            if(!items.length)textBody.append(node("p","Tabriklar yöq."));
            for(const row of items){
                const first=String(row.text||"").trim().split(/\r?\n/)[0];
                const label=(row.enabled?"✓ ":"○ ")+[...first].slice(0,60).join("")+([...first].length>60?"…":"");
                const del=button("Öçiriş",()=>confirmRun("Bu tabrik öçirilsinmi?","archive",{code:h.code,id:row.id}));
                del.style.color="#ad3024";
                textBody.append(compactGreetingDetails(label,block(row.text),
                    greetingSwitch(row.enabled,()=>{if(!busy)run("toggle",{code:h.code,id:row.id,enabled:!row.enabled});},"Tabrik"),
                    button("Tahrirlaş",()=>edit(row),true),del));
            }
            main.append(texts,button("🖼 Bayram suratlari",gallery),
                compactGreetingDetails(compactGreetingText(1),node("strong",compactGreetingText(2)+" · "+name(h.code)),
                    holidayToggle,trial,button("Yangilaş",()=>run("list"))));
        }
        box.addEventListener("toggle",e=>{if(e.target===box&&box.open&&!busy&&screen==="list")run("list");});
    }

    function renderTrash(){
        const admin=document.getElementById("oila-admin-panel");
        const old=document.getElementById("oila-trash");
        if(!admin||state!==2||isProductionGroup()||!["owner","admin"].includes(verifiedGroup?.role)){old?.remove();return;}
        if(old && old.dataset.lang===admin.dataset.lang)return;
        old?.remove();
        const t=trashLabels(),labels=relativeLabels();
        const box=node("details","","panel");
        box.id="oila-trash";box.dataset.lang=admin.dataset.lang;
        box.setAttribute("data-no-translate","");
        const title=node("summary","🗑️ "+t[0]);
        Object.assign(title.style,{fontSize:"20px",fontWeight:"600",padding:"12px 0",cursor:"pointer"});
        const info=node("p"),list=node("div"),more=makeButton(labels.more,()=>load(cursor),false);
        const refresh=makeButton((adminText[document.documentElement.lang]||adminText.uz)[2],()=>load(null),false);
        info.setAttribute("role","status");more.hidden=true;
        box.append(title,refresh,info,list,more);admin.after(box);
        let busy=false,cursor=null;
        function show(r){
            const card=node("section");
            Object.assign(card.style,{borderTop:"1px solid #cad9e4",padding:"14px 0",overflowWrap:"anywhere"});
            const days=r.expires?Math.ceil((Date.parse(r.expires)-Date.now())/86400000):0;
            const stamp=new Date(r.date).toLocaleDateString();
            card.append(node("strong",r.name),node("p",r.birthday.split("-").reverse().join(".")+" · ID "+r.requester),
                node("p",r.expires?stamp+" · "+(days>0?days+" "+t[7]:t[13]):t[3]+" · "+stamp));
            const controls=node("div");
            Object.assign(controls.style,{display:"grid",gap:"8px"});
            if(r.photo){
                const photo=makeButton("📷 "+t[12],async()=>{
                    photo.disabled=true;
                    try{
                        const data=await trashCall("photo",r.id);
                        if(!jpegBytes(data.photo,Math.ceil(MAX_PHOTO_BYTES/3)*4))throw Error();
                        const image=node("img");image.src=data.photo;image.alt=r.name;
                        Object.assign(image.style,{width:"104px",height:"104px",borderRadius:"50%"});
                        photo.replaceWith(image);
                    }catch{photo.disabled=false;info.textContent=labels.unavailable;}
                },false);
                controls.append(photo);
            }
            function action(key,i){
                controls.append(makeButton(t[i],async()=>{
                    if(busy)return;
                    busy=true;list.inert=true;
                    let reload=false;
                    try{
                        if(!await confirmChange(t[i]+"?\n"+r.name+" · "+r.birthday+(key==="approve"?"\n"+t[10]:""))||!box.isConnected)return;
                        info.textContent=labels.loading;
                        const result=await trashCall(key,r.id);
                        reload=result.done===true;
                    }catch(e){info.textContent=["changed","dependent"].includes(e.message)?t[9]:labels.unavailable;}
                    finally{busy=false;list.inert=false;}
                    if(reload && box.isConnected)load(null);
                },key!=="reject"));
            }
            if(!r.expires){
                if(r.canApprove)action("approve",4);else controls.append(node("p",t[11]));
                action("reject",5);
            }else if(days>0)action("restore",6);
            card.append(controls);list.append(card);
        }
        async function load(after){
            if(busy||!box.open)return;
            busy=true;info.textContent=labels.loading;more.disabled=true;
            if(!after){list.replaceChildren();more.hidden=true;}
            try{
                const data=await trashCall("list",after);
                if(!box.isConnected||!box.open)return;
                data.tickets.forEach(show);
                info.textContent=list.childElementCount?"":t[8];
                cursor=data.next;more.hidden=!cursor;
            }catch{info.textContent=labels.unavailable;}
            finally{busy=false;more.disabled=false;}
        }
        box.addEventListener("toggle",()=>{if(box.open)load(null);else list.replaceChildren();});
    }

    const creatorText = {
        uz:["Yaratuvçi paneli","Barça haqiqiy guruhlar böyiça. Sinov guruhlari alohida.","Yangilaş","Yuklanmoqda…","Yangilandi","Statistikani yuklab bölmadi. Qayta urinib köring.","Haqiqiy guruhlar","Ulangan akkauntlar","Anketalar","Yuborilgan tabriklar","Faol guruhlar (bazada)","Tuğilgan kun tabriklari yoqilgan","Bayram tabriklari yoqilgan","Xatoliklar / noaniq yuborişlar","Sinov guruhlari","Server ulangan","Kiriş rad etildi. Ilovani qayta oçing."],
        ru:["Кабинет создателя","Все настоящие группы. Тестовые группы учтены отдельно.","Обновить","Загрузка…","Обновлено","Не удалось загрузить статистику. Попробуйте снова.","Настоящие группы","Подключённые аккаунты","Анкеты","Отправлено поздравлений","Активные группы (в базе)","Дни рождения включены","Праздники включены","Ошибки / неопределённые отправки","Тестовые группы","Сервер подключён","Доступ запрещён. Откройте приложение заново."],
        en:["Creator dashboard","All real groups. Test groups are counted separately.","Refresh","Loading…","Updated","Could not load stats. Try again.","Real groups","Connected accounts","Profiles","Greetings sent","Active groups (database)","Birthday greetings enabled","Holiday greetings enabled","Failed / uncertain sends","Test groups","Server connected","Access denied. Reopen the app."],
        tr:["Kurucu paneli","Tüm gerçek gruplar. Test grupları ayrı sayılır.","Yenile","Yükleniyor…","Güncellendi","İstatistikler yüklenemedi. Tekrar deneyin.","Gerçek gruplar","Bağlı hesaplar","Profiller","Gönderilen tebrikler","Etkin gruplar (veritabanı)","Doğum günü tebrikleri etkin","Bayram tebrikleri etkin","Başarısız / belirsiz gönderimler","Test grupları","Sunucu bağlı","Erişim reddedildi. Uygulamayı tekrar açın."],
        kk:["Жасаушы панелі","Барлық нақты топтар. Сынақ топтары бөлек есептеледі.","Жаңарту","Жүктелуде…","Жаңартылды","Статистика жүктелмеді. Қайталап көріңіз.","Нақты топтар","Қосылған аккаунттар","Сауалнамалар","Жіберілген құттықтаулар","Белсенді топтар (базада)","Туған күн құттықтаулары қосылған","Мереке құттықтаулары қосылған","Қате / белгісіз жіберулер","Сынақ топтары","Сервер қосылған","Кіруге рұқсат жоқ. Қолданбаны қайта ашыңыз."],
        az:["Yaradıcı paneli","Bütün həqiqi qruplar. Sınaq qrupları ayrıca sayılır.","Yenilə","Yüklənir…","Yeniləndi","Statistika yüklənmədi. Yenidən cəhd edin.","Həqiqi qruplar","Qoşulan hesablar","Anketlər","Göndərilən təbriklər","Aktiv qruplar (bazada)","Ad günü təbrikləri aktivdir","Bayram təbrikləri aktivdir","Uğursuz / naməlum göndərişlər","Sınaq qrupları","Server qoşulub","Giriş qadağandır. Tətbiqi yenidən açın."],
        tg:["Панели созанда","Ҳамаи гурӯҳҳои воқеӣ. Гурӯҳҳои санҷишӣ алоҳида ҳисоб мешаванд.","Навсозӣ","Бор мешавад…","Навсозӣ шуд","Омор бор нашуд. Аз нав кӯшиш кунед.","Гурӯҳҳои воқеӣ","Ҳисобҳои пайвастшуда","Саволномаҳо","Табрикоти фиристодашуда","Гурӯҳҳои фаъол (дар пойгоҳ)","Табрикоти зодрӯз фаъоланд","Табрикоти ид фаъоланд","Хатоҳо / ирсоли номуайян","Гурӯҳҳои санҷишӣ","Сервер пайваст аст","Дастрасӣ рад шуд. Барномаро аз нав кушоед."]
    };
    const creatorKeys=["groups_total","users_total","profiles_total","greetings_sent",
        "groups_enabled","birthdays_enabled","holidays_enabled","greetings_failed","test_groups"];
    function checkedCreatorStats(value){
        if(value?.ok!==true || value.version!=="creator_stats_v1" || !value.stats ||
            typeof value.stats!=="object" || Array.isArray(value.stats))return null;
        const out={};
        for(const key of creatorKeys){
            if(!Number.isSafeInteger(value.stats[key])||value.stats[key]<0)return null;
            out[key]=value.stats[key];
        }
        return out;
    }
    function renderCreatorPanel(){
        const settings=document.getElementById("interface-language")?.closest(".panel");
        const old=document.getElementById("oila-creator-panel");
        if(!settings||state!==2||verifiedCreator!==true){old?.remove();return;}
        const lang=document.documentElement.lang||"uz";
        if(old?.dataset.lang===lang)return;
        old?.remove();
        const t=creatorText[lang]||creatorText.uz;
        const box=node("details","","panel");
        box.id="oila-creator-panel";box.dataset.lang=lang;
        box.setAttribute("data-no-translate","");
        const title=node("summary","📊 "+t[0]), context=node("p",t[1]);
        Object.assign(title.style,{cursor:"pointer",fontSize:"20px",fontWeight:"600",padding:"12px 0"});
        Object.assign(context.style,{fontSize:"14px",lineHeight:"1.45",opacity:".85",margin:"4px 0 12px"});
        const status=node("p"),cards=node("div"),rows=node("div"),version=node("p");
        status.setAttribute("role","status");status.setAttribute("aria-live","polite");
        Object.assign(status.style,{fontSize:"14px",margin:"10px 0",overflowWrap:"anywhere"});
        Object.assign(cards.style,{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:"10px"});
        Object.assign(rows.style,{display:"grid",gap:"0",margin:"12px 0"});
        Object.assign(version.style,{fontSize:"12px",lineHeight:"1.5",opacity:".8",margin:"8px 0"});
        const num=n=>n.toLocaleString(lang==="uz"?"uz-Latn":lang);
        let generation=0,controller=null;
        const alive=()=>box.isConnected&&box.open&&state===2&&verifiedCreator===true;
        const refresh=makeButton("🔄 "+t[2],()=>load(),true);
        Object.assign(refresh.style,{width:"100%",marginTop:"8px"});
        box.append(title,context,cards,rows,status,version,refresh);
        const author=settings.parentElement?.querySelector(".author-panel");
        if(author)author.before(box);else settings.after(box);
        function draw(data){
            cards.replaceChildren();rows.replaceChildren();
            const tones=[["#e5effb","#2364a0"],["#e0f3e8","#267858"],["#e0f2f6","#237d91"],["#fff0dc","#946221"]];
            for(let i=0;i<4;i++){
                const card=node("div"),count=node("strong",num(data[creatorKeys[i]])),label=node("span",t[i+6]);
                Object.assign(card.style,{background:tones[i][0],color:tones[i][1],padding:"14px 12px",borderRadius:"12px",display:"grid",gap:"5px",minWidth:"0",alignContent:"start"});
                Object.assign(count.style,{fontSize:"30px",lineHeight:"1.15",overflowWrap:"anywhere",fontVariantNumeric:"tabular-nums"});
                Object.assign(label.style,{fontSize:"14px",lineHeight:"1.35",overflowWrap:"anywhere"});
                card.append(count,label);cards.append(card);
            }
            for(let i=4;i<creatorKeys.length;i++){
                const row=node("div"),label=node("span",t[i+6]),count=node("strong",num(data[creatorKeys[i]]));
                Object.assign(row.style,{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"10px",borderBottom:"1px solid #cbdce5",padding:"12px 0",lineHeight:"1.4",overflowWrap:"anywhere"});
                Object.assign(count.style,{flexShrink:"0",fontVariantNumeric:"tabular-nums",color:i===7&&data[creatorKeys[i]]>0?"#a23b24":""});
                row.append(label,count);rows.append(row);
            }
        }
        async function load(){
            if(!alive()||controller)return;
            const id=++generation,c=new AbortController();controller=c;
            const timer=setTimeout(()=>c.abort(),12000);
            refresh.disabled=true;status.textContent=t[3];status.style.color="";
            cards.replaceChildren();rows.replaceChildren();version.textContent="";
            try{
                const initData=window.Telegram?.WebApp?.initData;
                if(!initData)throw Error("denied");
                const response=await fetch(API_BASE+"/api/creator/stats",{
                    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({initData}),
                    credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal:c.signal
                });
                if(!alive()||id!==generation)return;
                if(response.status===401||response.status===403)throw Error("denied");
                if(!response.ok)throw Error("unavailable");
                const data=checkedCreatorStats(await response.json());
                if(!alive()||id!==generation)return;
                if(!data)throw Error("invalid_stats");
                draw(data);
                const time=new Date().toLocaleTimeString(lang==="uz"?"uz-Latn":lang,{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Tashkent"});
                status.textContent="✅ "+t[4]+" · "+time;status.style.color="#227345";
                version.textContent=t[15]+" · UI v46 · API creator_stats_v1";
            }catch(e){
                if(alive()&&id===generation){
                    cards.replaceChildren();rows.replaceChildren();version.textContent="";
                    status.textContent=e.message==="denied"?t[16]:t[5];status.style.color="#a23b24";
                }
            }finally{
                clearTimeout(timer);
                if(id===generation){controller=null;refresh.disabled=false;}
            }
        }
        box.addEventListener("toggle",()=>{
            if(box.open){load();}
            else{
                generation++;controller?.abort();controller=null;refresh.disabled=false;
                cards.replaceChildren();rows.replaceChildren();status.textContent="";version.textContent="";
            }
        });
    }

    function renderAdminPanel() {
        const anchor = document.getElementById("interface-language")?.closest(".panel");
        const existing = document.getElementById("oila-admin-panel");
        if (!anchor || state !== 2 || !["owner","admin"].includes(verifiedGroup?.role)) {
            existing?.remove();
            return;
        }
        // The existing app rebuilds settings when the language changes.
        // Never rebuild on our own child mutations.
        const lang = document.documentElement.lang || "uz";
        if (existing?.dataset.lang === lang) return;
        existing?.remove();
        const labels = adminText[lang] || adminText.uz;
        const access=accessText[lang]||accessText.uz;
        const owner=canManageGroup();
        const roles = groupLabels[lang] || groupLabels.uz;
        const panel = node("section", "", "panel");
        panel.id = "oila-admin-panel";
        panel.dataset.lang = lang;
        panel.setAttribute("data-no-translate", "");
        const heading = node("h2", "👥 " + labels[0]);
        const desc = node("p", labels[1]);
        const status = node("p");
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        const list = node("div");
        Object.assign(list.style, { display: "grid", gap: "10px", margin: "12px 0" });
        let entries = [];
        let cursor = null;
        let busy = false;
        const refresh = makeButton(labels[2], () => load(false));
        const more = makeButton(labels[10], () => load(true), false);
        more.hidden = true;
        panel.append(heading, desc, refresh, status, list, more);
        anchor.insertAdjacentElement("afterend", panel);

        function draw() {
            list.replaceChildren();
            for (const entry of entries) {
                const card = node("div");
                Object.assign(card.style, {
                    padding: "12px", border: "1px solid var(--border, #dce8f0)",
                    borderRadius: "10px", background: "var(--background, #edf5fa)"
                });
                const name = node("strong", entry.name || ("ID: " + entry.id));
                name.style.overflowWrap = "anywhere";
                const role = node("p", roles[entry.role === "admin" ? 6 : 5] +
                    (entry.active===false?" · ❄️ "+access[2]:entry.eligible ? "" : " · " + labels[11]));
                Object.assign(role.style, { margin: "6px 0 10px", fontSize: "14px" });
                const targetRole = entry.role === "admin" ? "member" : "admin";
                const button = makeButton(labels[targetRole === "admin" ? 5 : 6], async () => {
                    if (busy || !panel.isConnected || !await confirmChange(labels[7])) return;
                    if (busy || !panel.isConnected) return;
                    busy = true;
                    status.textContent = labels[3];
                    draw();
                    try {
                        await adminRequest("/api/admin/role", { targetId: entry.id, role: targetRole });
                        entry.role = targetRole;
                        status.textContent = labels[8];
                        status.style.color = "#227345";
                    } catch {
                        status.textContent = labels[9];
                        status.style.color = "#a23b24";
                    } finally {
                        busy = false;
                        if (panel.isConnected) draw();
                    }
                }, targetRole === "admin");
                button.disabled = busy || (targetRole === "admin" && !entry.eligible);
                card.append(name);
                if (entry.name) card.append(node("div","ID "+entry.id));
                card.append(role);
                if(owner && (entry.active!==false || entry.role==="admin"))card.append(button);
                if((entry.joined===true || (owner && entry.departed===true && entry.active===true)) && typeof entry.active==="boolean" && (owner || entry.active)){
                    const active=!entry.active;
                    const caption=access[active?1:0];
                    const toggle=makeButton((active?"🔓 ":"❄️ ")+caption,async()=>{
                        if(busy||!panel.isConnected)return;
                        const prompt=caption+"?\n"+entry.name+" · ID "+entry.id+
                            (active?"\n"+access[3]:"");
                        if(!await confirmChange(prompt)||busy||!panel.isConnected||!entries.includes(entry))return;
                        busy=true;
                        status.textContent=labels[3];
                        draw();
                        try{
                            const result=await adminRequest("/api/admin/access",{targetId:entry.id,active});
                            if(result.active!==active)throw Error();
                            entry.active=entry.eligible=active;
                            status.textContent=labels[8];
                            status.style.color="#227345";
                        }catch{
                            status.textContent=labels[9];
                            status.style.color="#a23b24";
                        }finally{
                            busy=false;
                            if(panel.isConnected)draw();
                        }
                    },false);
                    toggle.disabled=busy;
                    Object.assign(toggle.style,{width:"100%",marginTop:"10px",minHeight:"48px"});
                    card.append(toggle);
                }
                list.append(card);
            }
            refresh.disabled = busy;
            more.disabled = busy;
            more.hidden = cursor === null;
        }

        async function load(append) {
            if (busy || !panel.isConnected) return;
            if (append && cursor === null) return;
            busy = true;
            status.textContent = labels[3];
            status.style.color = "";
            draw();
            try {
                const data = await adminRequest("/api/admin/list", { cursor: append ? cursor : 0 });
                if (!Array.isArray(data.members)) throw new Error("invalid_list");
                const incoming = data.members.filter(x => Number.isSafeInteger(x?.id) && x.id > 0 &&
                    typeof x.name === "string" && ["member", "admin"].includes(x.role) &&
                    typeof x.eligible === "boolean");
                if (!append) entries = [];
                for (const entry of incoming) {
                    if (!entries.some(x => x.id === entry.id)) entries.push(entry);
                }
                cursor = Number.isSafeInteger(data.nextCursor) && data.nextCursor > 0 ? data.nextCursor : null;
                status.textContent = entries.length || cursor !== null ? "" : labels[4];
            } catch {
                status.textContent = labels[9];
                status.style.color = "#a23b24";
            } finally {
                busy = false;
                if (panel.isConnected) draw();
            }
        }
        load(false);
    }

    // Self-registration phase. Preserve the existing form and admin UI.
    // Synthetic profiles and compressed test pictures only; no telephone numbers.
    const profileText = {
        uz: ["Sinov rejimi: familiya, ism va (kiritilsa) otasining ismi Sinov, Test yoki Тест bilan boşlansin. Faqat sinov suratini yuklang.", "Anketa yuklanmoqda…", "Ilovani guruhdagi Oçiş tugmasi orqali oçing.", "Sinov ma’lumotlarini kiriting.", "Anketa yuklandi.", "Saqlanmoqda…", "✅ Anketa saqlandi.", "Faqat sinov ma’lumotlarini kiriting.", "Ism, familiya, jins va sanani tekşiring.", "Amal bajarilmadi. Qayta urinib köring.", "Qayta yuklaş", "Anketani tahrirlab bölmaydi.", "Anketa özgargan. Qayta yuklang.", "Surat (ixtiyoriy)", "Surat siqilmoqda…", "Surat saqlanmoqda…", "✅ Anketa va surat saqlandi.", "Anketa saqlandi, surat saqlangani tasdiqlanmadi. Qayta urinib köring.", "Saqlangan surat yuklanmadi. Anketani qayta oçib köring.", "Suratni tayyorlab bölmadi. Boşqa surat tanlang.", "✅ Anketa va surat saqlandi. Eski suratni tozalaş keyinroq tekşiriladi."],
        ru: ["Тестовый режим: фамилия, имя и отчество (если заполнено) должны начинаться с Sinov, Test или Тест. Загружайте только тестовое изображение.", "Загрузка анкеты…", "Откройте приложение через кнопку в группе.", "Введите вымышленные данные.", "Анкета загружена.", "Сохранение…", "✅ Анкета сохранена.", "Введите только тестовые данные.", "Проверьте имя, фамилию, пол и дату.", "Не удалось выполнить действие. Попробуйте снова.", "Загрузить повторно", "Анкета недоступна для редактирования.", "Анкета изменилась. Загрузите её заново.", "Фото (необязательно)", "Сжатие фото…", "Сохранение фото…", "✅ Анкета и фото сохранены.", "Анкета сохранена, сохранение фото не подтверждено. Попробуйте снова.", "Не удалось загрузить сохранённое фото. Откройте анкету повторно.", "Не удалось подготовить фото. Выберите другое изображение.", "✅ Анкета и фото сохранены. Удаление старого фото требует проверки."],
        tr: ["Test modu: soyadı, ad ve (varsa) baba adı Sinov, Test veya Тест ile başlamalıdır. Yalnızca test görseli yükleyin.", "Profil yükleniyor…", "Uygulamayı gruptaki düğmeden açın.", "Test bilgileri girin.", "Profil yüklendi.", "Kaydediliyor…", "✅ Profil kaydedildi.", "Yalnızca test bilgileri girin.", "Adı, soyadı, cinsiyeti ve tarihi kontrol edin.", "İşlem başarısız. Tekrar deneyin.", "Yeniden yükle", "Profil düzenlenemiyor.", "Profil değişti. Yeniden yükleyin.", "Fotoğraf (isteğe bağlı)", "Fotoğraf sıkıştırılıyor…", "Fotoğraf kaydediliyor…", "✅ Profil ve fotoğraf kaydedildi.", "Profil kaydedildi ancak fotoğrafın kaydedildiği doğrulanamadı. Tekrar deneyin.", "Kayıtlı fotoğraf yüklenemedi. Profili yeniden açın.", "Fotoğraf hazırlanamadı. Başka bir görsel seçin.", "✅ Profil ve fotoğraf kaydedildi. Eski fotoğrafın silinmesi kontrol edilmeli."],
        en: ["Test mode: surname, first name and patronymic (if entered) must begin with Sinov, Test or Тест. Upload a test image only.", "Loading profile…", "Open the app using the group button.", "Enter fictional test data.", "Profile loaded.", "Saving…", "✅ Profile saved.", "Enter test data only.", "Check the names, gender and date.", "Action failed. Try again.", "Reload profile", "This profile cannot be edited.", "The profile changed. Reload it.", "Photo (optional)", "Compressing photo…", "Saving photo…", "✅ Profile and photo saved.", "Profile saved, but photo saving was not confirmed. Try again.", "Could not load the saved photo. Reopen the profile.", "Could not prepare the photo. Choose another image.", "✅ Profile and photo saved. Old photo cleanup needs checking."],
        kk: ["Сынақ режимі: тегі, аты және әкесінің аты (толтырылса) Sinov, Test немесе Тест сөзінен басталуы керек. Тек сынақ суретін жүктеңіз.", "Сауалнама жүктелуде…", "Қолданбаны топтағы түйме арқылы ашыңыз.", "Сынақ деректерін енгізіңіз.", "Сауалнама жүктелді.", "Сақталуда…", "✅ Сауалнама сақталды.", "Тек сынақ деректерін енгізіңіз.", "Аты-жөнін, жынысын және күнін тексеріңіз.", "Әрекет орындалмады. Қайталап көріңіз.", "Қайта жүктеу", "Сауалнаманы өңдеу мүмкін емес.", "Сауалнама өзгерді. Қайта жүктеңіз.", "Сурет (міндетті емес)", "Сурет сығылуда…", "Сурет сақталуда…", "✅ Сауалнама мен сурет сақталды.", "Сауалнама сақталды, суреттің сақталуы расталмады. Қайталап көріңіз.", "Сақталған сурет жүктелмеді. Сауалнаманы қайта ашыңыз.", "Суретті дайындау мүмкін болмады. Басқа суретті таңдаңыз.", "✅ Сауалнама мен сурет сақталды. Ескі суреттің жойылуын тексеру қажет."],
        az: ["Sınaq rejimi: soyad, ad və ata adı (daxil edilərsə) Sinov, Test və ya Тест ilə başlamalıdır. Yalnız sınaq şəkli yükləyin.", "Anket yüklənir…", "Tətbiqi qrupdakı düymə ilə açın.", "Sınaq məlumatlarını daxil edin.", "Anket yükləndi.", "Saxlanılır…", "✅ Anket saxlanıldı.", "Yalnız sınaq məlumatlarını daxil edin.", "Adı, soyadı, cinsi və tarixi yoxlayın.", "Əməliyyat alınmadı. Yenidən cəhd edin.", "Yenidən yüklə", "Anket redaktə edilə bilməz.", "Anket dəyişib. Yenidən yükləyin.", "Şəkil (istəyə bağlı)", "Şəkil sıxılır…", "Şəkil saxlanılır…", "✅ Anket və şəkil saxlanıldı.", "Anket saxlanıldı, lakin şəklin saxlanılması təsdiqlənmədi. Yenidən cəhd edin.", "Saxlanılmış şəkil yüklənmədi. Anketi yenidən açın.", "Şəkli hazırlamaq mümkün olmadı. Başqa şəkil seçin.", "✅ Anket və şəkil saxlanıldı. Köhnə şəklin silinməsi yoxlanılmalıdır."],
        tg: ["Реҷаи санҷишӣ: насаб, ном ва номи падар (агар ворид шавад) бояд бо Sinov, Test ё Тест оғоз шавад. Танҳо акси санҷиширо бор кунед.", "Саволнома бор мешавад…", "Барномаро бо тугмаи гурӯҳ кушоед.", "Маълумоти санҷиширо ворид кунед.", "Саволнома бор шуд.", "Сабт мешавад…", "✅ Саволнома сабт шуд.", "Танҳо маълумоти санҷиширо ворид кунед.", "Ном, насаб, ҷинс ва санаро санҷед.", "Иҷро нашуд. Аз нав кӯшиш кунед.", "Аз нав бор кардан", "Саволномаро таҳрир кардан мумкин нест.", "Саволнома тағйир ёфт. Аз нав бор кунед.", "Акс (ихтиёрӣ)", "Акс фишурда мешавад…", "Акс сабт мешавад…", "✅ Саволнома ва акс сабт шуданд.", "Саволнома сабт шуд, аммо сабти акс тасдиқ нашуд. Аз нав кӯшиш кунед.", "Акси сабтшуда бор нашуд. Саволномаро аз нав кушоед.", "Акс омода нашуд. Акси дигар интихоб кунед.", "✅ Саволнома ва акс сабт шуданд. Нест кардани акси кӯҳнаро санҷидан лозим аст."]
    };
    const sharingLabels = {
        uz:["Telefon raqamimni guruhga körsatiş","Raqam körinişini «Men» bölimida sozlang.","Saqlaş tugmasini bosing."],
        ru:["Показывать мой номер группе","Видимость номера можно изменить в разделе «Я».","Нажмите «Сохранить»."],
        en:["Show my number to the group","Change phone visibility in your profile.","Tap Save."],
        tr:["Numaramı gruba göster","Numaranızın görünürlüğünü profilinizde ayarlayın.","Kaydet’e dokunun."],
        kk:["Нөмірімді топқа көрсету","Нөмірдің көрінуін профильде реттеңіз.","Сақтау түймесін басыңыз."],
        az:["Nömrəmi qrupa göstər","Nömrənin görünməsini profilinizdə tənzimləyin.","Yadda saxla düyməsinə basın."],
        tg:["Рақамамро ба гурӯҳ нишон диҳед","Намоиши рақамро дар профил танзим кунед.","Тугмаи сабтро пахш кунед."]
    };
    const shareText = () => sharingLabels[document.documentElement.lang] || sharingLabels.uz;
    const phoneText = {
        uz: ["Telefon raqami (ixtiyoriy)", "Sinov uçun +998000000001 kabi şartli raqam kiriting.", "Faqat +998000000001 kabi sinov raqamini kiriting yoki maydonni böş qoldiring.", "Telefon raqami yuklanmadi. Anketani qayta oçing.", "Telefon raqami saqlanmoqda…", "✅ Telefon raqami saqlandi.", "✅ Telefon raqami öçirildi.", "Telefon raqami saqlangani tasdiqlanmadi. Qayta urinib köring."],
        ru: ["Телефон (необязательно)", "Для теста введите условный номер, например +998000000001.", "Введите только тестовый номер, например +998000000001, или оставьте поле пустым.", "Не удалось загрузить номер. Откройте анкету повторно.", "Сохранение номера…", "✅ Телефон сохранён.", "✅ Телефон удалён.", "Сохранение телефона не подтверждено. Попробуйте снова."],
        tr: ["Telefon (isteğe bağlı)", "Test için +998000000001 gibi bir örnek numara girin.", "Yalnızca +998000000001 gibi bir test numarası girin veya alanı boş bırakın.", "Telefon numarası yüklenemedi. Profili yeniden açın.", "Telefon kaydediliyor…", "✅ Telefon kaydedildi.", "✅ Telefon silindi.", "Telefonun kaydedildiği doğrulanamadı. Tekrar deneyin."],
        en: ["Phone (optional)", "Enter a test value such as +998000000001.", "Use a test number such as +998000000001 or leave the field empty.", "Could not load the phone number. Reopen the profile.", "Saving phone number…", "✅ Phone saved.", "✅ Phone removed.", "Phone saving was not confirmed. Try again."],
        kk: ["Телефон (міндетті емес)", "Сынақ үшін +998000000001 сияқты шартты нөмірді енгізіңіз.", "Тек +998000000001 сияқты сынақ нөмірін енгізіңіз немесе өрісті бос қалдырыңыз.", "Телефон нөмірі жүктелмеді. Сауалнаманы қайта ашыңыз.", "Телефон нөмірі сақталуда…", "✅ Телефон сақталды.", "✅ Телефон жойылды.", "Телефонның сақталуы расталмады. Қайталап көріңіз."],
        az: ["Telefon (istəyə bağlı)", "Sınaq üçün +998000000001 kimi şərti nömrə daxil edin.", "Yalnız +998000000001 kimi sınaq nömrəsi daxil edin və ya sahəni boş saxlayın.", "Telefon nömrəsi yüklənmədi. Anketi yenidən açın.", "Telefon nömrəsi saxlanılır…", "✅ Telefon saxlanıldı.", "✅ Telefon silindi.", "Telefonun saxlanılması təsdiqlənmədi. Yenidən cəhd edin."],
        tg: ["Телефон (ихтиёрӣ)", "Барои санҷиш рақами шартӣ, масалан +998000000001, ворид кунед.", "Танҳо рақами санҷишӣ, масалан +998000000001, ворид кунед ё майдонро холӣ гузоред.", "Рақами телефон бор нашуд. Саволномаро аз нав кушоед.", "Рақами телефон сабт мешавад…", "✅ Телефон сабт шуд.", "✅ Телефон нест карда шуд.", "Сабти телефон тасдиқ нашуд. Аз нав кӯшиш кунед."]
    };

    const TEST_PHONE = /^\+99800000000[0-9]$/;
    const PRODUCTION_PHONE = /^\+[1-9][0-9]{7,14}$/;
    const validPhone = value => typeof value === "string" && (isProductionGroup() ? PRODUCTION_PHONE : TEST_PHONE).test(value);
    function activeProfileLabels() {
        const labels = (profileText[document.documentElement.lang] || profileText.uz).slice();
        if (isProductionGroup()) [labels[0], labels[3], labels[7]] = liveLabels().slice(0,3);
        return labels;
    }
    function activePhoneLabels() {
        const labels = (phoneText[document.documentElement.lang] || phoneText.uz).slice();
        if (isProductionGroup()) [labels[1],labels[2]] = liveLabels().slice(3,5);
        return labels;
    }

    function checkedPhoneInput(value) {
        if (typeof value !== "string" || value.length > 40) return { error: true };
        const trimmed = value.trim();
        if (!trimmed) return { value: null };
        if (!/^[+0-9 ()-]+$/.test(trimmed)) return { error: true };
        let normalized = trimmed.replace(/[ ()-]/g, "");
        if (isProductionGroup()) {
            if (/^[0-9]{9}$/.test(normalized)) normalized = "+998" + normalized;
            else if (/^998[0-9]{9}$/.test(normalized)) normalized = "+" + normalized;
        }
        return validPhone(normalized) ? { value: normalized } : { error: true };
    }

    function validLoadedPhone(value) {
        return value === null || validPhone(value);
    }

    const selfForms = new WeakMap();

    const calendarLabels={
        uz:["Yuklanmoqda…","Guruh tasdiqlanishi kerak.","Yaqin tuğilgan kunlar yöq.","Xotira sanalari yöq.","Yangilaş","Yuklab bölmadi.","Bugun","Ertaga","kun qoldi","Keyingi 7 kun","Keyingi 30 kun","Barçasini köriş","Körsatildi"],
        ru:["Загрузка…","Необходимо подтверждение группы.","Нет ближайших дней рождения.","Нет памятных дат.","Обновить","Не удалось загрузить.","Сегодня","Завтра","дн. осталось","Ближайшие 7 дней","Ближайшие 30 дней","Посмотреть все","Показано"],
        tr:["Yükleniyor…","Grup doğrulanmalıdır.","Yaklaşan doğum günü yok.","Anma tarihi yok.","Yenile","Yüklenemedi.","Bugün","Yarın","gün kaldı","Önümüzdeki 7 gün","Önümüzdeki 30 gün","Tümünü gör","Gösterilen"],
        en:["Loading…","Group verification required.","No upcoming birthdays.","No memorial dates.","Refresh","Could not load.","Today","Tomorrow","days left","Next 7 days","Next 30 days","See all","Shown"],
        kk:["Жүктелуде…","Топты растау қажет.","Алдағы туған күндер жоқ.","Еске алу күндері жоқ.","Жаңарту","Жүктеу мүмкін болмады.","Бүгін","Ертең","күн қалды","Алдағы 7 күн","Алдағы 30 күн","Барлығын көру","Көрсетілді"],
        az:["Yüklənir…","Qrup təsdiqlənməlidir.","Yaxın ad günləri yoxdur.","Anım tarixləri yoxdur.","Yenilə","Yükləmək mümkün olmadı.","Bu gün","Sabah","gün qalıb","Növbəti 7 gün","Növbəti 30 gün","Hamısına bax","Göstərildi"],
        tg:["Бор мешавад…","Гурӯҳ бояд тасдиқ шавад.","Зодрӯзҳои наздик нестанд.","Санаҳои ёдбуд нестанд.","Навсозӣ","Боргирӣ нашуд.","Имрӯз","Пагоҳ","рӯз монд","7 рӯзи оянда","30 рӯзи оянда","Ҳамаро дидан","Нишон дода шуд"]
    };
    let calendarCache=null;
    const calendarPainted=new WeakMap();
    function forgetCalendar(){calendarCache=null;}
    async function fetchCalendar(launch){
        const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
        try{
            const r=await fetch(API_BASE+"/api/calendar",{
                method:"POST",headers:{"Content-Type":"application/json"},
                credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",redirect:"error",
                signal:controller.signal,body:JSON.stringify({initData:launch})
            });
            const data=await r.json();
            if(r.status===403&&data.error==="member_inactive")accessStopped();
            if(!r.ok||data.ok!==true)throw Error("calendar");
            return data;
        }finally{clearTimeout(timer);}
    }
    function calendarData(){
        const group=verifiedGroup,launch=window.Telegram?.WebApp?.initData;
        if(state!==2||!group||!launch)return null;
        if(calendarCache?.group===group&&calendarCache.launch===launch&&
           (calendarCache.status==="pending"||Date.now()-calendarCache.at<60000))return calendarCache;
        const item={group,launch,status:"pending",at:Date.now()};
        calendarCache=item;
        fetchCalendar(launch).then(data=>{
            if(calendarCache!==item||verifiedGroup!==group||state!==2||window.Telegram?.WebApp?.initData!==launch)return;
            if(!Array.isArray(data.birthdays)||!Array.isArray(data.memories)||
               !Number.isSafeInteger(data.birthday_total)||!Number.isSafeInteger(data.memory_total)||
               !/^\d{4}-\d{2}-\d{2}$/.test(data.today)||!/^\d{4}-\d{2}-\d{2}$/.test(data.until))throw Error("calendar");
            for(const key of ["birthdays","memories"]){
                const total=key==="birthdays"?data.birthday_total:data.memory_total;
                if(total<0||data[key].length!==Math.min(total,100)||data[key].some(r=>
                    typeof r?.name!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||
                    !Number.isInteger(r.days)||r.days<0||r.days>29))throw Error("calendar");
            }
            item.data=data;item.status="ready";item.at=Date.now();renderCalendar();
        }).catch(()=>{
            if(calendarCache!==item)return;
            item.status="error";item.at=Date.now();renderCalendar();
        });
        return item;
    }
    function renderCalendar(){
        if(document.hidden)return;
        const content=document.getElementById("content"),home=document.getElementById("home-page");
        if(!content)return;
        const targets=[];
        if(home){
            const birthday=home.querySelector("#birthday-list"),memory=home.querySelector("#memory-list");
            if(birthday)targets.push({el:birthday,key:"birthdays",mini:true});
            if(memory)targets.push({el:memory,key:"memories",mini:true});
        }else{
            // The app sets exactly one active navigation item before rendering its page.
            const active=document.querySelector('.nav-item[aria-current="page"]')?.dataset.page;
            if(active!=="birthdays"&&active!=="memories")return;
            const panel=content.querySelector(":scope > .panel");
            if(panel)targets.push({el:panel,key:active,mini:false});
        }
        if(!targets.length)return;
        const lang=document.documentElement.lang||"uz",t=calendarLabels[lang]||calendarLabels.uz;
        const item=calendarData(),status=item?.status||((state===1)?"pending":"denied");
        function formatDate(value){return value.slice(8,10)+"."+value.slice(5,7)+"."+value.slice(0,4);}
        function refresh(){forgetCalendar();renderCalendar();}
        for(const {el,key,mini} of targets){
            const old=calendarPainted.get(el);
            if(old?.item===item&&old.status===status&&old.lang===lang&&old.key===key&&old.mini===mini)continue;
            calendarPainted.set(el,{item,status,lang,key,mini});
            el.setAttribute("data-no-translate","");
            const list=node("div");
            Object.assign(list.style,{display:"grid",gap:"8px",gridTemplateColumns:"minmax(0,1fr)"});
            if(status!=="ready"){
                const message=node("div",t[status==="pending"?0:status==="denied"?1:5]);
                message.setAttribute("role","status");list.append(message);
                if(status==="error")list.append(makeButton(t[4],refresh,false));
            }else{
                const data=item.data,birthday=key==="birthdays",total=birthday?data.birthday_total:data.memory_total;
                const week=data[key].filter(r=>r.days<7);
                const rows=mini?week.slice(0,5):data[key];
                const range=node("div",mini?t[9]:t[10]+" · "+formatDate(data.today)+" – "+formatDate(data.until));
                Object.assign(range.style,{fontSize:"14px",color:"#526e83",lineHeight:"1.4"});
                list.append(range);
                if(!rows.length)list.append(node("div",t[birthday?2:3]));
                for(const row of rows){
                    const card=node("div"),name=node("strong",row.name),date=node("div");
                    const when=row.days===0?t[6]:row.days===1?t[7]:row.days+" "+t[8];
                    date.textContent=formatDate(row.date)+" · "+when;
                    Object.assign(card.style,{background:birthday?(row.days===0?"#e1f4e8":"#eaf4fb"):"#edf1f4",
                        padding:"12px",borderRadius:"10px",display:"grid",gap:"5px",overflowWrap:"anywhere"});
                    Object.assign(name.style,{fontSize:"17px"});
                    Object.assign(date.style,{color:row.days===0&&birthday?"#116948":"#41596b",fontWeight:"500",fontSize:"15px"});
                    card.append(name,date);list.append(card);
                }
                if(mini){
                    list.append(navButton(t[11],key));
                }else{
                    if(total>rows.length)list.append(node("div",t[12]+": "+rows.length+" / "+total));
                    list.append(makeButton(t[4],refresh,false));
                }
            }
            el.replaceChildren(list);
        }
        const count=home?.querySelector("#upcoming-count");
        if(count){
            let value="—";
            if(status==="ready"){
                const n=item.data.birthdays.filter(r=>r.days<7).length;
                value=String(n)+(n===100&&item.data.birthday_total>100?"+":"");
            }
            if(count.textContent!==value)count.textContent=value;
        }
    }

    // Tree data is loaded on the home/tree screens only; no background polling.
    const treeWords={
        uz:["Butun oila","Ota tomoni","Ona tomoni","Turmuş örtoğim tomoni","Tanlangan qarindoşlar","Markazdagi inson","Men","Yuklanmoqda…","Daraxt yuklanmadi.","Yangilaş","Hali anketalar yöq.","Bu yo‘nalishda aloqa yöq.","Avval «Men» bölimida anketangizni boğlang.","Moslaş","Yopiş","Yoş","Xotira","Aloqalar","Saqlangan aloqalar","Qarama-qarşi aloqalarni tekşiring.","Daraxt juda katta. Keyingi versiyada bölimlarga bölinadi.","Daraxtni siljiting yoki + / − tugmalarini bosing.","Aloqasi yöq","Guruh tasdiqlanishi kerak.","Juftliklar","Avlodlar"],
        ru:["Вся семья","По отцу","По матери","По супругу","Выбранный родственник","Человек в центре","Я","Загрузка…","Не удалось загрузить дерево.","Обновить","Пока нет анкет.","Нет записанных связей в этой ветви.","Сначала привяжите свою анкету в разделе «Я».","Вписать","Закрыть","Возраст","Память","Связи","Записанные связи","Проверьте противоречивые связи.","Дерево слишком большое для тестовой версии.","Перемещайте дерево или нажимайте + / −.","Связей нет","Необходимо подтверждение группы.","Супружеские пары","Поколения"],
        tr:["Tüm aile","Baba tarafı","Anne tarafı","Eşimin tarafı","Seçilen akraba","Merkezdeki kişi","Ben","Yükleniyor…","Ağaç yüklenemedi.","Yenile","Henüz kayıt yok.","Bu dalda kayıtlı bağ yok.","Önce Ben bölümünde profilinizi bağlayın.","Sığdır","Kapat","Yaş","Anma","Bağlar","Kayıtlı bağlar","Çelişen bağları kontrol edin.","Ağaç test sürümü için çok büyük.","Ağacı kaydırın veya + / − düğmelerine basın.","Bağ yok","Grup doğrulanmalı.","Çiftler","Nesiller"],
        en:["Whole family","Father’s side","Mother’s side","Spouse’s side","Selected relative","Person in focus","Me","Loading…","Could not load the tree.","Refresh","No profiles yet.","No recorded links in this branch.","Link your profile in Me first.","Fit","Close","Age","In memory","Relationships","Recorded relationships","Check conflicting relationships.","The tree is too large for this test version.","Scroll the tree or press + / −.","No links","Group verification required.","Couples","Generations"],
        kk:["Бүкіл отбасы","Әке жағы","Ана жағы","Жұбайымның жағы","Таңдалған туыс","Орталықтағы адам","Мен","Жүктелуде…","Шежіре жүктелмеді.","Жаңарту","Әзірге сауалнама жоқ.","Бұл тармақта байланыс жоқ.","Алдымен «Мен» бөлімінде сауалнамаңызды байланыстырыңыз.","Сыйғызу","Жабу","Жасы","Еске алу","Байланыстар","Жазылған байланыстар","Қайшылықты байланыстарды тексеріңіз.","Шежіре сынақ нұсқасы үшін тым үлкен.","Шежірені жылжытыңыз немесе + / − басыңыз.","Байланыс жоқ","Топты растау қажет.","Жұптар","Ұрпақтар"],
        az:["Bütün ailə","Ata tərəfi","Ana tərəfi","Həyat yoldaşımın tərəfi","Seçilmiş qohum","Mərkəzdəki şəxs","Mən","Yüklənir…","Ağac yüklənmədi.","Yenilə","Hələ anket yoxdur.","Bu qolda əlaqə yoxdur.","Əvvəl «Mən» bölməsində anketinizi bağlayın.","Sığdır","Bağla","Yaş","Xatirə","Əlaqələr","Qeyd edilmiş əlaqələr","Ziddiyyətli əlaqələri yoxlayın.","Ağac sınaq versiyası üçün çox böyükdür.","Ağacı sürüşdürün və ya + / − basın.","Əlaqə yoxdur","Qrup təsdiqlənməlidir.","Cütlüklər","Nəsillər"],
        tg:["Тамоми оила","Тарафи падар","Тарафи модар","Тарафи ҳамсар","Хеши интихобшуда","Шахси марказӣ","Ман","Бор мешавад…","Шаҷара бор нашуд.","Навсозӣ","Ҳоло саволнома нест.","Дар ин шоха робита нест.","Аввал дар бахши «Ман» саволномаатонро пайваст кунед.","Ғунҷондан","Пӯшидан","Синну сол","Ёдбуд","Робитаҳо","Робитаҳои сабтшуда","Робитаҳои мухолифро санҷед.","Шаҷара барои нусхаи санҷишӣ хеле калон аст.","Шаҷараро ҳаракат диҳед ё + / − пахш кунед.","Робита нест","Тасдиқи гурӯҳ лозим аст.","Ҷуфтҳо","Наслҳо"]
    };
    const treeShift={father:-1,mother:-1,son:1,daughter:1,grandfather:-2,grandmother:-2,
        paternal_uncle:-1,paternal_aunt:-1,maternal_uncle:-1,maternal_aunt:-1,
        niece_nephew:1,cousin:0,older_brother:0,younger_brother:0,older_sister:0,younger_sister:0,
        husband:0,wife:0,sister_spouse:0,father_in_law:-1,mother_in_law:-1};
    const treeSpouses=new Set(["husband","wife"]);
    const treeParents=new Set(["father","mother","son","daughter"]);
    const treeSiblings=new Set(["older_brother","younger_brother","older_sister","younger_sister"]);
    let treeCache=null;
    const treePainted=new WeakMap();
    const homeTreeReads=new WeakMap();
    let treePortraitStop=null;
    function stopTreePortraits(){
        const stop=treePortraitStop;treePortraitStop=null;
        if(stop)stop();
    }
    function forgetTree(){
        stopTreeExport();
        stopTreePortraits();
        if(treeCache?.photos)treeCache.photos.clear();
        treeCache=null;
    }
    function treeAge(person){
        const n=person.age_years;
        if(!Number.isInteger(n)||n<0)return "";
        const lang=document.documentElement.lang||"uz";
        if(lang==="ru")return n+" "+({one:"год",few:"года",many:"лет",other:"лет"}[new Intl.PluralRules("ru").select(n)]);
        if(lang==="en")return n+" "+(n===1?"year":"years");
        return n+" "+({uz:"yoş",tr:"yaş",kk:"жас",az:"yaş",tg:"сол"}[lang]||"yoş");
    }
    function treeAvatar(person,size=48){
        const avatar=node("span",person.name.trim().split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]||"").join("").toLocaleUpperCase());
        Object.assign(avatar.style,{width:size+"px",height:size+"px",borderRadius:"50%",background:person.status==="deceased"?"#cdd5d9":person.gender==="female"?"#f0d1e2":"#c8e1ef",
            display:"grid",placeItems:"center",position:"relative",overflow:"hidden",justifySelf:"center",fontSize:Math.round(size*.34)+"px",fontWeight:"700",flexShrink:"0",color:"#34566b"});
        avatar.setAttribute("aria-hidden","true");
        return avatar;
    }
    function setTreePortrait(avatar,photo){
        const previous=avatar.querySelector("img");
        if(previous?.getAttribute("src")===photo)return;
        if(previous)previous.remove();
        if(!photo)return;
        const img=node("img");
        img.alt="";img.decoding="async";
        Object.assign(img.style,{position:"absolute",inset:"0",width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"});
        img.onerror=()=>img.remove();img.src=photo;avatar.append(img);
    }
    const treePhotoLimit=6,treePhotoCacheLimit=48;
    function validTreePortrait(value){
        return typeof value==="string"&&value.length<=109251&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
    }
    // A view owns its observer and at most one in-flight batch. No background polling.
    function watchTreePortraits(item,viewport,targets){
        stopTreePortraits();
        if(!targets.size)return;
        const cache=item.photos,visible=new Set(),attempted=new Set();
        let stopped=false,timer=null,controller=null,observer=null,fallback=null;
        const live=()=>!stopped&&!document.hidden&&state===2&&treeCache===item&&verifiedGroup===item.group&&
            window.Telegram?.WebApp?.initData===item.launch&&viewport.isConnected;
        function recall(id){
            const photo=cache.get(id);cache.delete(id);cache.set(id,photo);return photo;
        }
        function remember(id,photo){
            cache.delete(id);cache.set(id,photo);
            if(cache.size>treePhotoCacheLimit)cache.delete(cache.keys().next().value);
        }
        function schedule(){
            if(!live()||controller||timer!==null)return;
            if(![...visible].some(id=>!cache.has(id)&&!attempted.has(id)))return;
            timer=setTimeout(()=>{timer=null;load();},35);
        }
        async function load(){
            if(!live()||controller)return;
            const ids=[...visible].filter(id=>!cache.has(id)&&!attempted.has(id)).slice(0,treePhotoLimit);
            if(!ids.length)return;
            ids.forEach(id=>attempted.add(id));
            const c=new AbortController();controller=c;
            const timeout=setTimeout(()=>c.abort(),24000);
            try{
                const r=await fetch(API_BASE+"/api/tree/photos",{method:"POST",headers:{"Content-Type":"application/json"},
                    credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",redirect:"error",signal:c.signal,
                    body:JSON.stringify({initData:item.launch,ids})});
                const result=await r.json();
                if(!live()||c.signal.aborted)return;
                if(r.status===403&&result.error==="member_inactive"){accessStopped();return;}
                if(!r.ok||result.ok!==true||!Array.isArray(result.photos)||result.photos.length>ids.length)return;
                const returned=new Map();
                for(const p of result.photos){
                    if(!p||!ids.includes(p.id)||returned.has(p.id)||!validTreePortrait(p.photo))return;
                    returned.set(p.id,p.photo);
                }
                for(const id of ids){
                    const photo=returned.get(id)||null;
                    remember(id,photo);
                    if(visible.has(id))setTreePortrait(targets.get(id).avatar,photo);
                }
            }catch{/* Keep initials; retry only on a new view or manual refresh. */}
            finally{clearTimeout(timeout);if(controller===c)controller=null;schedule();}
        }
        function see(id,on){
            if(!live())return;
            const avatar=targets.get(id).avatar;
            if(on){
                visible.add(id);
                if(cache.has(id))setTreePortrait(avatar,recall(id));
            }else{
                visible.delete(id);setTreePortrait(avatar,null);
                attempted.delete(id);
            }
        }
        if(typeof IntersectionObserver==="function"){
            const lookup=new Map([...targets].map(([id,target])=>[target.card,id]));
            // Root is the screen: clipping by the scrollable tree is respected too.
            observer=new IntersectionObserver(entries=>{
                if(!live())return;
                for(const e of entries)see(lookup.get(e.target),e.isIntersecting);
                schedule();
            },{rootMargin:"40px",threshold:0});
            for(const {card} of targets.values())observer.observe(card);
        }else{
            fallback=()=>{
                if(!live())return;
                const v=viewport.getBoundingClientRect(),left=Math.max(0,v.left),right=Math.min(window.innerWidth,v.right),
                    top=Math.max(0,v.top),bottom=Math.min(window.innerHeight,v.bottom);
                for(const [id,{card}] of targets){
                    const r=card.getBoundingClientRect();
                    see(id,right>left&&bottom>top&&r.right>left&&r.left<right&&r.bottom>top&&r.top<bottom);
                }
                schedule();
            };
            window.addEventListener("scroll",fallback,true);window.addEventListener("resize",fallback);
            fallback();
        }
        treePortraitStop=()=>{
            stopped=true;observer?.disconnect();
            if(fallback){window.removeEventListener("scroll",fallback,true);window.removeEventListener("resize",fallback);}
            if(timer!==null)clearTimeout(timer);
            controller?.abort();
            for(const {avatar} of targets.values())setTreePortrait(avatar,null);
        };
    }
    const treeExportWords={
        uz:["Daraxtni saqlaş","PNG tayyorlanmoqda…","PNG faylni saqlaş","Ulaşiş","Saqlanmadi. Qayta urinib köring.","Daraxt juda katta. Kichikroq şoxani tanlang.","Surati yuklanmagan anketalarda inisiallar körsatildi.","Surat faqat qurilmangizda tayyorlanadi. Oilaviy ma’lumotlarni faqat işonchli insonlarga yuboring.","Suratni saqlaş uchun tugmani bosing yoki suratni bosib turing."],
        ru:["Сохранить дерево","Подготовка PNG…","Скачать PNG","Поделиться","Не удалось подготовить PNG. Попробуйте снова.","Дерево слишком большое. Выберите меньшую ветвь.","Для недоступных фотографий использованы инициалы.","Картинка создаётся на устройстве. Делитесь семейными данными только с доверенными людьми.","Нажмите кнопку скачивания или удерживайте изображение."],
        tr:["Ağacı kaydet","PNG hazırlanıyor…","PNG indir","Paylaş","PNG hazırlanamadı. Tekrar deneyin.","Ağaç çok büyük. Daha küçük bir dal seçin.","Yüklenemeyen fotoğraflar yerine baş harfler gösterildi.","Görsel cihazınızda hazırlanır. Aile bilgilerini yalnızca güvendiğiniz kişilerle paylaşın.","İndirme düğmesine basın veya görsele uzun basın."],
        en:["Save tree","Preparing PNG…","Download PNG","Share","Could not prepare PNG. Try again.","The tree is too large. Choose a smaller branch.","Initials replaced unavailable photos.","The image is created on your device. Share family information only with people you trust.","Tap download or press and hold the image."],
        kk:["Шежірені сақтау","PNG дайындалуда…","PNG жүктеу","Бөлісу","PNG дайындалмады. Қайталап көріңіз.","Шежіре тым үлкен. Кіші тармақты таңдаңыз.","Қолжетімсіз суреттердің орнына бас әріптер көрсетілді.","Сурет құрылғыңызда жасалады. Отбасы деректерін тек сенімді адамдармен бөлісіңіз.","Жүктеу түймесін басыңыз немесе суретті басып тұрыңыз."],
        az:["Ağacı saxla","PNG hazırlanır…","PNG yüklə","Paylaş","PNG hazırlanmadı. Yenidən cəhd edin.","Ağac çox böyükdür. Kiçik bir qol seçin.","Əlçatan olmayan şəkillər əvəzinə baş hərflər göstərildi.","Şəkil cihazınızda hazırlanır. Ailə məlumatlarını yalnız etibar etdiyiniz şəxslərlə paylaşın.","Yükləmə düyməsini basın və ya şəkli basıb saxlayın."],
        tg:["Шаҷараро нигоҳ доштан","PNG омода мешавад…","PNG боргирӣ","Мубодила","PNG омода нашуд. Аз нав кӯшиш кунед.","Шаҷара хеле калон аст. Шохаи хурдтарро интихоб кунед.","Ба ҷои аксҳои дастнорас ҳарфҳои аввал нишон дода шуданд.","Тасвир дар дастгоҳи шумо сохта мешавад. Маълумоти оилавиро танҳо бо шахсони боэътимод мубодила кунед.","Тугмаи боргириро пахш кунед ё тасвирро нигоҳ доред."]
    };
    function treeExportText(){return treeExportWords[document.documentElement.lang]||treeExportWords.uz;}
    let treeExportStop=null;
    function stopTreeExport(){
        const stop=treeExportStop;treeExportStop=null;
        if(stop)stop();
    }
    // Keep readable output and bounded memory even for very large graphs.
    function treeExportSize(layout){
        const width=Math.max(340,layout.width+24),height=layout.height+104;
        const scale=Math.min(2,4096/width,4096/height,Math.sqrt(8000000/(width*height)));
        if(!Number.isFinite(scale)||scale<.85)throw Error("export_too_large");
        return {width,height,scale,offsetX:(width-layout.width)/2,offsetY:80};
    }
    function treeRound(ctx,x,y,w,h,r){
        r=Math.min(r,w/2,h/2);
        ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
        ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
        ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
        ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
    }
    function treeFitText(ctx,text,width){
        if(ctx.measureText(text).width<=width)return text;
        const chars=Array.from(text);
        while(chars.length&&ctx.measureText(chars.join("")+"…").width>width)chars.pop();
        return chars.join("")+"…";
    }
    function treeNameLines(ctx,name,width,maxLines=3){
        let remaining=name.trim(),lines=[];
        while(remaining&&lines.length<maxLines){
            if(ctx.measureText(remaining).width<=width){lines.push(remaining);break;}
            if(lines.length===maxLines-1){lines.push(treeFitText(ctx,remaining,width));break;}
            const chars=Array.from(remaining);let count=0;
            while(count<chars.length&&ctx.measureText(chars.slice(0,count+1).join("")).width<=width)count++;
            count=Math.max(1,count);
            const fit=chars.slice(0,count).join(""),space=fit.lastIndexOf(" ");
            if(space>0){lines.push(fit.slice(0,space));remaining=remaining.slice(space+1).trimStart();}
            else{lines.push(fit);remaining=chars.slice(count).join("").trimStart();}
        }
        return lines;
    }
    async function exportTreePhotos(item,layout,signal,live,progress){
        const photos=new Map(),missing=[];
        const ids=[...layout.positions.keys()].filter(id=>item.graph.byId.get(id).has_photo),total=ids.length;
        for(const id of ids){
            const photo=item.photos.get(id);
            // Recheck missing photos when explicitly exporting; earlier failures are not permanent.
            if(validTreePortrait(photo))photos.set(id,photo);else missing.push(id);
        }
        progress(photos.size,total);
        for(let start=0;start<missing.length;start+=treePhotoLimit){
            if(!live()||signal.aborted)throw Error("cancelled");
            const ids=missing.slice(start,start+treePhotoLimit),controller=new AbortController();
            const abort=()=>controller.abort();
            signal.addEventListener("abort",abort,{once:true});
            const timer=setTimeout(abort,26000);
            try{
                const r=await fetch(API_BASE+"/api/tree/photos",{method:"POST",headers:{"Content-Type":"application/json"},
                    credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",redirect:"error",signal:controller.signal,
                    body:JSON.stringify({initData:item.launch,ids})});
                const result=await r.json();
                if(!live()||signal.aborted)throw Error("cancelled");
                if(r.status===403&&result.error==="member_inactive"){accessStopped();throw Error("denied");}
                if(!r.ok||result.ok!==true||!Array.isArray(result.photos)||result.photos.length>ids.length)throw Error("photos");
                const seen=new Set();
                for(const p of result.photos){
                    if(!p||!ids.includes(p.id)||seen.has(p.id)||!validTreePortrait(p.photo))throw Error("photos");
                    seen.add(p.id);photos.set(p.id,p.photo);
                }
                progress(total-missing.length+Math.min(missing.length,start+ids.length),total);
            }finally{clearTimeout(timer);signal.removeEventListener("abort",abort);}
        }
        return {photos,total};
    }
    function decodeTreePortrait(source){
        if(!source)return Promise.resolve(null);
        return new Promise(resolve=>{
            const img=new Image();
            img.onload=()=>resolve(img.naturalWidth>0&&img.naturalHeight>0?img:null);
            img.onerror=()=>resolve(null);img.src=source;
        });
    }
    async function paintTreePng(item,layout,branch,photos,live){
        const size=treeExportSize(layout),canvas=node("canvas");
        canvas.width=Math.floor(size.width*size.scale);canvas.height=Math.floor(size.height*size.scale);
        let decoded=0;
        try{
            const ctx=canvas.getContext("2d");
            if(!ctx)throw Error("canvas");
            ctx.scale(canvas.width/size.width,canvas.height/size.height);
            ctx.fillStyle="#f3f8fa";ctx.fillRect(0,0,size.width,size.height);
            ctx.fillStyle="#2178ae";ctx.fillRect(0,0,size.width,70);
            ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff";
            ctx.font="bold 23px Arial, sans-serif";ctx.fillText(treeFitText(ctx,"Oila · "+item.group.name,size.width-32),size.width/2,25);
            ctx.font="15px Arial, sans-serif";ctx.fillText(treeFitText(ctx,layout.links.some(l=>l.inferred)?"? "+possibleParentText()+" · "+branch:branch,size.width-32),size.width/2,51);
            ctx.translate(size.offsetX,size.offsetY);
            for(const l of layout.links){
                const a=layout.positions.get(l.source),b=layout.positions.get(l.target);
                if(!a||!b)continue;
                const x1=a.x+a.w/2,y1=a.y+a.h/2,x2=b.x+b.w/2,y2=b.y+b.h/2,dx=x2-x1,dy=y2-y1;
                const bad=layout.bad.has(l)||!Object.hasOwn(treeShift,l.type);
                const color=bad?"#ad6425":l.inferred?"#8a879c":treeSpouses.has(l.type)?"#21845d":"#7396aa";
                ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(l.inferred&&!l.declared?[2,5]:l.inferred||bad||l.provisional?[6,4]:[]);
                ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);
                if(Math.abs(dx)<a.w*1.2&&Math.abs(dy)>=a.h+50&&Math.abs(dy)<2*(a.h+78)){
                    ctx.font="12px Arial, sans-serif";
                    const text=treeFitText(ctx,(l.inferred?"? ":"")+relationLabel(l.type),130),w=ctx.measureText(text).width+10;
                    const x=(x1+x2)/2,y=(y1+y2)/2;ctx.fillStyle="#f3f8fa";ctx.fillRect(x-w/2,y-9,w,18);
                    ctx.fillStyle=color;ctx.fillText(text,x,y);
                }
            }
            for(const [id,p] of layout.positions){
                if(!live())throw Error("cancelled");
                const person=item.graph.byId.get(id),self=id===item.data.self_id,x=p.x+p.w/2,y=p.y+36;
                ctx.fillStyle=person.status==="deceased"?"#e8edf0":self?"#dff5ea":person.gender==="female"?"#f9eaf1":"#e6f1fa";
                treeRound(ctx,p.x,p.y,p.w,p.h,12);ctx.fill();
                ctx.strokeStyle=self?"#168253":"#abc7d5";ctx.lineWidth=self?2:1;ctx.stroke();
                ctx.beginPath();ctx.arc(x,y,24,0,Math.PI*2);
                ctx.fillStyle=person.status==="deceased"?"#cdd5d9":person.gender==="female"?"#f0d1e2":"#c8e1ef";ctx.fill();
                const img=await decodeTreePortrait(photos.get(id));
                if(!live())throw Error("cancelled");
                if(img){
                    ctx.save();ctx.beginPath();ctx.arc(x,y,24,0,Math.PI*2);ctx.clip();
                    const side=Math.min(img.naturalWidth,img.naturalHeight);
                    ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,x-24,y-24,48,48);
                    ctx.restore();decoded++;
                }else{
                    ctx.font="bold 16px Arial, sans-serif";ctx.fillStyle="#34566b";
                    ctx.fillText(person.name.trim().split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]||"").join("").toLocaleUpperCase(),x,y);
                }
                ctx.font="bold 14px Arial, sans-serif";ctx.fillStyle="#23465c";
                const name=treeNameLines(ctx,person.name,p.w-16);
                name.forEach((line,i)=>ctx.fillText(line,x,p.y+76+i*15));
                ctx.font="13px Arial, sans-serif";ctx.fillStyle=self?"#116948":"#4e6574";
                const t=treeText(),sub=[self?"● "+t[6]:"",person.status==="deceased"?t[16]:"",treeAge(person)].filter(Boolean).join(" · ");
                ctx.fillText(treeFitText(ctx,sub,p.w-12),x,p.y+p.h-15);
            }
            if(!live())throw Error("cancelled");
            const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("canvas")),"image/png"));
            if(!live())throw Error("cancelled");
            return {blob,decoded};
        }finally{canvas.width=canvas.height=1;}
    }
    function openTreeExport(panel,item,layout,branch){
        stopTreeExport();
        const t=treeExportText(),dlg=node("dialog"),body=node("div"),status=node("div",t[1]);
        const controller=new AbortController();
        let url=null,closed=false;
        const live=()=>!closed&&!controller.signal.aborted&&!document.hidden&&state===2&&treeCache===item&&
            verifiedGroup===item.group&&window.Telegram?.WebApp?.initData===item.launch&&panel.isConnected&&dlg.open;
        Object.assign(dlg.style,{width:"min(94vw,480px)",maxHeight:"85vh",overflowY:"auto",boxSizing:"border-box",margin:"auto",
            padding:"18px",border:"0",borderRadius:"18px",color:"#19364a",background:"white"});
        Object.assign(body.style,{display:"grid",gap:"12px",minWidth:"0"});
        status.setAttribute("role","status");
        const close=makeButton(treeText()[14],()=>dlg.close(),false);
        body.append(node("h2",t[0]),status,close);dlg.append(body);panel.append(dlg);
        const cleanup=()=>{
            if(closed)return;
            closed=true;controller.abort();
            if(url)URL.revokeObjectURL(url);url=null;
            if(dlg.open)dlg.close();dlg.remove();
        };
        treeExportStop=cleanup;
        dlg.onclose=()=>{if(treeExportStop===cleanup)treeExportStop=null;cleanup();};
        dlg.showModal();
        (async()=>{
            try{
                treeExportSize(layout);
                const {photos,total}=await exportTreePhotos(item,layout,controller.signal,live,(n,count)=>{
                    if(live())status.textContent=t[1]+(count?" "+n+" / "+count:"");
                });
                const {blob,decoded}=await paintTreePng(item,layout,branch,photos,live);
                photos.clear();
                if(!live())return;
                url=URL.createObjectURL(blob);
                const img=node("img");img.alt=t[0];img.src=url;
                Object.assign(img.style,{width:"100%",height:"auto",display:"block",borderRadius:"10px",border:"1px solid #c7dce5"});
                const hint=node("p",t[7]),download=makeButton("📥 "+t[2],()=>{
                    if(!live()||!url)return;
                    const a=node("a");a.href=url;a.download="Oila-family-tree.png";body.append(a);a.click();a.remove();
                });
                const help=node("p",t[8]);
                status.textContent=decoded<total?t[6]:"";
                status.hidden=decoded===total;
                body.replaceChildren(node("h2",t[0]),status,img,hint,download);
                if(typeof File==="function"&&typeof navigator.share==="function"&&typeof navigator.canShare==="function"){
                    const file=new File([blob],"Oila-family-tree.png",{type:"image/png"});
                    let can=false;try{can=navigator.canShare({files:[file]});}catch{}
                    if(can)body.append(makeButton("↗ "+t[3],async()=>{
                        if(!live())return;
                        try{await navigator.share({files:[file],title:"Oila"});}
                        catch(e){if(live()&&e.name!=="AbortError"){status.hidden=false;status.textContent=t[4];}}
                    },false));
                }
                body.append(help,close);
            }catch(e){if(live())status.textContent=e?.message==="export_too_large"?t[5]:t[4];}
        })();
    }
    function treeText(){
        const lang=document.documentElement.lang||"uz";
        return treeWords[lang]||treeWords.uz;
    }
    function treeGraph(data){
        const byId=new Map(data.people.map(p=>[p.id,p]));
        if(byId.size!==data.people.length||data.self_id!==null&&!byId.has(data.self_id))throw Error("tree");
        const edges=new Map(data.people.map(p=>[p.id,[]]));
        for(const link of data.links){
            if(!byId.has(link.source)||!byId.has(link.target)||link.source===link.target)throw Error("tree");
            const delta=Object.hasOwn(treeShift,link.type)?treeShift[link.type]:null;
            edges.get(link.source).push({id:link.target,delta,link,forward:true});
            edges.get(link.target).push({id:link.source,delta:delta===null?null:-delta,link,forward:false});
        }
        return {byId,edges};
    }
    function treeComponent(graph,root,allowed,knownOnly=false){
        const visited=new Set();
        if(!root||!allowed.has(root))return visited;
        const queue=[root];visited.add(root);
        for(let i=0;i<queue.length;i++)for(const e of graph.edges.get(queue[i])||[]){
            if((!knownOnly||e.delta!==null)&&allowed.has(e.id)&&!visited.has(e.id)){visited.add(e.id);queue.push(e.id);}
        }
        return visited;
    }
    function treeVisible(data,graph,mode,focus){
        const all=new Set(graph.byId.keys()),root=data.self_id;
        if(mode==="whole")return all;
        if(mode==="selected")return treeComponent(graph,focus,all);
        if(!root)return new Set();
        const selected=new Set([root]),seeds=[];
        const add=id=>{if(id!==root&&!selected.has(id)){selected.add(id);seeds.push(id);}};
        for(const e of graph.edges.get(root)||[]){
            const type=e.link.type,person=graph.byId.get(e.id);
            // Inverse child links explicitly identify the source parent, by stored gender.
            const isParent=e.delta===-1&&treeParents.has(type);
            if(mode==="father"&&((isParent&&person.gender==="male")||
                e.forward&&["paternal_uncle","paternal_aunt"].includes(type)))add(e.id);
            if(mode==="mother"&&((isParent&&person.gender==="female")||
                e.forward&&["maternal_uncle","maternal_aunt"].includes(type)))add(e.id);
            if(mode==="spouse"&&(treeSpouses.has(type)||e.forward&&["father_in_law","mother_in_law"].includes(type)))add(e.id);
        }
        // Only explicit ancestors and siblings of branch members. Do not walk
        // through the root into the opposite side or guess a grandparent's side.
        for(let i=0;i<seeds.length;i++)for(const e of graph.edges.get(seeds[i])||[]){
            if(e.delta===-1&&treeParents.has(e.link.type)||
                e.delta===-2&&["grandfather","grandmother"].includes(e.link.type)||
                e.delta===0&&treeSiblings.has(e.link.type))add(e.id);
        }
        return selected;
    }
    // Resolve constraints in priority order. Rejected edges remain visible
    // and never change the stored relationship or the ranks of accepted edges.
    function treeRankGraph(data,graph,visible){
        const edges=new Map([...visible].map(id=>[id,[]])),bad=new Set();
        const links=data.links.filter(l=>visible.has(l.source)&&visible.has(l.target)&&Object.hasOwn(treeShift,l.type));
        const priority=l=> (l.provisional?10:0)+(treeParents.has(l.type)?0:treeSiblings.has(l.type)||treeSpouses.has(l.type)?1:2);
        links.sort((a,b)=>priority(a)-priority(b)||a.source.localeCompare(b.source)||a.target.localeCompare(b.target)||a.type.localeCompare(b.type));
        for(const l of links){
            const delta=treeShift[l.type],ranks=new Map([[l.source,0]]),queue=[l.source];
            for(let i=0;i<queue.length&&!ranks.has(l.target);i++)for(const e of edges.get(queue[i])){
                if(!ranks.has(e.id)){ranks.set(e.id,ranks.get(queue[i])+e.delta);queue.push(e.id);}
            }
            if(ranks.has(l.target)&&ranks.get(l.target)!==delta){bad.add(l);continue;}
            edges.get(l.source).push({id:l.target,delta,link:l,forward:true});
            edges.get(l.target).push({id:l.source,delta:-delta,link:l,forward:false});
        }
        return {edges,byId:graph.byId,bad};
    }
    // A sibling may share a parent, but half-siblings exist. Draw only
    // unambiguous possible parent links; never persist or count them.
    function possibleTreeParents(data,rankGraph,visible){
        const explicit=new Set(),candidates=new Map(),parents=new Map(),recorded=new Set();
        const key=(a,b)=>[a,b].sort().join(":");
        for(const l of data.links){
            explicit.add(key(l.source,l.target));
            if(treeParents.has(l.type)){
                const child=treeShift[l.type]===-1?l.source:l.target,parent=treeShift[l.type]===-1?l.target:l.source;
                recorded.add(child+":"+rankGraph.byId.get(parent).gender);
            }
        }
        for(const [id,edges] of rankGraph.edges){
            const byGender=new Map();
            for(const e of edges)if(e.delta===-1&&treeParents.has(e.link.type)){
                const gender=rankGraph.byId.get(e.id).gender;
                if(!byGender.has(gender))byGender.set(gender,new Set());
                byGender.get(gender).add(e.id);
            }
            parents.set(id,byGender);
        }
        for(const [id,edges] of rankGraph.edges){
            for(const e of edges)if(treeSiblings.has(e.link.type)&&e.delta===0){
                for(const [gender,set] of parents.get(e.id)){
                    const scope=e.link.siblingScope||"unknown";
                    if(scope==="step"||scope==="father"&&gender!=="male"||scope==="mother"&&gender!=="female")continue;
                    if(recorded.has(id+":"+gender))continue;
                    const k=id+":"+gender;
                    if(!candidates.has(k))candidates.set(k,{id,gender,ids:new Set(),declared:new Set()});
                    for(const p of set){
                        candidates.get(k).ids.add(p);
                        if(scope!=="unknown")candidates.get(k).declared.add(p);
                    }
                }
            }
        }
        const result=[];
        for(const {id,gender,ids,declared} of candidates.values()){
            if(ids.size!==1)continue;
            const parent=ids.values().next().value;
            if(parent===id||!visible.has(parent)||explicit.has(key(id,parent)))continue;
            result.push({source:id,target:parent,type:gender==="male"?"father":"mother",inferred:true,declared:declared.has(parent)});
        }
        return result;
    }
    const possibleParentWords={
        uz:"Avtomatik ota-ona boğlanişlari anketaga yozilmaydi. Nuqtali çiziq — ehtimoliy umumiy ota-ona.",
        ru:"Автоматические связи с общими родителями не записываются в анкеты. Точки — родство предполагается.",
        en:"Dotted line: possible shared parent (unconfirmed).",
        tr:"Noktalı çizgi: olası ortak ebeveyn (onaysız).",
        kk:"Нүктелі сызық — ықтимал ортақ ата-ана (расталмаған).",
        az:"Nöqtəli xətt — ehtimal olunan ortaq valideyn (təsdiqsiz).",
        tg:"Хати нуқтадор — волидайни эҳтимолии умумӣ (тасдиқнашуда)."
    };
    function possibleParentText(){return possibleParentWords[document.documentElement.lang]||possibleParentWords.uz;}
    function treeConflictNames(layout,graph){
        return [...layout.bad].map(l=>graph.byId.get(l.source).name+" → "+relationLabel(l.type)+" → "+graph.byId.get(l.target).name);
    }
    function treeLayout(data,graph,visible,preferred){
        const W=176,H=142,X=24,Y=78,PAD=20,positions=new Map(),levels=new Map();
        const ranked=treeRankGraph(data,graph,visible),bad=ranked.bad;
        const remaining=new Set(visible),components=[],isolated=[];
        let width=0,height=PAD,maxGenerations=0;
        const cmp=(a,b)=>graph.byId.get(a).name.localeCompare(graph.byId.get(b).name)||a.localeCompare(b);
        const order=[preferred,...Array.from(visible).sort(cmp)].filter(Boolean);
        for(const root of order){
            if(!remaining.has(root))continue;
            const members=treeComponent(ranked,root,remaining,true);
            for(const id of members)remaining.delete(id);
            if(members.size===1&&root!==preferred){isolated.push(root);continue;}
            const rank=new Map([[root,0]]),queue=[root];
            for(let i=0;i<queue.length;i++)for(const e of ranked.edges.get(queue[i])||[]){
                if(e.delta===null||!members.has(e.id))continue;
                const n=rank.get(queue[i])+e.delta;
                if(!rank.has(e.id)){rank.set(e.id,n);queue.push(e.id);}
                else if(rank.get(e.id)!==n)bad.add(e.link);
            }
            const rows=new Map();
            for(const [id,n] of rank){if(!rows.has(n))rows.set(n,[]);rows.get(n).push(id);levels.set(id,n);}
            const min=Math.min(...rows.keys()),max=Math.max(...rows.keys());
            maxGenerations=Math.max(maxGenerations,max-min+1);
            const rw=Math.max(...[...rows.values()].map(r=>r.length))* (W+X)-X;
            const cw=rw+2*PAD;
            for(const [n,row] of rows){
                // Put spouse cards next to each other, without inferring marriage.
                const sorted=row.sort(cmp),arr=[],left=new Set(sorted);
                if(left.has(root)){arr.push(root);left.delete(root);}
                for(let z=0;z<arr.length||left.size;z++){
                    if(z===arr.length){const id=left.values().next().value;arr.push(id);left.delete(id);}
                    for(const e of ranked.edges.get(arr[z])||[])if(treeSpouses.has(e.link.type)&&left.has(e.id)){
                        arr.push(e.id);left.delete(e.id);
                    }
                }
                const offset=PAD+(rw-(arr.length*(W+X)-X))/2;
                arr.forEach((id,i)=>positions.set(id,{x:offset+i*(W+X),y:height+(n-min)*(H+Y),w:W,h:H,component:components.length}));
            }
            components.push({y:height,width:cw,height:(max-min)*(H+Y)+H,root});
            width=Math.max(width,cw);height+=(max-min)*(H+Y)+H+2*PAD+24;
        }
        // Unconnected profiles stay visible, but are not assigned invented relatives.
        if(isolated.length){
            const columns=Math.min(3,Math.max(1,isolated.length));
            isolated.sort(cmp).forEach((id,i)=>positions.set(id,{x:PAD+(i%columns)*(W+X),y:height+Math.floor(i/columns)*(H+24),w:W,h:H,component:components.length}));
            width=Math.max(width,2*PAD+columns*(W+X)-X);height+=Math.ceil(isolated.length/columns)*(H+24)+PAD;
            maxGenerations=Math.max(maxGenerations,1);
        }
        // Center smaller component blocks under the widest.
        for(const p of positions.values()){
            const c=components[p.component];
            if(c)p.x+=(width-c.width)/2;
        }
        const links=data.links.filter(l=>visible.has(l.source)&&visible.has(l.target)).concat(possibleTreeParents(data,ranked,visible));
        return {positions,links,bad,levels,width:Math.max(width,216),height:Math.max(160,...[...positions.values()].map(p=>p.y+p.h+PAD)),maxGenerations};
    }
    async function fetchTree(launch){
        const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
        try{
            const r=await fetch(API_BASE+"/api/tree",{method:"POST",headers:{"Content-Type":"application/json"},
                credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",redirect:"error",signal:controller.signal,
                body:JSON.stringify({initData:launch})});
            const data=await r.json();
            if(r.status===403&&data.error==="member_inactive")accessStopped();
            if(!r.ok||data.ok!==true)throw Error(data.error||"tree");
            if(!Array.isArray(data.people)||data.people.length>300||!Array.isArray(data.links)||data.links.length>1200)throw Error("tree");
            for(const p of data.people)if(!UUID_RELATIVE.test(p.id)||typeof p.name!=="string"||!["male","female"].includes(p.gender)||
                !["alive","deceased"].includes(p.status)||typeof p.has_photo!=="boolean"||
                (p.age_years!==null&&(!Number.isInteger(p.age_years)||p.age_years<0)))throw Error("tree");
            return {data,graph:treeGraph(data)};
        }finally{clearTimeout(timer);}
    }
    function readTree(){
        const group=verifiedGroup,launch=window.Telegram?.WebApp?.initData;
        if(state!==2||!group||!launch)return null;
        if(treeCache?.group===group&&treeCache.launch===launch&&(treeCache.status==="pending"||treeExportStop&&treeCache.status==="ready"||Date.now()-treeCache.at<60000))return treeCache;
        stopTreeExport();stopTreePortraits();
        const item={group,launch,status:"pending",at:Date.now(),photos:new Map()};treeCache=item;
        fetchTree(launch).then(result=>{
            if(treeCache!==item||group!==verifiedGroup||state!==2)return;
            Object.assign(item,result,{status:"ready",at:Date.now()});renderTree();
        }).catch(error=>{
            if(treeCache!==item)return;
            item.status="error";item.error=error.message;item.at=Date.now();renderTree();
        });
        return item;
    }
    function treeCardDetails(panel,person,data,graph,t,item){
        const dlg=node("dialog"),body=node("div");
        Object.assign(dlg.style,{width:"min(92vw,440px)",maxHeight:"80vh",overflowY:"auto",boxSizing:"border-box",margin:"auto",
            padding:"18px",border:"0",borderRadius:"18px",color:"#19364a",background:"white"});
        Object.assign(body.style,{display:"grid",gap:"12px",overflowWrap:"anywhere"});
        const avatar=treeAvatar(person,80);setTreePortrait(avatar,item.photos.get(person.id));
        body.append(avatar,node("h2",person.name));
        if(person.id===data.self_id)body.append(node("strong",t[6]));
        const age=treeAge(person);if(age)body.append(node("p",t[15]+": "+age));
        if(person.status==="deceased")body.append(node("p","🕯 "+t[16]));
        body.append(node("strong",t[17]));
        const edges=graph.edges.get(person.id)||[];
        if(!edges.length)body.append(node("div",t[22]));
        for(const e of edges){
            const l=e.link;
            // Preserve the actual recorded direction; no guessed inverse labels.
            body.append(node("div",graph.byId.get(l.source).name+" → "+relationLabel(l.type)+" → "+graph.byId.get(l.target).name));
        }
        body.append(makeButton(t[14],()=>dlg.close(),false));dlg.append(body);panel.append(dlg);
        dlg.onclose=()=>dlg.remove();dlg.showModal();
    }
    function buildTree(panel,item,t){
        const {data,graph}=item,select=node("select"),focus=node("select"),toolbar=node("div"),viewport=node("div"),sizer=node("div"),stage=node("div"),info=node("div");
        const modes=["whole","father","mother","spouse","selected"];
        Object.assign(select.style,{width:"100%",minHeight:"48px",fontSize:"16px"});
        for(let i=0;i<modes.length;i++)select.add(new Option(t[i],modes[i]));
        select.value="whole";select.setAttribute("aria-label",t[0]);
        focus.setAttribute("aria-label",t[5]);Object.assign(focus.style,{width:"100%",minHeight:"48px",fontSize:"16px"});
        for(const p of [...data.people].sort((a,b)=>a.name.localeCompare(b.name)))focus.add(new Option(p.name,p.id));
        if(data.self_id)focus.value=data.self_id;else if(data.people.length)focus.value=data.people[0].id;
        focus.hidden=true;
        Object.assign(toolbar.style,{display:"grid",gridTemplateColumns:"1fr 1fr 1.4fr",gap:"8px"});
        Object.assign(viewport.style,{width:"100%",height:"160px",maxHeight:"min(60vh,480px)",overflow:"auto",
            border:"1px solid #c7dce5",borderRadius:"12px",background:"#f3f8fa",overscrollBehavior:"contain",touchAction:"pan-x pan-y"});
        viewport.setAttribute("aria-label",t[21]);
        Object.assign(sizer.style,{position:"relative",overflow:"hidden"});
        Object.assign(stage.style,{position:"absolute",left:"0",top:"0",transformOrigin:"0 0"});
        sizer.append(stage);viewport.append(sizer);
        let scale=1,layout=null;
        function zoom(value,keepCenter=true){
            if(!layout)return;
            const old=scale,xx=(viewport.scrollLeft+viewport.clientWidth/2)/old,yy=(viewport.scrollTop+viewport.clientHeight/2)/old;
            scale=Math.max(.35,Math.min(1.5,value));
            stage.style.transform="scale("+scale+")";
            sizer.style.width=Math.ceil(layout.width*scale)+"px";sizer.style.height=Math.ceil(layout.height*scale)+"px";
            viewport.style.height=(Math.max(160,Math.ceil(layout.height*scale)+2))+"px";
            if(keepCenter){viewport.scrollLeft=xx*scale-viewport.clientWidth/2;viewport.scrollTop=yy*scale-viewport.clientHeight/2;}
        }
        const minus=makeButton("−",()=>zoom(scale/1.2),false),plus=makeButton("+",()=>zoom(scale*1.2),false),
            fit=makeButton(t[13],()=>{if(layout){zoom(Math.min(1,viewport.clientWidth/layout.width,viewport.clientHeight/layout.height),false);viewport.scrollLeft=viewport.scrollTop=0;}},false);
        toolbar.append(minus,plus,fit);
        const save=makeButton("📥 "+treeExportText()[0],()=>{
            if(layout&&!viewport.hidden&&layout.positions.size)
                openTreeExport(panel,item,layout,t[modes.indexOf(select.value)]+(select.value==="selected"&&graph.byId.has(focus.value)?" · "+graph.byId.get(focus.value).name:""));
        },false);
        function line(l){
            const a=layout.positions.get(l.source),b=layout.positions.get(l.target);
            if(!a||!b)return;
            const x1=a.x+a.w/2,y1=a.y+a.h/2,x2=b.x+b.w/2,y2=b.y+b.h/2;
            const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
            const edge=node("div"),bad=layout.bad.has(l)||!Object.hasOwn(treeShift,l.type);
            const color=bad?"#ad6425":l.inferred?"#8a879c":treeSpouses.has(l.type)?"#21845d":"#7396aa";
            Object.assign(edge.style,{position:"absolute",left:x1+"px",top:y1+"px",width:len+"px",height:"0",
                borderTop:"2px "+(l.inferred&&!l.declared?"dotted":l.inferred||bad||l.provisional?"dashed":"solid")+" "+color,transformOrigin:"0 0",transform:"rotate("+Math.atan2(dy,dx)+"rad)",
                pointerEvents:"none"});
            stage.append(edge);
            // Label the open vertical gap only. All labels are also available in card details.
            if(Math.abs(dx)<a.w*1.2&&Math.abs(dy)>=a.h+50&&Math.abs(dy)<2*(a.h+78)){
                const label=node("span",(l.inferred?"? ":"")+relationLabel(l.type));
                Object.assign(label.style,{position:"absolute",left:(x1+x2)/2+"px",top:(y1+y2)/2+"px",transform:"translate(-50%,-50%)",
                    fontSize:"12px",background:"#f3f8fa",padding:"2px 5px",borderRadius:"4px",maxWidth:"130px",
                    whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",color,pointerEvents:"none"});
                stage.append(label);
            }
        }
        function draw(){
            stopTreeExport();stopTreePortraits();
            save.hidden=true;
            const targets=new Map();
            const mode=select.value;focus.hidden=mode!=="selected";
            const ids=treeVisible(data,graph,mode,focus.value),preferred=mode==="selected"?focus.value:data.self_id;
            stage.replaceChildren();info.textContent="";
            if(!data.people.length){info.textContent=t[10];viewport.hidden=true;toolbar.style.display="none";return;}
            if(!ids.size||(mode!=="whole"&&mode!=="selected"&&ids.size===1)){
                info.textContent=!data.self_id&&mode!=="selected"?t[12]:t[11];viewport.hidden=true;toolbar.style.display="none";return;
            }
            viewport.hidden=false;toolbar.style.display="grid";save.hidden=false;
            layout=treeLayout(data,graph,ids,preferred);
            if(layout.bad.size){
                const warning=node("div",t[19]);
                warning.style.color="#9a3428";
                const names=treeConflictNames(layout,graph);
                const list=node("details"),summary=node("summary","⚠ "+names.length);
                list.append(summary);
                for(const name of names)list.append(node("div",name));
                warning.append(list);info.append(warning);
            }
            if(layout.links.some(l=>l.provisional))info.append(node("div",provisionalKinText()[5]));
            if(layout.links.some(l=>l.inferred))info.append(node("div",possibleParentText()));
            stage.style.width=layout.width+"px";stage.style.height=layout.height+"px";
            for(const l of layout.links)line(l);
            for(const [id,p] of layout.positions){
                const person=graph.byId.get(id),self=id===data.self_id,card=node("button");
                card.type="button";card.setAttribute("aria-label",person.name);
                Object.assign(card.style,{position:"absolute",left:p.x+"px",top:p.y+"px",width:p.w+"px",height:p.h+"px",boxSizing:"border-box",
                    padding:"8px",margin:"0",borderRadius:"12px",border:self?"2px solid #168253":"1px solid #abc7d5",
                    background:person.status==="deceased"?"#e8edf0":self?"#dff5ea":person.gender==="female"?"#f9eaf1":"#e6f1fa",
                    color:"#23465c",display:"grid",alignContent:"center",gap:"5px",fontSize:"15px",textAlign:"center",overflow:"hidden",
                    boxShadow:"0 2px 5px #1233",cursor:"pointer"});
                const title=node("strong",person.name);
                Object.assign(title.style,{display:"-webkit-box",WebkitLineClamp:"2",WebkitBoxOrient:"vertical",overflow:"hidden",overflowWrap:"anywhere",lineHeight:"1.15"});
                const sub=node("span",[(self?"● "+t[6]:""),person.status==="deceased"?"🕯":"",treeAge(person)].filter(Boolean).join(" · "));
                Object.assign(sub.style,{fontSize:"13px",color:self?"#116948":"#4e6574"});
                const avatar=treeAvatar(person);card.append(avatar,title,sub);
                if(person.has_photo)targets.set(id,{card,avatar});
                card.addEventListener("click",()=>treeCardDetails(panel,person,data,graph,t,item));stage.append(card);
            }
            zoom(1,false);const p=layout.positions.get(preferred);
            viewport.scrollLeft=p?Math.max(0,p.x+p.w/2-viewport.clientWidth/2):0;viewport.scrollTop=0;
            watchTreePortraits(item,viewport,targets);
        }
        select.onchange=focus.onchange=draw;
        panel.replaceChildren(select,focus,toolbar,node("div",t[21]),info,viewport,save,
            makeButton(t[9],()=>{forgetTree();renderTree();},false));
        draw();
    }
    function renderTree(){
        if(document.hidden)return;
        const home=document.getElementById("home-page");
        if(home){
            stopTreeExport();stopTreePortraits();
            // Fetch once for this home view. Reuse the tree cache, including
            // the in-flight request, and reload only on a new view or invalidation.
            const relatives=home.querySelector("#total-relatives"),families=home.querySelector("#total-families"),generations=home.querySelector("#total-generations");
            if(!relatives&&!families&&!generations)return;
            const previous=homeTreeReads.get(home),group=verifiedGroup,launch=window.Telegram?.WebApp?.initData;
            let item=null;
            if(state===2&&group&&launch){
                item=previous?.item&&previous.item===treeCache&&previous.group===group&&previous.launch===launch
                    ?previous.item:readTree();
                if(item)homeTreeReads.set(home,{item,group,launch});
            }else homeTreeReads.delete(home);
            const current=item?.status==="ready"?item:null;
            const put=(el,value)=>{if(el&&el.textContent!==String(value))el.textContent=String(value);};
            const label=families?.parentElement?.querySelector("p");
            if(label&&label.textContent!==treeText()[24]){label.textContent=treeText()[24];label.setAttribute("data-no-translate","");}
            if(current){
                if(!current.stats){
                    const {data,graph}=current,visible=new Set(graph.byId.keys());
                    const layout=treeLayout(data,graph,visible,data.self_id);
                    const pairs=new Set(data.links.filter(l=>treeSpouses.has(l.type)&&!l.provisional).map(l=>[l.source,l.target].sort().join(":")));
                    current.stats={relatives:data.people.length-(data.self_id?1:0),pairs:pairs.size,
                        generations:layout.bad.size?"≈"+layout.maxGenerations:layout.maxGenerations,conflict:layout.bad.size>0};
                }
                put(relatives,current.stats.relatives);put(families,current.stats.pairs);put(generations,current.stats.generations);
            }else{put(relatives,"—");put(families,"—");put(generations,"—");}
            // Explain a real failure rather than leaving unexplained dashes.
            const grid=home.querySelector(".stats");
            if(grid){
                const old=home.querySelector("#oila-home-stats-status");
                const error=item?.status==="error",conflict=current?.stats?.conflict===true;
                const lang=document.documentElement.lang||"uz",t=treeText();
                const key=error?"error:"+lang:conflict?"conflict:"+lang:"";
                if(!key)old?.remove();
                else if(old?.dataset.key!==key){
                    old?.remove();const hint=node("div");hint.id="oila-home-stats-status";hint.dataset.key=key;
                    hint.setAttribute("data-no-translate","");hint.setAttribute("role","status");
                    Object.assign(hint.style,{fontSize:"14px",lineHeight:"1.4",margin:"8px 0",color:"#9a3428"});
                    hint.append(node("p",error?(item.error==="tree_too_large"?t[20]:t[8]):t[19]));
                    if(error)hint.append(makeButton(t[9],()=>{forgetTree();renderTree();},false));
                    grid.after(hint);
                }
            }
            return;
        }
        const active=document.querySelector('.nav-item[aria-current="page"]')?.dataset.page;
        if(active!=="tree"){stopTreeExport();stopTreePortraits();return;}
        const panel=document.getElementById("content")?.querySelector(":scope > .panel");
        if(!panel){stopTreeExport();stopTreePortraits();return;}
        const item=readTree(),status=item?.status||(state===1?"pending":"denied"),lang=document.documentElement.lang||"uz",old=treePainted.get(panel);
        if(old&&old.item===item&&old.status===status&&old.lang===lang)return;
        stopTreeExport();stopTreePortraits();
        treePainted.set(panel,{item,status,lang});panel.setAttribute("data-no-translate","");
        const t=treeText();Object.assign(panel.style,{display:"grid",gap:"10px",minWidth:"0"});
        if(status==="ready")buildTree(panel,item,t);
        else{
            panel.replaceChildren(node("div",status==="pending"?t[7]:status==="denied"?t[23]:item.error==="tree_too_large"?t[20]:t[8]));
            if(status==="error")panel.append(makeButton(t[9],()=>{forgetTree();renderTree();},false));
        }
    }

    const kinPages=new Map();
    let kinWrites=0;
    function forgetKinPages(){
        forgetCalendar();
        forgetTree();
        for(const item of kinPages.values())clearTimeout(item.timer);
        kinPages.clear();
    }
    function firstKinPage(scope){
        const group=verifiedGroup, launch=window.Telegram?.WebApp?.initData;
        if(state!==2 || !group || !launch)return Promise.reject(Error("group_required"));
        const old=kinPages.get(scope);
        if(old && old.group===group && old.launch===launch &&
            (old.at===undefined || performance.now()-old.at<15000))return old.promise;
        const item={group,launch};
        const drop=()=>{if(kinPages.get(scope)===item)kinPages.delete(scope);};
        if(!kinWrites && !document.hidden)kinPages.set(scope,item);
        item.promise=profileRequest("/api/relatives/list",{scope,cursor:null}).then(data=>{
            if(group!==verifiedGroup || state!==2 || window.Telegram?.WebApp?.initData!==launch)
                throw Error("group_required");
            if(!Array.isArray(data.relatives) || data.relatives.length>12 ||
                !data.relatives.every(r=>relativeEntryValid(r,scope)) ||
                typeof data.can_add!=="boolean" || typeof data.self_required!=="boolean" ||
                (data.nextCursor!==null && (typeof data.nextCursor!=="string" ||
                 !UUID_RELATIVE.test(data.nextCursor))))throw Error("invalid_result");
            item.at=performance.now();
            if(kinPages.get(scope)===item)item.timer=setTimeout(drop,15000);
            return {data,received:item.at};
        }).catch(error=>{drop();throw error;});
        return item.promise;
    }
    function warmKinPage(scope){
        if(document.hidden || navigator.connection?.saveData || state!==2 || !verifiedGroup || kinWrites)return;
        firstKinPage(scope).catch(()=>{});
    }
    async function profileRequest(path,payload={}){
        const writing=["/api/profile/save","/api/profile/photo/save","/api/relatives/add",
            "/api/relatives/edit","/api/relatives/photo/save","/api/claims/submit","/api/claims/recover","/api/claims/decide"].includes(path);
        if(writing){kinWrites++;forgetKinPages();}
        try{return await sendProfileRequest(path,payload);}
        finally{if(writing){kinWrites--;forgetKinPages();}}
    }
    async function sendProfileRequest(path, payload = {}) {
        const initData = window.Telegram?.WebApp?.initData;
        if (state !== 2 || !verifiedGroup || !initData) throw new Error("group_required");
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        try {
            const response = await fetch(API_BASE + path, {
                method: "POST", headers: { "Content-Type": "application/json" },
                credentials: "omit", cache: "no-store", redirect: "error",
                referrerPolicy: "no-referrer", signal: controller.signal,
                body: JSON.stringify({ initData, ...payload })
            });
            if(response.status===401 || response.status===403)forgetKinPages();
            const result = await response.json();
            if(response.status===403 && result.error==="member_inactive")accessStopped();
            if (!response.ok || result.ok !== true) {
                throw new Error(typeof result.error === "string" ? result.error : "unavailable");
            }
            return result;
        } finally {
            clearTimeout(timer);
        }
    }

    const PHOTO_SIZE = 320;
    const MAX_PHOTO_BYTES = 80 * 1024;
    const MAX_CROP_BASE64 = 1500000;
    const PHOTO_PREFIX = "data:image/jpeg;base64,";

    function jpegBytes(data, maxLength) {
        if (typeof data !== "string" || !data.startsWith(PHOTO_PREFIX) ||
            data.length > PHOTO_PREFIX.length + maxLength) return null;
        const base64 = data.slice(PHOTO_PREFIX.length);
        if (!base64 || base64.length % 4 !== 0 ||
            !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return null;
        return base64.length * 3 / 4 - (base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0);
    }

    function loadJpeg(data, maxLength) {
        if (!jpegBytes(data, maxLength)) throw new Error("invalid_photo");
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error("invalid_photo"));
            image.src = data;
        });
    }

    async function compressPhoto(crop) {
        // The existing 512px editor stays untouched. Only its final square
        // crop is decoded, resized and re-encoded: never upload the original.
        const image = await loadJpeg(crop, MAX_CROP_BASE64);
        if (image.naturalWidth !== 512 || image.naturalHeight !== 512) throw new Error("invalid_photo");
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = PHOTO_SIZE;
        try {
            const ctx = canvas.getContext("2d", { alpha: false });
            if (!ctx) throw new Error("invalid_photo");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(image, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
            const maximum = Math.ceil(MAX_PHOTO_BYTES / 3) * 4;
            for (const quality of [0.75, 0.65, 0.55, 0.45, 0.35, 0.25, 0.15]) {
                const data = canvas.toDataURL("image/jpeg", quality);
                const bytes = jpegBytes(data, maximum);
                if (bytes && bytes <= MAX_PHOTO_BYTES) return data;
            }
            throw new Error("invalid_photo");
        } finally {
            canvas.width = canvas.height = 0;
        }
    }

    function isProfileData(person) {
        return person && typeof person.surname === "string" &&
            typeof person.first_name === "string" &&
            (person.patronymic === null || typeof person.patronymic === "string") &&
            ["male", "female"].includes(person.gender) &&
            typeof person.birth_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(person.birth_date) &&
            ["alive", "deceased"].includes(person.status) && typeof person.has_photo === "boolean";
    }

    function initSelfForm(form) {
        const fields = {
            surname: form.querySelector("#surname"),
            first_name: form.querySelector("#first-name"),
            patronymic: form.querySelector("#patronymic"),
            gender: form.querySelector("#gender"),
            birth_date: form.querySelector('input[type="date"]')
        };
        const saveButton = form.querySelector('button[type="submit"]');
        if (!saveButton || Object.values(fields).some(input => !input)) return null;
        const labels = activeProfileLabels();
        const hint = node("p", labels[0]);
        hint.setAttribute("data-no-translate", "");
        Object.assign(hint.style, {
            margin: "0 0 14px", padding: "10px 12px", backgroundColor: "#fff0dd",
            color: "#805622", borderRadius: "9px", fontSize: "14px", lineHeight: "1.5"
        });
        form.prepend(hint);
        // Keep the existing crop editor and the separate optional phone
        // field. Only the verified self form gets private-phone controls.
        const photoLabel = form.querySelector(".photo-preview")?.previousElementSibling;
        const preview = form.querySelector("#photo-preview");
        const placeholder = form.querySelector("#photo-placeholder");
        const cropped = form.querySelector("#photo-cropped");
        const dialog = form.querySelector("#photo-editor");
        const photoControls = ["photo-file", "photo-camera", "photo-file-button",
            "photo-camera-button", "crop-save"].map(id => form.querySelector("#" + id));
        // Fail closed if the deployed base form does not contain its editor.
        const photoReady = !!(preview && placeholder && cropped && dialog && photoControls.every(Boolean));
        if (photoLabel) {
            photoLabel.textContent = labels[13];
            photoLabel.setAttribute("data-no-translate", "");
        }
        const phone = form.querySelector('input[type="tel"]');
        const phoneLabels = activePhoneLabels();
        let phoneStatus = null, savedVisible = !isProductionGroup();
        const toggle = node("input");
        toggle.type = "checkbox";
        toggle.id = "oila-show-phone";
        toggle.setAttribute("role","switch");
        toggle.disabled = true;
        toggle.checked = savedVisible;
        if (phone) {
            const label = phone.previousElementSibling;
            const help = phone.nextElementSibling;
            phone.id = "oila-private-phone";
            phone.disabled = true;
            phone.required = false;
            phone.autocomplete = "off";
            phone.inputMode = "tel";
            phone.maxLength = 40;
            phone.removeAttribute("placeholder");
            if (label) {
                label.textContent = phoneLabels[0];
                label.setAttribute("for", phone.id);
                label.setAttribute("data-no-translate", "");
            }
            if (help) {
                help.id = "oila-private-phone-help";
                help.textContent = phoneLabels[1];
                help.setAttribute("data-no-translate", "");
                phone.setAttribute("aria-describedby", help.id);
            }
            phoneStatus = node("p");
            phoneStatus.id = "oila-private-phone-status";
            phoneStatus.setAttribute("data-no-translate", "");
            phoneStatus.setAttribute("role", "status");
            phoneStatus.setAttribute("aria-live", "polite");
            Object.assign(phoneStatus.style, { margin: "6px 0", lineHeight: "1.4", fontSize: "14px" });
            phoneStatus.hidden = true;
            (help || phone).insertAdjacentElement("afterend", phoneStatus);
            const line = node("label");
            line.setAttribute("data-no-translate","");
            line.htmlFor = toggle.id;
            Object.assign(line.style,{display:"flex",alignItems:"center",justifyContent:"space-between",
                gap:"12px",minHeight:"54px",fontSize:"17px",fontWeight:"600",cursor:"pointer"});
            const style = node("style");
            style.textContent = `
                #oila-show-phone {appearance:none;-webkit-appearance:none;flex:0 0 58px;
                  width:58px;height:34px;min-height:0;padding:3px;margin:0;box-sizing:border-box;
                  background:#64748b;border:0;border-radius:20px;cursor:pointer}
                #oila-show-phone::before {content:"";display:block;width:28px;height:28px;
                  border-radius:50%;background:white;box-shadow:0 1px 3px #0003}
                #oila-show-phone:checked {background:#168050}
                #oila-show-phone:checked::before {transform:translateX(24px)}
                #oila-show-phone:disabled {opacity:.5}
                #oila-show-phone:focus-visible {outline:3px solid #195ca1;outline-offset:3px}`;
            line.append(node("span",shareText()[0]),toggle);
            phoneStatus.before(style,line);
            toggle.addEventListener("change",()=>phoneMessage(8));
            phone.addEventListener("input", () => phoneMessage(null));
        }
        for (const name of ["surname", "first_name", "patronymic"]) {
            fields[name].removeAttribute("placeholder");
            fields[name].maxLength = 100;
            fields[name].autocomplete = "off";
        }
        fields.birth_date.max = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
        const status = node("p");
        status.id = "oila-profile-status";
        status.setAttribute("data-no-translate", "");
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        Object.assign(status.style, { margin: "10px 0 0", lineHeight: "1.5", fontSize: "14px" });
        const reload = makeButton(labels[10], () => load(), false);
        reload.setAttribute("data-no-translate", "");
        reload.hidden = true;
        saveButton.insertAdjacentElement("afterend", status);
        status.insertAdjacentElement("afterend", reload);

        let attempted = false, busy = false, loaded = false, editable = false;
        let phoneLoaded = false, savedPhone = null, phonePending = false;
        function phoneMessage(i, tone = "neutral") {
            if (!phoneStatus) return;
            const text = i === null ? "" : i === 8 ? shareText()[2] : phoneLabels[i];
            if (phoneStatus.textContent !== text) phoneStatus.textContent = text;
            phoneStatus.hidden = i === null;
            phoneStatus.style.color = tone === "error" ? "#a23b24" :
                tone === "success" ? "#227345" : "#526e83";
        }
        function message(i, tone = "neutral") {
            const text = labels[i];
            if (status.textContent !== text) status.textContent = text;
            status.style.color = tone === "error" ? "#a23b24" : tone === "success" ? "#227345" : "#526e83";
        }
        function disable(disabled) {
            for (const input of Object.values(fields)) input.disabled = disabled;
            for (const control of photoControls) if (control) control.disabled = disabled || !photoReady;
            if (phone) toggle.disabled = phone.disabled = disabled || !phoneLoaded;
            saveButton.disabled = disabled;
            reload.disabled = busy;
        }
        function displayPhoto(photo) {
            if (!photoReady) return;
            // Stored images are previews only. Never mark them as a new crop.
            cropped.value = "";
            if (photo) preview.src = photo;
            else preview.removeAttribute("src");
            preview.hidden = !photo;
            placeholder.hidden = !!photo;
        }
        function fill(person) {
            for (const [name, input] of Object.entries(fields)) input.value = person?.[name] ?? "";
        }
        function errorLabel(error) {
            if (error?.message === "test_data_only") return 7;
            if (["invalid_name", "invalid_profile"].includes(error?.message)) return 8;
            if (error?.message === "profile_not_editable") return 11;
            if (error?.message === "profile_conflict") return 12;
            return 9;
        }
        async function load() {
            if (busy || !form.isConnected || state !== 2 || !verifiedGroup) return;
            attempted = true;
            busy = true;
            loaded = false;
            editable = false;
            phoneLoaded = false;
            savedPhone = null;
            phonePending = false;
            if (phone) phone.value = "";
            phoneMessage(null);
            reload.hidden = true;
            disable(true);
            message(1);
            try {
                // Load all fields in one verified request. The server reads
                // the optional image and private phone in parallel.
                const data = await profileRequest("/api/profile/get",
                    { includePhoto: photoReady, includePhone: !!phone });
                if (data.profile !== null && !isProfileData(data.profile)) throw new Error("invalid_response");
                if (!form.isConnected) return;
                fill(data.profile);
                loaded = true;
                editable = !data.profile || data.profile.status === "alive";
                displayPhoto(null);
                message(editable ? (data.profile ? 4 : 3) : 11);
                if (phone) {
                    if (!data.phone_error && Object.hasOwn(data, "phone") && validLoadedPhone(data.phone) &&
                        typeof data.show_phone_to_group === "boolean") {
                        phoneLoaded = true;
                        savedPhone = data.phone;
                        savedVisible = toggle.checked = data.show_phone_to_group;
                        phone.value = savedPhone ?? "";
                    } else {
                        // Unknown value is not an empty phone. Keep it
                        // disabled so another edit cannot clear it by mistake.
                        phoneMessage(3, "error");
                    }
                }
                if (photoReady && data.profile?.has_photo) {
                    try {
                        // Only fall back if an older server has not implemented
                        // the combined response. A known download failure is
                        // reported without repeating a slow request.
                        if (data.photo_error) throw new Error("photo_unavailable");
                        const photo = Object.hasOwn(data, "photo") ? data.photo :
                            (await profileRequest("/api/profile/photo/get")).photo;
                        const bytes = jpegBytes(photo, Math.ceil(MAX_PHOTO_BYTES / 3) * 4);
                        if (!bytes || bytes > MAX_PHOTO_BYTES) throw new Error("invalid_photo");
                        const image = await loadJpeg(photo, Math.ceil(MAX_PHOTO_BYTES / 3) * 4);
                        if (image.naturalWidth !== PHOTO_SIZE || image.naturalHeight !== PHOTO_SIZE) {
                            throw new Error("invalid_photo");
                        }
                        if (form.isConnected) displayPhoto(photo);
                    } catch {
                        if (form.isConnected) message(18, "error");
                        // Do not discard the saved profile or overwrite its
                        // existing photo just because downloading failed.
                    }
                }
            } catch (error) {
                if (form.isConnected) {
                    message(errorLabel(error), "error");
                    reload.hidden = false;
                }
            } finally {
                busy = false;
                if (form.isConnected) disable(!loaded || !editable);
            }
        }
        // The original app has a photo-required form listener and a preview
        // submit handler. Intercept only the self form at capture phase.
        form.addEventListener("submit", async event => {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (busy || !loaded || !editable || state !== 2 || !verifiedGroup ||
                !form.isConnected || dialog?.open) return;
            const person = {};
            for (const [name, input] of Object.entries(fields)) person[name] = input.value.trim();
            if (!person.surname || !person.first_name ||
                !["male", "female"].includes(person.gender) || !person.birth_date) {
                message(8, "error");
                return;
            }
            if (!relativeTestName(person.surname) || !relativeTestName(person.first_name) ||
                (person.patronymic && !relativeTestName(person.patronymic))) {
                message(7, "error");
                return;
            }
            if (!person.patronymic) person.patronymic = null;
            const payload = { person };
            if (phone && phoneLoaded) {
                const checked = checkedPhoneInput(phone.value);
                if (checked.error) {
                    phoneMessage(2, "error");
                    phone.focus();
                    return;
                }
                // Omit an unchanged or unavailable number. After an
                // unconfirmed save explicitly retry the desired value,
                // even if the user changed it back to the previous value.
                if (checked.value !== savedPhone || phonePending || toggle.checked !== savedVisible) {
                    payload.phone = checked.value;
                    payload.show_phone_to_group = toggle.checked;
                }
            }
            let sentPhone = false;
            busy = true;
            disable(true);
            reload.hidden = true;
            const pendingCrop = photoReady ? cropped.value : "";
            message(pendingCrop ? 14 : 5);
            try {
                let photo = null;
                if (pendingCrop) {
                    try {
                        photo = await compressPhoto(pendingCrop);
                    } catch {
                        if (form.isConnected) message(19, "error");
                        return;
                    }
                }
                if (!form.isConnected) return;
                message(5);
                if (Object.hasOwn(payload, "phone")) {
                    sentPhone = true;
                    phonePending = true;
                    phoneMessage(4);
                }
                const data = await profileRequest("/api/profile/save", payload);
                if (!isProfileData(data.profile)) throw new Error("invalid_response");
                if (!form.isConnected) return;
                fill(data.profile);
                editable = data.profile.status === "alive";
                if (sentPhone) {
                    if (!data.phone_error && Object.hasOwn(data, "phone") &&
                        validLoadedPhone(data.phone) && data.phone === payload.phone &&
                        data.show_phone_to_group === payload.show_phone_to_group) {
                        phonePending = false;
                        savedPhone = data.phone;
                        savedVisible = toggle.checked = data.show_phone_to_group;
                        phone.value = savedPhone ?? "";
                        phoneMessage(savedPhone === null ? null : 5, "success");
                    } else {
                        // Core profile was saved. Keep the user's input and
                        // the independent private-write warning for a retry.
                        phoneMessage(7, "error");
                    }
                }
                if (!photo) {
                    if (phonePending) { status.textContent = phoneLabels[7]; status.style.color="#a23b24"; return; }
                    message(6, "success");
                    return;
                }
                message(15);
                try {
                    const saved = await profileRequest("/api/profile/photo/save", { photo });
                    if (saved.has_photo !== true) throw new Error("invalid_response");
                    if (!form.isConnected) return;
                    displayPhoto(photo);
                    message(saved.cleanup_pending === true ? 20 : 16,
                        saved.cleanup_pending === true ? "neutral" : "success");
                } catch {
                    // Core data was committed. Keep the crop for a retry,
                    // report the partial result, and do not claim photo success.
                    if (form.isConnected) message(17, "error");
                }
            } catch (error) {
                if (form.isConnected) {
                    const i = errorLabel(error);
                    message(i, "error");
                    if (sentPhone) phoneMessage(
                        ["invalid_phone", "test_phone_only"].includes(error?.message) ? 2 : 7, "error");
                    if (i === 11 || i === 12) {
                        editable = false;
                        reload.hidden = false;
                    }
                }
            } finally {
                busy = false;
                if (form.isConnected) disable(!loaded || !editable);
            }
        }, true);
        disable(true);

        return { sync() {
            const trusted = state === 2 && !!verifiedGroup;
            if (hint.hidden === trusted) hint.hidden = !trusted;
            if (trusted && !attempted) {
                labels.splice(0, labels.length, ...activeProfileLabels());
                phoneLabels.splice(0, phoneLabels.length, ...activePhoneLabels());
                if(hint.textContent !== labels[0]) hint.textContent = labels[0];
                const help = document.getElementById("oila-private-phone-help");
                if (help && help.textContent !== phoneLabels[1]) help.textContent = phoneLabels[1];
                savedVisible = !isProductionGroup();
                toggle.checked = savedVisible;
            }
            if (!trusted) {
                disable(true);
                message(state === 1 ? 1 : 2);
                return;
            }
            if (!attempted && !busy) load();
        } };
    }

    function renderSelfProfile() {
        const form = document.getElementById("person-form");
        if (!form || form.querySelector("#relationship-type")) return;
        let ui = selfForms.get(form);
        if (!ui) {
            ui = initSelfForm(form);
            if (!ui) return;
            selfForms.set(form, ui);
        }
        ui.sync();
    }

    const relativeText = {
        uz: {"hint": "Sinov rejimi: faqat öylab topilgan ma’lumotlar. Familiya, ism va (kiritilsa) otasining ismi Sinov, Test yoki Тест bilan boşlansin. Surat, telefon va Telegram bilan boğlaş hozirça saqlanmaydi.", "loading": "Yuklanmoqda…", "group": "Ilovani guruhdagi Oçiş tugmasi orqali oçing.", "empty": "Hozirça a’zolar yöq.", "no_match": "Yuklangan yozuvlar orasida mos natija yöq.", "more": "Yana yuklaş", "retry": "Qayta yuklaş", "self_required": "Avval Men bölimida öz anketangizni töldiring.", "open_self": "Men bölimini oçiş", "no_add": "Bu anketadan qarindoş qöşib bölmaydi.", "saving": "Saqlanmoqda…", "saved": "✅ Qarindoş va qarindoşlik boğlanişi saqlandi.", "back": "Röyxatga qaytiş", "invalid": "Ism, familiya, jins, sana va qarindoşlik turini tekşiring.", "gender": "Jins tanlangan qarindoşlik turiga mos emas.", "conflict": "Yozuv özgargan. Davom etişdan oldin röyxatni tekşiring.", "unconfirmed": "Saqlangani tasdiqlanmadi. Özgartirmasdan yana Saqlaş tugmasini bosing yoki röyxatni tekşiring.", "unavailable": "Röyxatni yuklab bölmadi. Qayta urinib köring.", "test_name": "Faqat sinov ma’lumotlarini kiriting.", "changed": "Oldingi saqlaş tasdiqlanmagan. Ösha ma’lumotni qaytaring yoki avval röyxatni tekşiring."},
        ru: {"hint": "Тестовый режим: только вымышленные данные. Фамилия, имя и отчество (если заполнено) должны начинаться с Sinov, Test или Тест. Фото, телефон и привязку Telegram пока не сохраняем.", "loading": "Загрузка…", "group": "Откройте приложение через кнопку в группе.", "empty": "Пока нет записей.", "no_match": "Среди загруженных записей ничего не найдено.", "more": "Загрузить ещё", "retry": "Загрузить повторно", "self_required": "Сначала заполните свою анкету в разделе «Я».", "open_self": "Открыть свою анкету", "no_add": "Добавление родственников для этой анкеты недоступно.", "saving": "Сохранение…", "saved": "✅ Родственник и родственная связь сохранены.", "back": "Вернуться к списку", "invalid": "Проверьте имена, пол, даты и вид родства.", "gender": "Пол не соответствует выбранному родству.", "conflict": "Запись изменилась. Перед продолжением проверьте список.", "unconfirmed": "Сохранение не подтверждено. Повторите сохранение без изменений или проверьте список.", "unavailable": "Не удалось загрузить список. Попробуйте снова.", "test_name": "Введите только вымышленные тестовые данные.", "changed": "Предыдущее сохранение не подтверждено. Восстановите введённые данные или сначала проверьте список."},
        tr: {"hint": "Test modu: yalnızca kurgusal bilgiler. Soyadı, ad ve varsa baba adı Sinov, Test veya Тест ile başlamalıdır. Fotoğraf, telefon ve Telegram bağlantısı henüz kaydedilmez.", "loading": "Yükleniyor…", "group": "Uygulamayı gruptaki düğmeden açın.", "empty": "Henüz kayıt yok.", "no_match": "Yüklenen kayıtlarda sonuç bulunamadı.", "more": "Daha fazla yükle", "retry": "Yeniden yükle", "self_required": "Önce Ben bölümünde kendi profilinizi doldurun.", "open_self": "Profilimi aç", "no_add": "Bu profilden akraba eklenemez.", "saving": "Kaydediliyor…", "saved": "✅ Akraba ve akrabalık bağı kaydedildi.", "back": "Listeye dön", "invalid": "Adı, soyadı, cinsiyeti, tarihleri ve akrabalığı kontrol edin.", "gender": "Cinsiyet seçilen akrabalıkla uyuşmuyor.", "conflict": "Kayıt değişti. Devam etmeden listeyi kontrol edin.", "unconfirmed": "Kaydetme doğrulanamadı. Değiştirmeden tekrar kaydedin veya listeyi kontrol edin.", "unavailable": "Liste yüklenemedi. Tekrar deneyin.", "test_name": "Yalnızca kurgusal test bilgileri girin.", "changed": "Önceki kayıt doğrulanmadı. Önceki bilgileri geri girin veya listeyi kontrol edin."},
        en: {"hint": "Test mode: fictional data only. Surname, first name and patronymic (if entered) must begin with Sinov, Test or Тест. Photos, phone numbers and Telegram linking are not saved yet.", "loading": "Loading…", "group": "Open the app using the group button.", "empty": "No records yet.", "no_match": "No matches among the loaded records.", "more": "Load more", "retry": "Reload", "self_required": "Complete your own profile in Me first.", "open_self": "Open my profile", "no_add": "Relatives cannot be added from this profile.", "saving": "Saving…", "saved": "✅ Relative and relationship saved.", "back": "Back to list", "invalid": "Check the names, gender, dates and relationship.", "gender": "Gender does not match the selected relationship.", "conflict": "The record changed. Check the list before continuing.", "unconfirmed": "Saving was not confirmed. Retry without changes or check the list.", "unavailable": "Could not load the list. Try again.", "test_name": "Enter fictional test data only.", "changed": "The previous save was not confirmed. Restore the earlier values or check the list first."},
        kk: {"hint": "Сынақ режимі: тек ойдан шығарылған деректер. Тегі, аты және әкесінің аты (толтырылса) Sinov, Test немесе Тест сөзінен басталуы керек. Сурет, телефон және Telegram байланысы әзірге сақталмайды.", "loading": "Жүктелуде…", "group": "Қолданбаны топтағы түйме арқылы ашыңыз.", "empty": "Әзірге жазбалар жоқ.", "no_match": "Жүктелген жазбалардан сәйкестік табылмады.", "more": "Тағы жүктеу", "retry": "Қайта жүктеу", "self_required": "Алдымен «Мен» бөлімінде өз сауалнамаңызды толтырыңыз.", "open_self": "Өз сауалнамамды ашу", "no_add": "Бұл сауалнамадан туыс қосу мүмкін емес.", "saving": "Сақталуда…", "saved": "✅ Туыс пен туыстық байланыс сақталды.", "back": "Тізімге оралу", "invalid": "Аты-жөнін, жынысын, күндерін және туыстық түрін тексеріңіз.", "gender": "Жынысы таңдалған туыстыққа сәйкес емес.", "conflict": "Жазба өзгерді. Жалғастырмас бұрын тізімді тексеріңіз.", "unconfirmed": "Сақталуы расталмады. Өзгертпей қайта сақтаңыз немесе тізімді тексеріңіз.", "unavailable": "Тізім жүктелмеді. Қайталап көріңіз.", "test_name": "Тек ойдан шығарылған сынақ деректерін енгізіңіз.", "changed": "Алдыңғы сақтау расталмады. Алдыңғы деректерді қалпына келтіріңіз немесе тізімді тексеріңіз."},
        az: {"hint": "Sınaq rejimi: yalnız uydurma məlumatlar. Soyad, ad və ata adı (daxil edilərsə) Sinov, Test və ya Тест ilə başlamalıdır. Şəkil, telefon və Telegram əlaqələndirilməsi hələ saxlanılmır.", "loading": "Yüklənir…", "group": "Tətbiqi qrupdakı düymə ilə açın.", "empty": "Hələ qeyd yoxdur.", "no_match": "Yüklənmiş qeydlərdə uyğun nəticə tapılmadı.", "more": "Daha çox yüklə", "retry": "Yenidən yüklə", "self_required": "Əvvəl Mən bölməsində öz anketinizi doldurun.", "open_self": "Öz anketimi aç", "no_add": "Bu anketdən qohum əlavə etmək mümkün deyil.", "saving": "Saxlanılır…", "saved": "✅ Qohum və qohumluq əlaqəsi saxlanıldı.", "back": "Siyahıya qayıt", "invalid": "Adı, soyadı, cinsi, tarixləri və qohumluq növünü yoxlayın.", "gender": "Cins seçilmiş qohumluğa uyğun deyil.", "conflict": "Qeyd dəyişib. Davam etməzdən əvvəl siyahını yoxlayın.", "unconfirmed": "Saxlanılması təsdiqlənmədi. Dəyişmədən yenidən saxlayın və ya siyahını yoxlayın.", "unavailable": "Siyahı yüklənmədi. Yenidən cəhd edin.", "test_name": "Yalnız uydurma sınaq məlumatlarını daxil edin.", "changed": "Əvvəlki saxlama təsdiqlənmədi. Əvvəlki məlumatları bərpa edin və ya siyahını yoxlayın."},
        tg: {"hint": "Реҷаи санҷишӣ: танҳо маълумоти сохта. Насаб, ном ва номи падар (агар ворид шавад) бояд бо Sinov, Test ё Тест оғоз шавад. Акс, телефон ва пайваст кардани Telegram ҳоло сабт намешаванд.", "loading": "Бор мешавад…", "group": "Барномаро бо тугмаи гурӯҳ кушоед.", "empty": "Ҳоло ягон сабт нест.", "no_match": "Дар сабтҳои боршуда натиҷа ёфт нашуд.", "more": "Бештар бор кунед", "retry": "Аз нав бор кардан", "self_required": "Аввал саволномаи худро дар бахши «Ман» пур кунед.", "open_self": "Саволномаи маро кушоед", "no_add": "Аз ин саволнома хешованд илова кардан мумкин нест.", "saving": "Сабт мешавад…", "saved": "✅ Хешованд ва робитаи хешутаборӣ сабт шуданд.", "back": "Бозгашт ба рӯйхат", "invalid": "Ном, насаб, ҷинс, санаҳо ва навъи хешовандиро санҷед.", "gender": "Ҷинс ба навъи хешовандии интихобшуда мувофиқ нест.", "conflict": "Сабт тағйир ёфт. Пеш аз идома рӯйхатро санҷед.", "unconfirmed": "Сабт тасдиқ нашуд. Бе тағйир аз нав сабт кунед ё рӯйхатро санҷед.", "unavailable": "Рӯйхат бор нашуд. Аз нав кӯшиш кунед.", "test_name": "Танҳо маълумоти санҷишии сохтаро ворид кунед.", "changed": "Сабти қаблӣ тасдиқ нашуд. Маълумоти қаблиро барқарор кунед ё рӯйхатро санҷед."}
    };

    // Map the original Uzbek option values (kept by app.js before i18n)
    // to stable server-side relationship codes, not translated text.
    const RELATIVE_CODES = {
        "Ota": "father", "Ona": "mother", "Aka": "older_brother", "Uka": "younger_brother",
        "Opa": "older_sister", "Singil": "younger_sister", "Er": "husband", "Rafiqa": "wife",
        "Öğil": "son", "Qiz": "daughter", "Bobo": "grandfather", "Buvi": "grandmother",
        "Amaki": "paternal_uncle", "Amma": "paternal_aunt", "Toğa": "maternal_uncle",
        "Xola": "maternal_aunt", "Jiyan": "niece_nephew", "Amakivaçça": "cousin",
        "Opa-singilning turmuş örtoği": "sister_spouse", "Qaynota": "father_in_law",
        "Qaynona": "mother_in_law"
    };
    const RELATIVE_NAMES = Object.fromEntries(Object.entries(RELATIVE_CODES).map(([k, v]) => [v, k]));
    const FAMILY_TYPES = new Set(["father", "mother", "older_brother", "younger_brother",
        "older_sister", "younger_sister", "husband", "wife", "son", "daughter"]);
    const MALE_TYPES = new Set(["father", "older_brother", "younger_brother", "husband",
        "son", "grandfather", "paternal_uncle", "maternal_uncle", "father_in_law"]);
    const FEMALE_TYPES = new Set(["mother", "older_sister", "younger_sister", "wife",
        "daughter", "grandmother", "paternal_aunt", "maternal_aunt", "mother_in_law"]);
    const relativeForms = new WeakMap();
    const relativeLists = new WeakMap();
    // Memory only, never localStorage or Telegram CloudStorage. Retry a
    // lost response with the same UUID and payload while this app is open.
    const pendingRelativeWrites = new Map();
    const UUID_RELATIVE = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

    function relativeLabels() {
        const labels = relativeText[document.documentElement.lang] || relativeText.uz;
        return {...labels, get test_name(){return isProductionGroup() ? liveLabels()[2] : labels.test_name;}};

    }

    function relTranslate(uz) {
        return window.OilaI18n?.translate?.(uz, document.documentElement.lang || "uz") || uz;
    }

    function relationLabel(type) {
        return type.startsWith("custom:") ? type.slice(7) :
            relTranslate(RELATIVE_NAMES[type] || "");
    }

    function newRelativeUuid() {
        if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
        const b = crypto.getRandomValues(new Uint8Array(16));
        b[6] = (b[6] & 15) | 64;
        b[8] = (b[8] & 63) | 128;
        const h = Array.from(b, byte => byte.toString(16).padStart(2, "0")).join("");
        return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" +
            h.slice(16, 20) + "-" + h.slice(20);
    }

    function navButton(text, page) {
        const button = node("button", text, "back-button");
        button.type = "button";
        button.setAttribute("data-page", page);
        button.setAttribute("data-no-translate", "");
        return button;
    }

    function normalizedRelation(value, custom) {
        if (value !== "custom") return Object.hasOwn(RELATIVE_NAMES, value) ? value : null;
        const label = String(custom || "").normalize("NFC").trim();
        if (!label || Array.from(label).length > 73 || /[\p{Cc}\p{Cf}<>]/u.test(label) ||
            !/[\p{L}]/u.test(label)) return null;
        return "custom:" + label;
    }

    function validRelativeDate(date) {
        if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000")) return false;
        const parsed = new Date(date + "T00:00:00.000Z");
        return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date &&
            date <= new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
    }

    function scopeMatches(type, scope) {
        return scope === "family" ? FAMILY_TYPES.has(type) : !FAMILY_TYPES.has(type);
    }

    function relativeTestName(value, optional = false) {
        if (optional && value === null) return true;
        if (typeof value !== "string" || value.length > 160) return false;
        const name = isProductionGroup() ? value.normalize("NFC").trim().replace(/ +/g, " ") : value;
        return (isProductionGroup() || /^(?:sinov|test|синов|тест)/iu.test(name)) &&
            name.length <= 100 && /^[\p{L}\p{M}][\p{L}\p{M} .’‘ʻʼ'\-]*$/u.test(name);
    }

    function relativeEntryValid(row, scope) {
        if (!row || typeof row.person_id !== "string" || !UUID_RELATIVE.test(row.person_id) ||
            !relativeTestName(row.surname) || !relativeTestName(row.first_name) ||
            !relativeTestName(row.patronymic, true) ||
            !["male", "female"].includes(row.gender) || !["alive", "deceased"].includes(row.status) ||
            !validRelativeDate(row.birth_date) ||
            (row.death_date !== null && (!validRelativeDate(row.death_date) ||
                row.death_date < row.birth_date || row.status === "alive")) ||
            typeof row.relationship_type !== "string") return false;
        const type = row.relationship_type.startsWith("custom:") ?
            normalizedRelation("custom", row.relationship_type.slice(7)) :
            normalizedRelation(row.relationship_type, "");
        return type === row.relationship_type && scopeMatches(type, scope);
    }

    function setupKinEditor(form,photo) {
        const tg=window.Telegram?.WebApp, tr=relTranslate;
        const container=node("div");
        container.setAttribute("data-no-translate","");
        container.innerHTML=`<div class="photo-preview">
    <img id="photo-preview" alt="Surat" hidden>
    <span id="photo-placeholder">👤</span>
</div>

<div class="photo-buttons">
    <button type="button" class="photo-button"
        id="photo-file-button">
        📁 Surat yuklaş
    </button>

    <button type="button" class="photo-button" id="photo-camera-button" hidden>
        📷 Suratga oliş
    </button>
</div>

<input type="file" id="photo-file"
       accept="image/*" hidden>

<input type="file" id="photo-camera"
       accept="image/*" capture="user" hidden>

<input type="hidden" id="photo-cropped" name="photo">

<dialog id="photo-editor" class="photo-editor" aria-labelledby="photo-editor-title">
    <h2 id="photo-editor-title">Suratni tahrirlaş</h2>
    <p class="crop-hint">Suratni ramka içida siljiting va ölçamini sozlang.</p>
    <canvas id="crop-canvas" width="512" height="512" tabindex="0"
            aria-label="Suratni siljitiş uçun yönaliş tugmalaridan foydalaning"></canvas>
    <label for="crop-zoom">Masştab</label>
    <input id="crop-zoom" type="range" min="1" max="4" step="0.01" value="1">
    <div class="crop-actions">
        <button type="button" class="photo-button" id="crop-left">↶ Çapga</button>
        <button type="button" class="photo-button" id="crop-right">↷ Öngga</button>
        <button type="button" class="photo-button" id="crop-reset">Tiklaş</button>
    </div>
    <div class="crop-actions">
        <button type="button" class="photo-button" id="crop-cancel">Bekor qiliş</button>
        <button type="button" class="primary-button" id="crop-save">Saqlaş</button>
    </div>
</dialog>`;
        form.append(container);
        for(const el of container.querySelectorAll("button,h2,p,label")){
            const parts=el.textContent.trim().match(/^([^A-Za-z]*)(.*)$/u);
            el.textContent=parts[1]+tr(parts[2]);
        }
        container.prepend(node("strong",photoLabels()[13]));
        const find = id => form.querySelector("#" + id);
        const dialog = find("photo-editor");
        const canvas = find("crop-canvas");
        const ctx = canvas.getContext("2d");
        const zoom = find("crop-zoom");
        const preview = find("photo-preview");
        const cropped = find("photo-cropped");
        const cameraButton = find("photo-camera-button");

        // Kamera tugmasi faqat mobil qurilmalarda ko‘rinadi.
        const platform = String(tg?.platform || "").toLowerCase();
        const mobile = ["android", "ios"].includes(platform) ||
            /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
            (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        cameraButton.hidden = !mobile;

        let image = null;
        let angle = 0, x = 0, y = 0;
        let drag = null;
        let loadId = 0;
        const size = 512;

        function dimensions() {
            const sideways = Math.abs(angle / 90) % 2 === 1;
            const w = sideways ? image.naturalHeight : image.naturalWidth;
            const h = sideways ? image.naturalWidth : image.naturalHeight;
            // Avval to‘liq surat ko‘rinadi; kattalashtirib kesish mumkin.
            const base = Math.min(size / w, size / h);
            const scale = base * Number(zoom.value);
            return { scale, w: w * scale, h: h * scale };
        }

        function draw() {
            if (!image) return;
            const d = dimensions();
            const maxX = Math.max(0, (d.w - size) / 2);
            const maxY = Math.max(0, (d.h - size) / 2);
            x = Math.max(-maxX, Math.min(maxX, x));
            y = Math.max(-maxY, Math.min(maxY, y));
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, size, size);
            ctx.save();
            ctx.translate(size / 2 + x, size / 2 + y);
            ctx.rotate(angle * Math.PI / 180);
            ctx.scale(d.scale, d.scale);
            ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
            ctx.restore();
        }

        function reset() {
            angle = x = y = 0;
            zoom.max = String(Math.max(4, Math.max(image.naturalWidth, image.naturalHeight) / Math.min(image.naturalWidth, image.naturalHeight) * 2));
            zoom.value = "1";
            draw();
        }

        async function choose(event) {
            const input = event.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            input.value = ""; // Bir xil faylni qayta tanlash mumkin.
            const current = ++loadId;
            let url;
            try {
                url = URL.createObjectURL(file);
                const loaded = new Image();
                await new Promise((resolve, reject) => {
                    loaded.onload = resolve;
                    loaded.onerror = reject;
                    loaded.src = url;
                });
                if (current !== loadId || !form.isConnected) return;
                if (!loaded.naturalWidth || !loaded.naturalHeight) throw new Error();
                image = loaded;
                reset();
                if (!dialog.open) dialog.showModal();
            } catch {
                if (current === loadId && form.isConnected) {
                    alert(tr("Suratni oçib bölmadi. JPG, PNG yoki WebP formatini tanlang."));
                }
            } finally {
                if (url) URL.revokeObjectURL(url);
            }
        }

        find("photo-file").addEventListener("change", choose);
        find("photo-camera").addEventListener("change", choose);
        zoom.addEventListener("input", draw);
        find("crop-left").addEventListener("click", () => {
            angle -= 90; x = y = 0; draw();
        });
        find("crop-right").addEventListener("click", () => {
            angle += 90; x = y = 0; draw();
        });
        find("crop-reset").addEventListener("click", reset);
        find("crop-cancel").addEventListener("click", () => dialog.close());
        find("crop-save").addEventListener("click", () => {
            if (!image) return;
            draw();
            const data = canvas.toDataURL("image/jpeg", 0.9);
            cropped.value = data;
            preview.src = data;
            preview.hidden = false;
            find("photo-placeholder").hidden = true;
            dialog.close();
        });
        dialog.addEventListener("close", () => {
            if (dialog.open) return;
            image = null;
            drag = null;
        });

        canvas.addEventListener("pointerdown", event => {
            if (drag || event.button !== 0) return;
            drag = { id: event.pointerId, clientX: event.clientX, clientY: event.clientY };
            canvas.setPointerCapture(event.pointerId);
        });
        canvas.addEventListener("pointermove", event => {
            if (!drag || drag.id !== event.pointerId) return;
            const factor = size / canvas.getBoundingClientRect().width;
            x += (event.clientX - drag.clientX) * factor;
            y += (event.clientY - drag.clientY) * factor;
            drag.clientX = event.clientX;
            drag.clientY = event.clientY;
            draw();
        });
        for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
            canvas.addEventListener(type, event => {
                if (drag?.id === event.pointerId) drag = null;
            });
        }
        canvas.addEventListener("keydown", event => {
            const delta = { ArrowLeft: [-16, 0], ArrowRight: [16, 0],
                ArrowUp: [0, -16], ArrowDown: [0, 16] }[event.key];
            if (!delta) return;
            event.preventDefault();
            x += delta[0]; y += delta[1]; draw();
        });


        for(const id of ["photo-file","photo-camera"]){
            find(id+"-button").addEventListener("click",()=>find(id).click());
        }
        if(photo && jpegBytes(photo,Math.ceil(MAX_PHOTO_BYTES/3)*4)){
            preview.src=photo;preview.hidden=false;find("photo-placeholder").hidden=true;
        }
        return cropped;
    }

    const photoLabels=activeProfileLabels;
    async function sendKinPhoto(id,photo){
        const saved=await profileRequest("/api/relatives/photo/save",{person_id:id,photo});
        if(saved.has_photo!==true)throw Error("unconfirmed");
        return saved.cleanup_pending ? 20 : 16;
    }

    function initRelativeForm(form, scope) {
        const labels = relativeLabels();
        const fields = {
            surname: form.querySelector("#surname"),
            first_name: form.querySelector("#first-name"),
            patronymic: form.querySelector("#patronymic"),
            gender: form.querySelector("#gender"),
            birth_date: form.querySelector('input[type="date"]'),
            relationship_type: form.querySelector("#relationship-type"),
            status: form.querySelector("#person-status"),
            death_date: form.querySelector('#death-fields input[type="date"]')
        };
        const custom = form.querySelector("#relationship-custom");
        const customBox = form.querySelector("#custom-relationship");
        const deathBox = form.querySelector("#death-fields");
        const save = form.querySelector('button[type="submit"]');
        if (!save || !custom || !customBox || !deathBox ||
            Object.values(fields).some(x => !x)) return null;

        const crop=form.querySelector("#photo-cropped");
        const photoLabel=form.querySelector(".photo-preview")?.previousElementSibling;
        if(photoLabel){photoLabel.textContent=photoLabels()[13];photoLabel.setAttribute("data-no-translate","");}
        const telephone=form.querySelector('input[type="tel"]');
        for(const el of [telephone?.previousElementSibling,telephone,telephone?.nextElementSibling]){
            if(el)el.style.display="none";
        }
        if (telephone) { telephone.value = ""; telephone.disabled = true; }

        // Family = close relations; the other page includes extended and
        // custom relations. Remove only options for the other list.
        for (const option of Array.from(fields.relationship_type.options)) {
            if (!option.value) continue;
            if (option.value === "custom") {
                if (scope === "family") option.remove();
                continue;
            }
            const code = RELATIVE_CODES[option.value];
            if (!code || !scopeMatches(code, scope)) option.remove();
            else option.value = code;
        }
        fields.relationship_type.value = "";
        custom.maxLength = 73;
        for (const key of ["surname", "first_name", "patronymic"]) {
            fields[key].maxLength = 100;
            fields[key].autocomplete = "off";
            fields[key].removeAttribute("placeholder");
        }
        const today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
        fields.birth_date.max = fields.death_date.max = today;

        const hint = node("p", photoLabels()[0]);
        hint.setAttribute("data-no-translate", "");
        Object.assign(hint.style, { padding: "10px 12px", borderRadius: "9px",
            color: "#805622", backgroundColor: "#fff0dd", fontSize: "14px" });
        form.prepend(hint);
        const status = node("p");
        status.id = "oila-relative-form-status";
        status.setAttribute("data-no-translate", "");
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        save.insertAdjacentElement("afterend", status);
        const back = navButton(labels.back, scope === "family" ? "family" : "relatives");
        back.hidden = true;
        status.insertAdjacentElement("afterend", back);

        let busy = false, finished = false, pendingKey = null, authWaiting = false;
        function message(text, tone = "neutral") {
            if (status.textContent !== text) status.textContent = text;
            status.style.color = tone === "success" ? "#227345" : tone === "error" ? "#a23b24" : "#526e83";
        }
        function disable(disabled) {
            for (const input of Object.values(fields)) input.disabled = disabled;
            const isCustom = fields.relationship_type.value === "custom";
            customBox.hidden = !isCustom;
            custom.required = isCustom;
            custom.disabled = disabled || !isCustom;
            const deceased = fields.status.value === "deceased";
            deathBox.hidden = !deceased;
            fields.death_date.disabled = disabled || !deceased;
            for(const btn of form.querySelectorAll(".photo-buttons button"))btn.disabled=disabled;
            save.disabled = disabled;
        }
        function sync() {
            const trusted = state === 2 && !!verifiedGroup;
            if (hint.hidden === trusted) hint.hidden = !trusted;
            if (trusted && hint.textContent!==photoLabels()[0]) hint.textContent=photoLabels()[0];
            disable(!trusted || busy || finished);
            if (!trusted) {
                authWaiting = true;
                message(state === 1 ? labels.loading : labels.group);
            } else if (authWaiting) {
                authWaiting = false;
                message("");
            }
        }
        fields.relationship_type.addEventListener("change", () => {
            const type = fields.relationship_type.value;
            if (MALE_TYPES.has(type)) fields.gender.value = "male";
            if (FEMALE_TYPES.has(type)) fields.gender.value = "female";
            sync();
        });
        fields.status.addEventListener("change", () => {
            if (fields.status.value !== "deceased") fields.death_date.value = "";
            sync();
        });
        form.addEventListener("submit", async event => {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (busy || finished || !form.isConnected || state !== 2 || !verifiedGroup) return;
            const relative = {};
            for (const key of ["surname", "first_name", "patronymic", "gender", "birth_date", "status"]) {
                relative[key] = fields[key].value.normalize("NFC").trim();
            }
            relative.patronymic = relative.patronymic || null;
            relative.relationship_type = normalizedRelation(fields.relationship_type.value, custom.value);
            relative.death_date = relative.status === "deceased" ? fields.death_date.value || null : null;
            if (!relativeTestName(relative.surname) || !relativeTestName(relative.first_name) ||
                !relativeTestName(relative.patronymic, true)) {
                message(labels.test_name, "error"); return;
            }
            if (!relative.relationship_type || !scopeMatches(relative.relationship_type, scope) ||
                !["male", "female"].includes(relative.gender) ||
                !["alive", "deceased"].includes(relative.status) || !validRelativeDate(relative.birth_date) ||
                (relative.death_date !== null && (!validRelativeDate(relative.death_date) ||
                    relative.death_date < relative.birth_date))) {
                message(labels.invalid, "error"); return;
            }
            if ((MALE_TYPES.has(relative.relationship_type) && relative.gender !== "male") ||
                (FEMALE_TYPES.has(relative.relationship_type) && relative.gender !== "female")) {
                message(labels.gender, "error"); return;
            }

            const key = JSON.stringify(relative);
            if (pendingKey !== null && pendingKey !== key) {
                // An earlier operation might already have committed.
                // Do not silently create a new person with a changed UUID.
                message(labels.changed, "error");
                back.hidden = false;
                return;
            }
            const previouslyUnconfirmed = pendingRelativeWrites.has(key);
            if (!previouslyUnconfirmed) {
                if (pendingRelativeWrites.size >= 16) {
                    message(labels.unconfirmed, "error"); back.hidden = false; return;
                }
                try { pendingRelativeWrites.set(key, newRelativeUuid()); }
                catch { message(labels.unconfirmed, "error"); return; }
            }
            const requestId = pendingRelativeWrites.get(key);
            pendingKey = key;
            busy = true;
            sync();
            message(labels.saving);
            try {
                let photo=null;
                if(crop?.value){
                    message(photoLabels()[14]);
                    try{photo=await compressPhoto(crop.value);}
                    catch{
                        if(!previouslyUnconfirmed){pendingRelativeWrites.delete(key);pendingKey=null;}
                        message(photoLabels()[19],"error");return;
                    }
                }
                const data = await profileRequest("/api/relatives/add", { requestId, relative });
                if (data.person_id !== requestId) throw new Error("invalid_response");
                pendingRelativeWrites.delete(key);
                pendingKey = null;
                finished = true;
                let outcome=null;
                if(photo){
                    message(photoLabels()[15]);
                    try{outcome=await sendKinPhoto(requestId,photo);}
                    catch{outcome=17;}
                }
                if (form.isConnected) {
                    message(outcome ? photoLabels()[outcome] : labels.saved, outcome===17?"error":"success");
                    back.hidden = false;
                }
            } catch (error) {
                const code = error?.message;
                const definite = ["self_profile_required", "access_denied", "group_required", "invalid_request_id",
                    "invalid_relative", "invalid_relationship", "invalid_name", "invalid_profile",
                    "relationship_gender_mismatch", "test_data_only"].includes(code);
                if (definite && !previouslyUnconfirmed) {
                    pendingRelativeWrites.delete(key);
                    pendingKey = null;
                }
                if (form.isConnected) {
                    if (code === "relative_conflict") {
                        message(labels.conflict, "error"); back.hidden = false;
                        finished = true;
                    } else if (code === "self_profile_required") {
                        message(labels.self_required, "error"); back.hidden = false;
                    } else if (code === "relationship_gender_mismatch") message(labels.gender, "error");
                    else if (code === "test_data_only") message(labels.test_name, "error");
                    else if (["access_denied", "group_required"].includes(code)) message(labels.group, "error");
                    else if (definite) message(labels.invalid, "error");
                    else {
                        message(labels.unconfirmed, "error");
                        back.hidden = false;
                    }
                }
            } finally {
                busy = false;
                if (form.isConnected) sync();
            }
        }, true);
        disable(true);
        return { sync };
    }

    function phoneLink(number) {
        const link = node("a", "📞 " + number.replace(/^(....)(..)(...)(..)(..)$/, "$1 $2 $3 $4 $5"));
        link.href = "tel:" + number;
        link.dir = "ltr";
        Object.assign(link.style,{display:"inline-flex",alignItems:"center",minHeight:"48px",
            fontSize:"18px",fontWeight:"600",color:"#155d92",textDecoration:"underline"});
        return link;
    }

    const cardWords = {
        uz:["Yopiş","Qönğiroq qiliş","Surat yuklanmadi."],
        ru:["Закрыть","Позвонить","Фото не загрузилось."],
        en:["Close","Call","Photo unavailable."],
        tr:["Kapat","Ara","Fotoğraf yüklenemedi."],
        az:["Bağla","Zəng et","Şəkil yüklənmədi."],
        tg:["Пӯшидан","Занг задан","Акс бор нашуд."],
        kk:["Жабу","Қоңырау шалу","Фото жүктелмеді."]
    };
    // Only reuse the contact already rendered in this verified list, briefly.
    const editWords={
        uz:["Tahrirlaş","Özgarişlar saqlandi.","Anketani qayta oçing.","Boğlaniş sörovi kutilyapti.","Ism va familiya Sinov yoki Test bilan boşlansin. Sanalarni tekşiring."],
        ru:["Редактировать","Изменения сохранены.","Откройте анкету заново.","Сначала рассмотрите запрос на привязку.","Начните ФИО с Sinov или Test. Проверьте даты."],
        en:["Edit","Changes saved.","Reopen the profile.","A link request is pending.","Start names with Sinov or Test. Check the dates."],
        tr:["Düzenle","Kaydedildi.","Profili yeniden açın.","Bağlantı isteği bekliyor.","Adlar Sinov veya Test ile başlamalı. Tarihleri kontrol edin."],
        az:["Redaktə et","Yadda saxlanıldı.","Profili yenidən açın.","Sorğu gözləyir.","Adlar Sinov və ya Test ilə başlamalıdır. Tarixləri yoxlayın."],
        kk:["Өңдеу","Сақталды.","Профильді қайта ашыңыз.","Өтінім қаралуда.","Аты-жөнді Sinov немесе Test деп бастаңыз. Күндерді тексеріңіз."],
        tg:["Таҳрир","Сабт шуд.","Саволномаро дубора кушоед.","Дархост дар интизор аст.","Номҳоро бо Sinov ё Test оғоз кунед. Санаҳоро санҷед."]
    };
    const cardReceived = new WeakMap();
    // No disk storage. Scope requests to the exact list entry and verified group.
    let kinImages=new WeakMap();
    document.addEventListener("visibilitychange",()=>{
        if(document.hidden)kinImages=new WeakMap();
    });
    function requestKinCard(entry,scope){
        const group=verifiedGroup;
        const cached=kinImages.get(entry);
        if(cached?.group===group && cached?.pending)return cached.pending;
        const item={group,photo:cached?.group===group?cached.photo:null,at:cached?.at};
        kinImages.set(entry,item);
        item.pending=profileRequest("/api/relatives/card",{person_id:entry.person_id}).then(data=>{
            if(group!==verifiedGroup || state!==2 || data.person?.person_id!==entry.person_id ||
                !relativeEntryValid(data.person,scope))throw Error("invalid_card");
            const bytes=jpegBytes(data.photo,Math.ceil(MAX_PHOTO_BYTES/3)*4);
            item.photo=bytes && bytes<=MAX_PHOTO_BYTES ? data.photo : null;
            item.at=performance.now();
            return data;
        }).catch(error=>{
            if(kinImages.get(entry)===item)kinImages.delete(entry);
            throw error;
        }).finally(()=>{item.pending=null;});
        return item.pending;
    }
    function warmKinImages(rows,panel,scope){
        if(document.hidden || !panel.isConnected || !verifiedGroup || state!==2 ||
           navigator.connection?.saveData)return;
        for(const r of rows.filter(r=>r.has_photo===true && (r.linked || r.can_edit)).slice(0,2)){
            if(!kinImages.has(r))requestKinCard(r,scope).catch(()=>{});
        }
    }
    function openRelativeCard(panel,entry,scope,redraw) {
        if (!panel.isConnected || !verifiedGroup || state !== 2 || panel.querySelector("dialog[open]")) return;
        const group=verifiedGroup;
        const words=cardWords[document.documentElement.lang] || cardWords.uz;
        const labels=relativeLabels();
        const dialog=node("dialog");
        dialog.setAttribute("data-no-translate","");
        dialog.setAttribute("aria-labelledby","oila-card-title");
        Object.assign(dialog.style,{width:"min(390px, 92vw)",maxHeight:"88vh",overflowY:"auto",
            boxSizing:"border-box",padding:"18px",border:"0",borderRadius:"24px",margin:"auto",
            textAlign:"center",color:"#193650",background:"#fff",boxShadow:"0 12px 56px #102f5255"});
        const body=node("div");
        const close=makeButton(words[0],()=>dialog.close(),false);
        Object.assign(close.style,{width:"100%",fontSize:"18px",margin:"16px 0 0",minHeight:"50px"});
        dialog.append(body,close);
        panel.append(dialog);
        dialog.addEventListener("close",()=>dialog.remove(),{once:true});
        const active=()=>dialog.open && dialog.isConnected && state===2 && verifiedGroup===group;
        function display(r,data) {
            const avatar=node("div",(r.first_name[0]+r.surname[0]).toUpperCase());
            avatar.setAttribute("aria-hidden","true");
            Object.assign(avatar.style,{width:"min(156px,43vw)",aspectRatio:"1",margin:"4px auto 16px",
                borderRadius:"50%",overflow:"hidden",background:"#def2ed",color:"#116355",
                fontSize:"42px",fontWeight:"700",display:"grid",placeItems:"center"});
            const title=node("h2",[r.surname,r.first_name,r.patronymic].filter(Boolean).join(" "));
            title.id="oila-card-title";
            Object.assign(title.style,{fontSize:"24px",lineHeight:"1.22",overflowWrap:"anywhere",margin:"0"});
            const kin=node("p",relationLabel(r.relationship_type));
            Object.assign(kin.style,{color:"#136655",fontSize:"21px",fontWeight:"600",margin:"8px 0"});
            const date=node("p",relTranslate("Tuğilgan sana")+" · "+r.birth_date.split("-").reverse().join("."));
            Object.assign(date.style,{fontSize:"18px",margin:"12px 0"});
            body.replaceChildren(avatar,title,kin,date);
            if(r.status==="deceased") body.append(node("p","🕯 "+(r.death_date ?
                relTranslate("Vafot etgan sana")+" · "+r.death_date.split("-").reverse().join(".") : relTranslate("Vafot etgan"))));
            if (!data) return;
            if(data.photo_error || data.photo!=null) {
                const bytes=jpegBytes(data.photo,Math.ceil(MAX_PHOTO_BYTES/3)*4);
                if(bytes && bytes<=MAX_PHOTO_BYTES) {
                    const img=node("img");
                    img.alt="";
                    Object.assign(img.style,{width:"100%",height:"100%",objectFit:"cover"});
                    img.onload=()=>avatar.replaceChildren(img);
                    img.onerror=()=>avatar.after(node("p",words[2]));
                    img.src=data.photo;
                } else avatar.after(node("p",words[2]));
            }
            if(r.linked===true && r.status==="alive" && validPhone(r.phone)){
                const call=phoneLink(r.phone);
                const number=node("span",call.textContent.replace(/^📞\s*/u,""));
                Object.assign(number.style,{whiteSpace:"nowrap",fontSize:"clamp(16px,5vw,20px)",
                    fontVariantNumeric:"tabular-nums",direction:"ltr"});
                const circle=node("span");
                circle.setAttribute("aria-hidden","true");
                Object.assign(circle.style,{display:"grid",placeItems:"center",width:"56px",height:"56px",
                    flex:"0 0 56px",borderRadius:"50%",background:"#12834d"});
                const ns="http://www.w3.org/2000/svg";
                const icon=document.createElementNS(ns,"svg");
                icon.setAttribute("viewBox","0 0 24 24");
                icon.setAttribute("width","28");
                icon.setAttribute("height","28");
                const handset=document.createElementNS(ns,"path");
                handset.setAttribute("fill","#fff");
                handset.setAttribute("d","M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z");
                icon.append(handset);
                circle.append(icon);
                call.setAttribute("aria-label",words[1]+" "+number.textContent);
                call.replaceChildren(circle,number);
                Object.assign(call.style,{display:"flex",flexWrap:"wrap",gap:"12px",justifyContent:"center",
                    color:"#104e36",lineHeight:"1.35",padding:"4px 0",textDecoration:"none",marginTop:"16px"});
                body.append(call);
            }
            if(r.can_edit===true && r.linked===false){
                const edit=makeButton(editLabel[0],()=>editForm(r,data.photo));
                Object.assign(edit.style,{width:"100%",marginTop:"12px",fontSize:"18px",minHeight:"50px"});
                body.append(edit);
                if (!isProductionGroup()) {
                const t=trashLabels();
                const ask=makeButton(t[1],async()=>{
                    if(saving||!active())return;
                    if(!await confirmChange(t[1]+"?\n"+r.surname+" "+r.first_name+" · "+r.birth_date)||!active()||!ask.isConnected)return;
                    ask.disabled=true;
                    try{
                        const res=await trashCall("request",r.person_id);
                        if(!res.done)throw Error();
                        entry.removalRequested=true;
                        if(active()&&!editing)ask.replaceWith(node("p",t[2]));
                    }catch(e){
                        ask.disabled=false;
                        if(active()&&!editing)ask.textContent=["dependent","unavailable","changed"].includes(e.message)?t[9]:labels.retry;
                    }
                },false);
                Object.assign(ask.style,{width:"100%",marginTop:"12px",color:"#9a3727",background:"#fff1eb"});
                body.append(entry.removalRequested?node("p",t[2]):ask);
                }
            }
        }
        const editLabel=(editWords[document.documentElement.lang] || editWords.uz).slice();
        if(isProductionGroup())editLabel[4]=relativeLabels().invalid;
        let saving=false, editing=false, updatePreview=null;
        dialog.addEventListener("cancel",event=>{if(saving)event.preventDefault();});
        function editForm(r,oldPhoto){
            editing=true;
            r={...r};
            const form=node("form"), fields={}, before={};
            form.style.textAlign="left";
            const title=node("h2",editLabel[0]+" · "+relationLabel(r.relationship_type));
            title.id="oila-card-title";
            const crop=setupKinEditor(form,oldPhoto);
            updatePreview=photo=>{
                const bytes=jpegBytes(photo,Math.ceil(MAX_PHOTO_BYTES/3)*4);
                if(!bytes || bytes>MAX_PHOTO_BYTES || crop.value || saving || !form.isConnected)return;
                oldPhoto=photo;
                const preview=form.querySelector("#photo-preview");
                preview.src=photo;
                preview.hidden=false;
                form.querySelector("#photo-placeholder").hidden=true;
            };
            const keys={surname:"Familiya",first_name:"Ism",patronymic:"Otasining ismi",birth_date:"Tuğilgan sana"};
            if(r.status==="deceased") keys.death_date="Vafot etgan sana";
            for(const [key,text] of Object.entries(keys)){
                const label=node("label",relTranslate(text));
                Object.assign(label.style,{display:"block",fontSize:"17px",margin:"10px 0"});
                const field=node("input");
                field.type=key.endsWith("_date")?"date":"text";
                field.name=key;
                field.required=key!=="patronymic" && key!=="death_date";
                if(field.type==="date") field.max=new Date(Date.now()+18000000).toISOString().slice(0,10);
                else field.maxLength=100;
                field.value=r[key]??"";
                before[key]=r[key];
                fields[key]=field;
                Object.assign(field.style,{display:"block",width:"100%",boxSizing:"border-box",fontSize:"17px",
                    minWidth:"0",minHeight:"46px",marginTop:"4px",borderRadius:"10px",border:"1px solid #abbecd",padding:"8px"});
                label.append(field);
                form.append(label);
            }
            const msg=node("p");
            msg.setAttribute("role","status");
            msg.style.color="#a23b24";
            const save=node("button",relTranslate("Saqlaş"),"primary-button");
            save.type="submit";
            Object.assign(save.style,{width:"100%",fontSize:"18px",minHeight:"50px"});
            form.append(msg,save);
            body.replaceChildren(title,form);
            dialog.scrollTop=0;
            close.textContent=relTranslate("Bekor qiliş");
            form.addEventListener("submit",async e=>{
                e.preventDefault();
                e.stopPropagation();
                if(saving || !active())return;
                const changes=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim().normalize("NFC")||null]));
                if(!relativeTestName(changes.first_name)||!relativeTestName(changes.surname)||
                    !relativeTestName(changes.patronymic,true)||!validRelativeDate(changes.birth_date)||
                    (changes.death_date && (!validRelativeDate(changes.death_date)||changes.death_date<changes.birth_date))){
                    msg.textContent=editLabel[4];return;
                }
                saving=true;
                save.disabled=close.disabled=true;
                for(const btn of form.querySelectorAll(".photo-buttons button"))btn.disabled=true;
                for(const f of Object.values(fields)) f.disabled=true;
                msg.textContent=labels.loading;
                try{
                    let photo=null;
                    if(crop.value){
                        msg.textContent=photoLabels()[14];
                        try{photo=await compressPhoto(crop.value);}
                        catch{msg.textContent=photoLabels()[19];return;}
                    }
                    const data=await profileRequest("/api/relatives/edit",{person_id:r.person_id,before,changes});
                    if(data.person?.person_id!==r.person_id || data.person.linked!==false ||
                       !relativeEntryValid(data.person,scope))throw Error();
                    if(!active())return;
                    Object.assign(entry,data.person);
                    redraw();
                    kinImages.delete(entry);
                    cardReceived.set(entry,performance.now());
                    let outcome=null;
                    data.photo=oldPhoto;
                    if(photo){
                        msg.textContent=photoLabels()[15];
                        try{outcome=await sendKinPhoto(r.person_id,photo);data.photo=photo;entry.has_photo=true;}
                        catch{outcome=17;}
                    }
                    if(!active())return;
                    close.textContent=words[0];
                    display(data.person,data);
                    if(data.photo && outcome!==17)kinImages.set(entry,{group,photo:data.photo,at:performance.now()});
                    const done=node("p",outcome?photoLabels()[outcome]:"✅ "+editLabel[1]);
                    done.setAttribute("role","status");
                    body.append(done);
                    dialog.scrollTop=0;
                }catch(error){
                    const code=error.message;
                    msg.textContent=code==="claim_pending"?editLabel[3]:
                        ["invalid_relative","invalid_name","test_data_only","invalid_profile"].includes(code)?
                        editLabel[4]:editLabel[2];
                    if(["access_denied","profile_conflict","claim_pending"].includes(code))save.hidden=true;
                }finally{
                    saving=false;
                    save.disabled=close.disabled=false;
                    for(const btn of form.querySelectorAll(".photo-buttons button"))btn.disabled=false;
                    for(const f of Object.values(fields)) f.disabled=false;
                }
            });
        }
        async function load(){
            const fresh=performance.now()-(cardReceived.get(entry) ?? -Infinity)<30000;
            const cached=kinImages.get(entry);
            const photo=cached?.group===group && performance.now()-cached.at<30000 ? cached.photo : null;
            // The verified list already supplies can_edit. Saving still requires fresh server checks.
            display(fresh?entry:{...entry,phone:undefined,can_edit:false},fresh||photo?{photo}:null);
            if(fresh && (photo || entry.has_photo===false) && !cached?.pending)return;
            if(!fresh && entry.phone) body.append(node("p",labels.loading));
            try{
                const data=await requestKinCard(entry,scope);
                if(!active())return;
                if(editing){
                    if(data.person?.can_edit===true && data.person.linked===false)updatePreview?.(data.photo);
                    return;
                }
                if(data.person?.person_id!==entry.person_id || !relativeEntryValid(data.person,scope)) throw Error();
                const changed=entry.phone!==data.person.phone;
                delete entry.phone;
                Object.assign(entry,data.person);
                cardReceived.set(entry,performance.now());
                if(changed) redraw?.();
                display(data.person,data);
            } catch {
                if(!active() || editing)return;
                cardReceived.delete(entry);
                if(entry.phone){delete entry.phone; redraw?.();}
                const error=node("h2",labels.unavailable);
                error.id="oila-card-title";
                body.replaceChildren(error,makeButton(labels.retry,load));
            }
        }
        load();
        dialog.showModal();
    }

    function initRelativeList(panel, add, scope) {
        const labels = relativeLabels();
        const search = panel.querySelector('input[type="search"]');
        const status = panel.querySelector("p");
        if (!search || !status) return null;
        status.setAttribute("data-no-translate", "");
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        const list = node("div");
        list.setAttribute("data-no-translate", "");
        Object.assign(list.style, { display: "grid", gap: "10px", margin: "12px 0" });
        const more = makeButton(labels.more, () => load(true), false);
        const retry = makeButton(labels.retry, () => load(false), false);
        const openSelf = navButton(labels.open_self, "profile");
        for (const control of [more, retry, openSelf]) control.hidden = true;
        for (const control of [list, more, retry, openSelf]) add.insertAdjacentElement("beforebegin", control);
        let entries = [], cursor = null, busy = false, attempted = false;
        let canAdd = false, selfRequired = false, failed = false;

        function setText(text, error = false) {
            if (status.textContent !== text) status.textContent = text;
            status.style.color = error ? "#a23b24" : "";
        }
        function dateLabel(value) {
            return value.split("-").reverse().join(".");
        }
        function draw() {
            const needle = search.value.normalize("NFC").trim().toLocaleLowerCase();
            list.replaceChildren();
            const visible = entries.filter(r => {
                const value = [r.surname, r.first_name, r.patronymic, relationLabel(r.relationship_type),
                    r.birth_date].filter(Boolean).join(" ").normalize("NFC").toLocaleLowerCase();
                return !needle || value.includes(needle);
            });
            for (const r of visible) {
                const card = node("div");
                Object.assign(card.style, { padding: "12px", borderRadius: "10px",
                    background: "var(--background, #edf5fa)", border: "1px solid #dce8f0" });
                const name = node("strong", [r.surname, r.first_name, r.patronymic].filter(Boolean).join(" "));
                name.style.overflowWrap = "anywhere";
                const relationship = node("p", relationLabel(r.relationship_type));
                relationship.style.margin = "6px 0";
                const date = node("p", relTranslate("Tuğilgan sana") + ": " + dateLabel(r.birth_date));
                Object.assign(date.style, { margin: "6px 0 0", fontSize: "14px" });
                const open = makeButton("",()=>openRelativeCard(panel,r,scope,draw),false);
                open.className="oila-card-open";
                open.setAttribute("aria-haspopup","dialog");
                Object.assign(open.style,{display:"grid",gridTemplateColumns:"1fr auto",alignItems:"center",
                    width:"100%",textAlign:"left",border:"none",padding:"4px",margin:"0",gap:"10px",
                    background:"transparent",fontSize:"18px",color:"#193650",lineHeight:"1.35"});
                const info=node("span");
                info.style.minWidth="0";
                const arrow=node("span","›");
                arrow.setAttribute("aria-hidden","true");
                Object.assign(arrow.style,{fontSize:"34px",color:"#246c98"});
                info.append(name,relationship,date);
                open.append(info,arrow);
                card.append(open);
                if (r.linked === true && r.status === "alive" && typeof r.phone === "string" &&
                    validPhone(r.phone)) card.append(phoneLink(r.phone));
                if (r.status === "deceased") {
                    const death = node("p", "🕯 " + (r.death_date ?
                        relTranslate("Vafot etgan sana") + ": " + dateLabel(r.death_date) :
                        relTranslate("Vafot etgan")));
                    Object.assign(death.style, { margin: "6px 0 0", fontSize: "14px" });
                    info.append(death);
                }
                card.addEventListener("click",event=>{
                    if (!event.target.closest("a,button")) open.click();
                });
                list.append(card);
            }
            setText(busy ? labels.loading : failed ? labels.unavailable : selfRequired ? labels.self_required :
                !canAdd ? labels.no_add : entries.length === 0 ? labels.empty :
                    visible.length === 0 ? labels.no_match : "", failed);
            add.disabled = busy || !canAdd || failed;
            more.hidden = cursor === null || failed;
            more.disabled = busy;
            retry.hidden = !failed;
            retry.disabled = busy;
            openSelf.hidden = !selfRequired;
            search.disabled = busy || selfRequired || !attempted;
        }
        async function load(append) {
            if (busy || !panel.isConnected || state !== 2 || !verifiedGroup) return;
            if (append && cursor === null) return;
            attempted = true;
            busy = true;
            failed = false;
            draw();
            try {
                const first=append ? null : await firstKinPage(scope);
                const data=first ? first.data : await profileRequest("/api/relatives/list",{scope,cursor});
                if (!Array.isArray(data.relatives) || data.relatives.length > 12 ||
                    !data.relatives.every(r => relativeEntryValid(r, scope)) ||
                    typeof data.self_required !== "boolean" || typeof data.can_add !== "boolean" ||
                    (data.nextCursor !== null && (typeof data.nextCursor !== "string" || !UUID_RELATIVE.test(data.nextCursor))) ||
                    (append && data.nextCursor === cursor && cursor !== null)) throw new Error("invalid_result");
                if (!panel.isConnected || state !== 2 || !verifiedGroup) return;
                if (!append) entries = [];
                const seen = new Set(entries.map(r => r.person_id));
                for (const r of data.relatives) if (!seen.has(r.person_id)) {
                    cardReceived.set(r,first?.received ?? performance.now()); seen.add(r.person_id); entries.push(r);
                }
                if(!append) setTimeout(()=>warmKinImages(data.relatives,panel,scope),0);
                cursor = data.nextCursor;
                selfRequired = data.self_required;
                canAdd = data.can_add && !selfRequired;
            } catch {
                if (panel.isConnected) failed = true;
            } finally {
                busy = false;
                if (panel.isConnected && state === 2 && verifiedGroup) draw();
            }
        }
        search.addEventListener("input", draw);
        add.disabled = true;
        search.disabled = true;
        return { sync() {
            if (state !== 2 || !verifiedGroup) {
                add.disabled = true;
                search.disabled = true;
                more.hidden = retry.hidden = openSelf.hidden = true;
                panel.querySelector("dialog[open]")?.close();
                // Clear results if the app no longer has a verified group.
                if (entries.length || list.childNodes.length) list.replaceChildren();
                entries = []; canAdd = false; cursor = null; selfRequired = false; attempted = false;
                setText(state === 1 ? labels.loading : labels.group);
                return;
            }
            if (!attempted && !busy) load(false);
        } };
    }

    function renderRelatives() {
        const content = document.getElementById("content");
        if (!content) return;
        const form = content.querySelector("#person-form");
        if (form?.querySelector("#relationship-type")) {
            const back = content.querySelector('button.back-button[data-page="family"], button.back-button[data-page="relatives"]');
            const scope = back?.getAttribute("data-page") === "family" ? "family" : "extended";
            let ui = relativeForms.get(form);
            if (!ui) {
                ui = initRelativeForm(form, scope);
                if (ui) relativeForms.set(form, ui);
            }
            ui?.sync();
            return;
        }
        const add = content.querySelector('button[data-page="add-family"], button[data-page="add-relative"]');
        const panel = add?.closest(".panel");
        if (!panel) return;
        const scope = add.getAttribute("data-page") === "add-family" ? "family" : "extended";
        let ui = relativeLists.get(panel);
        if (!ui) {
            ui = initRelativeList(panel, add, scope);
            if (ui) relativeLists.set(panel, ui);
        }
        ui?.sync();
    }

    const claimLabels = {
        uz:"Bu menman|Faqat sinov anketalari. Familiya, ism va tuğilgan sanani anketadagidek kiriting.|Qidiriş|Mos anketa topilmadi.|Bir neçta anketa topildi. Administratorga murojaat qiling.|Sörov yuboriş|Sörov kutilyapti. Yangi anketa yaratmang.|Sörovni bekor qiliş|Anketa boğlandi. Uni Men bölimida oçing.|Sörov rad etildi.|Sörov bekor qilindi.|Sizda anketa bor. Anketalar avtomatik birlaştirilmaydi.|Tasdiqlaş|Rad etiş|Telegram akkaunti kimga tegişli ekanini alohida tekşiring. Ismning özi yetarli emas.|Davom etiş|Ortga|Tekşirib bölmadi. Holatni yangilang.|Yangilaş|Sörovlar yöq.|Anketa yoki a’zo mavjud emas.|Sizning sörovingizni boşqa administrator tekşiradi.",
        ru:"Это я|Только тестовые анкеты. Введи фамилию, имя и дату рождения точно как в анкете.|Найти|Совпадений нет.|Найдено несколько анкет. Обратись к администратору.|Отправить запрос|Запрос на рассмотрении. Пока не создавай новую анкету.|Отменить запрос|Анкета привязана. Открой её в разделе «Я».|Запрос отклонён.|Запрос отменён.|У тебя уже есть анкета. Автоматического объединения нет.|Подтвердить|Отклонить|Проверь отдельно, кому принадлежит аккаунт Telegram. Одного совпадения имени недостаточно.|Продолжить|Назад|Не удалось подтвердить результат. Обнови статус.|Обновить|Нет запросов.|Анкета или участник недоступны.|Твой запрос должен рассмотреть другой администратор.",
        en:"This is me|Test profiles only. Enter the exact surname, first name and date of birth.|Find|No match.|Multiple matches. Contact an administrator.|Send request|Pending review. Do not create another profile.|Cancel request|Profile linked. Open it in Me.|Request declined.|Request cancelled.|You already have a profile. Profiles cannot be merged automatically.|Approve|Decline|Verify the Telegram account holder separately. A matching name is insufficient.|Continue|Back|Result unconfirmed. Refresh the status.|Refresh|No requests.|Profile or member unavailable.|Another administrator must review your request.",
        tr:"Bu benim|Yalnızca test profilleri. Soyadı, adı ve doğum tarihini aynen girin.|Ara|Eşleşme yok.|Birden fazla sonuç var. Yöneticiye başvurun.|İstek gönder|Beklemede. Yeni profil oluşturmayın.|İsteği iptal et|Profil bağlandı. Ben bölümünü açın.|İstek reddedildi.|İstek iptal edildi.|Profiliniz var. Otomatik birleştirme yapılmaz.|Onayla|Reddet|Telegram hesabının sahibini ayrıca doğrulayın. İsim tek başına yeterli değildir.|Devam et|Geri|Sonuç doğrulanamadı. Durumu yenileyin.|Yenile|İstek yok.|Profil veya üye bulunamadı.|İsteğinizi başka bir yönetici incelemeli.",
        kk:"Бұл менмін|Тек сынақ сауалнамалары. Тегін, атын және туған күнін дәл енгізіңіз.|Іздеу|Табылмады.|Бірнеше нәтиже бар. Әкімшіге жүгініңіз.|Сұрау жіберу|Қаралуда. Жаңа сауалнама жасамаңыз.|Сұрауды қайтару|Сауалнама байланыстырылды. Мен бөлімін ашыңыз.|Сұрау қабылданбады.|Сұрау қайтарылды.|Сауалнамаңыз бар. Автоматты біріктіру жоқ.|Растау|Қабылдамау|Telegram аккаунтының иесін бөлек тексеріңіз. Атының сәйкес келуі жеткіліксіз.|Жалғастыру|Артқа|Нәтиже расталмады. Күйін жаңартыңыз.|Жаңарту|Сұрау жоқ.|Сауалнама немесе қатысушы қолжетімсіз.|Сұрауыңызды басқа әкімші қарауы керек.",
        az:"Bu mənəm|Yalnız sınaq anketləri. Soyadı, adı və doğum tarixini dəqiq daxil edin.|Axtar|Tapılmadı.|Bir neçə nəticə var. İnzibatçıya müraciət edin.|Sorğu göndər|Gözləmədədir. Yeni anket yaratmayın.|Sorğunu ləğv et|Anket bağlandı. Mən bölməsini açın.|Sorğu rədd edildi.|Sorğu ləğv edildi.|Anketiniz var. Avtomatik birləşdirmə yoxdur.|Təsdiqlə|Rədd et|Telegram hesabının sahibini ayrıca yoxlayın. Təkcə ad kifayət deyil.|Davam et|Geri|Nəticə təsdiqlənmədi. Statusu yeniləyin.|Yenilə|Sorğu yoxdur.|Anket və ya üzv əlçatan deyil.|Sorğunuzu başqa inzibatçı yoxlamalıdır.",
        tg:"Ин манам|Танҳо саволномаҳои санҷишӣ. Насаб, ном ва санаи таваллудро айнан ворид кунед.|Ҷустуҷӯ|Ёфт нашуд.|Чанд натиҷа ёфт шуд. Ба маъмур муроҷиат кунед.|Фиристодани дархост|Дар ҳоли баррасӣ. Саволномаи нав насозед.|Бекор кардани дархост|Саволнома пайваст шуд. Бахши Манро кушоед.|Дархост рад шуд.|Дархост бекор шуд.|Шумо саволнома доред. Якҷоякунии худкор нест.|Тасдиқ|Рад кардан|Соҳиби ҳисоби Telegram-ро алоҳида санҷед. Танҳо ном кофӣ нест.|Идома|Бозгашт|Натиҷа тасдиқ нашуд. Ҳолатро нав кунед.|Нав кардан|Дархост нест.|Саволнома ё узв дастрас нест.|Дархости шуморо маъмури дигар бояд баррасӣ кунад."
    };
    const claimScreens = new WeakMap();
    const recoveryLabels={
        uz:["Eski akkauntga kira olmayman","Eski akkaunt muzlatilgan bölişi kerak. Guruh egasiga tiklaş sörovini yuborasizmi?","Anketani tiklaş","Şaxsini boşqa yöl bilan tekşiring. Eski akkaunt yopiq qoladi. Telefon raqami öçiriladi. Anketa, surat va qarindoşlar yangi akkauntga ötadi.","Şaxsini tekşirdim. Ötkaziş","24 soat içida tasdiqlaş kerak. Muddat ötsa, sörovni bekor qilib qayta yuboring."],
        ru:["Нет доступа к старому аккаунту","Старый аккаунт должен быть заморожен. Отправить владельцу запрос на восстановление?","Восстановление анкеты","Проверь личность другим способом. Старый аккаунт останется заблокирован, номер в анкете будет очищен. Анкета, фото и связи перейдут новому аккаунту.","Личность проверена. Перенести","На подтверждение есть 24 часа. После этого отмени запрос и подай новый."],
        en:["Lost access to my old account","The old account must be frozen. Send a recovery request to the group owner?","Profile recovery","Verify identity separately. The old account stays blocked. The phone number is cleared. The profile, photo and relationships move to the new account.","Identity verified. Transfer","Approval expires in 24 hours. Cancel and resubmit after expiry."],
        tr:["Eski hesabıma erişemiyorum","Eski hesap dondurulmuş olmalı. Grup sahibine istek gönderilsin mi?","Profil kurtarma","Kimliği başka yoldan doğrulayın. Eski hesap kapalı kalır. Numara silinir. Profil, fotoğraf ve ilişkiler aktarılır.","Kimliği doğruladım. Aktar","24 saat içinde onaylanmazsa iptal edip yeniden gönderin."],
        az:["Köhnə hesabıma girə bilmirəm","Köhnə hesab dondurulmalıdır. Qrup sahibinə sorğu göndərilsin?","Profilin bərpası","Şəxsiyyəti ayrıca yoxlayın. Köhnə hesab bağlı qalır. Nömrə silinir. Profil, şəkil və əlaqələr köçürülür.","Şəxsiyyəti yoxladım. Köçür","24 saat keçdikdən sonra sorğunu ləğv edib yenidən göndərin."],
        kk:["Ескі аккаунтыма кіре алмаймын","Ескі аккаунт бұғатталуы керек. Топ иесіне сұрау жіберілсін бе?","Профильді қалпына келтіру","Жеке басын басқа жолмен тексеріңіз. Ескі аккаунт бұғаттаулы қалады. Нөмір өшіріледі. Профиль, сурет және байланыстар көшіріледі.","Тексердім. Көшіру","24 сағат өтсе, сұрауды тоқтатып қайта жіберіңіз."],
        tg:["Ба ҳисоби пешина даромада наметавонам","Ҳисоби пешина бояд баста бошад. Ба соҳиби гурӯҳ дархост фиристем?","Барқарор кардани профил","Шахсиятро алоҳида санҷед. Ҳисоби пешина баста мемонад. Рақам пок мешавад. Профил, акс ва робитаҳо мегузаранд.","Шахсиятро санҷидам. Интиқол","Баъди 24 соат дархостро бекор карда аз нав фиристед."]
    };
    function initClaims(mine, review) {
        const rec=recoveryLabels[document.documentElement.lang]||recoveryLabels.uz;
        const t=(claimLabels[document.documentElement.lang] || claimLabels.uz).split("|");
        const labels=relativeLabels();
        const heading=mine.querySelector("h2").textContent;
        const status=node("p"), area=node("div"), queue=node("div");
        status.setAttribute("role","status");
        for (const panel of [mine,review]) panel.setAttribute("data-no-translate","");
        review.replaceChildren(node("h2",heading),queue);
        review.hidden=true;
        let busy=false,started=false;
        const ready=()=>mine.isConnected && state===2 && !!verifiedGroup;
        const api=(method,data)=>profileRequest("/api/claims/"+method,data);
        const refresh=makeButton(t[18],()=>run(load),false);
        mine.replaceChildren(node("h2",t[0]),refresh,status,area);
        function button(text,action,primary=true){
            const b=makeButton(text,()=>run(action),primary);
            b.style.margin="6px 8px 6px 0";
            return b;
        }
        async function run(task){
            if(busy || !ready()) return;
            busy=true;
            mine.inert=review.inert=true;
            status.textContent=labels.loading;
            try {
                const message=await task();
                if(ready()) status.textContent=message || "";
            } catch(e){
                if(ready()){
                    status.textContent=({claim_self_profile_exists:t[11],claim_ambiguous:t[4],
                        invalid_name:labels.test_name,test_data_only:labels.test_name,invalid_date:labels.invalid,
                        claim_target_unavailable:t[20],claim_requester_inactive:t[20],pending_claim_exists:t[6],
                        access_denied:labels.group})[e.message] || t[17];
                    if(task!==search && task!==recover){area.replaceChildren();queue.replaceChildren();review.hidden=true;}
                }
            } finally { busy=false; mine.inert=review.inert=false; }
        }
        const inputs=[];
        function showSearch(){
            inputs.length=0;
            area.append(node("p",isProductionGroup()?liveLabels()[5]:t[1]));
            for(const [i,name] of ["Familiya","Ism","Tuğilgan sana"].entries()){
                const label=node("label",relTranslate(name));
                const field=node("input");
                field.type=i===2?"date":"text";
                field.autocomplete="off";field.required=true;
                if(i!==2) field.maxLength=100;
                inputs.push(field);label.append(field);area.append(label);
            }
            area.append(button(t[2],search));
            if(!isProductionGroup() && verifiedGroup?.role!=="owner")area.append(button(rec[0],recover,false));
        }
        async function recover(){
            const [surname,first_name,birth_date]=inputs.map(x=>x.value.trim().normalize("NFC"));
            if(!relativeTestName(surname)||!relativeTestName(first_name))return labels.test_name;
            if(!validRelativeDate(birth_date))return labels.invalid;
            if(!await confirmChange(rec[1]) || !ready())return;
            const result=await api("recover",{surname,first_name,birth_date});
            if(result.status!=="pending")throw Error();
            return load();
        }
        async function search(){
            const [surname,first_name,birth_date]=inputs.map(x=>x.value.trim().normalize("NFC"));
            if(!relativeTestName(surname)||!relativeTestName(first_name))return labels.test_name;
            if(!validRelativeDate(birth_date))return labels.invalid;
            const {targetId}=await api("search",{surname,first_name,birth_date});
            if(!ready() || targetId===null)return t[3];
            if(!UUID_RELATIVE.test(targetId))throw Error();
            area.replaceChildren(node("strong",surname+" "+first_name),node("p",birth_date),
                button(t[5],async()=>{
                    const result=await api("submit",{targetId});
                    if(!["pending","approved"].includes(result.status))throw Error();
                    return load();
                }),button(t[16],load,false));
        }
        function decide(id,decision,recovery=null){
            return async()=>{
                const result=await api("decide",{requestId:id,decision,...(recovery?
                    {confirmRecovery:true,oldId:recovery.recoveryFrom,newId:recovery.requesterId}:{})});
                if(result.requestId!==id || result.status!==decision)throw Error();
                return load();
            };
        }
        async function page(cursor=null){
            const data=await api("review",{cursor});
            if(!ready())return;
            if(!Array.isArray(data.claims)||data.claims.length>8 ||
                (data.nextCursor!==null && !UUID_RELATIVE.test(data.nextCursor)))throw Error();
            if(!cursor)queue.replaceChildren();
            if(!cursor && !data.claims.length)queue.append(node("p",t[19]));
            for(const r of data.claims){
                if(!UUID_RELATIVE.test(r.requestId)||!Number.isSafeInteger(r.requesterId))throw Error();
                const card=node("div"),controls=node("div");
                Object.assign(card.style,{borderTop:"1px solid #cbd9e2",padding:"12px 0",overflowWrap:"anywhere"});
                const name=node("bdi",String(r.requesterName||"").replace(/[\p{Cc}\p{Cf}]/gu,""));
                const account=node("p","Telegram ID "+r.requesterId);
                const target=r.target ? [r.target.surname,r.target.first_name,r.target.birth_date].join(" ") : t[20];
                const restoring=Number.isSafeInteger(r.recoveryFrom) && r.recoveryFrom>0;
                if(restoring){
                    if(verifiedGroup.role!=="owner")throw Error();
                    card.append(node("h3","🔐 "+rec[2]),node("p","Telegram ID "+r.recoveryFrom+" → "+r.requesterId),node("p",rec[5]));
                }
                card.append(node("strong",target),account,name,controls);
                function choices(){
                    controls.replaceChildren();
                    if(r.own){controls.append(node("p",t[21]));return;}
                    if(r.canApprove && r.target)controls.append(button(t[12],()=>{
                        controls.replaceChildren(node("p",restoring?rec[3]:t[14]),
                            button(restoring?rec[4]:t[15],decide(r.requestId,"approved",restoring?r:null)),
                            button(t[16],choices,false));
                    }));
                    else if(r.target)controls.append(node("p",t[20]));
                    controls.append(button(t[13],decide(r.requestId,"rejected"),false));
                }
                choices();queue.append(card);
            }
            if(data.nextCursor){
                const more=button(labels.more,()=>{more.remove();return page(data.nextCursor);},false);
                queue.append(more);
            }
        }
        async function load(){
            area.replaceChildren();queue.replaceChildren();review.hidden=true;
            const data=await api("mine");
            if(!ready())return;
            const claim=data.claim;
            if(claim){
                const index={pending:6,approved:8,rejected:9,cancelled:10}[claim.status];
                if(!index || !UUID_RELATIVE.test(claim.requestId))throw Error();
                area.append(node("p",t[index]));
                if(claim.status==="pending" && claim.recovery)area.append(node("p",rec[5]));
                if(claim.status==="pending")area.append(button(t[7],decide(claim.requestId,"cancelled"),false));
                if(claim.status==="approved")area.append(navButton(labels.open_self,"profile"));
            }
            if(!claim || ["rejected","cancelled"].includes(claim.status)){
                const own=await profileRequest("/api/profile/get",{includePhone:false,includePhoto:false});
                if(!ready())return;
                if(own.profile===null)showSearch();
                else area.append(node("p",t[11]));
            }
            if(data.canReview===true){
                review.hidden=false;
                try{await page();}catch{queue.replaceChildren(node("p",t[17]));}
            }
        }
        return {sync(){
            if(!ready()){
                started=false;review.hidden=true;
                if(area.childNodes.length)area.replaceChildren();
                if(queue.childNodes.length)queue.replaceChildren();
                const text=state===1?labels.loading:labels.group;
                if(status.textContent!==text)status.textContent=text;
            } else if(!started&&!busy){started=true;run(load);}
        }};
    }
    function renderClaims(){
        const main=document.getElementById("content");
        if(!main?.querySelector(':scope > button.back-button[data-page="profile"]'))return;
        const panels=main.querySelectorAll(":scope > .panel");
        if(panels.length!==2 || !panels[0].querySelector("h2") || !panels[1].querySelector("h2"))return;
        let ui=claimScreens.get(panels[0]);
        if(!ui){ui=initClaims(panels[0],panels[1]);claimScreens.set(panels[0],ui);}
        ui.sync();
    }

    // Links between two existing registered profiles. No background polling.
    const kinPanelText={
        uz:"🔗 Qarindoşlik boğlanişlari|Yangi boğlaniş|Sörovlar|Tasdiqlangan|Guruhdagi a’zoni tanlang. Yangi anketa yaratilmaydi.|Bu inson sizga kim böladi?|Sörov yuboriş|Sizga sörov yubordi|Sörovda siz|Siz uni kim deb bilasiz?|Tasdiqlaş|Rad etiş|Javob kutilyapti|Bekor qiliş|Hozirça yozuvlar yöq.|Yangilaş|Yuklanmoqda…|Sörov yuborildi.|Boğlaniş tasdiqlandi.|Sörov yopildi.|Avval Men bölimida anketangizni saqlang.|Amal tasdiqlanmadi. Yangilang va qayta tekşiring.|Qarindoşlik turi yoki yosh mos emas.|Boğlaniş yoki sörov mavjud. Yangilang.|Yana|Boşqa|Qarindoşlik nomini yozing|Röyxatdagi ismni qidiring|Tanlang|Oila dösti|Nabira (öğil)|Nabira (qiz)|Kuyov|Kelin|Siz unga|Bu boğlaniş daraxtga qöşilmaydi, faqat röyxatda körinadi.|Tasdiqlaysizmi?",
        ru:"🔗 Родственные связи|Новая связь|Запросы|Подтверждённые|Выберите участника группы. Новая анкета не создаётся.|Кем вам приходится этот человек?|Отправить запрос|Входящий запрос|Указал вас как|Кем вам приходится отправитель?|Подтвердить|Отклонить|Ожидает подтверждения|Отменить|Пока нет записей.|Обновить|Загрузка…|Запрос отправлен.|Связь подтверждена.|Запрос закрыт.|Сначала сохраните свою анкету в разделе «Я».|Результат не подтверждён. Обновите список и проверьте.|Вид родства, пол или возраст не совпадают.|Связь или запрос уже существует. Обновите список.|Ещё|Другое|Укажите название связи|Поиск по загруженным именам|Выберите|Друг семьи|Внук|Внучка|Зять|Невестка|Вы для него/неё|Эта связь видна в списке, но не образует ветвь дерева.|Подтвердить действие?",
        en:"🔗 Family connections|New link|Requests|Confirmed|Select a group member. No new profile is created.|How is this person related to you?|Send request|Incoming request|Listed you as|How is the sender related to you?|Confirm|Decline|Awaiting confirmation|Cancel request|No records yet.|Refresh|Loading…|Request sent.|Connection confirmed.|Request closed.|Save your profile in Me first.|Result unconfirmed. Refresh and check.|Relationship, gender or age does not match.|A link or request already exists. Refresh.|More|Other|Enter relationship|Search loaded names|Choose|Family friend|Grandson|Granddaughter|Son-in-law|Daughter-in-law|You are their|This link appears in the list but does not create a tree branch.|Confirm this action?",
        tr:"🔗 Akrabalık bağlantıları|Yeni bağlantı|İstekler|Onaylananlar|Grup üyesini seçin. Yeni profil oluşturulmaz.|Bu kişi sizin neyiniz?|İstek gönder|Gelen istek|Sizi şöyle belirtti|Gönderen sizin neyiniz?|Onayla|Reddet|Onay bekleniyor|İptal et|Henüz kayıt yok.|Yenile|Yükleniyor…|İstek gönderildi.|Bağlantı onaylandı.|İstek kapatıldı.|Önce Ben bölümünde profilinizi kaydedin.|Sonuç doğrulanmadı. Yenileyip kontrol edin.|Akrabalık, cinsiyet veya yaş uyuşmuyor.|Bağlantı veya istek var. Yenileyin.|Daha fazla|Diğer|Akrabalık adını yazın|Yüklenen adlarda ara|Seçin|Aile dostu|Erkek torun|Kız torun|Damat|Gelin|Siz onun|Bu bağlantı listede görünür, ağaçta dal oluşturmaz.|İşlemi onaylıyor musunuz?",
        kk:"🔗 Туыстық байланыстар|Жаңа байланыс|Сұраулар|Расталған|Топ мүшесін таңдаңыз. Жаңа сауалнама жасалмайды.|Бұл адам сізге кім болады?|Сұрау жіберу|Кіріс сұрау|Сізді былай көрсетті|Жіберуші сізге кім болады?|Растау|Қабылдамау|Растауды күтуде|Болдырмау|Әзірге жазба жоқ.|Жаңарту|Жүктелуде…|Сұрау жіберілді.|Байланыс расталды.|Сұрау жабылды.|Алдымен «Мен» бөлімінде сауалнаманы сақтаңыз.|Нәтиже расталмады. Жаңартып тексеріңіз.|Туыстық, жыныс немесе жас сәйкес емес.|Байланыс не сұрау бар. Жаңартыңыз.|Тағы|Басқа|Байланыс атауын жазыңыз|Жүктелген аттарды іздеу|Таңдаңыз|Отбасы досы|Немере ұл|Немере қыз|Күйеу бала|Келін|Сіз оған|Бұл байланыс тізімде көрінеді, ағашта тармақ жасамайды.|Әрекетті растайсыз ба?",
        az:"🔗 Qohumluq əlaqələri|Yeni əlaqə|Sorğular|Təsdiqlənənlər|Qrup üzvünü seçin. Yeni anket yaradılmır.|Bu şəxs sizə kimdir?|Sorğu göndər|Gələn sorğu|Sizi belə qeyd edib|Göndərən sizə kimdir?|Təsdiqlə|Rədd et|Təsdiq gözlənilir|Ləğv et|Hələ qeyd yoxdur.|Yenilə|Yüklənir…|Sorğu göndərildi.|Əlaqə təsdiqləndi.|Sorğu bağlandı.|Əvvəl Mən bölməsində anketi saxlayın.|Nəticə təsdiqlənmədi. Yeniləyib yoxlayın.|Qohumluq, cins və ya yaş uyğun deyil.|Əlaqə və ya sorğu mövcuddur. Yeniləyin.|Daha çox|Digər|Əlaqənin adını yazın|Yüklənmiş adları axtar|Seçin|Ailə dostu|Oğlan nəvə|Qız nəvə|Kürəkən|Gəlin|Siz ona|Bu əlaqə siyahıda görünür, ağacda budaq yaratmır.|Əməliyyatı təsdiqləyirsiniz?",
        tg:"🔗 Робитаҳои хешутаборӣ|Робитаи нав|Дархостҳо|Тасдиқшуда|Узви гурӯҳро интихоб кунед. Саволномаи нав сохта намешавад.|Ин шахс ба шумо кӣ мешавад?|Фиристодани дархост|Дархости воридшуда|Шуморо чунин нишон дод|Фиристанда ба шумо кӣ мешавад?|Тасдиқ|Рад кардан|Дар интизори тасдиқ|Бекор кардан|Ҳоло сабт нест.|Нав кардан|Бор мешавад…|Дархост фиристода шуд.|Робита тасдиқ шуд.|Дархост баста шуд.|Аввал саволномаро дар бахши Ман сабт кунед.|Натиҷа тасдиқ нашуд. Нав карда санҷед.|Хешутаборӣ, ҷинс ё синну сол мувофиқ нест.|Робита ё дархост мавҷуд аст. Нав кунед.|Бештар|Дигар|Номи робитаро нависед|Ҷустуҷӯи номҳои боршуда|Интихоб кунед|Дӯсти оила|Набераи писар|Набераи духтар|Домод|Келин|Шумо ба ӯ|Ин робита дар рӯйхат аст, аммо шохаи дарахт намесозад.|Амалро тасдиқ мекунед?"
    };
    const kinExtra=["family_friend","grandson","granddaughter","son_in_law","daughter_in_law"];
    const kinChoices=[...Object.keys(RELATIVE_NAMES).filter(k=>k!=="sister_spouse"),...kinExtra,"custom"];
    function kinLabel(k,t){
        if(k==="custom")return t[25];
        if(k.startsWith("custom:"))return k.slice(7);
        const i=kinExtra.indexOf(k);
        return i<0?relationLabel(k):t[29+i];
    }
    function kinReverse(k,g){
        const male=g==="male", pair=(a,b)=>[male?a:b];
        if(["father","mother"].includes(k))return pair("son","daughter");
        if(["son","daughter"].includes(k))return pair("father","mother");
        if(["older_brother","older_sister"].includes(k))return pair("younger_brother","younger_sister");
        if(["younger_brother","younger_sister"].includes(k))return pair("older_brother","older_sister");
        if(["husband","wife"].includes(k))return pair("husband","wife");
        if(["grandfather","grandmother"].includes(k))return pair("grandson","granddaughter");
        if(["grandson","granddaughter"].includes(k))return pair("grandfather","grandmother");
        if(["paternal_uncle","paternal_aunt","maternal_uncle","maternal_aunt"].includes(k))return ["niece_nephew"];
        if(k==="niece_nephew")return male?["paternal_uncle","maternal_uncle"]:["paternal_aunt","maternal_aunt"];
        if(["father_in_law","mother_in_law"].includes(k))return pair("son_in_law","daughter_in_law");
        if(["son_in_law","daughter_in_law"].includes(k))return pair("father_in_law","mother_in_law");
        if(k==="cousin"||k==="family_friend")return [k];
        if(k.startsWith("custom:"))return ["custom"];
        return [];
    }
    function kinKindValid(k){return typeof k==="string"&&(kinChoices.includes(k)&&k!=="custom"||k.startsWith("custom:")&&normalizedRelation("custom",k.slice(7))===k);}
    // Explain the age rule without exposing the other person's full birth date.
    const kinAgeText={
        uz:["Bu inson sizdan katta bölişi kerak.","Bu inson sizdan kiçik bölmasligi kerak.","Bu inson sizdan kiçik bölişi kerak.","Bu inson sizdan katta bölmasligi kerak."],
        ru:["Этот человек должен быть старше вас.","Этот человек не должен быть младше вас.","Этот человек должен быть младше вас.","Этот человек не должен быть старше вас."],
        en:["This person must be older than you.","This person must not be younger than you.","This person must be younger than you.","This person must not be older than you."],
        tr:["Bu kişi sizden büyük olmalı.","Bu kişi sizden küçük olmamalı.","Bu kişi sizden küçük olmalı.","Bu kişi sizden büyük olmamalı."],
        kk:["Бұл адам сізден үлкен болуы керек.","Бұл адам сізден кіші болмауы керек.","Бұл адам сізден кіші болуы керек.","Бұл адам сізден үлкен болмауы керек."],
        az:["Bu şəxs sizdən böyük olmalıdır.","Bu şəxs sizdən kiçik olmamalıdır.","Bu şəxs sizdən kiçik olmalıdır.","Bu şəxs sizdən böyük olmamalıdır."],
        tg:["Ин шахс бояд аз шумо калонтар бошад.","Ин шахс набояд аз шумо хурдтар бошад.","Ин шахс бояд аз шумо хурдтар бошад.","Ин шахс набояд аз шумо калонтар бошад."]
    };
    function kinAgeMessage(kind,lang){
        const texts=kinAgeText[lang]||kinAgeText.uz;
        if(["father","mother","grandfather","grandmother"].includes(kind))return texts[0];
        if(["older_brother","older_sister"].includes(kind))return texts[1];
        if(["son","daughter","grandson","granddaughter"].includes(kind))return texts[2];
        if(["younger_brother","younger_sister"].includes(kind))return texts[3];
        return null;
    }
    const provisionalKinWords={"uz": ["Boğlanişlar", "Boğlaniş qöşiş", "Boğlaniş qöşildi. Istasangiz tasdiqlang yoki olib taşlang.", "Olib taşlaş", "Boğlaniş qöşildi (tasdiqlanmagan).", "Punktir çiziq — tasdiqlanmagan boğlaniş."], "ru": ["Добавленные связи", "Добавить связь", "Связь уже добавлена. Можно подтвердить или удалить.", "Удалить связь", "Связь добавлена (без подтверждения).", "Пунктир — связь ещё не подтверждена."], "en": ["Added links", "Add connection", "Link added. You can confirm or remove it.", "Remove link", "Connection added (unconfirmed).", "Dashed line: unconfirmed connection."], "tr": ["Eklenen bağlantılar", "Bağlantı ekle", "Bağlantı eklendi. Onaylayabilir veya kaldırabilirsiniz.", "Bağlantıyı kaldır", "Bağlantı eklendi (onaysız).", "Kesik çizgi: onaylanmamış bağlantı."], "kk": ["Қосылған байланыстар", "Байланыс қосу", "Байланыс қосылды. Растауға немесе жоюға болады.", "Байланысты жою", "Байланыс қосылды (расталмаған).", "Үзік сызық — расталмаған байланыс."], "az": ["Əlavə edilmiş əlaqələr", "Əlaqə əlavə et", "Əlaqə əlavə edildi. Təsdiqləyə və ya silə bilərsiniz.", "Əlaqəni sil", "Əlaqə əlavə edildi (təsdiqlənməyib).", "Qırıq xətt — təsdiqlənməmiş əlaqə."], "tg": ["Робитаҳои иловашуда", "Робита илова кардан", "Робита илова шуд. Метавонед тасдиқ ё ҳазф кунед.", "Робитаро ҳазф кардан", "Робита илова шуд (тасдиқнашуда).", "Хати канда — робитаи тасдиқнашуда."]};
    const provisionalKinText=()=>provisionalKinWords[document.documentElement.lang]||provisionalKinWords.uz;
    const siblingScopeWords={
        uz:["Umumiy ota-ona","Tuğişgan (ota va ona)","Ota bir","Ona bir","Ögay (umumiy ota-ona yöq)","Noma’lum","Saqlaş"],
        ru:["Общие родители","Родные (отец и мать)","По отцу","По матери","Сводные (без общих родителей)","Неизвестно","Сохранить"],
        en:["Shared parents","Full siblings (both parents)","Same father","Same mother","Step-siblings (no shared parent)","Unknown","Save"],
        tr:["Ortak ebeveyn","Öz kardeş (anne ve baba)","Baba bir","Anne bir","Üvey (ortak ebeveyn yok)","Bilinmiyor","Kaydet"],
        kk:["Ортақ ата-ана","Туған (әке және ана)","Әкесі бір","Анасы бір","Ортақ ата-ана жоқ","Белгісіз","Сақтау"],
        az:["Ortaq valideyn","Doğma (ata və ana)","Ata bir","Ana bir","Ögey (ortaq valideyn yoxdur)","Naməlum","Saxla"],
        tg:["Волидайни умумӣ","Ҳам падар ва ҳам модар","Падари умумӣ","Модари умумӣ","Бе волидайни умумӣ","Номаълум","Сабт"]
    };
    const siblingScopes=["full","father","mother","step","unknown"];
    function siblingScopeSelect(initial="full"){
        const labels=siblingScopeWords[document.documentElement.lang]||siblingScopeWords.uz;
        const lab=node("label",labels[0]),select=node("select");
        select.setAttribute("aria-label",labels[0]);
        for(let i=0;i<siblingScopes.length;i++){
            const o=node("option",labels[i+1]);o.value=siblingScopes[i];select.append(o);
        }
        select.value=siblingScopes.includes(initial)?initial:"unknown";
        lab.append(select);return {lab,select,labels};
    }
    function renderKinshipPanel(){
        const main=document.getElementById("content");
        if(!main)return;
        const previous=main.querySelector("#oila-kinship-panel");
        const group=verifiedGroup;
        const own=main.querySelector('button[data-page="requests"]')?.closest(".panel");
        const rel=main.querySelector('button[data-page="add-family"],button[data-page="add-relative"]')?.closest(".panel");
        const anchor=own||rel;
        if(state!==2||!group?.kinshipEnabled||!anchor){previous?.remove();return;}
        const lang=document.documentElement.lang||"uz";
        if(previous?.dataset.lang===lang&&previous._kinGroup===group)return;
        previous?.remove();
        const t=(kinPanelText[lang]||kinPanelText.uz).split("|"),pt=provisionalKinText();
        t[2]=pt[0];t[6]=pt[1];t[7]=pt[2];t[11]=pt[3];t[12]=pt[4];t[17]=pt[4];
        const box=node("details","","panel");box.id="oila-kinship-panel";box.dataset.lang=lang;box._kinGroup=group;
        box.setAttribute("data-no-translate","");
        const title=node("summary",t[0]),tabs=node("div"),area=node("div"),status=node("p");
        Object.assign(title.style,{fontSize:"20px",fontWeight:"600",cursor:"pointer",padding:"9px 0"});
        Object.assign(tabs.style,{display:"grid",gap:"6px",margin:"10px 0"});
        status.setAttribute("role","status");status.setAttribute("aria-live","polite");
        const btn=(label,fn,primary=true)=>{const b=makeButton(label,fn,primary);Object.assign(b.style,{width:"100%",margin:"4px 0",fontSize:"16px"});return b;};
        const actions=["candidates","requests","connections"];
        let tab=own?"requests":"candidates",busy=false,version=0,rows=[],cursor=null,searchValue="",selected=null,failed=false;
        const ready=()=>box.isConnected&&box.open&&state===2&&verifiedGroup===group&&group.kinshipEnabled;
        const msg=(s,error=false)=>{status.textContent=s;status.style.color=error?"#9a3428":"#235c46";};
        const tabButtons=actions.map((a,i)=>btn(t[i+1],()=>{if(!busy){tab=a;searchValue="";selected=null;load(false);}},false));
        tabs.append(...tabButtons);
        const refresh=btn("🔄 "+t[15],()=>load(false),false);
        box.append(title,tabs,status,area,refresh);anchor.before(box);
        function controls(){
            tabButtons.forEach((b,i)=>{b.disabled=busy;b.style.background=actions[i]===tab?"#2776ad":"";b.style.color=actions[i]===tab?"#fff":"";b.setAttribute("aria-pressed",String(actions[i]===tab));});
            refresh.disabled=busy;
        }
        function card(r){
            const el=node("div");
            Object.assign(el.style,{padding:"12px",margin:"8px 0",borderRadius:"12px",background:"#e9f3f8",color:"#193650",overflowWrap:"anywhere"});
            el.append(node("strong",r.name),node("p",String(r.year)));
            return el;
        }
        function relationInput(parent,options,label,submitLabel,submit,allowScope=false){
            const select=node("select"),lab=node("label",label),other=node("input"),notice=node("p"),scope=siblingScopeSelect();
            notice.setAttribute("role","alert");notice.hidden=true;
            Object.assign(notice.style,{color:"#9a3428",fontWeight:"600",margin:"6px 0",fontSize:"15px"});
            select.setAttribute("aria-label",label);other.setAttribute("aria-label",t[26]);other.placeholder=t[26];other.maxLength=146;other.hidden=true;
            for(const [value,labelText] of [["",t[28]],...options.map(k=>[k,kinLabel(k,t)])]){
                const o=node("option",labelText);o.value=value;select.append(o);
            }
            const go=btn(submitLabel,()=>{const k=select.value==="custom"?normalizedRelation("custom",other.value):select.value;
                if(!kinKindValid(k)){notice.textContent=t[22];notice.hidden=false;return;}
                notice.hidden=true;submit(k,notice,allowScope&&treeSiblings.has(k)?scope.select.value:undefined);});
            function update(){notice.hidden=true;scope.lab.hidden=!allowScope||!treeSiblings.has(select.value);other.hidden=select.value!=="custom";go.disabled=!select.value||select.value==="custom"&&!normalizedRelation("custom",other.value);}
            select.addEventListener("change",update);other.addEventListener("input",update);
            if(options.length===1)select.value=options[0];
            update();lab.append(select);parent.append(lab,other,scope.lab,go,notice);
        }
        function draw(){
            if(!ready())return;
            controls();area.replaceChildren();
            if(failed&&!rows.length)return;
            if(tab==="candidates"){
                area.append(node("p",t[4]));
                const search=node("input");search.type="search";search.placeholder=t[27];search.setAttribute("aria-label",t[27]);search.value=searchValue;
                const result=node("div");
                area.append(search,result);
                const list=()=>{
                    result.replaceChildren();
                    const needle=searchValue.normalize("NFC").toLocaleLowerCase().trim();
                    const matches=rows.filter(r=>r.name.normalize("NFC").toLocaleLowerCase().includes(needle));
                    if(!matches.length)result.append(node("p",t[14]));
                    for(const r of matches){
                        const el=card(r);
                        if(selected===r.id){
                            const options=kinChoices.filter(k=>!(MALE_TYPES.has(k)||["grandson","son_in_law"].includes(k))||r.gender==="male")
                                .filter(k=>!(FEMALE_TYPES.has(k)||["granddaughter","daughter_in_law"].includes(k))||r.gender==="female");
                            relationInput(el,options,t[5],t[6],(kind,notice,siblingScope)=>write("submit",{targetId:r.id,kind,...(siblingScope?{siblingScope}:{})},notice),true);
                            el.append(btn(t[13],()=>{selected=null;list();},false));
                        }else el.append(btn(t[28],()=>{selected=r.id;list();},false));
                        result.append(el);
                    }
                };
                search.addEventListener("input",()=>{searchValue=search.value;list();});list();
            }else{
                if(!rows.length)area.append(node("p",t[14]));
                for(const r of rows){
                    const el=card(r);
                    if(treeSiblings.has(r.type)){
                        const scope=siblingScopeSelect(r.siblingScope||"unknown");
                        if(!r.incoming){
                            el.append(scope.lab,btn(scope.labels[6],()=>write("scope",{requestId:r.id,siblingScope:scope.select.value}),false));
                        }else{
                            const idx=siblingScopes.indexOf(r.siblingScope||"unknown");
                            el.append(node("p",scope.labels[0]+": "+scope.labels[(idx<0?4:idx)+1]));
                        }
                    }
                    if(tab==="connections"){
                        el.append(node("p",kinLabel(r.type,t)));
                        if(r.reverse)el.append(node("p",t[34]+": "+kinLabel(r.reverse,t)));
                        if(r.type==="family_friend"||r.type.startsWith("custom:"))el.append(node("p",t[35]));
                    }else if(r.incoming){
                        el.append(node("p","📩 "+t[7]),node("p",t[8]+": "+kinLabel(r.type,t)));
                        const inverse=kinReverse(r.type,r.gender);
                        if(inverse.length===1&&inverse[0]!=="custom")el.append(node("p",t[9]+" "+kinLabel(inverse[0],t)));
                        relationInput(el,kinReverse(r.type,r.gender),t[9],t[10],(reverse,notice)=>write("accept",{requestId:r.id,reverse},notice));
                        el.append(btn(t[11],()=>{if(window.confirm(t[36]))write("reject",{requestId:r.id});},false));
                    }else{
                        el.append(node("p",kinLabel(r.type,t)),node("p","⏳ "+t[12]));
                        el.append(btn(pt[3],()=>{if(window.confirm(t[36]))write("cancel",{requestId:r.id});},false));
                    }
                    area.append(el);
                }
            }
            if(cursor)area.append(btn(t[24],()=>load(true),false));
        }
        function errorText(e,kind){
            const m={self_profile_required:20,invalid_relationship:22,already_linked_or_pending:23};
            return (e?.message==="invalid_relationship"&&kinAgeMessage(kind,lang))||t[m[e?.message]??21];
        }
        function error(e){msg(errorText(e),true);}
        async function load(append=false,success=null){
            if(!ready()||busy||append&&!cursor)return;
            const id=++version,oldCursor=append?cursor:null,requested=tab;
            busy=true;failed=false;controls();area.replaceChildren();msg(t[16]);
            if(!append){rows=[];cursor=null;selected=null;}
            try{
                const data=await profileRequest("/api/kinship",{action:requested,cursor:oldCursor});
                if(!ready()||id!==version)return;
                if(!Array.isArray(data.items)||data.items.length>25||!(data.nextCursor===null||UUID_RELATIVE.test(data.nextCursor))||
                    (oldCursor&&data.nextCursor===oldCursor)||!data.items.every(r=>UUID_RELATIVE.test(r.id)&&typeof r.name==="string"&&Number.isInteger(r.year)&&["male","female"].includes(r.gender)&&
                        (requested==="candidates"||typeof r.incoming==="boolean"&&kinKindValid(r.type)&&(r.reverse===null||kinKindValid(r.reverse)))))throw Error("invalid_response");
                const ids=new Set(rows.map(r=>r.id));
                for(const r of data.items)if(!ids.has(r.id)){ids.add(r.id);rows.push(r);}
                cursor=data.nextCursor;msg(success||"");
            }catch(e){if(ready()&&id===version){failed=true;error(e);if(success)msg(success+" "+status.textContent,true);}}
            finally{if(id===version){busy=false;if(ready())draw();}}
        }
        async function write(action,payload,notice=null){
            if(!ready()||busy)return;
            const id=++version;
            busy=true;controls();
            const disabledBefore=Array.from(area.querySelectorAll("button,input,select"),c=>[c,c.disabled]);
            for(const [c] of disabledBefore)c.disabled=true;
            msg(t[16]);
            try{
                const r=await profileRequest("/api/kinship",{action,...payload});
                if(!ready()||id!==version)return;
                if(r.status!==({submit:"pending",accept:"accepted",reject:"rejected",cancel:"cancelled",scope:"scoped"}[action])||!UUID_RELATIVE.test(r.id))throw Error("invalid_response");
                forgetKinPages();tab=action==="scope"?tab:action==="accept"?"connections":"requests";searchValue="";selected=null;
                busy=false;await load(false,action==="scope"?"✅":t[action==="submit"?17:action==="accept"?18:19]);
            }catch(e){if(ready()&&id===version){
                const message=errorText(e,payload.kind||payload.reverse);
                if(notice&&notice.isConnected){msg("");notice.textContent=message;notice.hidden=false;}
                else msg(message,true);
                busy=false;for(const [c,wasDisabled] of disabledBefore)c.disabled=wasDisabled;
            }}
            finally{if(id===version){busy=false;if(ready())controls();}}
        }
        box.addEventListener("toggle",()=>{
            if(box.open){if(!busy)load(false);}
            else{version++;busy=false;failed=false;rows=[];cursor=null;searchValue="";selected=null;area.replaceChildren();msg("");}
        });
    }

    function render() {
        for (const p of document.querySelectorAll("#content .panel p")) {
            if (["Telefon raqamlari yaşirilgan.", "Номера телефонов скрыты.", "Telefon numaraları gizlidir.", "Phone numbers are hidden.", "Телефон нөмірлері жасырылған.", "Telefon nömrələri gizlədilib.", "Рақамҳои телефон пинҳонанд."].includes(p.textContent.trim())) {
                p.setAttribute("data-no-translate","");
                p.textContent = shareText()[1];
            }
        }
        renderHome();
        renderCalendar();
        renderTree();
        renderAdminPanel();
        renderCreatorPanel();
        renderTrash();
        renderBirthdayAdmin();
        renderHolidayAdmin();
        renderSelfProfile();
        renderRelatives();
        renderClaims();
        renderKinshipPanel();
    }

    async function verify() {
        forgetKinPages();
        verifiedGroup = null;
        verifiedCreator = false;
        groupError = null;
        const initData = window.Telegram?.WebApp?.initData;
        if (typeof initData !== "string" || !initData) {
            state = 0;
            render();
            return false;
        }

        state = 1;
        render();
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 24000);
        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ initData }),
                credentials: "omit",
                cache: "no-store",
                referrerPolicy: "no-referrer",
                redirect: "error",
                signal: controller.signal
            });
            if (response.status === 401 || response.status === 403) {
                state = 3;
                return false;
            }
            if (!response.ok) {
                state = 4;
                return false;
            }
            const data = await response.json();
            state = data.authenticated === true ? 2 : 3;
            if (state === 2) {
                verifiedCreator = data.isAppCreator === true;
                if (typeof data.group?.name === "string" && data.group.name &&
                    ["owner", "admin", "member"].includes(data.group.role) &&
                    ["test", "production"].includes(data.group.mode) &&
                    typeof data.group.canManage === "boolean") {
                    verifiedGroup = { name: data.group.name, role: data.group.role,
                        mode: data.group.mode, canManage: data.group.canManage, kinshipEnabled: data.kinshipEnabled === true };
                    warmKinPage("family");
                } else if (data.group_error) {
                    groupError = data.group_error;
                }
            }
            return state === 2;
        } catch {
            state = 4;
            return false;
        } finally {
            clearTimeout(timeout);
            render();
        }
    }

    function start() {
        const userName=document.getElementById("user-name");
        if(userName)Object.assign(userName.style,{minWidth:"0",maxWidth:"45%",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",textAlign:"right",fontSize:"13px",lineHeight:"1.3",unicodeBidi:"isolate"});
        const logo=document.querySelector(".header .logo");
        if(logo)logo.style.flexShrink="0";
        const menu=document.getElementById("menu-toggle");
        if(menu)menu.style.flexShrink="0";
        // The indicator is informational only; all permissions must be checked on the server.
        const main = document.getElementById("content");
        if (main) {
            new MutationObserver(render).observe(main, { childList: true, subtree: true });
        }
        new MutationObserver(render).observe(document.documentElement, {
            attributes: true, attributeFilter: ["lang"]
        });
        document.addEventListener("visibilitychange",()=>{if(document.hidden)forgetKinPages();else {renderCalendar();renderTree();}});
        window.addEventListener("pagehide",forgetKinPages);
        document.getElementById("menu-toggle")?.addEventListener("click",event=>{
            if(event.currentTarget.getAttribute("aria-expanded")!=="true")return;
            if(!main?.querySelector('[data-page="add-family"]'))warmKinPage("family");
            if(!main?.querySelector('[data-page="add-relative"]'))warmKinPage("extended");
        });
        verify();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
        start();
    }
})();
