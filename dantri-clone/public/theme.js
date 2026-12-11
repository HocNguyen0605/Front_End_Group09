try {
    var t = JSON.parse(localStorage.getItem("theme"));
    if (t !== "dark" && t !== "light" && t !== "reading") {
        t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    document.documentElement.dataset.theme = t;
} catch (e) {}