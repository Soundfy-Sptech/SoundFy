(function () {
    function tr(k, fallback) { return typeof window.t === "function" ? window.t("management."+k, fallback) : fallback; }
    var botao = document.querySelector('.sidebar-resumo');
    if (!botao) return;
    var css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = '/Style/insights.css'; document.head.appendChild(css);
    var modal = document.createElement('dialog');
    modal.className = 'insights-modal'; modal.setAttribute('aria-labelledby', 'insights-titulo');
    modal.innerHTML = '<header><h2 id="insights-titulo" data-i18n="management.announcements">Comunicados</h2><button type="button" aria-label="Fechar" data-i18n-aria-label="management.close">×</button></header><p class="insights-subtitulo" data-i18n="management.latest">Últimas novidades do SoundFy</p><div class="insights-lista" role="status"></div>';
    document.body.appendChild(modal);
    var lista = modal.querySelector('.insights-lista');
    var contagem = botao.querySelector('[data-comunicados-contagem]');
    var ponto = botao.querySelector('.sidebar-resumo-ponto');
    modal.querySelector('button').onclick = function () { modal.close(); };
    modal.addEventListener('click', function (e) { if (e.target === modal) { var r = modal.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close(); } });
    function carregar() {
        return fetch('/admin/comunicados/publicados', {headers: {Authorization: 'Bearer ' + (sessionStorage.getItem('TOKEN_USUARIO') || '')}, cache: 'no-store'})
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function (dados) {
            if (!Array.isArray(dados)) throw new Error();
            if (contagem) contagem.textContent = dados.length > 3 ? tr('limited', '3 de {count} comunicados').replace('{count}', dados.length) : dados.length === 1 ? tr('one', '1 comunicado') : tr('count', '{count} comunicados').replace('{count}', dados.length);
            if (ponto) ponto.hidden = !dados.length;
            lista.replaceChildren();
            if (!dados.length) lista.textContent = tr('noPublished', 'Nenhum comunicado publicado.');
            dados.slice(0, 3).forEach(function (c) {
                var artigo = document.createElement('article');
                var titulo = document.createElement('h3'); titulo.textContent = c.titulo;
                var data = document.createElement('small'); data.textContent = c.publicado_em ? new Date(c.publicado_em).toLocaleString(typeof window.currentLocale === 'function' ? window.currentLocale() : 'pt-BR') : '';
                var texto = document.createElement('p'); texto.textContent = c.mensagem;
                artigo.append(titulo, data, texto); lista.appendChild(artigo);
            });
        }).catch(function () { if (contagem) contagem.textContent = tr('unavailable', 'Indisponível'); if (ponto) ponto.hidden = true; lista.textContent = tr('loadError', 'Não foi possível carregar os comunicados.'); });
    }
    function abrir() { if (modal.open) return; lista.textContent = tr('loadingAnnouncements', 'Carregando comunicados...'); modal.showModal(); carregar(); }
    botao.addEventListener('click', abrir);
    botao.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
    document.addEventListener('soundfy:comunicados-atualizados', carregar);
    function atualizarIdioma() {
        botao.querySelector("strong").textContent = tr("announcements", "Comunicados");
        modal.querySelector("h2").textContent = tr("announcements", "Comunicados");
        modal.querySelector(".insights-subtitulo").textContent = tr("latest", "Últimas novidades do SoundFy");
        modal.querySelector("button").setAttribute("aria-label", tr("close", "Fechar"));
        carregar();
    }
    document.addEventListener("soundfy:languagechange", atualizarIdioma);
    atualizarIdioma();
})();
