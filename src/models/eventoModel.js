var database = require("../database/config");

function listarPorUsuario(idUsuario) {
    var instrucaoSql = `
        SELECT
            e.idEvento,
            e.titulo,
            e.cidade,
            DATE_FORMAT(e.data_prevista, '%Y-%m-%d') AS data_prevista,
            e.orcamento_estimado,
            e.status_evento,
            e.idGenero,
            g.nome AS genero,
            e.idRegiao,
            r.nome AS regiao
        FROM PlanejamentoEvento e
        JOIN Genero g ON e.idGenero = g.idGenero
        JOIN Regiao r ON e.idRegiao = r.idRegiao
        WHERE e.idUsuario = ?
        ORDER BY e.data_prevista
    `;

    return database.executar(instrucaoSql, [idUsuario]);
}

function cadastrar(dados, idUsuario) {
    var instrucaoSql = `
        INSERT INTO PlanejamentoEvento (
            titulo,
            cidade,
            data_prevista,
            orcamento_estimado,
            status_evento,
            idGenero,
            idRegiao,
            idUsuario
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    return database.executar(
        instrucaoSql,
        [...dados, idUsuario]
    );
}

function atualizar(dados, idEvento, idUsuario) {
    var instrucaoSql = `
        UPDATE PlanejamentoEvento
        SET
            titulo = ?,
            cidade = ?,
            data_prevista = ?,
            orcamento_estimado = ?,
            status_evento = ?,
            idGenero = ?,
            idRegiao = ?
        WHERE idEvento = ?
        AND idUsuario = ?
    `;

    return database.executar(
        instrucaoSql,
        [...dados, idEvento, idUsuario]
    );
}

function deletar(idEvento, idUsuario) {
    var instrucaoSql = `
        DELETE FROM PlanejamentoEvento
        WHERE idEvento = ?
        AND idUsuario = ?
    `;

    return database.executar(
        instrucaoSql,
        [idEvento, idUsuario]
    );
}

function opcoes() {
    return Promise.all([
        database.executar(
            "SELECT idGenero, nome FROM Genero ORDER BY nome"
        ),
        database.executar(
            "SELECT idRegiao, nome FROM Regiao ORDER BY nome"
        )
    ]).then(function (resultados) {
        return {
            generos: resultados[0],
            regioes: resultados[1]
        };
    });
}

module.exports = {
    listarPorUsuario,
    cadastrar,
    atualizar,
    deletar,
    opcoes
};