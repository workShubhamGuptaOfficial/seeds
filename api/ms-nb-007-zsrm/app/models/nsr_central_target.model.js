module.exports = (sql, Sequelize) => {

  const nsrCentralTargetModel = sql.define('nsr_central_target', {

    id: {
      type: Sequelize.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true
    },

    year: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },

    implementing_agency: {
      type:Sequelize.INTEGER,
      allowNull: false,
    },

    seed_class: {
      type: Sequelize.STRING(50),
      allowNull: false,
    },

    season: {
      type: Sequelize.STRING(50),
      allowNull: false,
    },

    crop_group: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },

    crop_code: {
      type: Sequelize.STRING(50),
      allowNull: false,
    },
    variety_code: {
      type: Sequelize.STRING(50),
      allowNull: false,
    },
    qty_target: {
      type: Sequelize.NUMERIC,
      allowNull: false,
    },
    user_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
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

  }, {
    tableName: 'nsr_central_target',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return nsrCentralTargetModel;
};