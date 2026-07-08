module.exports = (sql, Sequelize) => {

    const srpAssignCropBspcMappings = sql.define('srp_assign_crop_bspc_mappings', {

        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },

        assign_crop_id: {
            type: Sequelize.INTEGER,
            allowNull: false
        },

        bspc_id: {
            type: Sequelize.INTEGER,
            allowNull: false
        },

        is_active: {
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
        tableName: 'srp_assign_crop_bspc_mappings',
        timestamps: false
    });

    return srpAssignCropBspcMappings;
};
