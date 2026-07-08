module.exports = (sql, Sequelize) => {

    const srpAssignCrops = sql.define('srp_assign_crops', {

        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },

        crop_code: {
            type: Sequelize.STRING
        },

        variety_code: {
            type: Sequelize.STRING
        },

        year: {
            type: Sequelize.INTEGER,
        },

        season: {
            type: Sequelize.STRING
        },

        comment_id: {
            type: Sequelize.INTEGER
        },

        user_id: {
            type: Sequelize.INTEGER
        },

        willing_to_produced: {
            type: Sequelize.SMALLINT,
            defaultValue: 1
        },

        is_draft: {
            type: Sequelize.BOOLEAN,
            defaultValue: false
        },

        is_final_submit: {
            type: Sequelize.BOOLEAN,
            defaultValue: false
        },

        created_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        },

        updated_at: {
            type: Sequelize.DATE,
            allowNull: false,
            defaultValue: Sequelize.NOW
        }

    }, {
        tableName: 'srp_assign_crops',
        timestamps: false
    });

    return srpAssignCrops;
};
