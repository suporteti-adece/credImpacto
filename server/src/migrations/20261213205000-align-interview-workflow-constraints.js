'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.changeColumn(
        'Entrevista',
        'interview_virtual_id',
        { type: Sequelize.INTEGER, allowNull: true },
        { transaction },
      );
      await queryInterface.changeColumn(
        'Entrevista',
        'interview_tecnical_id',
        { type: Sequelize.INTEGER, allowNull: true },
        { transaction },
      );

      const uniqueIndexes = [
        ['Entrevista', 'uq_entrevista_cadastro'],
        ['Interview_virtuals', 'uq_interview_virtual_cadastro'],
        ['Interview_tecnicals', 'uq_interview_tecnical_cadastro'],
      ];
      for (const [table, indexName] of uniqueIndexes) {
        const indexes = await queryInterface.showIndex(table, { transaction });
        if (indexes.some((index) => index.name === indexName)) continue;

        const [duplicates] = await queryInterface.sequelize.query(
          `SELECT "cadastro_id" FROM "${table}" GROUP BY "cadastro_id" HAVING COUNT(*) > 1 LIMIT 1`,
          { transaction },
        );
        if (duplicates.length > 0) {
          throw new Error(`Cannot enforce one ${table} record per company while duplicate records exist.`);
        }

        await queryInterface.addIndex(table, ['cadastro_id'], {
          unique: true,
          name: indexName,
          transaction,
        });
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const uniqueIndexes = [
        ['Entrevista', 'uq_entrevista_cadastro'],
        ['Interview_virtuals', 'uq_interview_virtual_cadastro'],
        ['Interview_tecnicals', 'uq_interview_tecnical_cadastro'],
      ];
      for (const [table, indexName] of uniqueIndexes) {
        const indexes = await queryInterface.showIndex(table, { transaction });
        if (indexes.some((index) => index.name === indexName)) {
          await queryInterface.removeIndex(table, indexName, { transaction });
        }
      }

      await queryInterface.changeColumn(
        'Entrevista',
        'interview_virtual_id',
        { type: Sequelize.INTEGER, allowNull: false },
        { transaction },
      );
      await queryInterface.changeColumn(
        'Entrevista',
        'interview_tecnical_id',
        { type: Sequelize.INTEGER, allowNull: false },
        { transaction },
      );

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },
};
