'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Atribuicao extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Atribuicao.belongsTo(models.Cadastro, { foreignKey: 'cadastro_id', as: 'ass_atribuicao_cadastro' });
      Atribuicao.belongsTo(models.Agente, { foreignKey: 'agente_id', as: 'ass_atribuicao_agente' });
    }
  }
  Atribuicao.init({
    status: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    }
  }, {
    sequelize,
    modelName: 'Atribuicao',
    tableName: 'Atribuicaos',
  });
  return Atribuicao;
};