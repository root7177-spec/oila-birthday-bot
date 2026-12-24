
document.addEventListener("DOMContentLoaded", () => {

    const tg = window.Telegram?.WebApp;

    if (tg) {
        tg.ready();
        tg.expand();

        const user = tg.initDataUnsafe?.user;

        if (user) {
            document.getElementById("user-name").textContent =
                user.first_name || "";
        }
    }

    const content = document.getElementById("content");
    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menu-toggle");
    // Guruh nomi faqat interfeys uchun. Huquqlar serverda tekshiriladi.
    const chat = tg?.initDataUnsafe?.chat;
    const groupName = document.getElementById("group-name");
    if (groupName && chat?.title && ["group", "supergroup"].includes(chat.type)) {
        groupName.textContent = chat.title;
    }
    const homeHTML = content.innerHTML;

    const titles = {
        home: "Bosh sahifa",
        profile: "Men",
        register: "O‘zimni ro‘yxatdan o‘tkazish",
        family: "Oila a’zolarim",
        "add-family": "Oila a’zomni qo‘shish",
        "add-relative": "Qarindosh qo‘shish",
        relatives: "Qarindoshlarim",
        tree: "Oilamiz ko‘rinishi",
        birthdays: "Tug‘ilgan kunlar",
        memories: "Xotira kunlari",
        requests: "Bog‘lanish so‘rovlari",
        settings: "Sozlamalar"
    };

    function closeMenu() {
        sidebar.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    }

    menuToggle.addEventListener("click", () => {
        const opened = sidebar.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(opened));
    });

    function personForm(title, relative = false, embedded = false) {
        return `
            ${embedded ? `<h2>${title}</h2>` : `<h1>${title}</h1>`}

            <form class="panel" id="person-form">

                <label>Surat *</label>

<div class="photo-preview">
    <img id="photo-preview" alt="Surat" hidden>
    <span id="photo-placeholder">👤</span>
</div>

<div class="photo-buttons">
    <button type="button" class="photo-button"
        id="photo-file-button"
        onclick="document.getElementById('photo-file').click()">
        📁 Surat yuklash
    </button>

    <button type="button" class="photo-button" id="photo-camera-button"
        onclick="document.getElementById('photo-camera').click()" hidden>
        📷 Suratga olish
    </button>
</div>

<input type="file" id="photo-file"
       accept="image/*" hidden>

<input type="file" id="photo-camera"
       accept="image/*" capture="user" hidden>

<input type="hidden" id="photo-cropped" name="photo">

<dialog id="photo-editor" class="photo-editor" aria-labelledby="photo-editor-title">
    <h2 id="photo-editor-title">Suratni tahrirlash</h2>
    <p class="crop-hint">Suratni ramka ichida siljiting va o‘lchamini sozlang.</p>
    <canvas id="crop-canvas" width="512" height="512" tabindex="0"
            aria-label="Suratni siljitish uchun yo‘nalish tugmalaridan foydalaning"></canvas>
    <label for="crop-zoom">Masshtab</label>
    <input id="crop-zoom" type="range" min="1" max="4" step="0.01" value="1">
    <div class="crop-actions">
        <button type="button" class="photo-button" id="crop-left">↶ Chapga</button>
        <button type="button" class="photo-button" id="crop-right">↷ O‘ngga</button>
        <button type="button" class="photo-button" id="crop-reset">Tiklash</button>
    </div>
    <div class="crop-actions">
        <button type="button" class="photo-button" id="crop-cancel">Bekor qilish</button>
        <button type="button" class="primary-button" id="crop-save">Saqlash</button>
    </div>
</dialog>

              <label>Familiya *</label>
<input type="text" id="surname" name="surname" required>

<label>Ism *</label>
<input type="text" id="first-name" name="first_name" required>

<label>Otasining ismi</label>
<input type="text" id="patronymic" name="patronymic">

<label>Jinsi *</label>
<select id="gender" name="gender" required>
    <option value="">Tanlang</option>
    <option value="male">Erkak</option>
    <option value="female">Ayol</option>
</select>

                <label>Tug‘ilgan sana *</label>
                <input type="date" required>

                <label>Telefon raqami 🔒</label>
                <input type="tel" placeholder="+998">

                <p>Telefon raqami boshqalarga ko‘rinmaydi.</p>

                ${relative ? `
                    <label>Qarindoshlik turi *</label>
<select id="relationship-type" name="relationship" required>
                        <option value="">Tanlang</option>
                        <option>Ota</option>
                        <option>Ona</option>
                        <option>Aka</option>
                        <option>Uka</option>
                        <option>Opa</option>
                        <option>Singil</option>
                        <option>Er</option>
                        <option>Rafiqa</option>
                        <option>O‘g‘il</option>
                        <option>Qiz</option>
                        <option>Bobo</option>
                        <option>Buvi</option>
                        <option>Amaki</option>
                        <option>Amma</option>
                        <option>Tog‘a</option>
                        <option>Xola</option>
                        <option>Jiyan</option>
                        <option>Amakivachcha</option>
                        <option>Opa-singilning turmush o‘rtog‘i</option>
                        <option>Qaynota</option>
                        <option>Qaynona</option>
                        <option value="custom">Boshqa (qo‘lda yozish)</option>
</select>

<div id="custom-relationship" hidden>
    <label>Qarindoshlik turini yozing *</label>
    <input type="text"
           id="relationship-custom"
           name="relationship_custom"
           placeholder="Qarindoshlik turini kiriting"
           maxlength="100"
           disabled>
</div>

                    <details style="margin-top:20px">
                        <summary>Qo‘shimcha ma’lumotlar</summary>

                        <label>Holati</label>
                        <select id="person-status">
                            <option value="alive">Hayot</option>
                            <option value="deceased">Vafot etgan</option>
                        </select>

                        <div id="death-fields" hidden>
                            <label>Vafot etgan sana</label>
                            <input type="date">
                        </div>
                    </details>
                ` : ""}

                <br><br>

                <button class="primary-button" type="submit">
                    Saqlash
                </button>

            </form>
        `;
    }

    function emptyPage(title, message) {
        return `
            <h1>${title}</h1>
            <div class="panel">
                <p>${message}</p>
            </div>
        `;
    }

    function showPage(page) {

        if (!Object.hasOwn(titles, page)) return;

        const parents = {
            register: "profile",
            requests: "profile",
            "add-family": "family",
            "add-relative": "relatives"
        };
        const activePage = parents[page] || page;
        document.querySelectorAll(".nav-item").forEach(button => {
            const active = button.dataset.page === activePage;
            button.classList.toggle("active", active);
            if (active) button.setAttribute("aria-current", "page");
            else button.removeAttribute("aria-current");
        });

        switch (page) {

            case "home":
                content.innerHTML = homeHTML;
                break;

            case "profile":
            case "register":
                content.innerHTML = `
                    <h1>Men</h1>
                    <div class="panel compact-panel">
                        <button class="section-link" data-page="requests">
                            <span class="nav-icon icon-purple">🔗</span>
                            <span class="section-link-text">Bog‘lanish so‘rovlari</span>
                            <span class="nav-arrow" aria-hidden="true">›</span>
                        </button>
                    </div>
                    ${personForm("Shaxsiy ma’lumotlar", false, true)}
                `;
                break;

            case "add-family":
            case "add-relative":
                content.innerHTML = `
                    <button type="button" class="back-button"
                        data-page="${page === "add-family" ? "family" : "relatives"}">← Orqaga</button>
                    ${personForm(titles[page], true)}
                `;
                break;

            case "family":
            case "relatives": {
                const isFamily = page === "family";
                const addPage = isFamily ? "add-family" : "add-relative";
                content.innerHTML = `
                    <h1>${titles[page]}</h1>
                    <div class="panel">
                        <input type="search" aria-label="Qidirish"
                            placeholder="${isFamily ? "Oila a’zolarini qidirish..." : "Qarindoshlarni qidirish..."}">
                        <p>Ma’lumotlar mavjud emas.</p>
                        <button type="button" class="primary-button" data-page="${addPage}">
                            + ${titles[addPage]}
                        </button>
                    </div>
                `;
                break;
            }

            case "tree":
                content.innerHTML = `
                    <h1>🌳 Oilamiz ko‘rinishi</h1>

                    <div class="panel">

                        <label>Oila bo‘limini tanlang</label>

                        <select>
                            <option>Butun oila</option>
                            <option>Ota tomoni</option>
                            <option>Ona tomoni</option>
                            <option>Turmush o‘rtog‘im tomoni</option>
                            <option>Tanlangan qarindoshlar</option>
                        </select>

                        <div style="padding:40px 10px;text-align:center">
                            <div style="font-size:60px">🌳</div>
                            <p>Ma’lumotlar mavjud emas.</p>
                        </div>

                        <button class="primary-button" disabled>
                            PNG formatida saqlash
                        </button>

                    </div>
                `;
                break;

            case "birthdays":
                content.innerHTML = emptyPage(
                    "🎂 Tug‘ilgan kunlar",
                    "Yaqin tug‘ilgan kunlar mavjud emas."
                );
                break;

            case "memories":
                content.innerHTML = emptyPage(
                    "🕯 Xotira kunlari",
                    "Xotira sanalari mavjud emas."
                );
                break;

            case "requests":
                content.innerHTML = `
                    <button class="back-button" data-page="profile">← Men</button>
                    <h1>🔗 Bog‘lanish so‘rovlari</h1>
                    <div class="panel">
                        <h2>Kelgan so‘rovlar</h2>
                        <p>Yangi so‘rovlar mavjud emas.</p>
                    </div>
                    <div class="panel">
                        <h2>Yuborilgan so‘rovlar</h2>
                        <p>Yuborilgan so‘rovlar mavjud emas.</p>
                    </div>
                `;
                break;

            case "settings":
                content.innerHTML = `
                    <h1>⚙️ Sozlamalar</h1>

                    <div class="panel">
                        <h2>Bildirishnomalar</h2>

                        <label>Xabar yuborish vaqti</label>
                        <input type="time" value="08:00">

                        <br><br>

                        <button class="primary-button" disabled>
                            Saqlash
                        </button>
                    </div>

                    <div class="panel">
                        <h2>Maxfiylik</h2>
                        <p>Telefon raqamlari yashirilgan.</p>
                    </div>
                    <div class="panel author-panel">
                        <div class="author-logo">🌳 Oila</div>
                        <p>Yaratuvchi:
                            <a href="https://t.me/shavkatovi4" target="_blank"
                               rel="noopener noreferrer">@shavkatovi4</a>
                        </p>
                    </div>
                `;
                break;
        }

        const person = document.getElementById("person-form");
        if (person) setupPhotoEditor(person);

        closeMenu();
        window.scrollTo(0, 0);
    }

    document.addEventListener("click", event => {

        const button = event.target.closest("[data-page]");

        if (button) {
            showPage(button.dataset.page);
        }

        if (!sidebar.contains(event.target) &&
            !menuToggle.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener("change", event => {

        if (event.target.id === "person-status") {

            document.getElementById("death-fields").hidden =
                event.target.value !== "deceased";
        }
    });

    document.addEventListener("submit", event => {

        if (event.target.id === "person-form") {

            event.preventDefault();

            const message =
                "Ma’lumotlar bazasi hali ulanmagan.";

            if (tg?.initData && tg.isVersionAtLeast("6.2")) {
                tg.showAlert(message);
            } else {
                alert(message);
            }
        }
    });
    // Suratni tanlash, tahrirlash va 512 × 512 formatida saqlash
    function setupPhotoEditor(form) {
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
                    alert("Suratni ochib bo‘lmadi. JPG, PNG yoki WebP formatini tanlang.");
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

        form.addEventListener("submit", event => {
            if (!cropped.value) {
                event.preventDefault();
                event.stopPropagation();
                alert("Iltimos, surat qo‘shing va saqlang!");
            }
        });
    }
        // Jinsni familiya orqali aniqlash
    document.addEventListener("input", event => {

        if (event.target.id !== "surname") return;

        const surname = event.target.value
            .trim()
            .toLowerCase();

        const gender = document.getElementById("gender");

        if (!gender) return;

        if (!surname) {
            gender.value = "";
            return;
        }

        gender.value = /[aа]$/u.test(surname)
            ? "female"
            : "male";
    });
// Qarindoshlik turini qo‘lda kiritish
document.addEventListener("change", event => {

    if (event.target.id !== "relationship-type") return;

    const custom = event.target.value === "custom";
    const block = document.getElementById("custom-relationship");
    const input = document.getElementById("relationship-custom");

    block.hidden = !custom;
    input.required = custom;
    input.disabled = !custom;

    if (custom) {
        input.focus();
    } else {
        input.value = "";
    }
});
    showPage("home");
});
