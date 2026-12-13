'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Interview_tecnicals', {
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
      interview_virtual_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      data_visita: {
        type: Sequelize.DATEONLY
      },
      horario_visita: {
        type: Sequelize.TIME
      },
      responsavel_entrevistado: {
        type: Sequelize.STRING
      },
      funcao_entrevistado: {
        type: Sequelize.STRING
      },
      lacunas_observadas: {
        type: Sequelize.TEXT
      },
      operacao_observada: {
        type: Sequelize.TEXT
      },
      estrutura_observada: {
        type: Sequelize.TEXT
      },
      gargalos_observados: {
        type: Sequelize.TEXT
      },
      relacao_impacto: {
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
      necessidade_credito: {
        type: Sequelize.DECIMAL(15, 2)
      },
      valor_parcela_declarada: {
        type: Sequelize.DECIMAL(15, 2)
      },
      aplicacao_credito: {
        type: Sequelize.TEXT
      },
      finalidade_credito: {
        type: Sequelize.TEXT
      },
      plano_aplicacao: {
        type: Sequelize.JSONB
      },
      total_plano_aplicacao: {
        type: Sequelize.DECIMAL(15, 2)
      },
      mudanca_esperada: {
        type: Sequelize.TEXT
      },
      receitas_operacionais: {
        type: Sequelize.DECIMAL(15, 2)  
      },
      custo_mercadorias: {
        type: Sequelize.DECIMAL(15, 2)
      },
      custo_insumos: {
        type: Sequelize.DECIMAL(15, 2)
      },
      custo_outros_insumos: {
        type: Sequelize.DECIMAL(15, 2)
      },
      total_custo_vendas: {
        type: Sequelize.DECIMAL(15, 2)
      },
      lucro_bruto: {
        type: Sequelize.DECIMAL(15, 2)
      },
      despesa_pessoal: {
        type: Sequelize.DECIMAL(15, 2)
      },
      despesa_transporte: {
        type: Sequelize.DECIMAL(15, 2)
      },
      despesa_agua_luz: {
        type: Sequelize.DECIMAL(15, 2)
      },
      despesa_celular: {
        type: Sequelize.DECIMAL(15, 2)
      },
      despesa_impostos: {
        type: Sequelize.DECIMAL(15, 2)
      },
      despesa_aluguel: {
        type: Sequelize.DECIMAL(15, 2)
      },
      despesa_emprestimos: {
        type: Sequelize.DECIMAL(15, 2)
      },
      despesa_outros: {
        type: Sequelize.DECIMAL(15, 2)
      },
      total_despesas_operacionais: {
        type: Sequelize.DECIMAL(15, 2)
      },
      parcelas_dividas: {
        type: Sequelize.DECIMAL(15, 2)
      },
      lucro_liquido: {
        type: Sequelize.DECIMAL(15, 2)
      },
      pro_labore: {
        type: Sequelize.DECIMAL(15, 2)
      },
      disponibilidade_liquida: {
        type: Sequelize.DECIMAL(15, 2)
      },
      capacidade_pagamento_mensal: {
        type: Sequelize.DECIMAL(15, 2)
      },
      caixa_bancos: {
        type: Sequelize.DECIMAL(15, 2)
      },
      contas_receber: {
        type: Sequelize.DECIMAL(15, 2)
      },
      estoques: {
        type: Sequelize.DECIMAL(15, 2)
      },
      maquinas_equipamentos: {
        type: Sequelize.DECIMAL(15, 2)
      },
      moveis_utensilios: {
        type: Sequelize.DECIMAL(15, 2)
      },
      imoveis: {
        type: Sequelize.DECIMAL(15, 2)
      },
      veiculos: {
        type: Sequelize.DECIMAL(15, 2)
      },
      outros_ativos: {
        type: Sequelize.DECIMAL(15, 2)
      },
      total_ativo: {
        type: Sequelize.DECIMAL(15, 2)
      },
      fornecedores: {
        type: Sequelize.DECIMAL(15, 2)
      },
      emprestimos_curto_prazo: {
        type: Sequelize.DECIMAL(15, 2)
      },
      obrigacoes_trabalhistas: {
        type: Sequelize.DECIMAL(15, 2)
      },
      dividas_longo_prazo: {
        type: Sequelize.DECIMAL(15, 2)
      },
      passivo_exigivel: {
        type: Sequelize.DECIMAL(15, 2)
      },
      patrimonio_liquido: {
        type: Sequelize.DECIMAL(15, 2)
      },
      capital_social: {
        type: Sequelize.DECIMAL(15, 2)
      },
      lucros_acumulados: {
        type: Sequelize.DECIMAL(15, 2)
      },
      total_passivo: {
        type: Sequelize.DECIMAL(15, 2)
      },
      registros_evidencias: {
        type: Sequelize.JSONB
      },
      risco_serasa_empresa: {
        type: Sequelize.INTEGER
      },
      risco_spc_socios: {
        type: Sequelize.INTEGER
      },
      risco_transparencia: {
        type: Sequelize.INTEGER
      },
      risco_organizacao: {
        type: Sequelize.INTEGER
      },
      risco_potencial_empreendedor: {
        type: Sequelize.INTEGER
      },
      risco_estrutura_patrimonial: {
        type: Sequelize.INTEGER
      },
      risco_dividas: {
        type: Sequelize.INTEGER
      },
      risco_outras_rendas: {
        type: Sequelize.INTEGER
      },
      risco_contratos_parcerias: {
        type: Sequelize.INTEGER
      },
      risco_ambiente_externo: {
        type: Sequelize.INTEGER
      },
      risco_ambiente_interno: {
        type: Sequelize.INTEGER
      },
      risco_impressao_agente: {
        type: Sequelize.INTEGER
      },
      pontuacao_total: {
        type: Sequelize.INTEGER
      },
      pontuacao_media: {
        type: Sequelize.DECIMAL(5, 2)
      },
      faixa_risco: {
        type: Sequelize.INTEGER
      },
      percentual_comprometimento: {
        type: Sequelize.DECIMAL(5, 2)
      },
      parecer_negocio: {
        type: Sequelize.TEXT
      },
      parecer_impacto: {
        type: Sequelize.TEXT
      },
      intencionalidade_impacto: {
        type: Sequelize.INTEGER
      },
      conexao_impacto: {
        type: Sequelize.INTEGER
      },
      clareza_impacto: {
        type: Sequelize.INTEGER
      },
      mensuracao_impacto: {
        type: Sequelize.INTEGER
      },
      parcela_maxima: {
        type: Sequelize.DECIMAL(15, 2)
      },
      proposta_solicitada: {
        type: Sequelize.JSONB
      },
      proposta_ajustada: {
        type: Sequelize.JSONB
      },
      proposta_agente: {
        type: Sequelize.JSONB
      },
      proposta_comite: {
        type: Sequelize.JSONB
      },
      parecer_agente: {
        type: Sequelize.TEXT
      },
      parecer_comite: {
        type: Sequelize.TEXT
      },
      justificativa_negativa: {
        type: Sequelize.TEXT
      },
      assinaturas: {
        type: Sequelize.JSONB
      },
      status_parecer: {
        type: Sequelize.INTEGER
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
    await queryInterface.addConstraint('Interview_tecnicals', {
      fields: ['cadastro_id'],
      type: 'foreign key',
      name: 'fk_interview_tecnical_cadastro',
      references: { table: 'Cadastros', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await queryInterface.addConstraint('Interview_tecnicals', {
      fields: ['agente_id'],
      type: 'foreign key',
      name: 'fk_interview_tecnical_agente',
      references: { table: 'Agentes', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await queryInterface.addConstraint('Interview_tecnicals', {
      fields: ['interview_virtual_id'],
      type: 'foreign key',
      name: 'fk_interview_tecnical_virtual',
      references: { table: 'Interview_virtuals', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });
    await queryInterface.addIndex('Interview_tecnicals', ['cadastro_id'], {
      unique: true,
      name: 'uq_interview_tecnical_cadastro',
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Interview_tecnicals');
  }
};