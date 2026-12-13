'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Interview_virtual extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Interview_virtual.belongsTo(models.Cadastro, { foreignKey: 'cadastro_id', as: 'ass_interview_virtual_cadastro' });
      Interview_virtual.belongsTo(models.Agente, { foreignKey: 'agente_id', as: 'ass_interview_virtual_agente' });
      Interview_virtual.hasOne(models.Entrevista, { foreignKey: 'interview_virtual_id', as: 'ass_interview_virtual_entrevista' });
    }
  }
  Interview_virtual.init({
    cadastro_id: DataTypes.INTEGER,
    agente_id: DataTypes.INTEGER,
    data_entrevista: DataTypes.DATEONLY,
    responsavel_entrevistado: DataTypes.STRING,
    funcao_entrevistado: DataTypes.STRING,
    descricao_negocio: DataTypes.TEXT,
    publico_consumidor: DataTypes.TEXT,
    funcionamento_negocio: DataTypes.TEXT,
    problema_socioambiental: DataTypes.TEXT,
    publico_beneficiado: DataTypes.TEXT,
    solucao_problema: DataTypes.TEXT,
    impacto_produto: DataTypes.BOOLEAN,
    impacto_publico: DataTypes.BOOLEAN,
    impacto_operacao: DataTypes.BOOLEAN,
    impacto_cadeia_valor: DataTypes.BOOLEAN,
    impacto_nao_identificado: DataTypes.BOOLEAN,
    fontes_receita: DataTypes.TEXT,
    necessidade_credito: DataTypes.TEXT,
    valor_credito: DataTypes.DECIMAL(15, 2),
    lacunas_visita: DataTypes.TEXT,
    sintese_problema: DataTypes.TEXT,
    sintese_solucao: DataTypes.TEXT,
    sintese_publico: DataTypes.TEXT,
    sintese_impacto: DataTypes.TEXT,
    sintese_receita: DataTypes.TEXT,
    tipo_empreendimento: DataTypes.STRING,
    cnpj_ativo: DataTypes.BOOLEAN,
    tempo_funcionamento: DataTypes.STRING,
    osc_mensuravel: DataTypes.BOOLEAN,
    consulta_serasa_empresa: DataTypes.TEXT,
    consulta_spc_socios: DataTypes.TEXT,
    outros_requisitos: DataTypes.TEXT,
    status_elegibilidade: DataTypes.INTEGER,
    observacoes: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'Interview_virtual',
    tableName: 'Interview_virtuals',
  });
  return Interview_virtual;
};