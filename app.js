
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
    const homeHTML = content.innerHTML;

    const titles = {
        home: "Bosh sahifa",
        profile: "Mening profilim",
        register: "O‘zimni ro‘yxatdan o‘tkazish",
        family: "Oila a’zolarim",
        "add-family": "Oila a’zomni qo‘shish",
        "add-relative": "Qarindosh qo‘shish",
        relatives: "Qarindoshlar",
        tree: "Oila",
        birthdays: "Tug‘ilgan kunlar",
        memories: "Xotira kunlari",
        requests: "Bog‘lanish so‘rovlari",
        settings: "Sozlamalar"
    };

    menuToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    function personForm(title, relative = false) {
        return `
            <h1>${title}</h1>

            <form class="panel" id="person-form">

                <label>Surat *</label>

<div class="photo-preview">
    <img id="photo-preview" alt="Surat" hidden>
    <span id="photo-placeholder">👤</span>
</div>

<div class="photo-buttons">
    <button type="button" class="photo-button"
        onclick="document.getElementById('photo-file').click()">
        📁 Surat tanlash
    </button>

    <button type="button" class="photo-button"
        onclick="document.getElementById('photo-camera').click()">
        📷 Suratga olish
    </button>
</div>

<input type="file" id="photo-file"
       accept="image/*" hidden>

<input type="file" id="photo-camera"
       accept="image/*" capture="user" hidden>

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

        document.querySelectorAll(".nav-item").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === page
            );
        });

        switch (page) {

            case "home":
                content.innerHTML = homeHTML;
                break;

            case "profile":
                content.innerHTML = emptyPage(
                    titles[page],
                    "Profil ma’lumotlari mavjud emas."
                );
                break;

            case "register":
                content.innerHTML = personForm(titles[page]);
                break;

            case "add-family":
            case "add-relative":
                content.innerHTML = personForm(titles[page], true);
                break;

            case "family":
            case "relatives":
                content.innerHTML = `
                    <h1>${titles[page]}</h1>

                    <div class="panel">
                        <input type="search"
                               placeholder="Qarindoshlarni qidirish...">

                        <br><br>

                        <p>Ma’lumotlar mavjud emas.</p>

                        <button class="primary-button"
                                data-page="add-relative">
                            + Qarindosh qo‘shish
                        </button>
                    </div>
                `;
                break;

            case "tree":
                content.innerHTML = `
                    <h1>🌳 Oila</h1>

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
                content.innerHTML = emptyPage(
                    "🔗 Bog‘lanish so‘rovlari",
                    "Yangi so‘rovlar mavjud emas."
                );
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
                `;
                break;
        }

        sidebar.classList.remove("open");
        window.scrollTo(0, 0);
    }

    document.addEventListener("click", event => {

        const button = event.target.closest("[data-page]");

        if (button) {
            showPage(button.dataset.page);
        }

        if (!sidebar.contains(event.target) &&
            !menuToggle.contains(event.target)) {
            sidebar.classList.remove("open");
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
document.addEventListener("change", event => {
    if (!["photo-file", "photo-camera"].includes(event.target.id)) {
        return;
    }

    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        const preview = document.getElementById("photo-preview");
        preview.src = reader.result;
        preview.hidden = false;

        document.getElementById("photo-placeholder").hidden = true;
    };

    reader.readAsDataURL(file);
});

document.addEventListener("submit", event => {
    if (event.target.id !== "person-form") return;

    const gallery = document.getElementById("photo-file");
    const camera = document.getElementById("photo-camera");

    if (!gallery.files.length && !camera.files.length) {
        event.preventDefault();
        event.stopImmediatePropagation();
        alert("Iltimos, surat qo‘shing!");
    }
}, true);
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
