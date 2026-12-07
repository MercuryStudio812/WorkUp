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

    async function loginUser(url) {
        try {
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    phone: phoneInput.value.trim(),
                    password: passwordInput.value.trim()
                })
            });

            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            const data = await res.json();
            localStorage.setItem("client-token", data.token);
            return true;
        } catch (e) {
            alert("Ошибка входа: " + e.message);
            return false;
        }
    }

    loginButton.addEventListener("click", async () => {
        if (!checkPhone(phoneInput.value) || !checkPassword(passwordInput.value)) {
            alert("Incorrect phone or password");
            return;
        }

        const att = loginWindow.getAttribute("data-loginClass");
        let url = "";

        if (att === "worker") {
            url = "http://127.0.0.1:5000/loginWorker";
        } else if (att === "employer") {
            url = "http://127.0.0.1:5000/loginEmployer";
        } else {
            alert("Unknown role");
            return;
        }

        const success = await loginUser(url);
        
        if (success) {
            window.location.href = "/board.html";
        }
    });
});