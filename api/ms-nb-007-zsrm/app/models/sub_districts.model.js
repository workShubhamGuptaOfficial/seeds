module.exports = (sql, Sequelize) => {
  
  const District= sql.define('m_sub_districts', {
      id: {
        type: Sequelize.INTEGER,
        allowNull:false,
        primaryKey: true,
        autoIncrement: true
      },
    
      district_code:{
        type: Sequelize.INTEGER,
      },
      sub_district_code:{
        type: Sequelize.INTEGER,
      },
      sub_district_name:{
        type: Sequelize.STRING,
      },
      is_active:{
        type: Sequelize.BOOLEAN,
        // defaultV
      },    created_at: {
        type: Sequelize.DATE,
        default: Date.now()
      },
      updated_at: {
        type: Sequelize.DATE,
        default: Date.now()
      },
      
      
  },
 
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
//    Product.sync({ alter: true });

     //ZsrmFsToCs.sync({ alter: true });
  return District
}
