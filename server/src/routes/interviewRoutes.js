const express = require("express");
const { Router } = express;
const InterviewControllers = require("../controllers/InterviewControllers.js");
const auth = require("../service/AutenticaService");
const checkRole = require("../service/checkRole");

const router = Router();

router.get('/entrevistas', auth.authenticatedUser, checkRole.checkRole([1, 2, 5]), InterviewControllers.listarEntrevistas);
router.get('/entrevistas/:cadastroId', auth.authenticatedUser, checkRole.checkRole([1, 2, 5]), InterviewControllers.obterEntrevista);
router.post('/entrevistas/:cadastroId/virtual', auth.authenticatedUser, checkRole.checkRole([5]), InterviewControllers.salvarEntrevistaVirtual);
router.post('/entrevistas/:cadastroId/tecnica', auth.authenticatedUser, checkRole.checkRole([5]), InterviewControllers.salvarVisitaTecnica);

module.exports = router;