module.exports=(sql, Sequelize) => {
     const nsrDisposalSeedDetailsModel = sql.define('nsr_disposal_seed', {
         id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        sscid: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        // year: {
        //     type: Sequelize.INTEGER,
        //     allowNull: false,
        // },
        // seed_class: {
        //     type: Sequelize.STRING(50),
        //     allowNull: false,
        // },
        // season: {
        //     type: Sequelize.STRING(50),
        //     allowNull: false,
        // },
        // crop_code: {
        //     type: Sequelize.STRING(50),
        //     allowNull: false,
        // },
        // variety_code: {
        //     type: Sequelize.STRING(50),
        //     allowNull: false,
        // },
        // storage_location_dist: {
        //      type: Sequelize.INTEGER,
        //     allowNull: false,
        // },
        // city_code: {
        //     type: Sequelize.INTEGER,
        //     allowNull: false,
        // },
        // qty_seed_storage: {
        //     type: Sequelize.NUMERIC, 
        //     allowNull: false,
        // },
        indenting_agency: {
            type: Sequelize.INTEGER,
            allowNull: false,
        }, 
        qty_seed_indented:{
            type: Sequelize.NUMERIC,
            allowNull: false,
        },
        qty_aprroved_dac_supply:{
            type: Sequelize.NUMERIC,
            allowNull:false
        },
        actual_qty_seed_supplied:{
            type:Sequelize.STRING(50),
            allowNull: false,
        },
        reason: {
            type: Sequelize.STRING
        },


//================== New Field ==================//

        disposal_mode_sold:{
             type: Sequelize.NUMERIC,
            allowNull:false
        },
        disposal_mode_condemned:{
            type: Sequelize.NUMERIC,
            allowNull:false
        },

//================== New Field ==================//





        user_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        is_active: {
            type: Sequelize.INTEGER,
            defaultValue: 1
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
        tableName: 'nsr_disposal_seed',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
    return nsrDisposalSeedDetailsModel;
}