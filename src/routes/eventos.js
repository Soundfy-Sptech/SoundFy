var express = require("express");
var router = express.Router();
var eventoController = require("../controllers/eventoController");

function validarAdmin(req, res, next) {
    const tipo = String(req.headers["x-tipo-usuario"] || req.body.tipoUsuario || "").toLowerCase();
    const idTipo = String(req.headers["x-id-tipo-usuario"] || req.body.idTipoUsuario || "");

    const permitido = tipo === "admin" || tipo === "administrador" || tipo === "administrator" || idTipo === "1";

    if (!permitido) {
        return res.status(403).json({ erro: "Acesso restrito a administradores." });
    }

    next();
}

router.get("/listar/:idUsuario", function (req, res) {
    validarAdmin();
    eventoController.listar(req, res);
});

router.post("/cadastrar", function (req, res) {
    validarAdmin();
    eventoController.cadastrar(req, res);
});

router.put("/atualizar/:idEvento", function (req, res) {
    validarAdmin();
    eventoController.atualizar(req, res);
});

router.delete("/deletar/:idEvento", function (req, res) {
    validarAdmin();
    eventoController.deletar(req, res);
});

module.exports = router;