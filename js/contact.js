document.addEventListener("DOMContentLoaded", () => {

    const whatsappButton =
        document.getElementById("whatsappButton");

    if (whatsappButton) {

        const whatsappNumber =
            typeof CONFIG !== "undefined" &&
            CONFIG.business &&
            CONFIG.business.whatsapp
                ? String(CONFIG.business.whatsapp).replace(/\D/g, "")
                : "";

        if (whatsappNumber) {

            const whatsappMessage =
                "Bună! Aș dori mai multe informații despre cabina foto pentru evenimentul meu.";

            whatsappButton.href =
                `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

            whatsappButton.hidden = false;

        } else {

            console.error(
                "CONFIG.business.whatsapp lipsește sau nu este valid."
            );

        }

    }

    const form =
        document.getElementById("contactForm");

    const status =
        document.getElementById("formStatus");

    const submitButton =
        document.getElementById("submitButton");

    const packageField =
        document.getElementById("package");


    if (!form || !status) {
        console.error("Formularul de contact nu a fost găsit.");
        return;
    }


    /* =========================
       PACHETE IN FORMULAR
    ========================= */

    if (packageField) {
        const populatePackages = async () => {
            try {
                const packages =
                    await PhotoBoothData.getPackages();

                packageField.replaceChildren();

                const placeholder =
                    document.createElement("option");

                placeholder.value = "";
                placeholder.textContent = "Alege pachetul";
                packageField.appendChild(placeholder);

                packages.forEach((packageItem) => {
                    const option =
                        document.createElement("option");

                    option.value = packageItem.id;
                    option.textContent =
                        `${packageItem.name} — ${packageItem.description} · ${packageItem.price.toLocaleString("ro-RO")} lei`;
                    packageField.appendChild(option);
                });

                const eventTypeField =
                    document.getElementById("eventType");

                if (eventTypeField) {
                    eventTypeField.addEventListener("change", () => {
                        const eventType =
                            eventTypeField.value;

                        const recommendedPackage =
                            packages.find((packageItem) =>
                                Array.isArray(packageItem.eventTypes) &&
                                packageItem.eventTypes.includes(eventType)
                            );

                        if (recommendedPackage) {
                            packageField.value = recommendedPackage.id;
                        }
                    });
                }

                try {
                    const selections =
                        JSON.parse(
                            sessionStorage.getItem(
                                "photoBoothSelections"
                            )
                        ) || {};

                    if (selections.package && selections.package.id) {
                        packageField.value = selections.package.id;
                    }
                } catch (error) {
                    console.warn(
                        "Nu am putut citi pachetul salvat.",
                        error
                    );
                }
            } catch (error) {
                console.error("Nu am putut încărca pachetele formularului.", error);
                showError(
                    "Lista pachetelor nu este disponibilă momentan. Poți trimite cererea fără să alegi un pachet."
                );
            }
        };

        populatePackages();
    }


    /* =========================
       SUBMIT FORMULAR
    ========================= */

    form.addEventListener("submit", async (event) => {

        event.preventDefault();


        /* Validare HTML */

        if (!form.checkValidity()) {

            form.reportValidity();

            return;

        }


        /* Verificăm configurarea */

        if (
            typeof CONFIG === "undefined" ||
            !CONFIG.googleScriptUrl
        ) {

            showError(
                "Formularul nu este configurat momentan."
            );

            console.error(
                "CONFIG.googleScriptUrl lipsește."
            );

            return;

        }


        const formData =
            new FormData(form);


        /* Honeypot */

        if (formData.get("website")) {

            showSuccess(
                "Cererea a fost trimisă."
            );

            return;

        }


        /* =========================
           BUTON - LOADING
        ========================= */

        if (submitButton) {

            submitButton.disabled = true;

            submitButton.textContent =
                "Se trimite...";

        }


        status.className =
            "form-status sending";

        status.textContent =
            "Trimitem cererea...";


        /* =========================
           DEBUG
        ========================= */

        console.log(
            "Apps Script URL:",
            CONFIG.googleScriptUrl
        );

        console.log(
            "Date trimise:",
            Object.fromEntries(
                formData.entries()
            )
        );


        /* =========================
           POST CATRE APPS SCRIPT
        ========================= */

        try {

            await fetch(
                CONFIG.googleScriptUrl,
                {
                    method: "POST",

                    mode: "no-cors",

                    body: formData
                }
            );


            showSuccess(
                "Cererea a fost trimisă cu succes! 📸"
            );

            form.reset();


        } catch (error) {

            console.error(
                "Eroare la trimiterea formularului:",
                error
            );


            showError(
                "Nu am putut trimite cererea. Încearcă din nou."
            );

        } finally {

            if (submitButton) {

                submitButton.disabled = false;

                submitButton.textContent =
                    "Cere oferta";

            }

        }

    });



    /* =========================
       SUCCESS / ERROR
    ========================= */

    function showSuccess(message) {

        status.textContent =
            message;

        status.className =
            "form-status success";

    }


    function showError(message) {

        status.textContent =
            message;

        status.className =
            "form-status error";

    }



});
