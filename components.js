async function injectComponent(selector, file) {
    const placeholder = document.querySelector(selector);
    if (!placeholder) {
        throw new Error(`Emplacement introuvable : ${selector}`);
    }

    const response = await fetch(file);
    if (!response.ok) {
        throw new Error(`Impossible de charger ${file} (${response.status})`);
    }

    placeholder.innerHTML = await response.text();
}

async function loadComponents() {
    const publicPages = ["/", "/index.html", "/login.html", "/register.html"];
    if (!publicPages.includes(window.location.pathname)
        && !localStorage.getItem("plp.accessToken")) {
        const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        window.location.replace(`/login.html?next=${encodeURIComponent(returnTo)}`);
        return;
    }

    const footerPlaceholder = document.querySelector("#site-footer");

    await Promise.all([
        injectComponent("#site-header", "/header.html"),
        ...(footerPlaceholder ? [injectComponent("#site-footer", "/footer.html")] : [])
    ]);

    if (document.querySelector("#site-settings")) {
        await injectComponent("#site-settings", "/settings.html");
    }

    if (!window.PLAuth) {
        await loadScript("/auth.js");
    }
    await loadScript("/script.js");
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`Impossible de charger ${src}`));
        document.body.appendChild(script);
    });
}

loadComponents().catch((error) => {
    console.error("Erreur lors du chargement des éléments communs :", error);
    document.querySelectorAll("#site-header, #site-footer").forEach((placeholder) => {
        placeholder.textContent = "Impossible de charger cette partie de la page.";
    });
});
