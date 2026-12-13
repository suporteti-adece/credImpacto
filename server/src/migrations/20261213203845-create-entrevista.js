'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Entrevista', {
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
      status_intvirtual: {
        allowNull: false,
        defaultValue: false,
        type: Sequelize.BOOLEAN
      },
      status_intvtec: {
        allowNull: false,
        defaultValue: false,
        type: Sequelize.BOOLEAN
      },
      interview_virtual_id:{
        allowNull: true,
        type: Sequelize.INTEGER,
        references: { model: 'Interview_virtuals', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      interview_tecnical_id:{
        allowNull: true,
        type: Sequelize.INTEGER,
        references: { model: 'Interview_tecnicals', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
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
    await queryInterface.addIndex('Entrevista', ['cadastro_id'], {
      unique: true,
      name: 'uq_entrevista_cadastro',
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Entrevista');
  }
};