var database = require('../database/config');
function listar(publicados) {
    return database.executar('SELECT idComunicado, titulo, mensagem, status, publicado_em FROM Comunicado ' + (publicados ? "WHERE status = 'publicado' " : '') + 'ORDER BY publicado_em DESC, idComunicado DESC', []);
}
function criar(titulo, mensagem, status) {
    return database.executar("INSERT INTO Comunicado (titulo, mensagem, status, publicado_em) VALUES (?, ?, ?, IF(? = 'publicado', NOW(), NULL))", [titulo, mensagem, status, status]);
}
function editar(id, titulo, mensagem, status) {
    return database.executar("UPDATE Comunicado SET titulo = ?, mensagem = ?, publicado_em = IF(? = 'publicado', COALESCE(publicado_em, NOW()), NULL), status = ? WHERE idComunicado = ?", [titulo, mensagem, status, status, id]);
}
function excluir(id) {
    return database.executar('DELETE FROM Comunicado WHERE idComunicado = ?', [id]);
}
module.exports = { listar, criar, editar, excluir };
