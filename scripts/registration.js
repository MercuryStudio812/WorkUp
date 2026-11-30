document.addEventListener("DOMContentLoaded", () => {
    const phoneInput = document.querySelectorAll(".reg-input")[0];
    const passwordInput = document.querySelectorAll(".reg-input")[1];
    const doublePasswordInput = document.querySelectorAll(".reg-input")[2];
    const checkLines = document.querySelectorAll(".check-text");
    const placeholders = document.querySelectorAll(".reg-placeholder");
    const registrationButton = document.querySelector(".registration-button");

    const loginWindow = document.querySelector(".login-block");

    let goodPassword = false;
    let doublePassword = false;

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

    async function registration_worker(_full_name, _phone, _password, _city=null, _specialty=null) {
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
                specialty: _specialty,
            }),
        });

        if (!res.ok) {
            const text = await res.text();
            throw new Error(`HTTP ${res.status}: ${text}`);
        }

        const data = await res.json();
        console.log(data);
        return data;
    }

    registrationButton.addEventListener("click", async () => {
        const data_att = loginWindow.getAttribute("data-loginClass");
        if(goodPassword && doublePassword && checkPhone(phoneInput.value))
        {
            if(data_att == "worker"){
                try{
                    let data = await registration_worker("test", phoneInput.value.trim(), passwordInput.value.trim());
                    alert(JSON.stringify(data));
                }
                catch(e){
                    console.error(e);
                    alert("Ошибка: " + e.message);
                }
            }
        }
        else{
            alert("failed to registration")
        }
    });
});