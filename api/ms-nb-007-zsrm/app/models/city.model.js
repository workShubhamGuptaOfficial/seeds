module.exports=(sql, Sequelize) => {
     const cityModel = sql.define('m_city', {
         id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        district_code:{
            type:Sequelize.INTEGER,
            allowNull: false
        },
        city_code:{
            type:Sequelize.INTEGER,
            allowNull: false
        },
        city_name:{
            type:Sequelize.INTEGER,
            allowNull: false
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
        tableName: 'm_city',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    })
    return cityModel;
}