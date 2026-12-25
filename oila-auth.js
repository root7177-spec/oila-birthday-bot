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

    function render() {
        renderHome();
        renderAdminPanel();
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
