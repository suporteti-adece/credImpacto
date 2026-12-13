const express = require("express");
const { Router } = express;
const OperacionalControllers = require("../controllers/OperacionalControllers.js");

const router = Router();

router.get("/polos", OperacionalControllers.listarPolos);
router.post("/cadastrapolo", OperacionalControllers.cadastraPolo);
router.put("/polos/:id", OperacionalControllers.atualizarPolo);
router.get("/atribuicoes", OperacionalControllers.listarAtribuicoes);
router.put("/atribuicoes/:cadastroId", OperacionalControllers.atribuirAgente);

module.exports = router;