module.exports=(sql, Sequelize) => {
     const nsrAchievementModel = sql.define('nsr_achievement_ssc', {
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
        storage_location: {
             type: Sequelize.INTEGER,
            allowNull: false,
        },
        city_code: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        qty_seed_storage: {
            type: Sequelize.NUMERIC, 
            allowNull: false,
        },
        duration: {
            type: Sequelize.STRING(50)
        },  
        reason: {
            type: Sequelize.STRING
        },
        qty_reversed_saar: {
            type: Sequelize.NUMERIC,
            allowNull: false,
        },
        qty_of_balanced_seed:{
             type: Sequelize.NUMERIC,
            allowNull: true,
        },
        is_active: {
            type: Sequelize.INTEGER,
            defaultValue: 1
        },
        created_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        },
        user_id: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },

        updated_at: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }

     },
    {
        tableName: 'nsr_achievement_ssc',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
    return nsrAchievementModel;
}