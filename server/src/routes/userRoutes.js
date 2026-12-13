const { Router } = require('express')
const UserController = require('../controllers/UserControllers')
const OperacionalControllers = require('../controllers/OperacionalControllers')
var auth = require('../service/AutenticaService')
var checkRole = require('../service/checkRole')


const router = Router()
router.post("/registeradmin", UserController.registerAdmin,
);
router.post('/login', UserController.login)
router.get('/allUser', auth.authenticatedUser, checkRole.checkRole([1]), UserController.pegaUsers);
router.get('/allagents', UserController.pegarTodosAgentes);
router.get("/agentebyid/:id", UserController.agenteId);
router.put(
  "/agentebyid/:id/polo",
  auth.authenticatedUser,
  checkRole.checkRole([1]),
  UserController.atualizarPoloAgente,
);
router.get('/pegarperfils', UserController.pegarPerfils)
router.put('/atualizaUser/:id', auth.authenticatedUser, checkRole.checkRole([1]), UserController.atualizaUser)
router.post('/logout', UserController.logout)
router.post('/reset', UserController.resetPassword)
router.delete('/user/:id', auth.authenticatedUser, checkRole.checkRole([1]), UserController.deletaUsers)
router.post('/newPin', UserController.gerarPin)

router.get("/pegarbairros", UserController.pegaBairros);
router.post("/cadastrarpolo", OperacionalControllers.cadastraPolo);

module.exports = router