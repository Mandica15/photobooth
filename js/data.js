(() => {
    const localGalleryItems = {
        template: [
            {
                id: "botez-01",
                name: "Botez 01",
                category: "botez",
                image: "assets/images/templates/botez/botez-01.png"
            },
            {
                id: "botez-02",
                name: "Botez 02",
                category: "botez",
                image: "assets/images/templates/botez/botez-02.png"
            },
            {
                id: "majorat-01",
                name: "Majorat 01",
                category: "majorat",
                image: "assets/images/templates/majorat/majorat-01.png"
            }
        ],
        panel: [
            {
                id: "panou-01",
                name: "Panou 01",
                category: "panou",
                image: "assets/images/panouri/panou-01.png"
            },
            {
                id: "panou-02",
                name: "Panou 02",
                category: "panou",
                image: "assets/images/panouri/panou-02.png"
            }
        ]
    };

    async function getPackages() {
        return CONFIG.packages;
    }

    function getLocalGalleryItems(kind) {
        return (localGalleryItems[kind] || []).map((item) => ({ ...item }));
    }

    window.PhotoBoothData = {
        getPackages,
        getLocalGalleryItems
    };
})();
