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
        WHERE e.idUsuario = ${idUsuario}
        ORDER BY e.data_prevista ASC;
    `;
    return database.executar(instrucaoSql);
}

function cadastrar(titulo, cidade, dataPrevista, orcamento, status, idUsuario, idGenero, idRegiao) {
    var instrucaoSql = `
        INSERT INTO PlanejamentoEvento 
        (titulo, cidade, data_prevista, orcamento_estimado, status_evento, idUsuario, idGenero, idRegiao)
        VALUES ('${titulo}', '${cidade}', '${dataPrevista}', ${orcamento}, '${status}', ${idUsuario}, ${idGenero}, ${idRegiao});
    `;
    return database.executar(instrucaoSql);
}

function atualizar(idEvento, titulo, cidade, dataPrevista, orcamento, status, idGenero, idRegiao) {
    var instrucaoSql = `
        UPDATE PlanejamentoEvento 
        SET titulo = '${titulo}',
            cidade = '${cidade}',
            data_prevista = '${dataPrevista}',
            orcamento_estimado = ${orcamento},
            status_evento = '${status}',
            idGenero = ${idGenero},
            idRegiao = ${idRegiao}
        WHERE idEvento = ${idEvento};
    `;
    return database.executar(instrucaoSql);
}

function deletar(idEvento) {
    var instrucaoSql = `
        DELETE FROM PlanejamentoEvento WHERE idEvento = ${idEvento};
    `;
    return database.executar(instrucaoSql);
}

module.exports = {
    listarPorUsuario,
    cadastrar,
    atualizar,
    deletar
};