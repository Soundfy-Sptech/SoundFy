
let translations = {};

let currentLanguage = localStorage.getItem("soundfy-language") || "pt";

const idiomasPermitidos = ["pt", "en", "es"];

const localesPorIdioma = {
    pt: "pt-BR",
    en: "en-US",
    es: "es-ES"
};

let languageReady = false;
const languageReadyCallbacks = [];

window.i18nLoaded = false;

async function loadLanguage(language) {
    if (!idiomasPermitidos.includes(language)) {
        language = "pt";
    }

    const response = await fetch(`/locales/${language}.json`);

    if (!response.ok) {
        throw new Error(`Não foi possível carregar o idioma: ${language}`);
    }

    translations = await response.json();
    currentLanguage = language;
    window.i18nLoaded = true;

    localStorage.setItem("soundfy-language", language);

    try {
        localStorage.setItem("soundfy-sidebar-i18n", JSON.stringify({
            language: language,
            navigation: translations.navigation,
            sidebar: translations.sidebar,
            profile: translations.profile
        }));
    } catch (erro) {
        // A barra lateral utiliza os textos padrão.
    }
}

function buscarTraducao(key) {
    let value = translations;

    key.split(".").forEach(function (item) {
        value = value?.[item];
    });

    return value;
}

function currentLocale() {
    return localesPorIdioma[currentLanguage] || "pt-BR";
}

function formatNumber(valor, opcoes) {
    return Number(valor).toLocaleString(currentLocale(), Object.assign({
        maximumFractionDigits: 2,
        useGrouping: "always"
    }, opcoes || {}));
}

function aplicarParametros(texto, params) {
    return texto.replace(/\{(\w+)\}/g, function (trecho, nome) {
        if (!(nome in params)) {
            return trecho;
        }

        const valor = params[nome];

        return typeof valor === "number"
            ? formatNumber(valor)
            : String(valor);
    });
}

function tExists(key) {
    return typeof buscarTraducao(key) === "string";
}

function t(key, fallbackOuParams) {
    const value = buscarTraducao(key);

    if (typeof value !== "string") {
        return fallbackOuParams !== undefined &&
            typeof fallbackOuParams !== "object"
            ? fallbackOuParams
            : key;
    }

    if (fallbackOuParams && typeof fallbackOuParams === "object") {
        return aplicarParametros(value, fallbackOuParams);
    }

    return value;
}

function onLanguageReady(callback) {
    if (typeof callback !== "function") {
        return;
    }

    languageReadyCallbacks.push(callback);

    if (languageReady) {
        callback();
    }
}

function notifyLanguageReady() {
    languageReady = true;

    languageReadyCallbacks.forEach(function (callback) {
        try {
            callback();
        } catch (erro) {
            console.error("Erro ao atualizar a página após carregar o idioma:", erro);
        }
    });
}

window.t = t;
window.tExists = tExists;
window.loadLanguage = loadLanguage;
window.currentLanguage = () => currentLanguage;
window.currentLocale = currentLocale;
window.formatNumber = formatNumber;
window.onLanguageReady = onLanguageReady;
window.notifyLanguageReady = notifyLanguageReady;
