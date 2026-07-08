module.exports = (sequelize, DataTypes) => {
  const ZsrmLiftings = sequelize.define('zsrm_liftings', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    year: {
      type: DataTypes.INTEGER
    },
    season: {
      type: DataTypes.STRING(10)
    },
    crop_code: {
      type: DataTypes.STRING(15)
    },
    variety_code: {
      type: DataTypes.STRING(15)
    },
    variety_line_code: {
      type: DataTypes.STRING(15)
    },
    allotment: {
      type: DataTypes.DECIMAL
    },
    lifting_percent: {
      type: DataTypes.DECIMAL
    },
    indent_qnt: {
      type: DataTypes.DECIMAL
    },
    reason: {
      type: DataTypes.INTEGER
    },
    is_active: {
      type: DataTypes.SMALLINT,
      defaultValue: 1
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    user_id: {
      type: DataTypes.INTEGER
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'zsrm_liftings',
    timestamps: false
  });

  //   ZsrmLiftings.associate = (models) => {
  //     ZsrmLiftings.hasMany(models.zsrm_lifting_bspcs, {
  //       foreignKey: 'zsrm_lifting_id',
  //       as: 'details'
  //     });
  //   };

  return ZsrmLiftings;
};