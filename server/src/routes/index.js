const express = require("express");
const questionario = require("./questionarioRoutes");
const cadastro = require("./cadastroRoutes");
const empresa = require("./empresaRoutes");
const user = require("./userRoutes");
const polo = require("./poloRoutes");

module.exports = (app) => {
  app.use(
    express.json(),
    express.urlencoded({ extended: false }),
    questionario,
    cadastro,
    empresa,
    user,
    polo
  );
};
