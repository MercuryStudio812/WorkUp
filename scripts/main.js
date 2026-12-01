document.addEventListener("DOMContentLoaded", () => {
    const loginWindow = document.querySelector(".login-block"); 
    const loginButtons = document.querySelectorAll(".work-button");
    const loginLink = document.querySelectorAll(".header-link")[0];

    const loginText = document.querySelector(".login-text");
    const loginButton = document.querySelector(".login-button");
    const loginInputs = document.querySelectorAll(".login-input-container");

    const loginLabels = document.querySelectorAll(".login-input");
    const loginTexts = document.querySelectorAll(".login-input-text");
    const closeLogin = document.querySelector(".close-login-button");

    const startRegButton = document.querySelector(".sign-login");

    const regWindow = document.querySelector(".registration-block");
    const regText = document.querySelector(".reg-text");

    function changeRole(){
        if (loginWindow.getAttribute("data-loginClass") == "employer"){
            loginText.textContent = "Войти в аккаунт работодателя";
            regText.textContent = "Создать аккаунт работодателя";
        }
        else{
            loginText.textContent = "Войти в аккаунт соискателя";
            regText.textContent = "Создать аккаунт соискателя";
        }
    }

    function checkPhone() {
        let number = loginLabels[0].value.trim();
        if (number.startsWith("+7")) number = "8" + number.slice(2);
        if (number[0] !== "8") return false;
        if (number.length !== 11) return false;
        if (/[^0-9]/.test(number)) return false;
        return true;
    }

    function checkPassword() {
        const password = loginLabels[1].value;
        if (password.length < 8 || password.length > 12) return false;
        if (/[а-яА-Я]/.test(password)) return false;
        return true;
    }

    loginLabels.forEach((container, i) => {
        const input = container.querySelector("input") || container;
        input.addEventListener("blur", () => {
            const ok = (i === 0) ? checkPhone() : checkPassword();
            container.style.border = ok ? "0.7px solid blue" : "0.7px solid red";

            if (input.value.trim() !== "") {
                loginTexts[i].style.transform = "translate(-5px, -37px) scale(0.9)";
            } else {
                loginTexts[i].style.transform = ""; 
            }
        });
    });

    loginButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            loginWindow.style.display = "flex";
            if(btn == loginButtons[1]){
                loginWindow.setAttribute("data-loginClass", "worker");
                changeRole();
            }
            else{
                loginWindow.setAttribute("data-loginClass", "employer");
                changeRole();
            }
        });
    });
    closeLogin.addEventListener("click", () => {
        loginWindow.style.display = "none";
    });

    startRegButton.addEventListener("click", () => {
        loginWindow.style.display = "none";
        regWindow.style.display = "flex";
    });
});