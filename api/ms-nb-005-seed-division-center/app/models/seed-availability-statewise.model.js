module.exports = (sql, Sequelize) => {

    const State = sql.define('m_seed_aval_state_wise', {
        id: {
            type: Sequelize.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        year: {
            type: Sequelize.INTEGER
        },
        season: {
            type: Sequelize.STRING,
        },
        state_code: {
            type: Sequelize.INTEGER,
        },
        req: {
            type: Sequelize.NUMERIC
        },
        aval: {
            type: Sequelize.NUMERIC
        },
        user_id: {
            type: Sequelize.INTEGER,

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
    // // }
    // State.sync({ alter: true });

    return State
}
