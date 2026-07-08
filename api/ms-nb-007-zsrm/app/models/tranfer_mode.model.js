module.exports = (sql, Sequelize) => {

  const transfer = sql.define('transfer_mode', {
    id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true
    },

    name: {
      type: Sequelize.STRING,
    },
    is_mode:{
     type: Sequelize.INTEGER,   
    },
    is_active:{
         type: Sequelize.BOOLEAN,
         defaultValue:true
    },
    
      createdAt: { type: Sequelize.DATE, field: 'created_at', default: Date.now() },
        updatedAt: { type: Sequelize.DATE, field: 'updated_at', default: Date.now() },
    },
    {
        timestamps: true,
        // timezone: '+5:30'
    }
  )
  // transfer.sync({alter:true})
  return transfer 
}
