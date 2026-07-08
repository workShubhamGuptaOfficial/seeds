module.exports = (sql, Sequelize) => {

    const Quarterly = sql.define('m_quarterly_released_smsp', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        year: {
            type: Sequelize.INTEGER
        },
        quater_1: {
            type: Sequelize.NUMERIC
        },
        quater_2: {
            type: Sequelize.NUMERIC
        },
         quater_3: {
            type: Sequelize.NUMERIC
        },
        quater_4: {
            type: Sequelize.NUMERIC
        },
        user_id:{
             type: Sequelize.INTEGER
        },
        is_active:{
            type:Sequelize.BOOLEAN,
            defaultValue:true
        }


    },



        //	{ freezeTableName: true},
        {
            timestamps: false,
            // timezone: '+5:30'
        })
    // Product.associate= model =>{
    //   Product.hasMany(model.Specification,{
    //     onDelete:'cascade'
    //   })
    //   Product.hasMany(model.Trials,{
    //     onDelete:'cascade'
    //   })
    // }
    // Quarterly.sync({ alter: true });

    return Quarterly
}
