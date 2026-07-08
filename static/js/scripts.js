/* ==========================================================
   MAILERPRO NAVIGATION
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ========================================
       PROFILE DROPDOWN
    ======================================== */

    const profile = document.getElementById("tbProfile");
    const dropdown = document.getElementById("tbDropdown");
    const chevron = document.getElementById("tbChevron");

    if (profile && dropdown && chevron) {

        profile.addEventListener("click", (e) => {
            e.stopPropagation();
            dropdown.classList.toggle("open");
            chevron.classList.toggle("open");
        });

        document.addEventListener("click", () => {
            dropdown.classList.remove("open");
            chevron.classList.remove("open");
        });

    }

/* ========================================
   MEGA MENU
======================================== */

function closeMegaMenus() {
    document.querySelectorAll(".mega").forEach(menu => {
        menu.classList.remove("active");
    });
}

function openMega(id) {

    const menu = document.getElementById(id);

    if (!menu) return;

    closeMegaMenus();
    menu.classList.add("active");
}

window.toggleMega = openMega;

document.querySelectorAll(".nav-item").forEach(item => {

    const mega = item.querySelector(".mega");
    const link = item.querySelector(".nav-link");

    if (!mega || !link) return;

    // Open menu when hovering the nav link
    link.addEventListener("mouseenter", () => {

        if (window.innerWidth <= 980) return;

        openMega(mega.id);

    });

    // Keep menu open while mouse is over it
    mega.addEventListener("mouseenter", () => {

        if (window.innerWidth <= 980) return;

        mega.classList.add("active");

    });

    // Close only after leaving BOTH the link and the dropdown
    function tryClose() {

        setTimeout(() => {

            if (
                !link.matches(":hover") &&
                !mega.matches(":hover")
            ) {
                mega.classList.remove("active");
            }

        }, 100);

    }

    link.addEventListener("mouseleave", tryClose);
    mega.addEventListener("mouseleave", tryClose);

});

document.addEventListener("click", (e) => {

    if (!e.target.closest("nav")) {
        closeMegaMenus();
    }

});

    /* ========================================
       LANGUAGE MENU
    ======================================== */

    const langMenu = document.getElementById("langMenu");

    window.toggleLangMenu = function () {

        if (langMenu) {
            langMenu.classList.toggle("active");
        }

    };

    window.setLang = function (code, flag) {

        const currentLang = document.getElementById("currentLang");
        const currentFlag = document.getElementById("currentFlag");

        if (currentLang) currentLang.textContent = code;
        if (currentFlag) currentFlag.textContent = flag;

        if (langMenu) {
            langMenu.classList.remove("active");
        }

    };

    document.addEventListener("click", (e) => {

        if (
            !e.target.closest(".lang-btn") &&
            !e.target.closest(".lang-menu")
        ) {

            if (langMenu) {
                langMenu.classList.remove("active");
            }

        }

    });

    /* ========================================
       MOBILE DRAWER
    ======================================== */

    window.openMobile = function () {

        const drawer = document.getElementById("mobileDrawer");
        const panel = document.getElementById("mobilePanel");

        if (!drawer || !panel) return;

        drawer.style.display = "block";

        setTimeout(() => {
            panel.classList.add("open");
        }, 20);

    };

    window.closeMobile = function () {

        const drawer = document.getElementById("mobileDrawer");
        const panel = document.getElementById("mobilePanel");

        if (!drawer || !panel) return;

        panel.classList.remove("open");

        setTimeout(() => {
            drawer.style.display = "none";
        }, 300);

    };

    window.toggleMobileSub = function (id) {

        const target = document.getElementById(id);

        if (!target) return;

        const isOpen = target.style.display === "flex";

        document.querySelectorAll(".mobile-sub").forEach(sub => {
            sub.style.display = "none";
        });

        target.style.display = isOpen ? "none" : "flex";

    };

    /* ========================================
       HERO ROTATING TEXT
    ======================================== */

    const phrases = document.querySelectorAll(".rotating .phrase");

    if (phrases.length) {

        let current = 0;

        phrases[0].classList.add("show");

        setInterval(() => {

            phrases[current].classList.remove("show");

            current++;

            if (current >= phrases.length) {
                current = 0;
            }

            phrases[current].classList.add("show");

        }, 3300);

    }

    /* ========================================
       ESC KEY
    ======================================== */

    document.addEventListener("keydown", (e) => {

        if (e.key !== "Escape") return;

        closeMegaMenus();

        if (langMenu) {
            langMenu.classList.remove("active");
        }

        window.closeMobile();

    });

});

/* ========================================
   SEARCH
======================================== */

function openSearch() {

    alert("Search coming soon.");

}