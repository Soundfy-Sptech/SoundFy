
function traduzirMensagemAdmin(texto) {
    var mapa = {
    "Erro na requisição.": "management.requestError",
    "Erro interno.": "management.internal",
    "ID inválido.": "management.invalidId",
    "Informe o nome.": "management.nameRequired",
    "Tipo de usuário inválido.": "management.invalidRole",
    "Telefone com no máximo 12 caracteres.": "management.phoneLimit",
    "Você não pode remover o seu próprio perfil de administrador.": "management.selfRole",
    "Usuário não encontrado.": "management.userMissing",
    "Usuário atualizado.": "management.userUpdated",
    "Você não pode excluir a sua própria conta.": "management.selfDelete",
    "Usuário excluído.": "management.userDeleted",
    "Erro ao processar comunicado.": "management.announcementError",
    "Dados inválidos.": "management.invalidData",
    "Comunicado não encontrado.": "management.announcementMissing",
    "Comunicado salvo.": "management.announcementSaved",
    "Comunicado excluído.": "management.announcementDeleted",
    "Erro ao validar usuário.": "management.validateUser",
    "Acesso restrito ao administrador.": "management.restricted"
};
    return mapa[texto] ? t(mapa[texto], texto) : texto;
}
function traduzirPerfilAdmin(id, nome) {
    var chave = {1:"musicalProducer",2:"eventProducer",3:"administrator"}[id];
    return chave ? t("profile."+chave,nome) : nome;
}
// CRUD de usuários (só administrador): listar, editar perfil/tipo e excluir.
// O cadastro (Create) de novos usuários continua sendo feito em cadastro.html.
var ID_LOGADO = sessionStorage.getItem("ID_USUARIO");
var tipos = [];

function msg(texto, ok) {
    var el = document.getElementById("msg");
    el.textContent = traduzirMensagemAdmin(texto);
    el.className = ok ? "ok" : "erro";
}

function api(url, opcoes) {
    opcoes = opcoes || {};
    opcoes.headers = Object.assign(
        { "Content-Type": "application/json", "Authorization": "Bearer " + (sessionStorage.getItem("TOKEN_USUARIO") || "") },
        opcoes.headers
    );
    return fetch(url, opcoes).then(function (resp) {
        return resp.json().then(function (dados) {
            if (!resp.ok) throw new Error(dados.mensagem || "Erro na requisição.");
            return dados;
        });
    });
}

function escapar(t) {
    var d = document.createElement("div");
    d.textContent = t == null ? "" : t;
    return d.innerHTML;
}

function carregar() {
    api("/admin/tipos").then(function (t) {
        tipos = t;
        document.getElementById("tipo").innerHTML = t.map(function (x) {
            return '<option value="' + x.idTipoUsuario + '">' + escapar(traduzirPerfilAdmin(x.idTipoUsuario,x.tipoUsuario)) + "</option>";
        }).join("");
        return api("/admin/usuarios");
    }).then(function (usuarios) {
        document.getElementById("tabela").innerHTML = usuarios.map(function (u) {
            return "<tr><td>" + escapar(u.nome) + "</td><td>" + escapar(u.email) + "</td><td>" +
                escapar(u.telefone) + "</td><td>" + escapar(traduzirPerfilAdmin(u.fkTipoUsuario,u.tipoUsuario)) + "</td>" +
                '<td class="acoes"><button data-editar="' + u.idUsuario + '">' + escapar(t("management.edit", "Editar")) + '</button>' +
                '<button class="perigo" data-excluir="' + u.idUsuario + '">' + escapar(t("management.delete", "Excluir")) + '</button></td></tr>';
        }).join("");
        window._usuarios = usuarios;
    }).catch(function (e) { msg(e.message, false); });
}

document.getElementById("tabela").addEventListener("click", function (ev) {
    var idEditar = ev.target.getAttribute("data-editar");
    var idExcluir = ev.target.getAttribute("data-excluir");

    if (idEditar) {
        var u = window._usuarios.find(function (x) { return String(x.idUsuario) === idEditar; });
        document.getElementById("idUsuario").value = u.idUsuario;
        document.getElementById("nome").value = u.nome;
        document.getElementById("email").value = u.email;
        document.getElementById("telefone").value = u.telefone || "";
        document.getElementById("tipo").value = u.fkTipoUsuario;
        document.getElementById("cartaoEdicao").style.display = "block";
        window.scrollTo(0, 0);
    }

    if (idExcluir && confirm(t("management.confirmUser", "Excluir este usuário? Essa ação não pode ser desfeita."))) {
        api("/admin/usuarios/" + idExcluir, { method: "DELETE" })
            .then(function (r) { msg(r.mensagem, true); carregar(); })
            .catch(function (e) { msg(e.message, false); });
    }
});

document.getElementById("formUsuario").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var id = document.getElementById("idUsuario").value;
    api("/admin/usuarios/" + id, {
        method: "PUT",
        body: JSON.stringify({
            nome: document.getElementById("nome").value,
            telefone: document.getElementById("telefone").value,
            fkTipoUsuario: document.getElementById("tipo").value
        })
    }).then(function (r) {
        msg(r.mensagem, true);
        document.getElementById("cartaoEdicao").style.display = "none";
        carregar();
    }).catch(function (e) { msg(e.message, false); });
});

document.getElementById("btnCancelar").addEventListener("click", function () {
    document.getElementById("cartaoEdicao").style.display = "none";
});

// Bloqueio de acesso: só administrador vê esta página (a API também recusa os demais com 403).
function bloquear() {
    window.location.replace("index.html");
}

if (!ID_LOGADO) {
    bloquear();
} else {
    api("/admin/eu", { cache: "no-store" }).then(function (r) {
        if (!r.admin) return bloquear();
        document.body.style.visibility = "visible";
        onLanguageReady(function () { carregar(); });
    }).catch(bloquear);
}
