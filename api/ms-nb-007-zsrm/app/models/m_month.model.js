module.exports = (sql, Sequelize) => {

    const finYear = sql.define('m_fin_month', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },

       month: {
            type: Sequelize.STRING,
        },
        is_active: {
            type: Sequelize.BOOLEAN
        },

        // createdAt: { type: Sequelize.DATE, field: 'created_at' },
        // updatedAt: { type: Sequelize.DATE, field: 'updated_at' },
    },
        {
            tableName: 'm_fin_month',   // 👈 explicit
            freezeTableName: true,     // 👈 VERY IMPORTANT
            timestamps: false   // 👈 IMPORTANT
            // timezone: '+5:30'
        }
    )
    // finYear.sync({alter:true})
    return finYear
}
