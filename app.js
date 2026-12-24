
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
