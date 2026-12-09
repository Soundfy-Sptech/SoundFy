const router = require("express").Router();
const controller = require("../controllers/eventoController");
const { autenticarToken } = require("../middleware/autenticacao");
const usuarios = require("../models/usuarioModel");
router.use(autenticarToken, async (req,res,next) => {
    try {
        const rows = await usuarios.buscarPorId(req.usuarioId);
        if (Number(rows[0]?.fkTipoUsuario) !== 3) return res.status(403).json({mensagem:"Acesso restrito a administradores."});
        next();
    } catch (e) { console.error(e); res.status(500).json({mensagem:"Falha ao verificar permissões."}); }
});
router.get("/opcoes", controller.opcoes);
router.get("/listar/:idUsuario", controller.listar);
router.post("/cadastrar", controller.cadastrar);
router.put("/atualizar/:idEvento", controller.atualizar);
router.delete("/deletar/:idEvento", controller.deletar);
module.exports = router;
