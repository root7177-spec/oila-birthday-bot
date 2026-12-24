(() => {
    "use strict";

    const API_URL = "https://oila-api.root7177.workers.dev/api/auth";
    const messages = {
        uz: ["Brauzerda sinov rejimi", "Telegram tekşirilmoqda…", "Telegram tasdiqlandi", "Telegram tasdiqlanmadi", "Server bilan aloqa yo‘q. Qayta oçing."],
        ru: ["Режим просмотра в браузере", "Проверяем Telegram…", "Telegram подтверждён", "Telegram не подтверждён", "Нет связи с сервером. Откройте заново."],
        tr: ["Tarayıcı önizleme modu", "Telegram doğrulanıyor…", "Telegram doğrulandı", "Telegram doğrulanamadı", "Sunucuya ulaşılamıyor. Yeniden açın."],
        en: ["Browser preview mode", "Checking Telegram…", "Telegram verified", "Telegram not verified", "Server unavailable. Reopen the app."],
        kk: ["Браузердегі сынақ режимі", "Telegram тексерілуде…", "Telegram расталды", "Telegram расталмады", "Сервермен байланыс жоқ. Қайта ашыңыз."],
        az: ["Brauzerdə sınaq rejimi", "Telegram yoxlanılır…", "Telegram təsdiqləndi", "Telegram təsdiqlənmədi", "Serverlə əlaqə yoxdur. Yenidən açın."],
        tg: ["Реҷаи санҷишӣ дар браузер", "Telegram санҷида мешавад…", "Telegram тасдиқ шуд", "Telegram тасдиқ нашуд", "Сервер дастрас нест. Аз нав кушоед."]
    };
    const icons = ["🌐", "…", "✅", "⚠️", "⚠️"];
    const colors = ["#526e83", "#286ca8", "#227345", "#a23b24", "#a23b24"];
    const backgrounds = ["#e1edf5", "#e1efff", "#e3f5ed", "#fff0dd", "#fff0dd"];
    let state = 1;

    function render() {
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
        status.textContent = icons[state] + " " + (messages[language] || messages.uz)[state];
        status.style.color = colors[state];
        status.style.backgroundColor = backgrounds[state];
    }

    async function verify() {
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
            new MutationObserver(render).observe(main, { childList: true });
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
