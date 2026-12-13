'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Interview_virtuals', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      cadastro_id: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      agente_id: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      data_entrevista: {
        type: Sequelize.DATEONLY
      },
      responsavel_entrevistado: {
        type: Sequelize.STRING
      },
      funcao_entrevistado: {
        type: Sequelize.STRING
      },
      descricao_negocio: {
        type: Sequelize.TEXT
      },
      publico_consumidor: {
        type: Sequelize.TEXT
      },
      funcionamento_negocio: {
        type: Sequelize.TEXT
      },
      problema_socioambiental: {
        type: Sequelize.TEXT
      },
      publico_beneficiado: {
        type: Sequelize.TEXT
      },
      solucao_problema: {
        type: Sequelize.TEXT
      },
      impacto_produto: {
        type: Sequelize.BOOLEAN
      },
      impacto_publico: {
        type: Sequelize.BOOLEAN
      },
      impacto_operacao: {
        type: Sequelize.BOOLEAN
      },
      impacto_cadeia_valor: {
        type: Sequelize.BOOLEAN
      },
      impacto_nao_identificado: {
        type: Sequelize.BOOLEAN
      },
      fontes_receita: {
        type: Sequelize.TEXT
      },
      necessidade_credito: {
        type: Sequelize.TEXT
      },
      valor_credito: {
        type: Sequelize.DECIMAL(15, 2)
      },
      lacunas_visita: {
        type: Sequelize.TEXT
      },
      sintese_problema: {
        type: Sequelize.TEXT
      },
      sintese_solucao: {
        type: Sequelize.TEXT
      },
      sintese_publico: {
        type: Sequelize.TEXT
      },
      sintese_impacto: {
        type: Sequelize.TEXT
      },
      sintese_receita: {
        type: Sequelize.TEXT
      },
      tipo_empreendimento: {
        type: Sequelize.STRING
      },
      cnpj_ativo: {
        type: Sequelize.BOOLEAN
      },
      tempo_funcionamento: {
        type: Sequelize.STRING
      },
      osc_mensuravel: {
        type: Sequelize.BOOLEAN
      },
      consulta_serasa_empresa: {
        type: Sequelize.TEXT
      },
      consulta_spc_socios: {
        type: Sequelize.TEXT
      },
      outros_requisitos: {
        type: Sequelize.TEXT
      },
      status_elegibilidade: {
        type: Sequelize.INTEGER
      },
      observacoes: {
        type: Sequelize.TEXT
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
    await queryInterface.addConstraint('Interview_virtuals', {
      fields: ['cadastro_id'],
      type: 'foreign key',
      name: 'fk_interview_virtual_cadastro',
      references: { table: 'Cadastros', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await queryInterface.addConstraint('Interview_virtuals', {
      fields: ['agente_id'],
      type: 'foreign key',
      name: 'fk_interview_virtual_agente',
      references: { table: 'Agentes', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await queryInterface.addIndex('Interview_virtuals', ['cadastro_id'], {
      unique: true,
      name: 'uq_interview_virtual_cadastro',
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Interview_virtuals');
  }
};