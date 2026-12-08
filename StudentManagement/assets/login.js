const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");
const logoutButton = document.querySelector("#logout-button");
const username = "KezterKun";
const password = "KezterAdmin";

if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();
        loginError.textContent = "";

        const formData = new FormData(loginForm);
        const enteredUsername = formData.get("username");
        const enteredPassword = formData.get("password");

        if (enteredUsername !== username || enteredPassword !== password) {
            loginError.textContent = "Invalid username or password.";
            return;
        }

        sessionStorage.setItem("mlddsLoggedIn", "true");
        window.location.assign("/students");
    });
} else if (sessionStorage.getItem("mlddsLoggedIn") !== "true") {
    window.location.replace("/");
}

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        sessionStorage.removeItem("mlddsLoggedIn");
        window.location.assign("/");
    });
}
