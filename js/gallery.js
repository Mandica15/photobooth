document.addEventListener("DOMContentLoaded", async () => {

    /* =========================
       MODELE
    ========================= */

    const templates = PhotoBoothData.getLocalGalleryItems("template");


    /* =========================
       ELEMENTE PAGINA
    ========================= */

    const templatesGrid =
        document.getElementById("templatesGrid");

    const templatesEmpty =
        document.getElementById("templatesEmpty");

    const panelsGrid =
        document.querySelector(".panels-grid");

    const panelsEmpty =
        document.getElementById("panelsEmpty");

    const filterButtons =
        document.querySelectorAll(".template-filter");

    const panels = PhotoBoothData.getLocalGalleryItems("panel");

    if (panelsGrid) {
        panelsGrid.replaceChildren();

        panels.forEach((panel) => {
            const card = document.createElement("article");
            card.className = "panel-card";
            card.dataset.panelId = panel.id;
            card.dataset.image = panel.image;
            card.dataset.name = panel.name;
            card.tabIndex = 0;

            const imageContainer = document.createElement("div");
            imageContainer.className = "panel-image";

            const image = document.createElement("img");
            image.src = panel.image;
            image.alt = panel.name;
            image.loading = "lazy";
            imageContainer.appendChild(image);

            const info = document.createElement("div");
            info.className = "panel-info";

            const heading = document.createElement("h3");
            heading.textContent = panel.name;
            info.appendChild(heading);

            card.append(imageContainer, info);
            panelsGrid.appendChild(card);
        });
    }

    if (panelsEmpty) {
        panelsEmpty.hidden = panels.length > 0;
        panelsEmpty.textContent = "Momentan nu sunt panouri disponibile.";
    }

    const panelCards =
        document.querySelectorAll(".panel-card");


    /* =========================
       ELEMENTE LIGHTBOX
    ========================= */

    const lightbox =
        document.getElementById("templateLightbox");

    const lightboxImage =
        document.getElementById("lightboxImage");

    const lightboxName =
        document.getElementById("lightboxName");

    const lightboxCategory =
        document.getElementById("lightboxCategory");

    const lightboxContent =
        lightbox
            ? lightbox.querySelector(".lightbox-content")
            : null;

    const lightboxClose =
        document.getElementById("lightboxClose");

    const lightboxPrev =
        document.getElementById("lightboxPrev");

    const lightboxNext =
        document.getElementById("lightboxNext");

    const lightboxBackdrop =
        lightbox
            ? lightbox.querySelector("[data-lightbox-close]")
            : null;


    /* =========================
       STARE LIGHTBOX
    ========================= */

    let currentIndex = 0;

    let visibleTemplates = [...templates];

    let activeItems = [...templates];


    /* =========================
       FORMAT CATEGORIE
    ========================= */

    function formatCategory(category) {

        const categories = {

            nunta: "Nuntă",

            botez: "Botez",

            majorat: "Majorat",

            cununie: "Cununie",

            aniversare: "Aniversare",

            corporate: "Corporate",

            panou: "Panou"

        };


        return categories[category] || category;

    }


    /* =========================
       AFISARE MODELE
    ========================= */

    function renderTemplates(items) {

        if (!templatesGrid) {
            return;
        }


        templatesGrid.innerHTML = "";

        if (templatesEmpty) {
            templatesEmpty.hidden = items.length > 0;
            templatesEmpty.textContent =
                "Momentan nu sunt modele disponibile în această categorie.";
        }

        items.forEach((template) => {

            const card =
                document.createElement("article");


            card.className = "template-card";

            card.dataset.category =
                template.category;

            card.dataset.id =
                template.id;


            card.tabIndex = 0;

            const imageContainer =
                document.createElement("div");

            imageContainer.className = "template-image";

            const image =
                document.createElement("img");

            image.src = template.image;
            image.alt =
                `Model ${template.name} pentru evenimente Emoții Foto`;
            image.loading = "lazy";
            imageContainer.appendChild(image);

            const info =
                document.createElement("div");

            info.className = "template-info";

            const category =
                document.createElement("span");

            category.className = "template-category";
            category.textContent =
                formatCategory(template.category);

            const name =
                document.createElement("h3");

            name.textContent = template.name;
            info.append(category, name);
            card.append(imageContainer, info);


            card.addEventListener("click", () => {

                activeItems = [...visibleTemplates];


                const selectedIndex =
                    activeItems.findIndex(
                        (item) =>
                            item.id === template.id
                    );


                openLightbox(selectedIndex);

            });

            card.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    card.click();
                }
            });


            templatesGrid.appendChild(card);

        });

    }


    /* =========================
       FILTRARE MODELE
    ========================= */

    filterButtons.forEach((button) => {

        button.addEventListener("click", () => {

            const selectedCategory =
                button.dataset.category;


            filterButtons.forEach((item) => {

                item.classList.remove("active");

            });


            button.classList.add("active");


            if (selectedCategory === "toate") {

                visibleTemplates =
                    [...templates];

            } else {

                visibleTemplates =
                    templates.filter(
                        (template) =>
                            template.category ===
                            selectedCategory
                    );

            }


            renderTemplates(visibleTemplates);

        });

    });


    /* =========================
       PANOURI
    ========================= */

    panelCards.forEach((card) => {

        const openPanel = () => {

            activeItems = [...panels];

            currentIndex =
                activeItems.findIndex(
                    (item) => item.id === card.dataset.panelId
                );

            openLightbox(currentIndex);
        };

        card.addEventListener("click", openPanel);

        card.addEventListener("keydown", (event) => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();
                openPanel();
            }

        });

    });


    /* =========================
       DESCHIDERE LIGHTBOX
    ========================= */

    function openLightbox(index) {

        if (
            !lightbox ||
            activeItems.length === 0
        ) {
            return;
        }


        if (
            index < 0 ||
            index >= activeItems.length
        ) {
            currentIndex = 0;

        } else {

            currentIndex = index;

        }


        updateLightbox();


        lightbox.classList.add("active");


        lightbox.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body.classList.add("lightbox-open");

    }


    /* =========================
       ACTUALIZARE LIGHTBOX
    ========================= */

    function updateLightbox() {

        const item =
            activeItems[currentIndex];


        if (!item) {
            return;
        }


        if (lightboxImage) {

            lightboxImage.src =
                item.image;

            lightboxImage.alt =
                item.name;

        }


        if (lightboxName) {

            lightboxName.textContent =
                item.name;

        }


        if (lightboxCategory) {

            lightboxCategory.textContent =
                formatCategory(item.category);

        }

        if (lightboxContent) {

            lightboxContent.setAttribute(
                "aria-label",
                item.category === "panou"
                    ? "Previzualizare panou"
                    : "Previzualizare model"
            );

        }

        /*
           Ascundem săgețile dacă există
           o singură imagine în colecție.
        */

        const showNavigation =
            activeItems.length > 1;

        const itemLabel =
            item.category === "panou"
                ? "Panoul"
                : "Modelul";


        if (lightboxPrev) {

            lightboxPrev.hidden =
                !showNavigation;

            lightboxPrev.setAttribute(
                "aria-label",
                `${itemLabel} anterior`
            );

        }


        if (lightboxNext) {

            lightboxNext.hidden =
                !showNavigation;

            lightboxNext.setAttribute(
                "aria-label",
                `${itemLabel} următor`
            );

        }

    }


    /* =========================
       INCHIDERE LIGHTBOX
    ========================= */

    function closeLightbox() {

        if (!lightbox) {
            return;
        }


        lightbox.classList.remove("active");


        lightbox.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.classList.remove("lightbox-open");

    }


    /* =========================
       IMAGINE ANTERIOARA
    ========================= */

    function showPrevious() {

        if (activeItems.length === 0) {
            return;
        }


        currentIndex--;


        if (currentIndex < 0) {

            currentIndex =
                activeItems.length - 1;

        }


        updateLightbox();

    }


    /* =========================
       IMAGINE URMATOARE
    ========================= */

    function showNext() {

        if (activeItems.length === 0) {
            return;
        }


        currentIndex++;


        if (
            currentIndex >=
            activeItems.length
        ) {

            currentIndex = 0;

        }


        updateLightbox();

    }


    /* =========================
       BUTOANE LIGHTBOX
    ========================= */

    if (lightboxClose) {

        lightboxClose.addEventListener(
            "click",
            closeLightbox
        );

    }


    if (lightboxPrev) {

        lightboxPrev.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();

                showPrevious();

            }
        );

    }


    if (lightboxNext) {

        lightboxNext.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();

                showNext();

            }
        );

    }

    /* =========================
    CLICK PE FUNDAL
    ========================= */

    if (lightboxBackdrop) {
        lightboxBackdrop.addEventListener(
            "click",
            closeLightbox
        );
    }


    /* =========================
       TASTATURA
    ========================= */

    document.addEventListener(
        "keydown",
        (event) => {

            if (
                !lightbox ||
                !lightbox.classList.contains(
                    "active"
                )
            ) {
                return;
            }


            if (event.key === "Escape") {

                closeLightbox();

            }


            if (event.key === "ArrowLeft") {

                showPrevious();

            }


            if (event.key === "ArrowRight") {

                showNext();

            }

        }
    );


    /* =========================
       INITIALIZARE
    ========================= */

    renderTemplates(visibleTemplates);

});
