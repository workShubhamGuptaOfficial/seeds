module.exports = (sql, Sequelize) => {

    const village = sql.define('m_villages', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        sub_district_code: {
            type: Sequelize.INTEGER,
        },
        village_code: {
            type: Sequelize.INTEGER,
        },
        village_name: {
            type: Sequelize.STRING,
        },
        is_active: {
            type: Sequelize.BOOLEAN
        },
        created_at: {
            type: Sequelize.DATE,
            default: Date.now()
        },
        updated_at: {
            type: Sequelize.DATE,
            default: Date.now()
        },


    },
   

       

    )
    
    return village
}