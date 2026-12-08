(() => {
    "use strict";

    if (window.PLAuth) {
        return;
    }

    const tokenKey = "plp.accessToken";
    const userKey = "plp.currentUser";
    const apiBase = window.PL_API_BASE_URL
        || `${window.location.protocol}//${window.location.hostname || "127.0.0.1"}:8000/api/v1`;

    function session() {
        const token = localStorage.getItem(tokenKey);
        if (!token) {
            return null;
        }

        try {
            return { token, user: JSON.parse(localStorage.getItem(userKey) || "null") };
        } catch {
            clearSession();
            return null;
        }
    }

    function saveSession(accessToken, user) {
        localStorage.setItem(tokenKey, accessToken);
        localStorage.setItem(userKey, JSON.stringify(user));
    }

    function saveUser(user) {
        localStorage.setItem(userKey, JSON.stringify(user));
    }

    function clearSession() {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
    }

    async function request(path, options = {}) {
        const headers = new Headers(options.headers || {});
        const token = localStorage.getItem(tokenKey);
        if (token && !headers.has("Authorization")) {
            headers.set("Authorization", `Bearer ${token}`);
        }
        if (options.body && !headers.has("Content-Type")) {
            headers.set("Content-Type", "application/json");
        }

        let response;
        try {
            response = await fetch(`${apiBase}${path}`, { ...options, headers });
        } catch (error) {
            throw new Error("Impossible de joindre le serveur. Vérifiez que le backend est démarré.");
        }

        const body = response.status === 204 ? null : await response.json().catch(() => null);
        if (!response.ok) {
            const detail = body?.detail;
            const message = Array.isArray(detail)
                ? detail.map((item) => item.msg).join(" ")
                : detail || `La requête a échoué (${response.status}).`;
            const error = new Error(message);
            error.status = response.status;
            throw error;
        }
        return body;
    }

    window.PLAuth = {
        request,
        session,
        saveSession,
        saveUser,
        clearSession,
        apiBase
    };
})();
