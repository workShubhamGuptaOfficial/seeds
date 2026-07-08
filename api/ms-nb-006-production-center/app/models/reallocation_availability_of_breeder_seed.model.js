module.exports = (sql, Sequelize) => {
   const ReallocationAvailabilityOfBreederSeed = sql.define(
    "reallocation_availability_of_breeder_seed", 
    {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      year: {
        type: Sequelize.STRING(10),
        allowNull: false,
      },
      season: {
        type: Sequelize.STRING(10),
        allowNull: false,
      },
      crop_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },
      variety_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },
      variety_line_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      reallocation_qty: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        default: Date.now()
      }, 
      updated_at: {
        type: Sequelize.DATE,
        default: Date.now()
      },
       
        // createdAt: {type: Sequelize.DATE, field: 'created_at'},
        // updatedAt: {type: Sequelize.DATE, field: 'updated_at'},
    },
    {
      tableName: "reallocation_availability_of_breeder_seed",
      timestamps: false, 
      timezone: '+5:30' ,
      underscored: true, 
    }
  );

  return ReallocationAvailabilityOfBreederSeed;
}
