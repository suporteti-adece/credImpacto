'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Entrevista extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Entrevista.belongsTo(models.Cadastro, { foreignKey: 'cadastro_id', as: 'ass_entrevista_cadastro' });
      Entrevista.belongsTo(models.Interview_virtual, { foreignKey: 'interview_virtual_id', as: 'ass_entrevista_interview_virtual' });
      Entrevista.belongsTo(models.Interview_tecnical, { foreignKey: 'interview_tecnical_id', as: 'ass_entrevista_interview_tecnical' });
    }
  }
  Entrevista.init({
    cadastro_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    interview_virtual_id: DataTypes.INTEGER,
    interview_tecnical_id: DataTypes.INTEGER,
    status_intvirtual: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    status_intvtec: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    }
  }, {
    sequelize,
    modelName: 'Entrevista',
    tableName: 'Entrevista',
  });
  return Entrevista;
};