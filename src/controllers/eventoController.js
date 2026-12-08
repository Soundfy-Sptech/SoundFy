var eventoModel = require("../models/eventoModel");

function listar(req, res) {
    var idUsuario = req.params.idUsuario;

    eventoModel.listarPorUsuario(idUsuario)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function cadastrar(req, res) {
    var { titulo, cidade, dataPrevista, orcamento, status, idUsuario, idGenero, idRegiao } = req.body;

    if (!titulo || !cidade || !dataPrevista || !orcamento || !idUsuario || !idGenero || !idRegiao) {
        return res.status(400).send("Preencha todos os campos obrigatórios.");
    }

    eventoModel.cadastrar(titulo, cidade, dataPrevista, orcamento, status || "Em Análise", idUsuario, idGenero, idRegiao)
        .then(function (resultado) {
            res.status(201).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function atualizar(req, res) {
    var idEvento = req.params.idEvento;
    var { titulo, cidade, dataPrevista, orcamento, status, idGenero, idRegiao } = req.body;

    eventoModel.atualizar(idEvento, titulo, cidade, dataPrevista, orcamento, status, idGenero, idRegiao)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}

function deletar(req, res) {
    var idEvento = req.params.idEvento;

    eventoModel.deletar(idEvento)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            console.log(erro);
            res.status(500).json(erro.sqlMessage);
        });
}

module.exports = {
    listar,
    cadastrar,
    atualizar,
    deletar
};