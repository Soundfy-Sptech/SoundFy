var database = require("../database/config");

// READ (lista todos, já trazendo o nome do tipo)
function listarUsuarios() {
    return database.executar(`
        SELECT u.idUsuario, u.nome, u.email, u.telefone,
               u.fkTipoUsuario, t.tipoUsuario
        FROM Usuario u
        LEFT JOIN tipoUsuario t ON t.idTipoUsuario = u.fkTipoUsuario
        ORDER BY u.nome
    `, []);
}

// READ (tipos disponíveis, para o <select>)
function listarTipos() {
    return database.executar(
        "SELECT idTipoUsuario, tipoUsuario FROM tipoUsuario ORDER BY idTipoUsuario", []);
}

// UPDATE (nome, telefone e tipo/perfil)
function atualizarUsuario(id, nome, telefone, fkTipoUsuario) {
    return database.executar(
        "UPDATE Usuario SET nome = ?, telefone = ?, fkTipoUsuario = ? WHERE idUsuario = ?",
        [nome, telefone, fkTipoUsuario, id]);
}

// DELETE (remove antes as notificações, que têm FK para o usuário)
function excluirUsuario(id) {
    return database.executarTransacao(async function (conexao) {
        await conexao.execute("DELETE FROM Notificacao WHERE idUsuario = ?", [id]);
        await conexao.execute("DELETE FROM PlanejamentoEvento WHERE idUsuario = ?", [id]);
        var [resultado] = await conexao.execute("DELETE FROM Usuario WHERE idUsuario = ?", [id]);
        return resultado;
    });
}

module.exports = { listarUsuarios, listarTipos, atualizarUsuario, excluirUsuario };
