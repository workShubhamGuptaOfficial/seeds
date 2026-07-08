module.exports = (sql, Sequelize) => {
  const liftingSeedDetailsOtherSpas = sql.define('lifting_seed_details_other_spas', {
    id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true
    },
 
    litting_seed_details_id: {
      type: Sequelize.INTEGER,
    },
    mobile: {
      type: Sequelize.STRING,
    },
    name: {
      type: Sequelize.STRING,
    },
    email: {
      type: Sequelize.STRING,
    },
    address: {
      type: Sequelize.STRING,
    },
    is_active: {
      type: Sequelize.INTEGER,
    },
    other_spa_code: {
      type: Sequelize.STRING,
      allowNull: true,
      unique: true
    }
  },
    {
      timestamps: false,
      tableName: 'lifting_seed_details_other_spas',
      // timezone: '+5:30'
    }
  )
  return liftingSeedDetailsOtherSpas
}
 