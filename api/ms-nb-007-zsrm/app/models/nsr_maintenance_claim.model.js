module.exports=(sql, Sequelize) => {
    const nsrMaintenanceClaimModel=sql.define('nsr_maintenance_claim',{
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        year: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        seed_class: {
            type: Sequelize.STRING(50),
            allowNull: false,
        },
        season: {
            type: Sequelize.STRING(50),
            allowNull: false,
        },
        crop_code: {
            type: Sequelize.STRING(50),
            allowNull: false,
        },
        variety_code: {
            type: Sequelize.STRING(50),
            allowNull: false,
        },
        period_of_storage:{
            type: Sequelize.NUMERIC,
            allowNull: false,
        },
        sale_price:{
            type: Sequelize.NUMERIC,
            allowNull: false,
        },
        maintenance_cost_claim:{
            type: Sequelize.NUMERIC,
            allowNull: false,
        },
        transportation_processing_charges:{
             type: Sequelize.NUMERIC,
            allowNull: false,
        },
        packing_charges: {
            type: Sequelize.NUMERIC,
            allowNull: false,
            defaultValue: 0
        },
        storage_losses:{
             type: Sequelize.NUMERIC,
            allowNull: false,
        },
        insurance_of_seed_storage:{
             type: Sequelize.NUMERIC,
            allowNull: false,
        },
        is_active: {
            type: Sequelize.INTEGER,
            defaultValue: 1
        },
        user_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        created_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        },

        updated_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }
    },
    {
        tableName: 'nsr_maintenance_claim',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
     return nsrMaintenanceClaimModel;
}