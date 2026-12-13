'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Atribuicaos', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      cadastro_id:{
        allowNull: false,
        type: Sequelize.INTEGER,
        references: { model: 'Cadastros', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      agente_id:{
        allowNull: false,
        type: Sequelize.INTEGER,
        references: { model: 'Agentes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      status: {
        allowNull: false,
        defaultValue: true,
        type: Sequelize.BOOLEAN
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
    await queryInterface.addIndex('Atribuicaos', ['cadastro_id'], {
      name: 'uq_atribuicao_cadastro_ativa',
      unique: true,
      where: { status: true },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Atribuicaos');
  }
};