document.addEventListener("DOMContentLoaded", () => {
    const phoneInput = document.querySelectorAll(".reg-input")[0];
    const passwordInput = document.querySelectorAll(".reg-input")[1];
    const doublePasswordInput = document.querySelectorAll(".reg-input")[2];
    const checkLines = document.querySelectorAll(".check-text");
    const placeholders = document.querySelectorAll(".reg-placeholder");
    const registrationButton = document.querySelector(".registration-button");

    const registrationWindow = document.querySelector(".registration-block");
    const nextRegistrationWindow = document.querySelector(".registration-next-window");
    const nameInput = document.querySelectorAll(".reg-input")[3];
    const fullNameInput = document.querySelectorAll(".reg-input")[4];
    const fatherNameInput = document.querySelectorAll(".reg-input")[5];
    const cityInput = document.querySelectorAll(".reg-input")[6];
    const specialtyInput = document.querySelectorAll(".reg-input")[7];
    const nextContainer = document.querySelector(".reg-next-blocks");

    const nButtons = document.querySelectorAll(".next-button");
    const bButtons = document.querySelectorAll(".back-button");

    const loginWindow = document.querySelector(".login-block");

    let goodPassword = false;
    let doublePassword = false;
    let goodName = false;
    let goodFullname = false;
    let goodFatherName = false;
    let goodCity = false;
    let goodSpecialty = false;

    function checkPassword(){
        let password = passwordInput.value;
        let len = password.length;

        if(len < 8 || len > 12){
            checkLines[0].style.color = "rgb(154, 1, 1)";
            passwordInput.style.borderColor = "red";
            goodPassword = false;
        }
        else{
            checkLines[0].style.color = "green";
            passwordInput.style.borderColor = "blue";
            goodPassword = true;
        }
        if(/[A-Z]/.test(password)){
            checkLines[1].style.color = "green";
        }
        else{
            checkLines[1].style.color = "rgb(154, 1, 1)";
            passwordInput.style.borderColor = "red";
            goodPassword = false;
        }
        if(/[0-9]/.test(password)){
            checkLines[2].style.color = "green";
        }
        else{
            checkLines[2].style.color = "rgb(154, 1, 1)";
            passwordInput.style.borderColor = "red";
            goodPassword = false;
        }
        if (/[а-яА-ЯёЁ]/.test(password)) {
            passwordInput.style.borderColor = "red"; 
            goodPassword = false;
        }

        
        return goodPassword;

    }

    function checkPhone(number) {
        number = number.trim();
        if (number.startsWith("+7")) number = "8" + number.slice(2);
        if (number[0] !== "8") return false;
        if (number.length !== 11) return false;
        if (!/^\d{11}$/.test(number)) return false;
        return true;
    }
     
    function checkTextInput(input, isRequired=true, minLen = 2){
        const val = input.value.trim();
        let goodVarible = true;
        
        if(isRequired && /^[а-яА-ЯёЁ\s-]+$/.test(val) && val.length >= minLen){
            input.style.borderColor = "blue";
            goodVarible = true;
        }
        else if(!isRequired && ((/^[а-яА-ЯёЁ\s-]+$/.test(val) && val.length >= minLen) || val.length == 0)){
            input.style.borderColor = "blue";
            goodVarible = true;
        }
        else{
            input.style.borderColor = "red";
            goodVarible = false;
        }

        return goodVarible;
    }

    phoneInput.addEventListener("input", () => {
        if(checkPhone(phoneInput.value)){
            phoneInput.style.borderColor = "blue";
        }
        else{
            phoneInput.style.borderColor = "red";
        }
    });

    nameInput.addEventListener("input", () => {
        goodName = checkTextInput(nameInput, true);
    });
    fullNameInput.addEventListener("input", () => {
        goodFullname = checkTextInput(fullNameInput, true);
    });
    fatherNameInput.addEventListener("input", () => {
        goodFatherName = checkTextInput(fatherNameInput, false, 4);
    });
    cityInput.addEventListener("input", () => {
        goodCity = checkTextInput(cityInput, false, 3);
    });
    specialtyInput.addEventListener("input", () => {
        goodSpecialty = checkTextInput(specialtyInput, true, 4);
    });

    document.querySelectorAll(".reg-input").forEach((input, i) => {
        input.addEventListener("blur", () => {
            if (input.value.trim() !== "") {
                placeholders[i].style.transform = "translate(-5px, -37px) scale(0.9)";
            } else {
                placeholders[i].style.transform = ""; 
            }
        });
    });

    passwordInput.addEventListener("input", checkPassword);
    doublePasswordInput.addEventListener("input", () => {
        if(doublePasswordInput.value === passwordInput.value){
            doublePasswordInput.style.borderColor = "blue";
            doublePassword = true;
        }
        else{
            doublePasswordInput.style.borderColor = "red";
            doublePassword = false;
        }
    });

    bButtons[0].addEventListener("click", () => {
            registrationWindow.style.display = "flex";
            nextRegistrationWindow.style.display = "none";
    });
    bButtons[1].addEventListener("click", () => {
        document.querySelector(".reg-next-blocks").style.transform = "translateX(0)";
    })

    async function registration_worker(_full_name, _phone, _password, _city=null, _specialty) {
        const res = await fetch("http://127.0.0.1:5000/registrationWorker", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                full_name: _full_name,
                phone: _phone,
                password: _password,
                city: _city,
                specialty: _specialty
            })
        });

        if (!res.ok) {
            const text = await res.text();
            throw new Error(`HTTP ${res.status}: ${text}`);
        }

        const data = await res.json();
        console.log(data);
        return data;
    }

    registrationButton.addEventListener("click", () => {
        if (goodPassword && doublePassword && checkPhone(phoneInput.value)) {
            registrationWindow.style.display = "none";
            nextRegistrationWindow.style.display = "flex";

            document.querySelector(".reg-next-blocks").style.transform = "translateX(0)"; 
        }
    });

    nButtons[0].addEventListener("click", () => {
        if (goodName && goodFullname && goodFatherName) {
            document.querySelector(".reg-next-blocks").style.transform = "translateX(-100%)";
        } 
    });

    nButtons[1].addEventListener("click", async () => {
        if(!goodCity || !goodSpecialty){
            return;
        }

        const data_att = loginWindow.getAttribute("data-loginClass");
        if (data_att === "worker") {
            try {
                let fullName = `${nameInput.value} ${fullNameInput.value} ${fatherNameInput.value}`.trim();
                let data = await registration_worker(
                    fullName, 
                    phoneInput.value.trim(), 
                    passwordInput.value.trim(),
                    cityInput.value.trim(),
                    specialtyInput.value.trim()
                );
                
                alert("Успешно!");
                console.log(data);
            } catch (e) {
                alert("Ошибка: " + e.message);
            }
        }
    });
});