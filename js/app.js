document.addEventListener("DOMContentLoaded", async () => {

    /* =========================
       MOBILE MENU
    ========================= */

    const menuToggle =
        document.getElementById("menuToggle");

    const mobileMenu =
        document.getElementById("mobileMenu");


    const closeMobileMenu = () => {

        if (!menuToggle || !mobileMenu) {
            return;
        }

        menuToggle.classList.remove("active");
        mobileMenu.classList.remove("active");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        menuToggle.setAttribute(
            "aria-label",
            "Deschide meniul"
        );

    };


    if (menuToggle && mobileMenu) {

        menuToggle.addEventListener("click", () => {

            const isOpen =
                menuToggle.classList.toggle("active");

            mobileMenu.classList.toggle(
                "active",
                isOpen
            );

            menuToggle.setAttribute(
                "aria-expanded",
                isOpen ? "true" : "false"
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen
                    ? "Închide meniul"
                    : "Deschide meniul"
            );

        });


        const mobileLinks =
            mobileMenu.querySelectorAll("a");


        mobileLinks.forEach((link) => {

            link.addEventListener(
                "click",
                closeMobileMenu
            );

        });

    }

    const mainSections =
        document.querySelectorAll("main > section");

    const updateGalleryVisibility = (hash = window.location.hash) => {

        const selectedGallery =
            hash === "#modele" ||
            hash === "#panouri" ||
            hash === "#recomandari"
                ? hash.slice(1)
                : null;

        mainSections.forEach((section) => {

            const isGallery =
                section.id === "modele" ||
                section.id === "panouri" ||
                section.id === "recomandari";

            section.hidden = selectedGallery
                ? section.id !== selectedGallery
                : isGallery;

        });

    };

    updateGalleryVisibility();

    document.querySelectorAll('a[href^="#"]').forEach((link) => {

        link.addEventListener("click", () => {
            updateGalleryVisibility(link.getAttribute("href"));
        });

    });

    window.addEventListener(
        "hashchange",
        () => updateGalleryVisibility()
    );



    /* =========================
       PACHETE
    ========================= */

    const packagesGrid =
        document.getElementById("packagesGrid");

    let packages =
        Array.isArray(CONFIG.packages)
            ? CONFIG.packages
            : [];

    const escapeHTML = (value) => {
        return String(value ?? "").replace(/[&<>"']/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    };

    const renderPackages = async () => {
        if (!packagesGrid) {
            return;
        }

        try {
            packages = await PhotoBoothData.getPackages();
        } catch (error) {
            console.error("Nu am putut încărca pachetele.", error);
            packagesGrid.textContent =
                "Pachetele nu sunt disponibile momentan. Încearcă din nou mai târziu.";
            return;
        }

        packagesGrid.innerHTML = "";

        packages.forEach((packageItem) => {

            const card =
                document.createElement("article");


            card.className = "package-card";


            if (packageItem.popular) {
                card.classList.add("popular");
            }


            /* Beneficii */

            const features =
                packageItem.features
                    .map((feature) => {
                        const notIncluded =
                            /nu este inclus/i.test(feature);

                        return `
                                <li class="${notIncluded ? "not-included" : "included"}">
                                    ${escapeHTML(feature)}
                                </li>
                        `;

                    })
                    .join("");


            /* Preț */

            const price =
                packageItem.price !== null
                    ? `
                        <div class="package-price">

                            <span
                                class="price-number"
                                data-price="${packageItem.price}"
                            >
                                0
                            </span>

                            <span class="price-currency">
                                lei
                            </span>

                        </div>
                    `
                    : `
                        <div class="package-price custom-price">
                            Cere ofertă
                        </div>
                    `;


            /* Badge Recomandat */

            const popularBadge =
                packageItem.popular
                    ? `
                        <div class="package-badge">
                            Recomandat
                        </div>
                    `
                    : "";


            /* Text buton */

            const buttonText =
                packageItem.price !== null
                    ? "Alege pachetul"
                    : "Cere ofertă";


            /* Conținut card */

            card.innerHTML = `

                ${popularBadge}

                <div class="package-content">

                    <h3>
                    ${escapeHTML(packageItem.name)}
                    </h3>

                    <p class="package-description">
                    ${escapeHTML(packageItem.description)}
                    </p>

                    ${price}

                    <ul class="package-features">
                        ${features}
                    </ul>

                    <a
                        href="#contact"
                        class="btn btn-primary package-select"
                        data-package="${escapeHTML(packageItem.id)}"
                    >
                        ${buttonText}
                    </a>

                </div>

            `;


            packagesGrid.appendChild(card);

        });
    };

    /* =========================
       SELECTARE PACHET
    ========================= */

    if (packagesGrid) {
        packagesGrid.addEventListener("click", (event) => {
            const button = event.target.closest(".package-select");

            if (!button) {
                return;
            }


            const packageId =
                button.dataset.package;


            const selectedPackage =
                packages.find(
                    (item) =>
                        item.id === packageId
                );


            if (!selectedPackage) {
                return;
            }


            let selections = {};


            try {

                selections =
                    JSON.parse(
                        sessionStorage.getItem(
                            "photoBoothSelections"
                        )
                    ) || {};

            } catch (error) {

                selections = {};

            }


            selections.package = {

                id: selectedPackage.id,

                name: selectedPackage.name,

                price: selectedPackage.price

            };


            sessionStorage.setItem(
                "photoBoothSelections",
                JSON.stringify(selections)
            );

            const packageField =
                document.querySelector(
                    '#contactForm [name="package"]'
                );

            if (packageField) {
                packageField.value = selectedPackage.id;
            }

        });
    }

    await renderPackages();



    /* =========================
       ANIMATIE PRETURI
    ========================= */

    const showFinalPrice = (element) => {

        const target =
            Number(element.dataset.price);


        if (!Number.isFinite(target)) {
            return;
        }


        element.textContent =
            target.toLocaleString("ro-RO");

    };


    const animatePrice = (element) => {

        const target =
            Number(element.dataset.price);


        if (!Number.isFinite(target)) {
            return;
        }


        const duration = 2000;

        let startTime = null;


        const updatePrice = (currentTime) => {

            if (startTime === null) {
                startTime = currentTime;
            }


            const elapsed =
                currentTime - startTime;


            const progress =
                Math.min(
                    elapsed / duration,
                    1
                );


            /*
               Animație ease-out:
               rapidă la început,
               lentă spre final.
            */

            const eased =
                1 - Math.pow(
                    1 - progress,
                    3
                );


            const currentValue =
                Math.round(
                    target * eased
                );


            element.textContent =
                currentValue.toLocaleString(
                    "ro-RO"
                );


            if (progress < 1) {

                requestAnimationFrame(
                    updatePrice
                );

            } else {

                showFinalPrice(element);

                element.classList.add(
                    "price-finished"
                );

            }

        };


        requestAnimationFrame(updatePrice);

    };


    const prefersReducedMotion =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


    const initializePriceAnimations = () => {
        const priceNumbers =
            document.querySelectorAll(".price-number");

        if (prefersReducedMotion) {

            priceNumbers.forEach((price) => {
                showFinalPrice(price);
            });

        } else if ("IntersectionObserver" in window) {

            const priceObserver =
                new IntersectionObserver(

                    (entries, observer) => {

                        entries.forEach((entry) => {

                            if (!entry.isIntersecting) {
                                return;
                            }


                            animatePrice(entry.target);

                            observer.unobserve(
                                entry.target
                            );

                        });

                    },

                    {
                        threshold: 0.65
                    }

                );


            priceNumbers.forEach((price) => {

                priceObserver.observe(price);

            });

        } else {

            priceNumbers.forEach(animatePrice);

        }

    };

    initializePriceAnimations();

});
