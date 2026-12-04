const express = require("express");
const { Router } = express;
const PoloControllers = require("../controllers/PoloControllers.js");

const router = Router();

router.get("/polos", PoloControllers.listarPolos);
router.post("/cadastrapolo", PoloControllers.cadastraPolo);
router.put("/polos/:id", PoloControllers.atualizarPolo);

module.exports = router;