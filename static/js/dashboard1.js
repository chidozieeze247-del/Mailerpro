/* ==========================================
   MAILERPRO — DASHBOARD SCRIPTS
========================================== */




/* ==========================================
   FLOATING CHAT WIDGET
========================================== */

function toggleChat() {
    const chat = document.getElementById("chatBox");

    if (!chat) return;

    chat.style.display =
        chat.style.display === "flex" ? "none" : "flex";
}




/* ==========================================
   MAILERPRO — RESPONSIVE SLIDE-IN SIDEBAR
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const sidebar = document.getElementById("sidebar");
    const toggleBtn = document.getElementById("sidebarToggle");
    const closeBtn = document.getElementById("sidebarClose");
    const overlay = document.getElementById("sidebarOverlay");

    // Stop safely if this page does not contain the dashboard sidebar.
    if (!sidebar || !toggleBtn || !closeBtn || !overlay) {
        return;
    }

    function openSidebar() {
        sidebar.classList.add("sidebar-open");
        overlay.classList.add("active");
        document.body.classList.add("sidebar-open");

        toggleBtn.setAttribute("aria-expanded", "true");
        sidebar.setAttribute("aria-hidden", "false");
    }

    function closeSidebar() {

        // Move keyboard focus outside the drawer before hiding it.
        if (
            window.innerWidth <= 1024 &&
            sidebar.contains(document.activeElement)
        ) {
            toggleBtn.focus({ preventScroll: true });
        }

        sidebar.classList.remove("sidebar-open");
        overlay.classList.remove("active");
        document.body.classList.remove("sidebar-open");

        toggleBtn.setAttribute("aria-expanded", "false");

        // Keep desktop accessibility state correct.
        sidebar.setAttribute(
            "aria-hidden",
            window.innerWidth > 1024 ? "false" : "true"
        );
    }

    toggleBtn.addEventListener("click", function () {
        if (sidebar.classList.contains("sidebar-open")) {
            closeSidebar();
        } else {
            openSidebar();
        }
    });

    closeBtn.addEventListener("click", closeSidebar);
    overlay.addEventListener("click", closeSidebar);



    // Expand and collapse sidebar submenu groups.
    sidebar.querySelectorAll(".nav-group-toggle").forEach(function (button) {

        button.addEventListener("click", function () {
            const group = button.closest(".nav-group");
            const isOpen = group.classList.contains("is-open");

            // Keep the navigation tidy: close other groups.
            sidebar.querySelectorAll(".nav-group").forEach(function (item) {
                item.classList.remove("is-open");

                const toggle = item.querySelector(".nav-group-toggle");
                if (toggle) {
                    toggle.setAttribute("aria-expanded", "false");
                }
            });

            if (!isOpen) {
                group.classList.add("is-open");
                button.setAttribute("aria-expanded", "true");
            }
        });

    });




    // Smoothly close the mobile drawer before navigating.
    sidebar.querySelectorAll("a.nav-item, a.nav-subitem").forEach(function (link) {

        link.addEventListener("click", function (event) {

            if (
                event.button !== 0 ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey ||
                link.target === "_blank" ||
                link.hasAttribute("download")
            ) {
                return;
            }

            if (window.innerWidth > 1024) {
                return;
            }

            event.preventDefault();

            const destination = link.href;
            closeSidebar();

            let navigated = false;

            function navigate() {
                if (navigated) return;
                navigated = true;
                window.location.href = destination;
            }

            function onSidebarTransition(event) {
                if (
                    event.target === sidebar &&
                    event.propertyName === "transform"
                ) {
                    sidebar.removeEventListener("transitionend", onSidebarTransition);
                    clearTimeout(fallbackTimer);
                    navigate();
                }
            }

            sidebar.addEventListener("transitionend", onSidebarTransition);

            // Fallback slightly longer than the 420ms CSS animation.
            const fallbackTimer = setTimeout(function () {
                sidebar.removeEventListener("transitionend", onSidebarTransition);
                navigate();
            }, 650);
        });

    });


    // Close the drawer when Escape is pressed.
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeSidebar();
        }
    });



    // Reset the drawer when switching back to desktop width.
    window.addEventListener("resize", function () {
        if (window.innerWidth > 1024) {
            closeSidebar();
        }
    });

    // Set the correct initial accessibility state.
    sidebar.setAttribute(
        "aria-hidden",
        window.innerWidth > 1024 ? "false" : "true"
    );

    toggleBtn.setAttribute("aria-expanded", "false");

});