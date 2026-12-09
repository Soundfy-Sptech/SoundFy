var eventoModel = require("../models/eventoModel");

function validarDados(body) {
    var titulo = String(body.titulo || "").trim();
    var cidade = String(body.cidade || "").trim();
    var data = String(body.dataPrevista || "");
    var valor = Number(body.orcamento);
    var genero = Number(body.idGenero);
    var regiao = Number(body.idRegiao);
    var status = body.status || "Em Análise";

    if (
        !titulo ||
        titulo.length > 100 ||
        !cidade ||
        cidade.length > 60 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
        !Number.isFinite(Date.parse(data)) ||
        body.orcamento === "" ||
        body.orcamento == null ||
        !Number.isFinite(valor) ||
        valor < 0 ||
        valor > 99999999.99 ||
        !Number.isSafeInteger(genero) ||
        genero < 1 ||
        !Number.isSafeInteger(regiao) ||
        regiao < 1 ||
        !["Em Análise", "Aprovado", "Concluído", "Cancelado"].includes(status)
    ) {
        return null;
    }

    return [titulo, cidade, data, valor, status, genero, regiao];
}

function listar(req, res) {
    eventoModel.listarPorUsuario(req.usuarioId)
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            responderErro(res, erro);
        });
}

function opcoes(req, res) {
    eventoModel.opcoes()
        .then(function (resultado) {
            res.status(200).json(resultado);
        })
        .catch(function (erro) {
            responderErro(res, erro);
        });
}

function cadastrar(req, res) {
    var dados = validarDados(req.body);

    if (!dados) {
        return res.status(400).json({
            mensagem: "Confira os campos do evento."
        });
    }

    eventoModel.cadastrar(dados, req.usuarioId)
        .then(function (resultado) {
            res.status(201).json(resultado);
        })
        .catch(function (erro) {
            responderErro(res, erro);
        });
}

function atualizar(req, res) {
    var dados = validarDados(req.body);

    if (!dados) {
        return res.status(400).json({
            mensagem: "Confira os campos do evento."
        });
    }

    eventoModel.atualizar(
        dados,
        req.params.idEvento,
        req.usuarioId
    )
        .then(function (resultado) {
            res.status(resultado.affectedRows ? 200 : 404)
                .json(resultado);
        })
        .catch(function (erro) {
            responderErro(res, erro);
        });
}

function deletar(req, res) {
    eventoModel.deletar(
        req.params.idEvento,
        req.usuarioId
    )
        .then(function (resultado) {
            res.status(resultado.affectedRows ? 200 : 404)
                .json(resultado);
        })
        .catch(function (erro) {
            responderErro(res, erro);
        });
}

function responderErro(res, erro) {
    console.error("Erro na operação de evento:", erro);

    res.status(500).json({
        mensagem: "Não foi possível concluir a operação."
    });
}

module.exports = {
    listar,
    opcoes,
    cadastrar,
    atualizar,
    deletar
};