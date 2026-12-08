(() => {
    "use strict";

    if (localStorage.getItem("plp.accessToken")) {
        return;
    }

    const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    window.location.replace(`/login.html?next=${encodeURIComponent(returnTo)}`);
})();
