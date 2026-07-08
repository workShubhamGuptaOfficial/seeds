require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const sequelize = require('sequelize');
const { Op } = require('sequelize');
const ConditionCreator = require('../_helpers/condition-creator')
const paginateResponse = require("../_utility/generate-otp");
const { raw } = require('body-parser');
const db = require("../models");
const { cloneDeep } = require('sequelize/lib/utils');

const indenterModel = db.indenterModel;
const agencyDetailModel = db.agencyDetailModel
const userModel = db.userModel
const stateModel = db.stateModel;
const seasonModel = db.seasonModel;
const cropGroupModel = db.cropGroupModel;
const cropVerietyModel = db.cropVerietyModel;
const varietyModel = db.varietyModel;
const cropDataModel = db.cropModel
const districtModel = db.districtModel;
const zsemreqfsModel = db.zsrmReqFs;
const zsrmreqqsModel = db.zsrmReqQs;
const zsrmreqqsdistModel = db.zsrmReqQsDistWise;
const cropcharactersModel = db.cropCharactersticsModel;
const srpModel = db.srpModel;
const srrModel = db.srrModel;
const zsrmbstofsModel = db.ZsrmBsToFs; //
const zsrmfstocsModel = db.ZsrmFsToCs;
const zsrmcsqsdistModel = db.ZsrmCSQsDist;
const zsrmcsfsarea = db.zsrmcsfsarea;
exports.getUserStateName = async (req, res) => {
  try {
    const user_id = req.body.loginedUserid.id;

    const user = await userModel.findOne({
      where: { id: user_id },
      attributes: ['id', 'type'],
      include: [
        {
          model: db.agencyDetailModel,
          as: 'agency_detail',
          attributes: ['user_id', 'state_id']
        }
      ]
    });

    if (!user) {
      return response(res, status.DATA_NOT_AVAILABLE, 404, "User not found");
    }
    const state_id = user.agency_detail?.state_id;
    const userData = user.toJSON();


    if (userData.type === 'state') {
      const state = await db.stateModel.findOne({
        where: { state_code: state_id },
        attributes: ['id', 'state_code', 'state_name']
      });

      return response(res, status.DATA_AVAILABLE, 200, state || {});
    }

    if (userData.type === 'central') {
      const state = await db.stateModel.findAll({

        attributes: ['id', 'state_code', 'state_name']
      });
      return response(res, status.DATA_AVAILABLE, 200, state);
    }



  } catch (error) {
    console.log(error);
    return response(res, status.UNEXPECTED_ERROR, 500);
  }
};
exports.getUserDistrictName = async (req, res) => {
  try {

    let state = await db.districtModel.findAll({
      where: {
        state_code: req.query.state_code
      },

      attributes: ['district_code', 'district_name']
    }
    )

    if (state) {

      return response(res, status.DATA_AVAILABLE, 200, state);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}

exports.getUserSubDistrictName = async (req, res) => {
  try {

    let state = await db.subDistrictModel.findAll({
      where: {
        district_code: req.query.district_code
      },
      attributes: ['sub_district_code', 'sub_district_name']
    }
    )

    if (state) {

      return response(res, status.DATA_AVAILABLE, 200, state);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}
exports.getUserBlockName = async (req, res) => {
  try {

    let state = await db.blockModel.findAll({
      where: {
        district_code: req.query.district_code
      },
      attributes: ['block_code', 'block_name']
    }
    )

    if (state) {

      return response(res, status.DATA_AVAILABLE, 200, state);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}
exports.getUserVillageName = async (req, res) => {
  try {

    let state = await db.villageModel.findAll({
      where: {
        sub_district_code: req.query.sub_district_code
      },
      attributes: ['village_code', 'village_name']
    }
    )

    if (state) {

      return response(res, status.DATA_AVAILABLE, 200, state);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}

exports.createSeedDBTData = async (req, res) => {
  try {
    const body = req.body;
    const userId = body.loginedUserid.id;
    if (!['M', 'F'].includes(body.gender)) {
      return res.status(400).json({
        message: "Gender must be M or F"
      });
    }
    const data1 = await db.seedDBTBenfinicaryModel.findOne({
      where: {
        name: body.name,
        contact_person_mobile: String(body.contact_person_mobile),
      }
    })
    if (data1) {
      console.log("hello........................")
      return response(res, " Name and Mobile Number Already Exist", 203, {
        status: false
      })
    }
    else {
      const data = await db.seedDBTBenfinicaryModel.create({
        name: body.name,
        village_code: body.village_code,
        block_code: body.block_code,
        father_name: body.father_name,
        user_id: userId,
        gender: body.gender,
        cast_category_id: body.cast_category_id,
        contact_person_mobile: body.contact_person_mobile,

      });

      return response(res, status.DATA_AVAILABLE, 201, data);
    }

  } catch (error) {
    console.log(error);
    return response(res, status.UNEXPECTED_ERROR, 500);
  }
};

exports.getSeedDBTData = async (req, res) => {
  try {

    let data = await db.seedDBTBenfinicaryModel.findAll({
      include: [
        {

          model: db.blockModel,
          attributes: ['district_code', 'block_code', 'block_name'],
          where: { is_active: true },
          include: [
            {
              model: db.districtModel,
              attributes: ['district_code', 'district_name'],
              required: false,
              where: { is_active: true },
              include: [
                {
                  model: db.stateModel,
                  attributes: ['state_code', 'state_name'],
                  where: { is_state: 1 }
                },

              ],

              raw: true
            },
          ]
        },
        {
          model: db.villageModel,
          attributes: ['village_code', 'village_name'],
          where: { is_active: true },
          include: [
            {
              model: db.subDistrictModel,
              attributes: ['sub_district_name', 'sub_district_code'],
              where: {
                is_active: true,
              }
            }
          ]
        },
        {
          model: db.categoriesModel,
          attributes: ['id', 'category_name'],
          where: { is_active: true }
        },
      ],
      where: {
        user_id: req.body.loginedUserid.id
      },
      raw: true
    });
    console.log(data, "data................")
    if (!data || data.length === 0) {
      return response(res, status.DATA_NOT_AVAILABLE, 404);
    }

    // ✅ Flatten Data
    const result = data.map(item => ({
      id: item.id,
      user_id: item.user_id,
      name: item.name,
      father_name: item.father_name,
      gender: item.gender,
      cast_id: item['m_category.id'] || null,
      contact_person_mobile: item.contact_person_mobile,
      block_name: item['m_block.block_name'] || null,
      block_code: item['m_block.block_code'] || null,
      state_code: item['m_block.m_district.m_state.state_code'] || null,
      district_name: item['m_block.m_district.district_name'] || null,
      district_code: item['m_block.m_district.district_code'] || null,
      state_name: item['m_block.m_district.m_state.state_name'] || null,
      village_name: item['m_village.village_name'] || null,
      village_code: item['m_village.village_code'] || null,
      sub_district_name:
        item['m_village.m_sub_district.sub_district_name'] || null,
      sub_district_code:
        item['m_village.m_sub_district.sub_district_code'] || null,

      cast: item['m_category.category_name'] || null
    }));

    return response(res, status.DATA_AVAILABLE, 200, result);

  } catch (error) {
    console.log(error);
    return response(res, status.UNEXPECTED_ERROR, 500);
  }
};

exports.updateSeedDBTData = async (req, res) => {

  try {
    const body = req.body;


    let isDataExist = await db.seedDBTBenfinicaryModel.findOne({
      where: {
        id: req.params.id,
        is_active: true
      },
    });

    if (!isDataExist) {
      return response(res, "Data Not Found", 204, {});
    }
    else {


      await db.seedDBTBenfinicaryModel.update(
        {
          name: body.name,
          village_code: body.village_code,
          block_code: body.block_code,
          father_name: body.father_name,
          gender: body.gender,
          cast_category_id: body.cast_category_id,
          contact_person_mobile: body.contact_person_mobile,

        },
        {
          where: {
            id: req.params.id,
            is_active: true
          }
        });

    }
    return response(res, status.DATA_UPDATED, 200, [])
  } catch (error) {
    console.log(error);
    return response(res, status.UNEXPECTED_ERROR, 501)
  }

}
exports.getOneSeedDBTData = async (req, res) => {
  try {
    let isDataExist = await db.seedDBTBenfinicaryModel.findOne({
      where: {
        id: req.params.id,
        is_active: true
      },
    });
    if (isDataExist) {
      return response(res, status.DATA_AVAILABLE, 200, isDataExist)
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 202, [])
    }
  }
  catch (error) {
    return response(res, status.UNEXPECTED_ERROR, 501)
  }
}
exports.getAllCategoryName = async (req, res) => {
  try {
    console.log("category")
    let category = await db.categoriesModel.findAll({

      attributes: ['category_name', 'id']
    }
    )

    if (category) {

      return response(res, status.DATA_AVAILABLE, 200, category);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}

//Seed dbt Details
exports.getAllYearSeedDBT = async (req, res) => {
  try {

    let year = await db.zsrmMfinYearModel.findAll({

      attributes: ['year', 'fin_year', 'id'],
      order: [['fin_year', 'DESC']]
    }
    )

    if (year) {

      return response(res, status.DATA_AVAILABLE, 200, year);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}
exports.getAllMonthSeedDBT = async (req, res) => {
  try {

    let month = await db.monthModel.findAll({

      attributes: ['month', 'id']
    }
    )

    if (month) {

      return response(res, status.DATA_AVAILABLE, 200, month);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}
exports.getAllCropSeedDBT = async (req, res) => {
  try {

    let crop = await db.cropModel.findAll({
      attributes: ['crop_name', 'crop_code'],
      where: {
        group_code: req.query.group_code
      }
    }
    )

    if (crop) {

      return response(res, status.DATA_AVAILABLE, 200, crop);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}
exports.getAllCropGroupSeedDBT = async (req, res) => {
  try {

    let crop = await db.cropGroupModel.findAll({

      attributes: ['group_name', 'group_code'],

    }
    )

    if (crop) {

      return response(res, status.DATA_AVAILABLE, 200, crop);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}
exports.getAllVarietySeedDBT = async (req, res) => {
  try {
    let crop = await db.varietyModel.findAll({
      attributes: ['variety_name', 'variety_code'],
      where: {
        crop_code: req.query.crop_code
      }
    }
    )
    if (crop) {
      return response(res, status.DATA_AVAILABLE, 200, crop);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}
exports.addSeedDBTDetailsData = async (req, res) => {
  try {
    const body = req.body;
    const userId = body.loginedUserid.id;
    if (!['C', 'K'].includes(body.mode_subsidy)) {
      return res.status(400).json({
        message: "Mode must be M or F"
      });

    }
    if (!['F', 'C'].includes(body.seed_distribution)) {
      return res.status(400).json({
        message: "Seed Distribution must be F or C"
      });

    }

    const data = await db.seedDBTDetailsModel.create({
      programme: body.programme,
      beneficiary_id: body.beneficiary_id,
      created_by: userId,
      month: body.month,
      crop_code: body.crop_code,
      variety_code: body.variety_code,
      year: body.year,
      total_asst_quantity: body.total_asst_quantity,
      asst_quantity: body.asst_quantity,
      quantity_seed_distributed: body.quantity_seed_distributed,
      state_contribution: body.state_contribution,
      total_state_contribution: body.total_state_contribution,
      mode_subsidy: body.mode_subsidy,
      seed_distribution: body.seed_distribution,
      is_active: true,
      season_code: body.season_code,
      transaction_mode: body.transaction_mode,
      mode: body.mode,
    });
    return response(res, status.DATA_AVAILABLE, 201, data);

  } catch (error) {
    console.log(error);
    return response(res, status.UNEXPECTED_ERROR, 500);
  }
}
exports.getSeedDBTDetailsData = async (req, res) => {
  try {

    let data = await db.seedDBTDetailsModel.findAll({
      where: {
        created_by: req.body.loginedUserid.id
      },
      include: [
        {
          model: db.zsrmMfinYearModel,
          attributes: ['year', 'fin_year'],

        },
        {
          model: db.seasonModel,
          attributes: ['season', 'season_code']
        },
        {

          model: db.cropModel,
          attributes: ['crop_code', 'crop_name'],
          where: { is_active: 1 },
          include: [
            {
              model: db.cropGroupModel,
              attributes: ['group_name', 'group_code']
            }
          ]

        },
        {
          model: db.varietyModel,
          attributes: ['variety_code', 'variety_name'],
          where: { is_active: 1 },
        },




      ],

      // order: [
      //   [{ model: db.zsrmMfinYearModel }, 'fin_year', 'DESC'],   // Year wise
      //   [{ model: db.seasonModel }, 'season_code', 'DESC'],      // Season
      //   [{ model: db.cropModel }, 'crop_code', 'DESC'],          // Crop
      //   [{ model: db.varietyModel }, 'variety_code', 'DESC']     // Variety
      // ],
      raw: true
    });

    if (!data || data.length === 0) {
      return response(res, status.DATA_NOT_AVAILABLE, 404);
    }

    // ✅ Flatten Data
    const result = data.map(item => ({
      id: item.id,
      month: item.month,
      programme: item.programme,
      crop_code: item.crop_code,
      variety_code: item.variety_code,
      year_code: item.year,
      contact_person_mobile: item.contact_person_mobile,
      total_asst_quantity: item.total_asst_quantity || null,
      asst_quantity: item.asst_quantity || null,
      quantity_seed_distributed: item.quantity_seed_distributed || null,
      state_contribution: item.state_contribution || null,
      total_state_contribution: item.total_state_contribution || null,
      mode_subsidy: item.mode_subsidy || null,
      seed_distribution: item.seed_distribution || null,
      crop_name: item['m_crop.crop_name'] || null,
      variety_name: item['m_crop_variety.variety_name'] || null,
      crop_group_name: item['m_crop.m_crop_group.group_name'] || null,
      group_code: item['m_crop.m_crop_group.group_code'] || null,
      year: item['m_fin_year.fin_year'] || null,
      season_name: item['m_season.season'] || null,
      season_code: item.season_code || null,
      transaction_mode: item.transaction_mode,
      mode: item.mode,

    }));

    return response(res, status.DATA_AVAILABLE, 200, result);

  } catch (error) {
    console.log(error);
    return response(res, status.UNEXPECTED_ERROR, 500);
  }
};
exports.getElectronicModeData = async (req, res) => {
  try {

    let data = await db.transferMode.findAll({

      attributes: ['name', 'is_mode', 'is_active'],
      where: {
        is_mode: 1
      }
    }
    )

    if (data) {

      return response(res, status.DATA_AVAILABLE, 200, data);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}
exports.getOthersModeData = async (req, res) => {
  try {

    let data = await db.transferMode.findAll({

      attributes: ['name', 'is_mode', 'is_active'],
      where: {
        is_mode: 2
      }
    }
    )

    if (data) {

      return response(res, status.DATA_AVAILABLE, 200, data);
    }
    else {
      return response(res, status.DATA_NOT_AVAILABLE, 204, []);
    }
  }
  catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}
exports.updateSeedDBTDetailsData = async (req, res) => {

  try {
    const body = req.body;


    let isDataExist = await db.seedDBTDetailsModel.findOne({
      where: {
        id: req.params.id,
        is_active: true
      },
    });

    if (!isDataExist) {
      return response(res, "Data Not Found", 204, {});
    }
    else {


      await db.seedDBTDetailsModel.update(
        {
          total_asst_quantity: body.total_asst_quantity,
          asst_quantity: body.asst_quantity,
          quantity_seed_distributed: body.quantity_seed_distributed,
          state_contribution: body.state_contribution,
          total_state_contribution: body.total_state_contribution,
          mode_subsidy: body.mode_subsidy,
          transaction_mode: body.transaction_mode,
          mode: body.mode,
        },
        {
          where: {
            id: req.params.id,
            is_active: true
          }
        });

    }
    return response(res, status.DATA_UPDATED, 200, [])
  } catch (error) {
    console.log(error);
    return response(res, status.UNEXPECTED_ERROR, 501)
  }

}


exports.getTotalBeneFiciaries=async(req,res)=>{
  try {
    const count=await db.seedDBTBenfinicaryModel.count({
      where:{
        is_active:true
      }
    });

    return response(res, status.DATA_AVAILABLE, 200, {
      benefiniciaries_count:count
    });

  } catch (error) {
    console.log(error)
    return response(res, status.UNEXPECTED_ERROR, 501);
  }
}

