document.addEventListener("DOMContentLoaded", async () => {

    async function loadBoard(){
        try{
            const token = localStorage.getItem('client-token');
            if (!token) {
                alert("Вы не авторизованы. Войдите в аккаунт.");
                window.location.href = "/index.html"; 
                return false;
            }

            const res = await fetch("http://127.0.0.1:5000/board", {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if(!res.ok){
                const text = await res.text();
                throw new Error(`HTTP ${res.status}: ${text}`);
            }

            const data = await res.json();
            const user = data["user"];

            if (!user){
                alert("No data");
            }

            alert(JSON.stringify(data["user"]));

            return true;
        }
        catch(e){
            alert(e);
        }
    }

    await loadBoard();
});