var model = require('../models/comunicadoModel');
function falha(res, erro) { console.error(erro); res.status(500).json({ mensagem: 'Erro ao processar comunicado.' }); }
function listar(req,res) { model.listar(false).then(r => res.json(r)).catch(e => falha(res,e)); }
function publicados(req,res) { res.set('Cache-Control','no-store'); model.listar(true).then(r => res.json(r)).catch(e => falha(res,e)); }
function salvar(req,res,edicao) {
    var dados = req.body || {};
    var titulo = typeof dados.titulo === 'string' ? dados.titulo.trim() : '';
    var mensagem = typeof dados.mensagem === 'string' ? dados.mensagem.trim() : '';
    var status = dados.status;
    var id = Number(req.params.id);
    if (!titulo || titulo.length > 150 || !mensagem || mensagem.length > 4000 || !['rascunho','publicado'].includes(status) || (edicao && (!Number.isSafeInteger(id) || id <= 0))) return res.status(400).json({mensagem:'Dados inválidos.'});
    var operacao = edicao ? model.editar(id,titulo,mensagem,status) : model.criar(titulo,mensagem,status);
    operacao.then(function(r) { if (!r.affectedRows) return res.status(404).json({mensagem:'Comunicado não encontrado.'}); res.status(edicao ? 200 : 201).json({mensagem:'Comunicado salvo.'}); }).catch(e => falha(res,e));
}
function criar(req,res) { salvar(req,res,false); }
function editar(req,res) { salvar(req,res,true); }
function excluir(req,res) { var id = Number(req.params.id); if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({mensagem:'ID inválido.'}); model.excluir(id).then(function(r){ if (!r.affectedRows) return res.status(404).json({mensagem:'Comunicado não encontrado.'}); res.json({mensagem:'Comunicado excluído.'}); }).catch(e => falha(res,e)); }
module.exports = { listar, publicados, criar, editar, excluir };
