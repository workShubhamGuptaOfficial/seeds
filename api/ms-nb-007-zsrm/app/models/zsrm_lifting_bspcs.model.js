module.exports = (sequelize, DataTypes) => {
  const ZsrmLiftingBspcs = sequelize.define('zsrm_lifting_bspcs', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    zsrm_lifting_id: {
      type: DataTypes.INTEGER
    },
    bspc_id: {
      type: DataTypes.INTEGER
    },
    lifted: {
      type: DataTypes.DECIMAL
    }
  }, {
    tableName: 'zsrm_lifting_bspcs',
    timestamps: false
  });

  // ZsrmLiftingBspcs.associate = (models) => {
  //   ZsrmLiftingBspcs.belongsTo(models.zsrm_liftings, {
  //     foreignKey: 'zsrm_lifting_id'
  //   });
  // };

  return ZsrmLiftingBspcs;
};