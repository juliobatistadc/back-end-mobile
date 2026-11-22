'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
    async up(queryInterface, Sequelize) {
        // 1. Adiciona um identificador único para cada registro.
        await queryInterface.addColumn(
            "aliment_consumeds",
            "id",
            {
                type: Sequelize.INTEGER,
                allowNull: false,
                autoIncrement: true,
                unique: true,
            }
        );

        // 2. Substitui a chave primária composta pela nova coluna.
        await queryInterface.sequelize.query(`
            ALTER TABLE aliment_consumeds
            DROP PRIMARY KEY,
            ADD PRIMARY KEY (id);
        `);
    },

    async down(queryInterface, Sequelize) {
        // 1. Remove a chave primária id.
        await queryInterface.sequelize.query(`
            ALTER TABLE aliment_consumeds
            DROP PRIMARY KEY;
        `);

        // 2. Restaura a chave primária composta.
        await queryInterface.sequelize.query(`
            ALTER TABLE aliment_consumeds
            ADD PRIMARY KEY (user_id, aliment_id);
        `);

        // 3. Remove a coluna id.
        await queryInterface.removeColumn(
            "aliment_consumeds",
            "id"
        );
    },
};

