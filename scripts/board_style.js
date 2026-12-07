document.addEventListener("DOMContentLoaded", () => {
    const filtersButton = document.querySelector(".filters-button");
    const filtersWindow = document.querySelector(".filters");
    const mainWindow = document.querySelector("main");
    const closeFilters = document.querySelector(".close-filters");

    const specSelect = document.querySelectorAll(".filters-select")[0];
    const citySelect = document.querySelectorAll(".filters-select")[1];

    let specialties = [];
    let cities = [];

    fetch('./scripts/filters.json')
        .then((response) => {
            if (!response.ok) throw new Error("Ошибка сети");
            return response.json();
        })
        .then((data) => {
            specialties = data.specialties;
            cities = data.cities;
            
            console.log("Специальности:", specialties);
            console.log("Города:", cities);

            specialties.forEach((item) => {
                let opt = document.createElement("option");
                opt.value = item;
                opt.textContent = item;
                opt.classList.add("filter");
                specSelect.appendChild(opt);
            });

            cities.forEach((item) => {
                let opt = document.createElement("option");
                opt.value = item;
                opt.textContent = item;
                opt.classList.add("filter");
                citySelect.appendChild(opt);
            });
        })
        .catch((error) => {
            console.error("Ошибка загрузки JSON:", error);
            console.log("Ошибка загрузки JSON. Подробности в консоли (F12)."); 
        });

        filtersButton.addEventListener("click", () => {
            mainWindow.style.display = "none";
            filtersWindow.style.display = "flex";   
        });
        closeFilters.addEventListener("click", () => {
            mainWindow.style.display = "flex";
            filtersWindow.style.display = "none";   
        });
});