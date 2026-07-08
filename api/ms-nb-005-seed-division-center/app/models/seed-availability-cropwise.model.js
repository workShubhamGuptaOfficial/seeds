module.exports = (sql, Sequelize) => {

    const Crop = sql.define('m_seed_aval_crop_wise', {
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
        crop_code: {
            type: Sequelize.STRING,
        },
        req: {
            type: Sequelize.NUMERIC
        },
        aval: {
            type: Sequelize.NUMERIC
        },user_id: {
            type: Sequelize.INTEGER,

        },
         is_active:{
            type:Sequelize.BOOLEAN,
            defaultValue:true
        }

    },

    

        	// { freezeTableName: true},
       
        )
    // Product.associate= model =>{
    //   Product.hasMany(model.Specification,{
    //     onDelete:'cascade'
    //   })
    //   Product.hasMany(model.Trials,{
    //     onDelete:'cascade'
    //   })
    // }
    // Crop.sync({ alter: true });

    return Crop 
}
