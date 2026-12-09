var adminModel = require("../models/adminModel");

function erro500(res, erro) {
    console.error(erro);
    res.status(500).json({ mensagem: "Erro interno." });
}

function listarUsuarios(req, res) {
    adminModel.listarUsuarios().then(function (r) { res.json(r); }).catch(function (e) { erro500(res, e); });
}

function listarTipos(req, res) {
    adminModel.listarTipos().then(function (r) { res.json(r); }).catch(function (e) { erro500(res, e); });
}

function atualizarUsuario(req, res) {
    var id = Number(req.params.id);
    var nome = String(req.body.nome || "").trim();
    var telefone = String(req.body.telefone || "").trim() || null;
    var tipo = Number(req.body.fkTipoUsuario);

    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ mensagem: "ID inválido." });
    if (!nome || nome.length > 50) return res.status(400).json({ mensagem: "Informe o nome." });
    if (![1, 2, 3].includes(tipo)) return res.status(400).json({ mensagem: "Tipo de usuário inválido." });
    if (telefone && telefone.length > 12) return res.status(400).json({ mensagem: "Telefone com no máximo 12 caracteres." });

    // impede o admin de tirar o próprio acesso de administrador
    if (id === Number(req.usuario.idUsuario) && tipo !== 3) {
        return res.status(400).json({ mensagem: "Você não pode remover o seu próprio perfil de administrador." });
    }

    adminModel.atualizarUsuario(id, nome, telefone, tipo)
        .then(function (r) {
            if (r.affectedRows === 0) return res.status(404).json({ mensagem: "Usuário não encontrado." });
            res.json({ mensagem: "Usuário atualizado." });
        })
        .catch(function (e) { erro500(res, e); });
}

function excluirUsuario(req, res) {
    var id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ mensagem: "ID inválido." });
    if (id === Number(req.usuario.idUsuario)) {
        return res.status(400).json({ mensagem: "Você não pode excluir a sua própria conta." });
    }
    adminModel.excluirUsuario(id)
        .then(function (r) {
            if (r.affectedRows === 0) return res.status(404).json({ mensagem: "Usuário não encontrado." });
            res.json({ mensagem: "Usuário excluído." });
        })
        .catch(function (e) { erro500(res, e); });
}

module.exports = { listarUsuarios, listarTipos, atualizarUsuario, excluirUsuario };
