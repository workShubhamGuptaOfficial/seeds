module.exports = (sql, Sequelize) => {

    const Seed_DBT_details = sql.define('seed_dbt_details', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        programme: {
            type: Sequelize.STRING
        },
        beneficiary_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        created_by:{
             type: Sequelize.INTEGER,
        },
        month: {
            type: Sequelize.STRING
        },
        crop_code: {
            type: Sequelize.STRING
        },
    
        year: {
            type: Sequelize.INTEGER
        },
        season_code: {
            type: Sequelize.STRING
        },
        variety_code: {
            type: Sequelize.STRING
        },
        total_asst_quantity: {
            type: Sequelize.DOUBLE
        },
        asst_quantity: {
            type: Sequelize.DOUBLE
        },
        quantity_seed_distributed:{
            type: Sequelize.DOUBLE
        },
        state_contribution: {
            type: Sequelize.DOUBLE
        },
        total_state_contribution: {
            type: Sequelize.DOUBLE
        },
        mode_subsidy: {
            type: Sequelize.CHAR(1),
            validate: {
                isIn: [['C', 'K']]
            }
        },
        seed_distribution: {
            type: Sequelize.CHAR(1),
            validate: {
                isIn: [['F', 'C']]
            }
        },

        is_active: {
            type: Sequelize.BOOLEAN,
            defaultValue: true
        },
       transaction_mode:{
            type: Sequelize.STRING
        },
        mode:{
           type: Sequelize.STRING 
        },
        createdAt: { type: Sequelize.DATE, field: 'created_at', default: Date.now() },
        updatedAt: { type: Sequelize.DATE, field: 'updated_at', default: Date.now() },
    },
    {
        timestamps: true,
        // timezone: '+5:30'
    }
    )

// Seed_DBT_details.sync({alter:true});
    return Seed_DBT_details
}
