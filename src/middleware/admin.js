var { autenticarToken } = require("./autenticacao");
var usuarios = require("../models/usuarioModel");
function identificarUsuario(req, res, next) {
    autenticarToken(req, res, function () {
        usuarios.buscarPorId(req.usuarioId).then(function (rows) {
            if (!rows.length) return res.status(401).json({ mensagem: "Usuário não encontrado." });
            req.usuario = rows[0];
            next();
        }).catch(function (erro) {
            console.error(erro);
            res.status(500).json({ mensagem: "Erro ao validar usuário." });
        });
    });
}
function exigirAdmin(req, res, next) {
    identificarUsuario(req, res, function () {
        if (Number(req.usuario.fkTipoUsuario) !== 3) return res.status(403).json({ mensagem: "Acesso restrito ao administrador." });
        next();
    });
}
module.exports = { identificarUsuario, exigirAdmin };
