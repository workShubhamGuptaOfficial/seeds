const sequelize = require("./db.js");
const Sequelize = require('sequelize');
const srrModel = require("./srr.model.js");
const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.cropModel = require("./crop.model")(sequelize, Sequelize);
db.varietyModel = require("./variety.model")(sequelize, Sequelize);
db.agencyDetailModel = require("./agency_detail.model")(sequelize, Sequelize);
db.userModel = require("./user.model")(sequelize, Sequelize);
db.cropGroupModel = require("./crop_group.model")(sequelize, Sequelize);
db.tokens = require("../models/token.model.js")(sequelize, Sequelize);
db.cropVerietyModel = require("./crop_veriety.model")(sequelize, Sequelize);
db.cropCharactersticsModel = require("./crop_characteristics.model")(sequelize, Sequelize);
db.stateModel = require("./state.model")(sequelize, Sequelize);
db.seasonModel = require('./season.model.js')(sequelize, Sequelize);
db.districtModel = require('./district.model.js')(sequelize, Sequelize);
db.varietLineModel = require('./variety_line.model.js')(sequelize, Sequelize);
db.zsrmReqFs = require('./zsrmreqfs.model.js')(sequelize, Sequelize);
db.zsrmReqQs = require('./zsrmreqqs.model.js')(sequelize, Sequelize);
db.zsrmReqQsDistWise = require('./zsrmreqqsdistwise.model.js')(sequelize, Sequelize);
db.srpModel = require('./srp.model.js')(sequelize, Sequelize);
db.srrModel = require('./srr.model.js')(sequelize, Sequelize);
db.ZsrmBsToFs = require('./zsrmbstofs.model.js')(sequelize, Sequelize);
db.ZsrmFsToCs = require('./zsrmfstocs.model.js')(sequelize, Sequelize);
db.ZsrmCSQsDist = require('./zsrmcsqsdist.model.js')(sequelize, Sequelize);
db.zsrmcsfsarea = require('./zsrmcsfsarea.model.js')(sequelize, Sequelize);
db.zsrmSeedEnforDtlsModel = require('./zsrm_seed_enfor_dtls.model.js')(sequelize, Sequelize);
db.zsrmMfinYearModel = require('./m_fin_year.model.js')(sequelize, Sequelize);
db.zsrmReqFsModel = require('./zsrmreqqs.model.js')(sequelize, Sequelize);

db.zsrmLiftingsModel = require("./zsrm_liftings.model")(sequelize, Sequelize);
db.zsrmLiftingBspcsModel = require("./zsrm_lifting_bspcs.model")(sequelize, Sequelize);
db.indentorBreederSeedModel = require("./indentor_breeder_seed.model")(sequelize, Sequelize);
db.indentorBreederSeedLineModel = require("./indent_of_brseed_lines.model")(sequelize, Sequelize);

// allocation
db.allocationToIndentorSeedsModel = require("./allocation_to_indentor_for_lifting_seeds.model")(sequelize, Sequelize);
db.allocationToIndentorSeedProductionCentersModel = require("./allocation_to_indentor_for_lifting_seed_production_cnter.model")(sequelize, Sequelize);
db.nsrCentralTargetModel = require('./nsr_central_target.model.js')(sequelize, Sequelize);
db.nsrUserModel = require('./nsr_user.model.js')(sequelize, Sequelize);
db.nsrAchievementModel = require('./nsr_achievement_ssc.mode.js')(sequelize, Sequelize);
db.nsrStorageLocationDetailsModel = require('./nsr_storage_location_details.model.js')(sequelize, Sequelize);
db.cityModel = require('./city.model.js')(sequelize, Sequelize);
db.nsrTransportAndPackingChargeModel = require('./nsr_transport_and_packing_charges.model.js')(sequelize, Sequelize);
db.nsrMaintenanceClaimModel = require('./nsr_maintenance_claim.model.js')(sequelize, Sequelize);
db.nsrDisposalSeedDetailsModel = require('./nsr_details_of_disposal_seed.js')(sequelize, Sequelize);

db.seedDBTBenfinicaryModel = require("./seed_dbt_benifical.model.js")(sequelize, Sequelize);
db.villageModel = require("./village.model.js")(sequelize, Sequelize);
db.blockModel = require("./m_block.model.js")(sequelize, Sequelize);
db.subDistrictModel = require("./sub_districts.model.js")(sequelize, Sequelize);
db.categoriesModel = require("./m_categories.model.js")(sequelize, Sequelize);
db.seedDBTDetailsModel = require('./seed_dbt_details.model.js')(sequelize, Sequelize);
db.monthModel = require('./m_month.model.js')(sequelize, Sequelize);
db.transferMode = require("./tranfer_mode.model.js")(sequelize, Sequelize);
db.mMatuarityDaysModel = require("./m_matuarity_days.model")(sequelize, Sequelize);
db.varietyCategoryMappingModel = require("./variety_category_mapping.model.js")(sequelize, Sequelize);
db.varietyCategoryModel = require("./variety_category.model.js")(sequelize, Sequelize);
db.Designation = require('./designation.model.js')(sequelize, Sequelize);
db.seedDBTBeneficiaryDetailsOldDataModel = require('./seed_dbt_beneficiary_old_data.model.js')(sequelize, Sequelize);
db.seedDBTBenfitOldDataModel = require('./seed_dbt_benifit_old_data.model.js')(sequelize, Sequelize);
module.exports = db;
//seed DBT details
db.zsrmMfinYearModel.hasMany(db.seedDBTDetailsModel, {
  foreignKey: 'year',   // FK in village table
  sourceKey: 'year'     // PK (or unique key) in subDistrict table
});
db.seedDBTDetailsModel.belongsTo(db.zsrmMfinYearModel, {
  foreignKey: 'year',   // FK in village table
  targetKey: 'year'     // PK in subDistrict table
});
db.seasonModel.hasMany(db.seedDBTDetailsModel, {
  foreignKey: 'season_code',   // FK in village table
  sourceKey: 'season_code'     // PK (or unique key) in subDistrict table
});
db.seedDBTDetailsModel.belongsTo(db.seasonModel, {
  foreignKey: 'season_code',   // FK in village table
  targetKey: 'season_code'     // PK in subDistrict table
});

db.cropModel.hasMany(db.seedDBTDetailsModel, {
  foreignKey: 'crop_code',   // FK in village table
  sourceKey: 'crop_code'     // PK (or unique key) in subDistrict table
});
db.seedDBTDetailsModel.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',   // FK in village table
  targetKey: 'crop_code'     // PK in subDistrict table
});
db.varietyModel.hasMany(db.seedDBTDetailsModel, {
  foreignKey: 'variety_code',   // FK in village table
  sourceKey: 'variety_code'     // PK (or unique key) in subDistrict table
});
db.seedDBTDetailsModel.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',   // FK in village table
  targetKey: 'variety_code'     // PK in subDistrict table
});
db.seedDBTBenfinicaryModel.hasMany(db.seedDBTDetailsModel, {
  foreignKey: 'beneficiary_id',
  sourceKey: 'id'
});

// db.seedDBTDetailsModel.belongsTo(db.seedDBTBenfinicaryModel, {
//   foreignKey: 'beneficiary_id',
//   targetKey: 'id'
// });


//============================
//seed DBT Benfinical
db.subDistrictModel.hasMany(db.villageModel, {
  foreignKey: 'sub_district_code',   // FK in village table
  sourceKey: 'sub_district_code'     // PK (or unique key) in subDistrict table
});

// Each Village → belongs to one SubDistrict
db.villageModel.belongsTo(db.subDistrictModel, {
  foreignKey: 'sub_district_code',   // FK in village table
  targetKey: 'sub_district_code'     // PK in subDistrict table
});
db.villageModel.hasMany(db.seedDBTBenfinicaryModel, {
  foreignKey: 'village_code',
  targetKey: 'village_code'
});
db.seedDBTBenfinicaryModel.belongsTo(db.villageModel, {
  foreignKey: 'village_code',
  targetKey: 'village_code'
});
db.blockModel.hasMany(db.seedDBTBenfinicaryModel, {
  foreignKey: 'block_code',
  targetKey: 'block_code'
});
db.seedDBTBenfinicaryModel.belongsTo(db.blockModel, {
  foreignKey: 'block_code',
  targetKey: 'block_code'
});
db.districtModel.hasMany(db.subDistrictModel, {
  foreignKey: 'district_code',
  targetKey: 'district_code'
});
db.subDistrictModel.belongsTo(db.districtModel, {
  foreignKey: 'district_code',
  targetKey: 'district_code'
});
db.districtModel.hasMany(db.blockModel, {
  foreignKey: 'district_code',
  targetKey: 'district_code'
});
db.blockModel.belongsTo(db.districtModel, {
  foreignKey: 'district_code',
  targetKey: 'district_code'
});
db.stateModel.hasMany(db.districtModel, {
  foreignKey: 'state_code',
  targetKey: 'state_code'
});
db.districtModel.belongsTo(db.stateModel, {
  foreignKey: 'state_code',
  targetKey: 'state_code'
});
// One category → many beneficiaries
db.categoriesModel.hasMany(db.seedDBTBenfinicaryModel, {
  foreignKey: 'cast_category_id',  // FK in beneficiary table
  sourceKey: 'id'                  // PK in categories table
});

// Each beneficiary → belongs to one category
db.seedDBTBenfinicaryModel.belongsTo(db.categoriesModel, {
  foreignKey: 'cast_category_id',  // FK in this table
  targetKey: 'id'                  // PK in categories table
});
//m_crom of spa and cropGroup


db.cropModel.belongsTo(db.cropGroupModel, {
  foreignKey: 'group_code',
  targetKey: 'group_code'
});
db.cropGroupModel.hasMany(db.cropModel, {
  foreignKey: 'group_code',
  targetKey: 'group_code'
});

/*db.agencyDetailModel.hasMany(db.userModel, {
    foreignKey: 'id',
    targetKey: 'agency_id'
});*/
//============================


db.varietyModel.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'
});
db.cropModel.hasMany(db.varietyModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'
});


// --------------- user model -----------------
db.agencyDetailModel.hasOne(db.userModel, {
  foreignKey: 'agency_id'
});
db.userModel.belongsTo(db.agencyDetailModel, {
  foreignKey: 'agency_id'
});
db.agencyDetailModel.belongsTo(db.districtModel, {
  foreignKey: 'district_id',
  targetKey: 'district_code',
});
db.districtModel.hasMany(db.agencyDetailModel, {
  foreignKey: 'district_id',
  targetKey: 'district_code',
});
db.agencyDetailModel.belongsTo(db.stateModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code',
});
db.stateModel.hasMany(db.agencyDetailModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code',
});


//zsrm

db.cropModel.hasMany(db.zsrmReqFs, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.zsrmReqFs.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.userModel.hasMany(db.zsrmReqFs, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.zsrmReqFs.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.varietyModel.hasMany(db.zsrmReqFs, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.zsrmReqFs.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.agencyDetailModel.hasOne(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.stateModel.hasMany(db.zsrmReqFs, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

db.zsrmReqFs.belongsTo(db.stateModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});


//---ZSRMQService--------------------------------

db.cropModel.hasMany(db.zsrmReqQs, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.zsrmReqQs.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.userModel.hasMany(db.zsrmReqQs, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.zsrmReqQs.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.varietyModel.hasMany(db.zsrmReqQs, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.zsrmReqQs.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.stateModel.hasMany(db.zsrmReqQs, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

db.zsrmReqQs.belongsTo(db.stateModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

// //---ZSRMQServiceDistWise--------------------------------
// db.zsrmReqQs.hasMany(db.zsrmReqQsDistWise, {

//     foreignKey: 'zsrmreqqs_id',
//     targetKey: 'id'
// });

// db.zsrmReqQsDistWise.belongsTo(db.zsrmReqQs, {
//     foreignKey: 'zsrmreqqs_id',
//     targetKey: 'id'
// });

// db.districtModel.hasMany(db.zsrmReqQsDistWise, {
//     foreignKey: 'district_id',
//     targetKey: 'district_code'
// });

// db.zsrmReqQsDistWise.belongsTo(db.districtModel, {
//     foreignKey: 'district_id',
//     targetKey: 'district_code'
// });

// db.userModel.hasMany(db.zsrmReqQsDistWise, {
//     foreignKey: 'user_id',
//     targetKey: 'id'
// });

// db.zsrmReqQsDistWise.belongsTo(db.userModel, {
//     foreignKey: 'user_id',
//     targetKey: 'id'
// });



db.cropCharactersticsModel.hasOne(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'

});
db.varietyModel.belongsTo(db.cropCharactersticsModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

//srp
db.cropModel.hasMany(db.srpModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.srpModel.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.userModel.hasMany(db.srpModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.srpModel.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.varietyModel.hasMany(db.srpModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.srpModel.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.cropCharactersticsModel.hasMany(db.srpModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.srpModel.belongsTo(db.cropCharactersticsModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.stateModel.hasMany(db.srpModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

db.srpModel.belongsTo(db.stateModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

//srr

//srr
db.cropModel.hasMany(db.srrModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.srrModel.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.cropGroupModel.hasMany(db.srrModel, {
  foreignKey: 'crop_group_code',
  targetKey: 'group_code'

});

db.srrModel.belongsTo(db.cropGroupModel, {
  foreignKey: 'crop_group_code',
  targetKey: 'group_code'

});

db.userModel.hasMany(db.srrModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.srrModel.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});


db.stateModel.hasMany(db.srrModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

db.srrModel.belongsTo(db.stateModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});


db.srrModel.hasOne(db.srrModel, {
  foreignKey: 'prevYearId',
  targetKey: 'id',
  as: 'nextYearData'
});

db.srrModel.belongsTo(db.srrModel, {
  foreignKey: 'prevYearId',
  targetKey: 'id',
  as: 'previousYearData'
});

//zsrmbstofs
db.cropModel.hasMany(db.ZsrmBsToFs, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.ZsrmBsToFs.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.varietyModel.hasMany(db.ZsrmBsToFs, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.cropGroupModel.hasMany(db.ZsrmBsToFs, {
  foreignKey: 'crop_group_code',
  targetKey: 'group_code'

});

db.ZsrmBsToFs.belongsTo(db.cropGroupModel, {
  foreignKey: 'crop_group_code',
  targetKey: 'group_code'

});

db.ZsrmBsToFs.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});


db.userModel.hasMany(db.ZsrmBsToFs, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.ZsrmBsToFs.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});


db.stateModel.hasMany(db.ZsrmBsToFs, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

db.ZsrmBsToFs.belongsTo(db.stateModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

//zsrmfstocs
db.cropModel.hasMany(db.ZsrmFsToCs, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.ZsrmFsToCs.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.varietyModel.hasMany(db.ZsrmFsToCs, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.ZsrmFsToCs.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.cropGroupModel.hasMany(db.ZsrmFsToCs, {
  foreignKey: 'crop_group_code',
  targetKey: 'group_code'

});

db.ZsrmFsToCs.belongsTo(db.cropGroupModel, {
  foreignKey: 'crop_group_code',
  targetKey: 'group_code'

});




db.userModel.hasMany(db.ZsrmFsToCs, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.ZsrmFsToCs.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});


db.stateModel.hasMany(db.ZsrmFsToCs, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

db.ZsrmFsToCs.belongsTo(db.stateModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});


//zsrmcsqsdist
db.cropModel.hasMany(db.ZsrmCSQsDist, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.ZsrmCSQsDist.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.varietyModel.hasMany(db.ZsrmCSQsDist, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.ZsrmCSQsDist.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});





db.userModel.hasMany(db.ZsrmCSQsDist, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.ZsrmCSQsDist.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.zsrmReqQs.hasMany(db.ZsrmCSQsDist, {
  foreignKey: 'zsrmreqqs_id',
  targetKey: 'id'
});

db.ZsrmCSQsDist.belongsTo(db.zsrmReqQs, {
  foreignKey: 'zsrmreqqs_id',
  targetKey: 'id'
});



db.stateModel.hasMany(db.ZsrmCSQsDist, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

db.ZsrmCSQsDist.belongsTo(db.stateModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

//zsrmcsfsarea
db.cropModel.hasMany(db.zsrmcsfsarea, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.zsrmcsfsarea.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'

});

db.varietyModel.hasMany(db.zsrmcsfsarea, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.zsrmcsfsarea.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.cropGroupModel.hasMany(db.zsrmcsfsarea, {
  foreignKey: 'crop_group_code',
  targetKey: 'group_code'

});

db.zsrmcsfsarea.belongsTo(db.cropGroupModel, {
  foreignKey: 'crop_group_code',
  targetKey: 'group_code'

});

db.userModel.hasMany(db.zsrmcsfsarea, {
  foreignKey: 'user_id',
  targetKey: 'id'
});

db.zsrmcsfsarea.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});


db.stateModel.hasMany(db.zsrmcsfsarea, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

db.zsrmcsfsarea.belongsTo(db.stateModel, {
  foreignKey: 'state_id',
  targetKey: 'state_code'
});

// self association
db.srrModel.hasOne(db.srrModel, {
  foreignKey: 'prevYearId',
  as: 'nextYear'
});

db.srrModel.belongsTo(db.srrModel, {
  foreignKey: 'prevYearId',
  as: 'previousYear'
});

db.zsrmSeedEnforDtlsModel.belongsTo(db.agencyDetailModel, {
  foreignKey: 'user_id',
  targetKey: 'user_id',
});

// state wise lifting data
// Crop
db.indentorBreederSeedModel.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'
});

// Variety
db.indentorBreederSeedModel.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

// Line
db.indentorBreederSeedLineModel.belongsTo(db.varietLineModel, {
  foreignKey: 'variety_code_line',
  targetKey: 'line_variety_code'
});
db.indentorBreederSeedModel.hasMany(db.indentorBreederSeedLineModel, {
  foreignKey: 'indent_of_breederseed_id',
  //   as: 'lines'   // 🔥 important
});

// Child → Parent
db.indentorBreederSeedLineModel.belongsTo(db.indentorBreederSeedModel, {
  foreignKey: 'indent_of_breederseed_id',
  //   as: 'indent'  // 🔥 important
});
db.zsrmLiftingsModel.hasMany(db.zsrmLiftingBspcsModel, {
  foreignKey: 'zsrm_lifting_id'
});

db.zsrmLiftingBspcsModel.belongsTo(db.zsrmLiftingsModel, {
  foreignKey: 'zsrm_lifting_id'
});

// master joins
db.zsrmLiftingsModel.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'
});

db.zsrmLiftingsModel.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.zsrmLiftingsModel.belongsTo(db.varietLineModel, {
  foreignKey: 'variety_line_code',
  targetKey: 'line_variety_code'
});

db.zsrmLiftingBspcsModel.belongsTo(db.agencyDetailModel, {
  foreignKey: 'bspc_id',
  targetKey: 'user_id',
  //   as: 'agency'   // 🔥 important
});

// allocation
db.allocationToIndentorSeedProductionCentersModel.belongsTo(
  db.allocationToIndentorSeedsModel,
  {
    foreignKey: 'allocation_to_indentor_for_lifting_seed_id'
  }
);
db.allocationToIndentorSeedsModel.hasMany(
  db.allocationToIndentorSeedProductionCentersModel,
  {
    foreignKey: 'allocation_to_indentor_for_lifting_seed_id',
    // as: 'production_centers'
  }
);




db.nsrCentralTargetModel.belongsTo(db.cropGroupModel, {
  foreignKey: 'crop_group',
  targetKey: 'group_code'
});

db.cropGroupModel.hasMany(db.nsrCentralTargetModel, {
  foreignKey: 'crop_group',
  sourceKey: 'group_code'
});

db.nsrCentralTargetModel.belongsTo(db.zsrmMfinYearModel, {
  foreignKey: 'year',
  targetKey: 'year'
});

db.zsrmMfinYearModel.hasMany(db.nsrCentralTargetModel, {
  foreignKey: 'year',
  sourceKey: 'year'
});

db.nsrCentralTargetModel.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'
});

db.cropModel.hasMany(db.nsrCentralTargetModel, {
  foreignKey: 'crop_code',
  sourceKey: 'crop_code'
});


db.nsrCentralTargetModel.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.varietyModel.hasMany(db.nsrCentralTargetModel, {
  foreignKey: 'variety_code',
  sourceKey: 'variety_code'
});

db.nsrCentralTargetModel.belongsTo(db.userModel, {
  foreignKey: 'implementing_agency',
  targetKey: 'id'
});
db.userModel.hasMany(db.nsrCentralTargetModel, {
  foreignKey: 'implementing_agency',
  sourceKey: 'id'
});

db.nsrCentralTargetModel.belongsTo(db.seasonModel, {
  foreignKey: 'season',
  targetKey: 'season_code'
});
db.seasonModel.hasMany(db.nsrCentralTargetModel, {
  foreignKey: 'season',
  sourceKey: 'season_code'
});







//================ nsrAchievement =================//
db.nsrAchievementModel.belongsTo(db.zsrmMfinYearModel, {
  foreignKey: 'year',
  targetKey: 'year'
});

db.zsrmMfinYearModel.hasMany(db.nsrAchievementModel, {
  foreignKey: 'year',
  sourceKey: 'year'
});

db.cityModel.belongsTo(db.districtModel, {
  foreignKey: 'district_code',
  targetKey: 'district_code'
});

db.districtModel.hasMany(db.cityModel, {
  foreignKey: 'district_code',
  sourceKey: 'district_code'
});

db.nsrAchievementModel.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'
});

db.cropModel.hasMany(db.nsrAchievementModel, {
  foreignKey: 'crop_code',
  sourceKey: 'crop_code'
});

db.nsrAchievementModel.belongsTo(db.seasonModel, {
  foreignKey: 'season',
  targetKey: 'season_code'
});
db.seasonModel.hasMany(db.nsrAchievementModel, {
  foreignKey: 'season',
  sourceKey: 'season_code'
});


db.nsrAchievementModel.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});
db.nsrAchievementModel.belongsTo(db.districtModel, {
  foreignKey: 'storage_location',
  targetKey: 'district_code'
});
db.districtModel.hasMany(db.nsrAchievementModel, {
  foreignKey: 'storage_location',
  sourceKey: 'district_code'
});

db.nsrAchievementModel.belongsTo(db.cityModel, {
  foreignKey: 'city_code',
  targetKey: 'city_code'
});
db.cityModel.hasMany(db.nsrAchievementModel, {
  foreignKey: 'city_code',
  sourceKey: 'city_code'
});

db.varietyModel.hasMany(db.nsrAchievementModel, {
  foreignKey: 'variety_code',
  sourceKey: 'variety_code'
});

db.nsrAchievementModel.belongsTo(db.districtModel, {
  foreignKey: 'storage_location',
  targetKey: 'district_code'
});

db.districtModel.hasMany(db.nsrAchievementModel, {
  foreignKey: 'storage_location',
  sourceKey: 'district_code'
});



db.nsrAchievementModel.belongsTo(db.cityModel, {
  foreignKey: 'city_code',
  targetKey: 'city_code'
});
db.cityModel.hasMany(db.nsrAchievementModel, {
  foreignKey: 'city_code',
  sourceKey: 'city_code'
});

db.nsrAchievementModel.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});
db.userModel.hasMany(db.nsrAchievementModel, {
  foreignKey: 'user_id',
  sourceKey: 'id'
});






//=============== nsr storage location details =====================//

db.nsrStorageLocationDetailsModel.belongsTo(db.zsrmMfinYearModel, {
  foreignKey: 'year',
  targetKey: 'year'
});

db.zsrmMfinYearModel.hasMany(db.nsrStorageLocationDetailsModel, {
  foreignKey: 'year',
  sourceKey: 'year'
});

db.nsrStorageLocationDetailsModel.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});
db.userModel.hasMany(db.nsrStorageLocationDetailsModel, {
  foreignKey: 'user_id',
  sourceKey: 'id'
});

db.nsrStorageLocationDetailsModel.belongsTo(db.stateModel, {
  foreignKey: 'state_code',
  targetKey: 'state_code'
});

db.stateModel.hasMany(db.nsrStorageLocationDetailsModel, {
  foreignKey: 'state_code',
  sourceKey: 'state_code'
});

db.nsrStorageLocationDetailsModel.belongsTo(db.districtModel, {
  foreignKey: 'district_code',
  targetKey: 'district_code'
});
db.districtModel.hasMany(db.nsrStorageLocationDetailsModel, {
  foreignKey: 'district_code',
  sourceKey: 'district_code'
});

db.nsrStorageLocationDetailsModel.belongsTo(db.cityModel, {
  foreignKey: 'city_code',
  targetKey: 'city_code'
});
db.cityModel.hasMany(db.nsrStorageLocationDetailsModel, {
  foreignKey: 'city_code',
  sourceKey: 'city_code'
});


db.nsrStorageLocationDetailsModel.belongsTo(db.Designation, {
  foreignKey: 'incharge_office_designation',
  targetKey: 'id'
});
db.Designation.hasMany(db.nsrStorageLocationDetailsModel, {
  foreignKey: 'incharge_office_designation',
  sourceKey: 'id'
});



//=========== Transport And Packing Charge ========================//
db.nsrTransportAndPackingChargeModel.belongsTo(db.zsrmMfinYearModel, {
  foreignKey: 'year',
  targetKey: 'year'
});

db.zsrmMfinYearModel.hasMany(db.nsrTransportAndPackingChargeModel, {
  foreignKey: 'year',
  sourceKey: 'year'
});


//============== Claim Maintenance of seed ================//
db.nsrMaintenanceClaimModel.belongsTo(db.zsrmMfinYearModel, {
  foreignKey: 'year',
  targetKey: 'year'
});

db.zsrmMfinYearModel.hasMany(db.nsrMaintenanceClaimModel, {
  foreignKey: 'year',
  sourceKey: 'year'
});

db.nsrMaintenanceClaimModel.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id'
});
db.userModel.hasMany(db.nsrMaintenanceClaimModel, {
  foreignKey: 'user_id',
  sourceKey: 'id'
});

db.nsrMaintenanceClaimModel.belongsTo(db.cropModel, {
  foreignKey: 'crop_code',
  targetKey: 'crop_code'
});

db.cropModel.hasMany(db.nsrMaintenanceClaimModel, {
  foreignKey: 'crop_code',
  sourceKey: 'crop_code'
});

db.nsrMaintenanceClaimModel.belongsTo(db.seasonModel, {
  foreignKey: 'season',
  targetKey: 'season_code'
});
db.seasonModel.hasMany(db.nsrMaintenanceClaimModel, {
  foreignKey: 'season',
  sourceKey: 'season_code'
});


db.nsrMaintenanceClaimModel.belongsTo(db.varietyModel, {
  foreignKey: 'variety_code',
  targetKey: 'variety_code'
});

db.varietyModel.hasMany(db.nsrMaintenanceClaimModel, {
  foreignKey: 'variety_code',
  sourceKey: 'variety_code'
});

//==================== nsr details disposal of seed ===========//

db.nsrDisposalSeedDetailsModel.belongsTo(db.nsrAchievementModel, {
  foreignKey: 'sscid',
  targetKey: 'id'
});

db.nsrAchievementModel.hasMany(db.nsrDisposalSeedDetailsModel, {
  foreignKey: 'sscid',
  targetKey: 'id'
});

db.nsrDisposalSeedDetailsModel.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id',
  as: 'users'
});

db.userModel.hasMany(db.nsrDisposalSeedDetailsModel, {
  foreignKey: 'user_id',
  sourceKey: 'id',
  as: 'user_disposal_records'
});

db.nsrDisposalSeedDetailsModel.belongsTo(db.userModel, {
  foreignKey: 'indenting_agency',
  targetKey: 'id'
});

db.userModel.hasMany(db.nsrDisposalSeedDetailsModel, {
  foreignKey: 'indenting_agency',
  targetKey: 'id'
});


//=================== Transport Processing and packing charges Start======================================//
db.nsrTransportAndPackingChargeModel.belongsTo(db.userModel, {
  foreignKey: 'user_id',
  targetKey: 'id',
});

db.userModel.hasMany(db.nsrTransportAndPackingChargeModel, {
  foreignKey: 'user_id',
  sourceKey: 'id',
});

//=================== Transport Processing and packing charges Start======================================//








// cropCharactersticsModel.js
db.cropCharactersticsModel.belongsTo(db.mMatuarityDaysModel, {
  foreignKey: 'matuarity_type_id',
  targetKey: 'id'
});
// // mMatuarityDaysModel.js
// db.mMatuarityDaysModel.belongsTo(db.cropCharactersticsModel, {
//   foreignKey: 'matuarity_type_id',
//   targetKey: 'id'
// });
db.varietyCategoryMappingModel.belongsTo(db.varietyCategoryModel, {
  foreignKey: 'm_variety_category_id',
  as: 'm_variety_category'
});

db.villageModel.hasMany(db.seedDBTBeneficiaryDetailsOldDataModel, {
  foreignKey: 'villagecode',
  targetKey: 'village_code'
});
db.seedDBTBeneficiaryDetailsOldDataModel.belongsTo(db.villageModel, {
  foreignKey: 'villagecode',
  targetKey: 'village_code'
});
db.blockModel.hasMany(db.seedDBTBeneficiaryDetailsOldDataModel, {
  foreignKey: 'blockcode',
  targetKey: 'block_code'
});
db.seedDBTBeneficiaryDetailsOldDataModel.belongsTo(db.blockModel, {
  foreignKey: 'blockcode',
  targetKey: 'block_code'
});
db.categoriesModel.hasMany(db.seedDBTBeneficiaryDetailsOldDataModel, {
  foreignKey: 'cast_category',  // FK in beneficiary table
  sourceKey: 'id'                  // PK in categories table
});

// Each beneficiary → belongs to one category
db.seedDBTBeneficiaryDetailsOldDataModel.belongsTo(db.categoriesModel, {
  foreignKey: 'cast_category',  // FK in this table
  targetKey: 'id'                  // PK in categories table
});

// Season
db.seasonModel.hasMany(db.seedDBTBenfitOldDataModel, {
  foreignKey: 'season',
  sourceKey: 'season_code'
});

db.seedDBTBenfitOldDataModel.belongsTo(db.seasonModel, {
  foreignKey: 'season',
  targetKey: 'season_code'
});

// Crop
db.cropModel.hasMany(db.seedDBTBenfitOldDataModel, {
  foreignKey: 'cropcd',
  sourceKey: 'crop_code'
});

db.seedDBTBenfitOldDataModel.belongsTo(db.cropModel, {
  foreignKey: 'cropcd',
  targetKey: 'crop_code'
});

// Variety
db.varietyModel.hasMany(db.seedDBTBenfitOldDataModel, {
  foreignKey: 'varietycd',
  sourceKey: 'variety_code'
});

db.seedDBTBenfitOldDataModel.belongsTo(db.varietyModel, {
  foreignKey: 'varietycd',
  targetKey: 'variety_code'
});

// Beneficiary Details
db.seedDBTBeneficiaryDetailsOldDataModel.hasMany(
  db.seedDBTBenfitOldDataModel,
  {
    foreignKey: 'seedbeneficiaryid',
    sourceKey: 'seedbeneficiaryid'
  }
);

db.seedDBTBenfitOldDataModel.belongsTo(
  db.seedDBTBeneficiaryDetailsOldDataModel,
  {
    foreignKey: 'seedbeneficiaryid',
    targetKey: 'seedbeneficiaryid'
  }

);