(function () {
    var el = id => document.getElementById(id);
    var registros = [];
    function aviso(texto) { el('comMsg').textContent = traduzirMensagemAdmin(texto); }
    function carregarCom() {
        return api('/admin/comunicados').then(function(dados) {
            registros = dados;
            var tabela = el('comTabela'); tabela.replaceChildren();
            if (!dados.length) { var vazio = tabela.insertRow().insertCell(); vazio.colSpan = 4; vazio.className = "com-vazio"; vazio.textContent = t("management.empty", "Nenhum comunicado cadastrado."); }
            dados.forEach(function(c) {
                var tr = tabela.insertRow();
                tr.insertCell().textContent = c.titulo;
                var status = document.createElement("span"); status.className = "com-status " + (c.status === "publicado" ? "publicado" : ""); status.textContent = c.status === "publicado" ? t("management.published", "Publicado") : t("management.draft", "Rascunho"); tr.insertCell().appendChild(status);
                tr.insertCell().textContent = c.publicado_em ? new Date(c.publicado_em).toLocaleString(currentLocale()) : "—";
                var a = tr.insertCell(); a.className = 'acoes';
                var editar = document.createElement('button'); editar.textContent = t("management.edit", "Editar"); editar.onclick = function(){ el('comId').value=c.idComunicado; el('comTitulo').value=c.titulo; el('comMensagem').value=c.mensagem; el('comStatus').value=c.status; el('tituloFormCom').textContent=t("management.editAnnouncement", "Editar comunicado"); el('comTitulo').focus(); }; a.appendChild(editar);
                var excluir = document.createElement('button'); excluir.textContent=t("management.delete", "Excluir"); excluir.className='perigo'; excluir.onclick=function(){ if(confirm(t("management.confirmAnnouncement", "Excluir este comunicado?"))) api('/admin/comunicados/'+c.idComunicado,{method:'DELETE'}).then(function(r){ aviso(r.mensagem); limpar(); document.dispatchEvent(new Event("soundfy:comunicados-atualizados")); return carregarCom(); }).catch(e=>aviso(e.message)); }; a.appendChild(excluir);
            });
        }).catch(e=>aviso(e.message));
    }
    function limpar(){ el('formComunicado').reset(); el('comId').value=''; el('tituloFormCom').textContent=t("management.newAnnouncement", "Novo comunicado"); }
    function aba(com){ el('painelUsuarios').hidden=com; el('painelComunicados').hidden=!com; el('abaUsuarios').setAttribute('aria-pressed',String(!com)); el('abaComunicados').setAttribute('aria-pressed',String(com)); if(com) carregarCom(); }
    el('abaUsuarios').onclick=()=>aba(false); el('abaComunicados').onclick=()=>aba(true); el('comCancelar').onclick=limpar;
    onLanguageReady(function () { if (!el("painelComunicados").hidden) carregarCom(); el("tituloFormCom").textContent = el("comId").value ? t("management.editAnnouncement") : t("management.newAnnouncement"); });
    el('formComunicado').onsubmit=function(e){ e.preventDefault(); var id=el('comId').value; api('/admin/comunicados'+(id?'/'+id:''),{method:id?'PUT':'POST',body:JSON.stringify({titulo:el('comTitulo').value,mensagem:el('comMensagem').value,status:el('comStatus').value})}).then(function(r){ aviso(r.mensagem); limpar(); document.dispatchEvent(new Event("soundfy:comunicados-atualizados")); return carregarCom(); }).catch(e=>aviso(e.message)); };
})();
