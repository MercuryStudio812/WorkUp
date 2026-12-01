document.addEventListener("DOMContentLoaded", () => {
    const phoneInput = document.querySelectorAll(".login-input")[0];
    const passwordInput = document.querySelectorAll(".login-input")[1];
    const loginButton = document.querySelector(".login-button");
    const loginWindow = document.querySelector(".login-block"); 

    let att = loginWindow.getAttribute("data-loginClass");

    function checkPhone(number) {
        number = number.trim();
        if (number.startsWith("+7")) number = "8" + number.slice(2);
        if (number[0] !== "8") return false;
        if (number.length !== 11) return false;
        if (/[^0-9]/.test(number)) return false;
        return true;
    }

    function checkPassword(password) {
        password = password.trim();
        if (password.length < 8 || password.length > 12) return false;
        if (/[а-яА-Я]/.test(password)) return false;
        return true;
    }

    async function loginWorker(){
        try{
            const res = await fetch("http://127.0.0.1:5000/loginWorker", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    phone: phoneInput.value.trim(),
                    password: passwordInput.value.trim()
                })
            });

            if(!res.ok){
                const text = await res.text();
                throw new Error(`HTTP ${res.status}: ${text}`);
            }

            const data = await res.json();
            const token = data["token"];
            alert(data["message"]);

            localStorage.setItem("client-token", token);
            alert("Token saved!");

            return true;
        }
        catch(e){
            alert("Ошибка входа: " + e);
            return false;
        }
    }

    loginButton.addEventListener("click", async () => {
        if(checkPhone(phoneInput.value) && checkPassword(passwordInput.value)){
            att = loginWindow.getAttribute("data-loginClass");
            alert(att);
            if(att == "worker"){
                alert("Request");
                const response = await loginWorker();

                if(response == true){
                    alert("Successfully");
                    window.location.href = "board.html";
                }
                else{
                    alert("Error in login process")
                }
            }
        }
        else{
            alert("Incorrect phone or password")
            return;
        }
    });
});