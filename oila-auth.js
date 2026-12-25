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

    async function adminRequest(path, payload = {}) {
        const initData = window.Telegram?.WebApp?.initData;
        if (verifiedGroup?.role !== "owner" || !initData) throw new Error("owner_required");
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        try {
            const response = await fetch(API_BASE + path, {
                method: "POST", headers: { "Content-Type": "application/json" },
                credentials: "omit", cache: "no-store", redirect: "error",
                referrerPolicy: "no-referrer", signal: controller.signal,
                body: JSON.stringify({ initData, ...payload })
            });
            if (!response.ok) throw new Error("request_failed");
            const result = await response.json();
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

    function renderAdminPanel() {
        const anchor = document.getElementById("interface-language")?.closest(".panel");
        const existing = document.getElementById("oila-admin-panel");
        if (!anchor || state !== 2 || verifiedGroup?.role !== "owner") {
            existing?.remove();
            return;
        }
        // The existing app rebuilds settings when the language changes.
        // Never rebuild on our own child mutations.
        const lang = document.documentElement.lang || "uz";
        if (existing?.dataset.lang === lang) return;
        existing?.remove();
        const labels = adminText[lang] || adminText.uz;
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
                    (entry.eligible ? "" : " · " + labels[11]));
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
                card.append(name, role, button);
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
    const phoneText = {
        uz: ["Telefon raqami (ixtiyoriy) 🔒", "Ilovada faqat özingiz körasiz. Sinov uçun +998000000001 kabi şartli raqam kiriting.", "Faqat +998000000001 kabi sinov raqamini kiriting yoki maydonni böş qoldiring.", "Telefon raqami yuklanmadi. Anketani qayta oçing.", "Telefon raqami saqlanmoqda…", "✅ Telefon raqami saqlandi.", "✅ Telefon raqami öçirildi.", "Telefon raqami saqlangani tasdiqlanmadi. Qayta urinib köring."],
        ru: ["Телефон (необязательно) 🔒", "В приложении номер виден только вам. Для теста введите условный номер, например +998000000001.", "Введите только тестовый номер, например +998000000001, или оставьте поле пустым.", "Не удалось загрузить номер. Откройте анкету повторно.", "Сохранение номера…", "✅ Телефон сохранён.", "✅ Телефон удалён.", "Сохранение телефона не подтверждено. Попробуйте снова."],
        tr: ["Telefon (isteğe bağlı) 🔒", "Numarayı uygulamada yalnızca siz görebilirsiniz. Test için +998000000001 gibi bir örnek numara girin.", "Yalnızca +998000000001 gibi bir test numarası girin veya alanı boş bırakın.", "Telefon numarası yüklenemedi. Profili yeniden açın.", "Telefon kaydediliyor…", "✅ Telefon kaydedildi.", "✅ Telefon silindi.", "Telefonun kaydedildiği doğrulanamadı. Tekrar deneyin."],
        en: ["Phone (optional) 🔒", "Only you can see the number in the app. Enter a test value such as +998000000001.", "Use a test number such as +998000000001 or leave the field empty.", "Could not load the phone number. Reopen the profile.", "Saving phone number…", "✅ Phone saved.", "✅ Phone removed.", "Phone saving was not confirmed. Try again."],
        kk: ["Телефон (міндетті емес) 🔒", "Қолданбада нөмірді тек өзіңіз көресіз. Сынақ үшін +998000000001 сияқты шартты нөмірді енгізіңіз.", "Тек +998000000001 сияқты сынақ нөмірін енгізіңіз немесе өрісті бос қалдырыңыз.", "Телефон нөмірі жүктелмеді. Сауалнаманы қайта ашыңыз.", "Телефон нөмірі сақталуда…", "✅ Телефон сақталды.", "✅ Телефон жойылды.", "Телефонның сақталуы расталмады. Қайталап көріңіз."],
        az: ["Telefon (istəyə bağlı) 🔒", "Tətbiqdə nömrəni yalnız özünüz görə bilərsiniz. Sınaq üçün +998000000001 kimi şərti nömrə daxil edin.", "Yalnız +998000000001 kimi sınaq nömrəsi daxil edin və ya sahəni boş saxlayın.", "Telefon nömrəsi yüklənmədi. Anketi yenidən açın.", "Telefon nömrəsi saxlanılır…", "✅ Telefon saxlanıldı.", "✅ Telefon silindi.", "Telefonun saxlanılması təsdiqlənmədi. Yenidən cəhd edin."],
        tg: ["Телефон (ихтиёрӣ) 🔒", "Дар барнома рақамро танҳо худатон мебинед. Барои санҷиш рақами шартӣ, масалан +998000000001, ворид кунед.", "Танҳо рақами санҷишӣ, масалан +998000000001, ворид кунед ё майдонро холӣ гузоред.", "Рақами телефон бор нашуд. Саволномаро аз нав кушоед.", "Рақами телефон сабт мешавад…", "✅ Телефон сабт шуд.", "✅ Телефон нест карда шуд.", "Сабти телефон тасдиқ нашуд. Аз нав кӯшиш кунед."]
    };

    const TEST_PHONE = /^\+99800000000[0-9]$/;

    function checkedPhoneInput(value) {
        if (typeof value !== "string" || value.length > 40) return { error: true };
        const trimmed = value.trim();
        if (!trimmed) return { value: null };
        if (!/^[+0-9 ()-]+$/.test(trimmed)) return { error: true };
        const normalized = trimmed.replace(/[ ()-]/g, "");
        return TEST_PHONE.test(normalized) ? { value: normalized } : { error: true };
    }

    function validLoadedPhone(value) {
        return value === null || (typeof value === "string" && TEST_PHONE.test(value));
    }

    const selfForms = new WeakMap();

    async function profileRequest(path, payload = {}) {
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
            const result = await response.json();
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
        const labels = profileText[document.documentElement.lang] || profileText.uz;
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
        const phoneLabels = phoneText[document.documentElement.lang] || phoneText.uz;
        let phoneStatus = null;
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
            const text = i === null ? "" : phoneLabels[i];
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
            if (phone) phone.disabled = disabled || !phoneLoaded;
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
                    if (!data.phone_error && Object.hasOwn(data, "phone") && validLoadedPhone(data.phone)) {
                        phoneLoaded = true;
                        savedPhone = data.phone;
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
            const testName = /^(?:sinov|test|синов|тест)/iu;
            if (!testName.test(person.surname) || !testName.test(person.first_name) ||
                (person.patronymic && !testName.test(person.patronymic))) {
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
                if (checked.value !== savedPhone || phonePending) payload.phone = checked.value;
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
                        validLoadedPhone(data.phone) && data.phone === payload.phone) {
                        phonePending = false;
                        savedPhone = data.phone;
                        phone.value = savedPhone ?? "";
                        phoneMessage(savedPhone === null ? 6 : 5, "success");
                    } else {
                        // Core profile was saved. Keep the user's input and
                        // the independent private-write warning for a retry.
                        phoneMessage(7, "error");
                    }
                }
                if (!photo) {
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
            if (state !== 2 || !verifiedGroup) {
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

    function render() {
        renderHome();
        renderAdminPanel();
        renderSelfProfile();
    }

    async function verify() {
        verifiedGroup = null;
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
        const timeout = setTimeout(() => controller.abort(), 12000);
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
                if (typeof data.group?.name === "string" && data.group.name &&
                    ["owner", "admin", "member"].includes(data.group.role)) {
                    verifiedGroup = { name: data.group.name, role: data.group.role };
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
        // The indicator is informational only; all permissions must be checked on the server.
        const main = document.getElementById("content");
        if (main) {
            new MutationObserver(render).observe(main, { childList: true, subtree: true });
        }
        new MutationObserver(render).observe(document.documentElement, {
            attributes: true, attributeFilter: ["lang"]
        });
        verify();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
        start();
    }
})();
