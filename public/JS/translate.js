
function formatarDataTopo(language) {
    const locales = {
        pt: "pt-BR",
        en: "en-US",
        es: "es-ES"
    };

    const locale = locales[language] || "pt-BR";

    const partes = new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric"
    }).formatToParts(new Date());

    const pegar = function (tipo) {
        const parte = partes.find(function (item) {
            return item.type === tipo;
        });

        return parte ? parte.value : "";
    };

    const semana = pegar("weekday");
    const dia = pegar("day");
    const mes = pegar("month").replace(".", "");
    const ano = pegar("year");

    const texto = language === "en"
        ? `${semana}, ${mes} ${dia} ${ano}`
        : `${semana}, ${dia} ${mes} ${ano}`;

    return texto.toLocaleUpperCase(locale);
}

function lerParametros(element) {
    const bruto = element.getAttribute("data-i18n-params");

    if (!bruto) {
        return undefined;
    }

    try {
        return JSON.parse(bruto);
    } catch (erro) {
        console.warn("[i18n] data-i18n-params inválido:", bruto);
        return undefined;
    }
}

function aplicarTraducoes() {
    document.querySelectorAll("[data-i18n]").forEach(function (element) {
        const key = element.getAttribute("data-i18n");

        if (!tExists(key)) {
            console.warn("[i18n] chave ausente:", key);
            return;
        }

        element.textContent = t(key, lerParametros(element));
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
        const key = element.getAttribute("data-i18n-placeholder");

        if (tExists(key)) {
            element.placeholder = t(key);
        }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach(function (element) {
        const key = element.getAttribute("data-i18n-aria-label");

        if (tExists(key)) {
            element.setAttribute("aria-label", t(key));
        }
    });

    document.querySelectorAll("[data-i18n-label]").forEach(function (element) {
        const key = element.getAttribute("data-i18n-label");

        if (tExists(key)) {
            element.setAttribute("label", t(key));
        }
    });

    document.querySelectorAll("[data-i18n-value]").forEach(function (element) {
        const key = element.getAttribute("data-i18n-value");

        if (!element.dataset.editado) {
            element.addEventListener("input", function () {
                element.dataset.editado = "1";
            }, { once: true });
        }

        if (!element.dataset.editado && tExists(key)) {
            element.value = t(key);
        }
    });

    document.querySelectorAll("[data-i18n-number]").forEach(function (element) {
        element.textContent = formatNumber(
            element.getAttribute("data-i18n-number")
        );
    });

    document.querySelectorAll("[data-i18n-date]").forEach(function (element) {
        element.textContent = formatarDataTopo(window.currentLanguage());
    });

    document.documentElement.lang = currentLocale();
}

async function translatePage(language) {
    try {
        await loadLanguage(
            language || localStorage.getItem("soundfy-language") || "pt"
        );
    } catch (erro) {
        console.error(erro);
        return;
    }

    aplicarTraducoes();

    window.notifyLanguageReady();

    document.dispatchEvent(new CustomEvent("soundfy:languagechange", {
        detail: {
            language: window.currentLanguage()
        }
    }));
}

async function changeLanguage(language) {
    await translatePage(language);
}

window.translatePage = translatePage;
window.changeLanguage = changeLanguage;

window.addEventListener("pageshow", function (evento) {
    if (evento.persisted) {
        translatePage();
    }
});

translatePage();
