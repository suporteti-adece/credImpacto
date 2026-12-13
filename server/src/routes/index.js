const express = require("express");
const questionario = require("./questionarioRoutes");
const cadastro = require("./cadastroRoutes");
const empresa = require("./empresaRoutes");
const user = require("./userRoutes");
const operacional = require("./operacionalRoutes");
const entrevistas = require("./interviewRoutes");

module.exports = (app) => {
  app.use(
    express.json(),
    express.urlencoded({ extended: false }),
    questionario,
    cadastro,
    empresa,
    user,
    operacional,
    entrevistas
  );
};
