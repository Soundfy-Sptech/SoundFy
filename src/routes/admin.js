var express = require("express");
var router = express.Router();
var adminController = require("../controllers/adminController");
var { exigirAdmin, identificarUsuario } = require("../middleware/admin");

// Usado pelo menu: responde se o usuário logado é administrador (não exige admin)
router.get("/eu", identificarUsuario, function (req, res) {
    res.set("Cache-Control", "no-store");
    res.json({ admin: req.usuario.fkTipoUsuario === 3 });
});

var comunicados = require("../controllers/comunicadoController");
router.get("/comunicados/publicados", identificarUsuario, comunicados.publicados);

// Todas as rotas abaixo exigem usuário administrador
router.use(exigirAdmin);

router.get("/usuarios", adminController.listarUsuarios);
router.get("/tipos", adminController.listarTipos);
router.put("/usuarios/:id", adminController.atualizarUsuario);
router.delete("/usuarios/:id", adminController.excluirUsuario);

router.get("/comunicados", comunicados.listar);
router.post("/comunicados", comunicados.criar);
router.put("/comunicados/:id", comunicados.editar);
router.delete("/comunicados/:id", comunicados.excluir);
module.exports = router;
