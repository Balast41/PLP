const themeStorageKey = "plp.theme";
const languageStorageKey = "plp.language";

const translations = {
    fr: {
        "header.login": "Connexion",
        "header.register": "Inscription",
        "header.logout": "Déconnexion",
        "header.exercises": "Exercices",
        "header.program": "Programme",
        "header.users": "Utilisateurs",
        "header.planning": "Planning",
        "header.freeTry": "Essai gratuit"
    },
    en: {
        "header.login": "Login",
        "header.register": "Register",
        "header.logout": "Logout",
        "header.exercises": "Exercises",
        "header.program": "Program",
        "header.users": "Users",
        "header.planning": "Planning",
        "header.freeTry": "Free Trial"
    }
};

function updateHeader(user = PLAuth.session()?.user) {
    const signedIn = Boolean(user);
    const userName = document.getElementById("userName");
    const loginButton = document.getElementById("loginButton");
    const registerButton = document.getElementById("registerButton");
    const logoutButton = document.getElementById("logoutButton");
    const pdpImage = document.getElementById("userPDP");

    if (userName) {
        userName.textContent = user?.username || "";
        userName.hidden = !signedIn;
    }
    if (loginButton) loginButton.hidden = signedIn;
    if (registerButton) registerButton.hidden = signedIn;
    if (logoutButton) logoutButton.hidden = !signedIn;
    if (pdpImage) pdpImage.hidden = !signedIn;

    ["ExercicesButton", "UsersButton", "PlanningButton", "exos1B", "exos2B", "exos3B"]
        .forEach((id) => {
            const element = document.getElementById(id);
            if (element) element.hidden = !signedIn;
        });

    if (logoutButton && !logoutButton.dataset.configured) {
        logoutButton.dataset.configured = "true";
        logoutButton.addEventListener("click", async () => {
            try {
                await PLAuth.request("/auth/logout", { method: "POST" });
            } catch (error) {
                console.error("La révocation de la session sur le serveur a échoué.", error);
                window.alert("La déconnexion locale est effectuée, mais le serveur n'a pas confirmé la révocation de la session.");
            } finally {
                PLAuth.clearSession();
                window.location.assign("/index.html");
            }
        });
    }
}

function setAuthMessage(message, isError = false) {
    const element = document.getElementById("authMessage");
    if (!element) return;
    element.textContent = message;
    element.hidden = !message;
    element.dataset.error = String(isError);
}

function safeReturnPath() {
    const requested = new URLSearchParams(window.location.search).get("next");
    if (!requested || !requested.startsWith("/") || requested.startsWith("//")) {
        return "/exosR.html";
    }
    const url = new URL(requested, window.location.origin);
    if (url.origin !== window.location.origin
        || ["/login.html", "/register.html"].includes(url.pathname)) {
        return "/exosR.html";
    }
    return `${url.pathname}${url.search}${url.hash}`;
}

function configureLoginForm() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    if (new URLSearchParams(window.location.search).has("registered")) {
        setAuthMessage("Votre compte a été créé. Vous pouvez maintenant vous connecter.");
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const submitButton = form.querySelector('[type="submit"]');
        submitButton.disabled = true;
        setAuthMessage("");
        try {
            const result = await PLAuth.request("/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email: form.elements.email.value.trim(),
                    password: form.elements.password.value
                })
            });
            PLAuth.saveSession(result.access_token, result.user);
            window.location.assign(safeReturnPath());
        } catch (error) {
            setAuthMessage(error.message, true);
        } finally {
            submitButton.disabled = false;
        }
    });
}

function configureRegisterForm() {
    const form = document.getElementById("registerForm");
    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const password = form.elements.password;
        const confirmPassword = form.elements.confirmPassword;
        if (password.value !== confirmPassword.value) {
            confirmPassword.setCustomValidity("Les mots de passe ne correspondent pas.");
            confirmPassword.reportValidity();
            confirmPassword.setCustomValidity("");
            return;
        }

        const submitButton = form.querySelector('[type="submit"]');
        submitButton.disabled = true;
        setAuthMessage("");
        try {
            await PLAuth.request("/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    username: form.elements.username.value.trim(),
                    email: form.elements.email.value.trim(),
                    password: password.value,
                    role: form.elements.role.value
                })
            });
            window.location.assign("/login.html?registered=1");
        } catch (error) {
            setAuthMessage(error.message, true);
        } finally {
            submitButton.disabled = false;
        }
    });
}

function configureMobileHeader() {
    const menuButton = document.getElementById("menuButton");
    const menu = document.getElementById("headerMenu");
    if (!menuButton || !menu) return;

    const closeMenu = () => {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Ouvrir le menu");
        menu.classList.remove("is-open");
    };

    menuButton.addEventListener("click", () => {
        const isOpen = menuButton.getAttribute("aria-expanded") === "true";
        menuButton.setAttribute("aria-expanded", String(!isOpen));
        menuButton.setAttribute("aria-label", isOpen ? "Ouvrir le menu" : "Fermer le menu");
        menu.classList.toggle("is-open", !isOpen);
    });
    menu.addEventListener("click", (event) => {
        if (event.target.closest("button")) closeMenu();
    });
    window.addEventListener("resize", () => {
        if (window.innerWidth > 700) closeMenu();
    });
}

function configureSettingsPanel() {
    const settingsButton = document.getElementById("settingsButton");
    const settingsPanel = document.getElementById("settingsPanel");
    const settingsContent = document.getElementById("settingsContent");
    if (!settingsButton || !settingsPanel || !settingsContent) return;

    settingsButton.addEventListener("click", () => {
        const isOpen = settingsButton.getAttribute("aria-expanded") === "true";
        settingsButton.setAttribute("aria-expanded", String(!isOpen));
        settingsButton.setAttribute("aria-label", isOpen ? "Ouvrir les paramètres" : "Fermer les paramètres");
        settingsContent.setAttribute("aria-hidden", String(isOpen));
        settingsPanel.classList.toggle("is-open", !isOpen);
    });
}

function configureTheme() {
    const themeSelect = document.getElementById("themeSelect");
    if (!themeSelect) return;

    const savedTheme = localStorage.getItem(themeStorageKey)
        ?? localStorage.getItem("plp.homeTheme");
    const theme = savedTheme === "dark" ? "dark" : "light";
    document.body.dataset.theme = theme;
    themeSelect.value = theme;
    themeSelect.addEventListener("change", () => {
        const selectedTheme = themeSelect.value === "dark" ? "dark" : "light";
        document.body.dataset.theme = selectedTheme;
        localStorage.setItem(themeStorageKey, selectedTheme);
    });
}

function configureLanguage() {
    const languageSelects = [
        document.getElementById("headerLanguageSelect"),
        document.getElementById("languageSelect")
    ].filter(Boolean);
    if (!languageSelects.length) return;

    const supportedLanguages = new Set(
        Array.from(languageSelects[0].options, (option) => option.value)
    );
    const savedLanguage = localStorage.getItem(languageStorageKey);
    const selectedLanguage = supportedLanguages.has(savedLanguage)
        ? savedLanguage
        : languageSelects[0].value;

    languageSelects.forEach((select) => {
        select.value = selectedLanguage;
        select.addEventListener("change", () => {
            const language = select.value;
            localStorage.setItem(languageStorageKey, language);
            languageSelects.forEach((languageSelect) => {
                languageSelect.value = language;
                applyLanguage(language);
            });
        });
    });
}

function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const checkboxId = inputId === "confirmPassword" ? "showConfirmPassword" : "showPassword";
    const checkbox = document.getElementById(checkboxId);
    if (input && checkbox) input.type = checkbox.checked ? "text" : "password";
}

function applyLanguage(language) {
    const dictionary = translations[language] || translations.fr;
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
        const text = dictionary[element.dataset.i18n] ?? translations.fr[element.dataset.i18n];
        if (text !== undefined) element.textContent = text;
    });
}

async function initializeAuthentication() {
    const publicPages = ["/", "/index.html", "/login.html", "/register.html"];
    const path = window.location.pathname;
    const isPublicPage = publicPages.includes(path);
    const currentSession = PLAuth.session();

    if (!currentSession) {
        updateHeader(null);
        if (!isPublicPage) {
            const returnTo = `${path}${window.location.search}${window.location.hash}`;
            window.location.replace(`/login.html?next=${encodeURIComponent(returnTo)}`);
        }
        return;
    }

    try {
        const user = await PLAuth.request("/users/me");
        PLAuth.saveUser(user);
        updateHeader(user);
        if (path === "/login.html" || path === "/register.html") {
            window.location.replace("/exosR.html");
        }
    } catch (error) {
        if (error.status === 401) PLAuth.clearSession();
        updateHeader(null);
        if (!isPublicPage) {
            const query = error.status === 401 ? "?reason=expired" : "?reason=offline";
            window.location.replace(`/login.html${query}`);
        } else if (error.status !== 401) {
            setAuthMessage(error.message, true);
        }
    }
}

window.togglePasswordVisibility = togglePasswordVisibility;

updateHeader();
configureMobileHeader();
configureSettingsPanel();
configureTheme();
configureLanguage();
configureLoginForm();
configureRegisterForm();
initializeAuthentication();
