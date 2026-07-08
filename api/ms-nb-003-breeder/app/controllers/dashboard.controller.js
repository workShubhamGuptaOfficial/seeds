require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const db = require("../models");
let Validator = require('validatorjs');
const ConditionCreator = require('../_helpers/condition-creator')

const userModel = db.userModel;
const seasonModel = db.seasonModel;
const designationModel = db.designationModel;
const indenterSPAModel = db.indenterSPAModel;
const cropModel = db.cropModel;
const indentorBreederSeedModel = db.indentorBreederSeedModel;
const agencyDetailModel = db.agencyDetailModel;
const stateModel = db.stateModel;
const breederCropModel = db.breederCropModel;
const varietyModel = db.varietyModel;
const indenterModel = db.indenterModel;
const breederCropsVerietiesModel = db.breederCropsVerietiesModel;
const cropGroupDataModel = db.cropGroupModel;
const bsp5bModel = db.bsp5bModel;
const bsp1Model = db.bsp1Model;
const allocationToIndentor = db.allocationToIndentor;
const bsp1ProductionCenterModel = db.bsp1ProductionCenterModel;
const lotNumberModel = db.lotNumberModel;
const allocationToIndentorSeed = db.allocationToIndentorSeed;
const allocationToIndentorProductionCenterSeed = db.allocationToIndentorProductionCenterSeed;
const allocationToIndentorProductionCenter = db.allocationToIndentorProductionCenter;
const generateBills = db.generateBills;
const labelNumberForBreederseed = db.labelNumberForBreederseed;
const assignCropNewFlow = db.assignCropNewFlow;
const assignBspcCropNewFlow = db.assignBspcCropNewFlow;
const VarietyLines = db.VarietyLines;
const seedProcessingRegisterModel = db.seedProcessingRegisterModel;
const availabilityOfBreederSeedModel = db.availabilityOfBreederSeedModel;
const liftingSeedDetailsModel = db.liftingSeedDetailsModel;
const bspProformaOneBspc = db.bspProformaOneBspc;
const bspProformaOne = db.bspProformaOne;

// const paginateResponse = require('../_utility/utility');
const { Op, fn, col } = require('sequelize');
const paginateResponse = require('../_utility/generate-otp');
const { districtModel, cropGroupModel, cropVerietyModel, bspcToPlants, plantDetails } = require('../models');
const districtModel2 = db.districtModel;
const sequelize = require('sequelize');
const { where } = require('sequelize');
// const { cropVerietyModel } = require('../../../ms-nb-005-seed-division-center/app/models');
const SeedUserManagement = require('../_helpers/create-user');
const e = require('express');
const bsp3Helper = require('../_helpers/bsp3');
const sendSms = require('../_helpers/sms');


class dashboardControllerController {

  static getDashboardProjectDirectorProjectCoordinateDate = async (req, res) => {

    try {
      let returnResponse = {};
      let returnAllocationQuantity = {};

      const breederId = req.body.loginedUserid.id || 442;
      const { year, season } = req.body.search || {};

      const searchWhere = {
        ...(year && { year }),
        ...(season && { season }),
      };

      const cropInclude = {
        required: true,
        model: cropModel,
        raw: true,
        attributes: [],
        where: {
          breeder_id: breederId,
          is_active: 1
        }
      };

      const buildGroup = (tableAlias) => [
        [sequelize.col(`${tableAlias}.crop_code`), 'crop_code'],
        [sequelize.col('m_crop.id'), 'm_crop_id'],
        [sequelize.col('m_crop.crop_name'), 'crop_name'],
        [sequelize.col('m_crop.group_code'), 'group_code'],
      ];
      const bspcData = await db.assignCropNewFlow.findAll({
        where: {
          ...searchWhere,
          user_id: breederId
        },
        attributes: ['id', 'crop_code']
      });


      const assignCropIds = bspcData.map(item => item.id);

      const bspcCountData = await db.assignBspcCropNewFlow.findAll({
        where: {
          assign_crop_id: {
            [Op.in]: assignCropIds
          }
        },
        attributes: [
          [fn('COUNT', fn('DISTINCT', col('bspc_id'))), 'bspc_count']
        ],

      });

      const totalBspcCount = bspcCountData[0].get('bspc_count');

      const conditionIndentQty = {
        include: [cropInclude],
        raw: true,
        attributes: [
          [sequelize.fn('DISTINCT', sequelize.col('indent_of_breederseeds.crop_code')), 'crop_code'],
          [sequelize.col('m_crop.id'), 'm_crop_id'],
          [sequelize.col('m_crop.crop_name'), 'crop_name'],
          [sequelize.col('m_crop.group_code'), 'group_code'],
          [sequelize.col('m_crop.is_active'), 'is_active'],
          [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('indent_of_breederseeds.variety_id'))), 'variety_count'],
          [sequelize.fn('SUM', sequelize.col('indent_of_breederseeds.indent_quantity')), 'sum_of_indent_quantity']
        ],
        where: { icar_freeze: 1, ...searchWhere },
        group: buildGroup('indent_of_breederseeds'),
        order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
      };

      const targetData = await db.bspPerformaBspOne.findAll({
        include: [cropInclude],
        where: { ...searchWhere },
        raw: true,
      });
      const bspPreformsIds = targetData.map(item => item.id);
      const sumTargetData = await db.bspProformaOneBspc.findAll({
        where: {
          bspc_proforma_1_id: {
            [Op.in]: bspPreformsIds
          }
        },
        attributes: [
          [fn('SUM', col('target_qunatity')), 'target_quantity']
        ]
      });
      const targetQtyData = sumTargetData[0].get('target_quantity');

      const conditionAllocationQty = {
        include: [cropInclude],
        raw: true,
        attributes: [
          [sequelize.fn('DISTINCT', sequelize.col('seed_processing_register.crop_code')), 'crop_code'],
          [sequelize.col('m_crop.id'), 'm_crop_id'],
          [sequelize.col('m_crop.crop_name'), 'crop_name'],
          [sequelize.col('m_crop.group_code'), 'group_code'],
          [sequelize.col('m_crop.is_active'), 'is_active'],
          [sequelize.fn('SUM', sequelize.col('seed_processing_register.total_processed_qty')), 'sum_of_processed_quantity']
        ],
        where: { is_active: 1, ...searchWhere },
        group: buildGroup('seed_processing_register'),
        order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
      };
      [returnResponse, returnAllocationQuantity] = await Promise.all([
        indentorBreederSeedModel.findAll(conditionIndentQty),
        db.seedProcessingRegisterModel.findAll(conditionAllocationQty),
      ]);

      const sumField = (data, field) => data.reduce((sum, row) => sum + parseFloat(row[field] || 0), 0);

      const finalData = {
        indented_bspc: totalBspcCount,
        indented_crop: returnResponse.length,
        indented_variety: sumField(returnResponse, 'variety_count'),
        indented_quantity: sumField(returnResponse, 'sum_of_indent_quantity'),
        produced_quantity: sumField(returnAllocationQuantity, 'sum_of_processed_quantity'),
        target_quantity: targetQtyData,
      };

      return response(res, status.DATA_AVAILABLE, 200, finalData);

    } catch (error) {
      console.log("error", error);
      return response(res, status.UNEXPECTED_ERROR, 500, {});
    }
  }

  static findLatestYearAndSeasons = async (req, res) => {
    try {
      const targetSeasons = ['Kharif', 'Rabi'];
      const currentYear = new Date().getFullYear();
      const lastTwoYears = [
        `${currentYear}-${(currentYear + 1).toString().slice(-2)}`,
        `${currentYear - 1}-${currentYear.toString().slice(-2)}`
      ];
      const seasonYears = lastTwoYears.flatMap(year => {
        return targetSeasons.map(season => `${season} ${year}`);
      });
      return response(res, status.DATA_AVAILABLE, 200, seasonYears);
    } catch (error) {
      console.error('Error:', error);
      return response(res, status.DATA_NOT_AVAILABLE, 500, { error: error.message });
    }
  }

  static getGroupCrop = async (req, res) => {
    try {
      const breederId = req.body.loginedUserid?.id || 442;

      const data = await db.cropModel.findAll({
        where: {
          breeder_id: breederId,
          is_active: 1,
          group_code: { [Op.ne]: null }, // ✅ exclude nulls
        },
        attributes: [
          [sequelize.fn('DISTINCT', sequelize.col('group_code')), 'group_code'], // ✅ distinct at DB level
          'crop_group',
        ],
        group: ['group_code', 'crop_group'], // ✅ group to avoid duplicates
        raw: true,
      });

      // ✅ Get unique group_code using Set
      const uniqueGroups = [
        ...new Map(
          data.map(item => [item.group_code, item]) // ✅ Map by group_code key
        ).values()
      ];
      const responseData = uniqueGroups.map(item => {
        return {
          group_code: item.group_code,
          group_name: item.crop_group,
        }
      })
      console.log(responseData, "responseData")
      return response(res, status.DATA_AVAILABLE, 200, responseData);

    } catch (error) {
      console.error('getGroupCrop error:', error);
      return response(res, status.UNEXPECTED_ERROR, 500, {});
    }
  };
  // static getVarietyWiseData = async (req, res) => {
  //   try {
  //     const { year, season, group_code, crop_code } = req.body.search;
  //     const searchWhere = {
  //       ...(year && { year }),
  //       ...(season && { season }),
  //       ...(crop_code && { crop_code }),
  //     };
  //     const breederId = req.body.loginedUserid?.id || 442;

  //     const varietyWiseIndentData = await db.indentorBreederSeedModel.findAll({
  //       include: [{
  //         model: db.cropModel,
  //         where: { breeder_id: breederId },
  //         attributes: ['crop_code', 'crop_name'],
  //         required: true,
  //       }],
  //       where: { ...searchWhere },
  //       attributes: [
  //         'variety_code',
  //         'variety_name',
  //         [sequelize.fn('SUM', sequelize.col('indent_of_breederseeds.indent_quantity')), 'total_indent_qty'], // ✅ SUM per variety
  //       ],
  //       group: [
  //         'variety_code',
  //         'variety_name',
  //         'm_crop.crop_code',
  //         'm_crop.crop_name'
  //       ],
  //       raw: true,
  //     });

  //     // const varietyWiseAllocatedData = await db.seedProcessingRegisterModel.findAll({
  //     //   include: [{
  //     //     model: db.cropModel,
  //     //     where: {
  //     //       breeder_id: breederId, group_code: group_code
  //     //     },
  //     //     attributes: ['crop_code'],
  //     //     include: [{
  //     //       model: db.varietyModel,
  //     //       attributes: ['variety_code', 'variety_name', 'crop_code']
  //     //     }],
  //     //     required: true,
  //     //   },
  //     //   ],
  //     //   where: {
  //     //     ...searchWhere
  //     //   },
  //     //   attributes: ['variety_code', 'total_processed_qty']
  //     // });
  //     const varietyWiseAllocatedData = await db.seedProcessingRegisterModel.findAll({
  //       include: [
  //         {
  //           required: true,
  //           model: cropModel,
  //           as: 'm_crop',                          // ✅ explicit alias
  //           attributes: [],
  //           where: {
  //             breeder_id: breederId,
  //             is_active: 1,
  //           },
  //         },
  //         {
  //           required: true,
  //           model: db.varietyModel,
  //           as: 'm_variety',                       // ✅ explicit alias
  //           attributes: [],                        // ✅ move needed cols to main attributes
  //         },
  //       ],
  //       raw: true,
  //       attributes: [
  //         [sequelize.col('seed_processing_register.crop_code'), 'crop_code'],
  //         [sequelize.col('seed_processing_register.variety_code'), 'variety_code'],
  //         [sequelize.col('m_crop.crop_name'), 'crop_name'],
  //         [sequelize.col('m_variety.variety_name'), 'variety_name'],  // ✅ use alias
  //         [
  //           sequelize.fn('SUM', sequelize.col('seed_processing_register.total_processed_qty')),
  //           'total_processed_qty',
  //         ],
  //       ],
  //       where: { ...searchWhere },
  //       group: [
  //         'seed_processing_register.crop_code',
  //         'seed_processing_register.variety_code',
  //         'm_crop.id',                             // ✅ use alias
  //         'm_crop.crop_name',                      // ✅ use alias
  //         'm_variety.id',                          // ✅ use alias
  //         'm_variety.variety_name',                // ✅ use alias
  //       ],
  //       order: [[sequelize.col('m_variety.variety_name'), 'ASC']],  // ✅ use alias
  //     });
  //     console.log(varietyWiseIndentData, "variety..........................");
  //     const varietyWiseTargetData = await db.bspPerformaBspOne.findAll({
  //       include: [{
  //         model: db.cropModel,
  //         where: {
  //           breeder_id: breederId, group_code: group_code
  //         },
  //         attributes: ['crop_code'],
  //         include: [{
  //           model: db.varietyModel,
  //           attributes: ['variety_code', 'variety_name', 'crop_code']
  //         }],
  //         required: true,
  //       },
  //       ],
  //       where: {
  //         ...searchWhere
  //       },
  //       raw: true,
  //     });
  //     const bspPreformsIds = varietyWiseTargetData.map(item => item.id);
  //     const sumTargetData = await db.bspProformaOneBspc.findAll({
  //       where: {
  //         bspc_proforma_1_id: {
  //           [Op.in]: bspPreformsIds
  //         }
  //       },
  //       attributes: [
  //         'target_qunatity'
  //       ]
  //     });
  //     const targetQtyMap = {};
  //     sumTargetData.forEach((row) => {
  //       const key = row.variety_code;
  //       if (!key) return;
  //       targetQtyMap[key] = (targetQtyMap[key] || 0) + (parseFloat(row.target_quantity) || 0);
  //     });

  //     const producedQtyMap = {};
  //     varietyWiseAllocatedData.forEach((row) => {
  //       const key = row.variety_code;
  //       producedQtyMap[key] = (producedQtyMap[key] || 0) + (parseFloat(row.total_processed_qty) || 0);
  //       console.log(producedQtyMap[key], "  producedQtyMap[key]  producedQtyMap[key]  producedQtyMap[key]")
  //     });

  //     const formattedData = varietyWiseIndentData.map((row) => ({
  //       crop_code: row['m_crop.crop_code'] ?? row.crop_code ?? null,
  //       crop_name: row['m_crop.crop_name'] ?? null,
  //       variety_code: row.variety_code ?? null,
  //       variety_name: row.variety_name ?? null,
  //       total_indent_qty: parseFloat(row.total_indent_qty) || 0,
  //       total_produced_qty: producedQtyMap[row.variety_code] ?? 0,
  //       total_target_qty: targetQtyMap[row.variety_code] ?? 0
  //     }));


  //     return response(res, status.DATA_AVAILABLE, 200, formattedData);
  //   } catch (err) {
  //     console.log(err, "error")
  //     return response(res, status.UNEXPECTED_ERROR, 500, {});
  //   }
  // };

  static getCropName = async (req, res) => {
    try {
      const breederId = req.body.loginedUserid?.id || 442;
      const { year, season, group_code } = req.body.search;

      const searchWhere = {
        ...(year && { year }),
        ...(season && { season }),
        ...(group_code && group_code !== 'all' && { group_code })
      };
      console.log(searchWhere, "searchWhere")
      const data = await db.indenterModel.findAll({
        include: [{
          model: db.cropModel,
          required: true,
          where: {
            breeder_id: breederId,
          }
        }],
        where: {
          ...searchWhere
        },
        attributes: ['crop_code', 'crop_name'],
        raw: true
      });


      const uniqueGroups = [
        ...new Map(
          data.map(item => [item.crop_code, item])
        ).values()
      ];
      const responsedata = uniqueGroups.map(item => {
        return {
          crop_code: item.crop_code,
          crop_name: item.crop_name
        }
      })

      return response(res, status.DATA_AVAILABLE, 200, responsedata);

    } catch (error) {
      console.error('getGroupCrop error:', error);
      return response(res, status.UNEXPECTED_ERROR, 500, {});
    }
  };

  static getCropWiseData = async (req, res) => {
    try {
      const { year, season, group_code } = req.body.search;

      const searchWhere = {
        ...(year && { year }),
        ...(season && { season }),
        ...(group_code && group_code !== 'all' && { group_code }),
      };

      const breederId = req.body.loginedUserid?.id || 442;

      const cropInclude = {
        required: true,
        model: cropModel,
        attributes: [],
        where: {
          breeder_id: breederId,
          is_active: 1,
        },
      };

      const buildGroup = (tableAlias) => [
        `${tableAlias}.crop_code`,
        'm_crop.id',
        'm_crop.crop_name',
        'm_crop.group_code',
        'm_crop.is_active',
      ];

      const conditionIndentQty = {
        include: [cropInclude],
        raw: true,
        attributes: [
          [sequelize.col('indent_of_breederseeds.crop_code'), 'crop_code'],
          [sequelize.col('m_crop.id'), 'm_crop_id'],
          [sequelize.col('m_crop.crop_name'), 'crop_name'],
          [sequelize.col('m_crop.group_code'), 'group_code'],
          [sequelize.col('m_crop.is_active'), 'is_active'],
          [sequelize.fn('SUM', sequelize.col('indent_of_breederseeds.indent_quantity')), 'total_indent_qty'],
        ],
        where: { icar_freeze: 1, ...searchWhere },
        group: buildGroup('indent_of_breederseeds'),
        order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
      };

      const conditionAllocationQty = {
        include: [cropInclude],
        raw: true,
        attributes: [
          [sequelize.col('seed_processing_register.crop_code'), 'crop_code'],
          [sequelize.col('m_crop.id'), 'm_crop_id'],
          [sequelize.col('m_crop.crop_name'), 'crop_name'],
          [sequelize.col('m_crop.group_code'), 'group_code'],
          [sequelize.col('m_crop.is_active'), 'is_active'],
          [sequelize.fn('SUM', sequelize.col('seed_processing_register.total_processed_qty')), 'total_processed_qty'],
        ],
        where: { ...searchWhere },
        group: buildGroup('seed_processing_register'),
        order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
      };

      const cropWiseIndentData = await db.indentorBreederSeedModel.findAll(conditionIndentQty);
      const cropWiseAllocatedData = await db.seedProcessingRegisterModel.findAll(conditionAllocationQty);
      const cropWiseTargetData = await db.bspPerformaBspOne.findAll({
        include: [cropInclude],
        where: { ...searchWhere },
        raw: true,
      });


      const bspPreformsIds = cropWiseTargetData.map((item) => item.id);
      const sumTargetData = await db.bspProformaOneBspc.findAll({
        where: {
          bspc_proforma_1_id: { [Op.in]: bspPreformsIds },
        },
        attributes: [
          'bspc_proforma_1_id',
          [sequelize.fn('SUM', sequelize.col('target_qunatity')), 'target_quantity'],
        ],
        group: ['bspc_proforma_1_id'],
        raw: true,
      });

      const targetByProformaId = {};
      sumTargetData.forEach((row) => {
        targetByProformaId[row.bspc_proforma_1_id] = parseFloat(row.target_quantity) || 0;
      });

      const targetQtyMap = {};
      cropWiseTargetData.forEach((row) => {
        const cropCode = row.crop_code;
        if (!cropCode) return;
        targetQtyMap[cropCode] =
          (targetQtyMap[cropCode] || 0) + (targetByProformaId[row.id] || 0);
      });

      const producedQtyMap = {};
      cropWiseAllocatedData.forEach((row) => {
        const key = row.crop_code;
        producedQtyMap[key] = (producedQtyMap[key] || 0) + (parseFloat(row.total_processed_qty) || 0);
      });

      const formattedData = cropWiseIndentData.map((row) => ({
        crop_code: row.crop_code ?? null,
        crop_name: row.crop_name ?? null,
        total_indent_qty: parseFloat(row.total_indent_qty) || 0,
        total_produced_qty: producedQtyMap[row.crop_code] ?? 0,
        total_target_qty: targetQtyMap[row.crop_code] ?? 0,
      }));

      return response(res, status.DATA_AVAILABLE, 200, formattedData);
    } catch (err) {
      console.error('getCropWiseData error:', err);
      return response(res, status.UNEXPECTED_ERROR, 500, {});
    }
  };


  static getVarietyWiseData = async (req, res) => {
    try {
      const { year, season, group_code, crop_code } = req.body.search;
      const breederId = req.body.loginedUserid?.id || 442;

      const searchWhere = {
        ...(year && { year }),
        ...(season && { season }),
        ...(crop_code && { crop_code }),
      };

      const [varietyWiseIndentData, varietyWiseAllocatedData, varietyWiseTargetData] =
        await Promise.all([

          db.indentorBreederSeedModel.findAll({
            include: [{
              model: db.cropModel,
              where: { breeder_id: breederId },
              attributes: ['crop_code', 'crop_name'],
              required: true,
            }],
            where: searchWhere,
            attributes: [
              'variety_code',
              'variety_name',
              [sequelize.fn('SUM', sequelize.col('indent_of_breederseeds.indent_quantity')), 'total_indent_qty'],
            ],
            group: ['variety_code', 'variety_name', 'm_crop.crop_code', 'm_crop.crop_name'],
            raw: true,
          }),

          db.seedProcessingRegisterModel.findAll({
            include: [
              {
                required: true,
                model: db.cropModel,
                as: 'm_crop',
                attributes: [],
                where: { breeder_id: breederId, is_active: 1 },
              },
              {
                required: true,
                model: db.varietyModel,
                as: 'm_variety',
                attributes: [],
              },
            ],
            where: searchWhere,
            attributes: [
              [sequelize.col('seed_processing_register.crop_code'), 'crop_code'],
              [sequelize.col('seed_processing_register.variety_code'), 'variety_code'],
              [sequelize.col('m_crop.crop_name'), 'crop_name'],
              [sequelize.col('m_variety.variety_name'), 'variety_name'],
              [sequelize.fn('SUM', sequelize.col('seed_processing_register.total_processed_qty')), 'total_processed_qty'],
            ],
            group: [
              'seed_processing_register.crop_code',
              'seed_processing_register.variety_code',
              'm_crop.id', 'm_crop.crop_name',
              'm_variety.id', 'm_variety.variety_name',
            ],
            order: [[sequelize.col('m_variety.variety_name'), 'ASC']],
            raw: true,
          }),

          db.bspPerformaBspOne.findAll({
            include: [{
              model: db.cropModel,
              where: { breeder_id: breederId, group_code },
              attributes: ['crop_code'],
              include: [{
                model: db.varietyModel,
                attributes: ['variety_code', 'variety_name', 'crop_code'],
              }],
              required: true,
            }],
            where: searchWhere,
            raw: true,
          }),
        ]);


      const bspProformaIds = varietyWiseTargetData.map((item) => item.id);

      const sumTargetData = bspProformaIds.length
        ? await db.bspProformaOneBspc.findAll({
          where: { bspc_proforma_1_id: { [Op.in]: bspProformaIds } },
          attributes: ['variety_code', 'target_quantity'],
          raw: true,
        })
        : [];


      const finalMap = {};

      const getOrCreate = (key, defaults) => {
        if (!finalMap[key]) finalMap[key] = { ...defaults, total_indent_qty: 0, total_produced_qty: 0, total_target_qty: 0 };
        return finalMap[key];
      };

      varietyWiseIndentData.forEach((row) => {
        const entry = getOrCreate(row.variety_code, {
          crop_code: row['m_crop.crop_code'] ?? row.crop_code ?? null,
          crop_name: row['m_crop.crop_name'] ?? null,
          variety_code: row.variety_code,
          variety_name: row.variety_name,
        });
        entry.total_indent_qty += parseFloat(row.total_indent_qty) || 0;
      });

      varietyWiseAllocatedData.forEach((row) => {
        const entry = getOrCreate(row.variety_code, {
          crop_code: row.crop_code,
          crop_name: row.crop_name,
          variety_code: row.variety_code,
          variety_name: row.variety_name,
        });
        entry.total_produced_qty += parseFloat(row.total_processed_qty) || 0;
      });

      sumTargetData.forEach((row) => {
        const entry = getOrCreate(row.variety_code, {
          crop_code: null,
          crop_name: null,
          variety_code: row.variety_code,
          variety_name: null,
        });
        entry.total_target_qty += parseFloat(row.target_quantity) || 0;
      });

      return response(res, status.DATA_AVAILABLE, 200, Object.values(finalMap));

    } catch (err) {
      console.error(err, 'getVarietyWiseData error');
      return response(res, status.UNEXPECTED_ERROR, 500, {});
    }
  };

  static getBspcName = async (req, res) => {
    try {
      const breederId = req.body.loginedUserid.id || 442;
      const { year, season } = req.body.search || {};

      const searchWhere = {
        ...(year && { year }),
        ...(season && { season }),
      };
      const bspcData = await db.assignCropNewFlow.findAll({
        where: {
          ...searchWhere,
          user_id: breederId
        },
        attributes: ['id', 'crop_code']
      });


      const assignCropIds = bspcData.map(item => item.id);

      const bspcCountData = await db.assignBspcCropNewFlow.findAll({
        where: {
          assign_crop_id: {
            [Op.in]: assignCropIds
          }
        },

      });
      const bspcIds = bspcCountData.map(item => item.bspc_id);
      const bspc_name = await db.agencyDetailModel.findAll({
        where: {
          user_id: {
            [Op.in]: bspcIds
          }
        },
        attributes: ['agency_name', 'user_id']
      })
      const formattedDataName = bspc_name.map((item) => {
        return {
          bspc_name: item.agency_name,
          bspc_id: item.user_id
        }
      })
      return response(res, status.DATA_AVAILABLE, 200, formattedDataName)
    } catch (error) {
      console.log(error, "error")
      return response(res, status.UNEXPECTED_ERROR, 500, {})
    }
  }
  static getBspcDashboardData = async (req, res) => {
    try {
      const breederId = req.body.loginedUserid?.id || 442;
      const { year, season, bspc_id } = req.body.search || {};

      const sequelize = db.Sequelize;
      const { Op } = db.Sequelize;

      const searchWhere = {
        ...(year && { year }),
        ...(season && { season }),
        ...(bspc_id && bspc_id !== 'all' && { bspc_id }),
      };

      const cropInclude = {
        model: cropModel,
        attributes: [],
        required: true,
        where: {
          breeder_id: breederId,
          is_active: 1,
        },
      };
      const bspcInclude = {
        model: db.agencyDetailModel,
        attributes: ['agency_name'],
        required: false,
      };

      const userModel = {
        model: db.userModel,
        as: 'userData',
        attributes: ['id'],
        required: true,

        include: [
          {
            model: db.agencyDetailModel,
            attributes: ['user_id', 'agency_name'],
            required: true,
          },
        ],
      };


      const [productionData, targetData, liftingData] = await Promise.all([
        db.seedProcessingRegisterModel.findAll({
          attributes: [
            'bspc_id',
            'year',
            'season',
            [
              sequelize.fn(
                'SUM',
                sequelize.col('total_processed_qty')
              ),
              'total_produced',
            ],
          ],
          where: searchWhere,
          include: [cropInclude, bspcInclude],
          group: [
            'bspc_id',
            'year',
            'seed_processing_register.season',
            'agency_detail.agency_name',

          ],
          raw: true,
        }),

        db.bspPerformaBspOne.findAll({
          attributes: ['id'],
          where: searchWhere,
          include: [cropInclude],
          group: ['bsp_proforma_1s.id', 'bsp_proforma_1s.year', 'bsp_proforma_1s.season'],
          raw: true,
        }),

        db.liftingSeedDetailsModel.findAll({
          attributes: [
            'user_id',
            'year',
            'season',
            'crop_code',

            [
              sequelize.fn(
                'SUM',
                sequelize.literal('(bag_weight * no_of_bag)/100')
              ),
              'total_lifting',
            ],

            [
              sequelize.col(
                'userData.agency_detail.agency_name'
              ),
              'agency_name',
            ],
          ],

          where: { year: year, season: season },

          include: [cropInclude, userModel],

          group: [
            'lifting_seed_details.user_id',
            'lifting_seed_details.year',
            'lifting_seed_details.season',
            'lifting_seed_details.crop_code',

            'userData.id',
            'userData->agency_detail.id',
          ],

          raw: true,
        })

      ]);

      const bspProformaIds = targetData.map((item) => item.id);

      const sumTargetData = bspProformaIds.length
        ? await db.bspProformaOneBspc.findAll({
          attributes: [
            'bspc_id',

            [
              sequelize.col('bsp_proforma_1.year'),
              'year',
            ],

            [
              sequelize.col('bsp_proforma_1.season'),
              'season',
            ],

            [
              sequelize.fn(
                'SUM',
                sequelize.col('target_qunatity')
              ),
              'target_quantity',
            ],
          ],

          where: {
            bspc_proforma_1_id: {
              [Op.in]: bspProformaIds,
            },
          },

          include: [
            bspcInclude,

            {
              model: db.bspPerformaBspOne,
              as: 'bsp_proforma_1',
              attributes: [],
              required: true,
            },
          ],

          group: [
            'bspc_id',
            'bsp_proforma_1.year',
            'bsp_proforma_1.season',
            'agency_detail.agency_name',
          ],

          raw: true,
        })
        : [];



      const toQty = (crop_code, value) => {

        const qty = parseFloat(value) || 0;
        return crop_code?.toUpperCase().startsWith('H')
          ? parseFloat((qty / 100).toFixed(2))
          : qty;
      };

      const formattedLiftingData = liftingData.map((item) => ({
        year: item.year,
        season: item.season,
        bspc_id: item.user_id,
        agency_name: item['userData.agency_detail.agency_name'],
        total_lifting: toQty(
          item.crop_code,
          item.total_lifting
        ),
      }));

      const finalMap = {};

      const getOrCreate = (key, defaults) => {
        if (!finalMap[key]) {
          finalMap[key] = {
            ...defaults,
            total_produced: 0,
            target_quantity: 0,
            lifting_quantity: 0
          };
        }
        return finalMap[key];
      };

      productionData.forEach((row) => {
        const key = `${row.bspc_id}`;

        const entry = getOrCreate(key, {
          bspc_id: row.bspc_id,
          year: row.year,
          season: row.season,
          agency_name: row['agency_detail.agency_name']
        });

        entry.total_produced +=
          parseFloat(row.total_produced) || 0;
      });


      sumTargetData.forEach((row) => {
        const key = `${row.bspc_id}`;

        const entry = getOrCreate(key, {
          bspc_id: row.bspc_id,
          year: row.year,
          season: row.season,
          agency_name: row['agency_detail.agency_name'],

        });

        entry.target_quantity +=
          parseFloat(row.target_quantity) || 0;
      });

      formattedLiftingData.forEach((row) => {
        const key = `${row.bspc_id}`;

        const entry = getOrCreate(key, {
          bspc_id: row.bspc_id,
          agency_name: row.agency_name,
          year: row.year,
          season: row.season,
        });

        entry.lifting_quantity +=
          parseFloat(row.total_lifting) || 0;
      });

      return response(
        res,
        status.DATA_AVAILABLE,
        200,
        Object.values(finalMap)
      );

    } catch (error) {
      console.error(
        'getBspcDashboardData error:',
        error
      );

      return response(
        res,
        status.UNEXPECTED_ERROR,
        500,
        {}
      );
    }
  };

  static getVarietyByBspcData = async (req, res) => {
    try {
      const breederId = req.body.loginedUserid?.id || 442;
      const { year, season, bspc_id, crop_code } = req.body.search || {};

      const searchWhere = {
        ...(year && { year }),
        ...(season && { season }),
        ...(bspc_id && bspc_id !== 'all' && { bspc_id }),
        ...(crop_code && crop_code !== 'all' && { crop_code }),
      };

      const cropInclude = {
        required: true,
        model: db.cropModel,
        as: 'm_crop',
        where: { breeder_id: breederId, is_active: 1 },
      };

      const varietyInclude = {
        required: true,
        model: db.varietyModel,
        as: 'm_variety',
      };


      const [productionData, targetData, liftingData] = await Promise.all([


        db.seedProcessingRegisterModel.findAll({
          attributes: [
            'bspc_id', 'year', 'season', 'crop_code', 'variety_code',
            [db.Sequelize.fn('SUM', db.Sequelize.col('seed_processing_register.total_processed_qty')), 'total_produced'],
            [db.Sequelize.col('m_variety.variety_name'), 'variety_name'],
          ],
          where: searchWhere,
          include: [cropInclude, varietyInclude],
          group: [
            'seed_processing_register.bspc_id',
            'seed_processing_register.year',
            'seed_processing_register.season',
            'seed_processing_register.crop_code',
            'seed_processing_register.variety_code',
            'm_crop.id',
            'm_variety.id',
            'm_variety.variety_name',
          ],
          raw: true,
        }),


        db.bspPerformaBspOne.findAll({
          where: {
            year,
            season,
            ...(crop_code && crop_code !== 'all' && { crop_code }),
          },
          include: [
            cropInclude,
            {
              model: db.varietyModel,
              as: 'm_crop_variety',
              attributes: ['variety_code', 'variety_name', 'crop_code'],
              required: true,
            },
          ],
          raw: true,
        }),

        db.liftingSeedDetailsModel.findAll({
          attributes: [
            'user_id', 'year', 'season', 'crop_code', 'variety_code',
            [
              sequelize.fn('SUM', sequelize.literal('(bag_weight * no_of_bag) / 100')),
              'total_lifting',
            ],
            [db.Sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
          ],
          where: { year, season, user_id: bspc_id, crop_code },
          include: [
            cropInclude, {
              model: db.varietyModel,
              attributes: ['variety_code', 'variety_name', 'crop_code'],
            }],
          required: true,
          group: [
            'lifting_seed_details.user_id',
            'lifting_seed_details.year',
            'lifting_seed_details.season',
            'lifting_seed_details.crop_code',
            'lifting_seed_details.variety_code',
            'm_crop_variety.variety_name',
            "m_crop_variety.variety_code",
            "m_crop_variety.crop_code",
            'm_crop.id'
            // 'm_crop->m_crop_varieties.id',
          ],
          raw: true,
        }),
      ]);


      const bspProformaIds = targetData.map((item) => item.id);

      const sumTargetData = bspProformaIds.length
        ? await db.bspProformaOneBspc.findAll({
          where: {
            bspc_proforma_1_id: { [Op.in]: bspProformaIds },
            bspc_id: bspc_id,
          },
          attributes: [
            'bspc_id',
            [db.Sequelize.col('bsp_proforma_1.crop_code'), 'crop_code'],
            [db.Sequelize.col('bsp_proforma_1.variety_code'), 'variety_code'],
            [db.Sequelize.col('bsp_proforma_1.year'), 'year'],
            [db.Sequelize.col('bsp_proforma_1.season'), 'season'],
            'target_qunatity',

            [
              db.Sequelize.literal('"bsp_proforma_1->m_crop_variety"."variety_name"'),
              'variety_name'
            ],
          ],
          include: [{
            model: db.bspPerformaBspOne,
            as: 'bsp_proforma_1',
            attributes: [],
            required: true,
            include: [{
              model: db.varietyModel,
              as: 'm_crop_variety',
              attributes: [],
              required: false,
            }],
          }],
          raw: true,
        })
        : [];


      const getKey = (row) =>
        `${row.bspc_id ?? row.user_id}|${row.crop_code}|${row.variety_code}|${row.year}|${row.season}`;

      const getOrCreate = (key, defaults) => {
        if (!finalMap[key]) {
          finalMap[key] = { ...defaults, total_produced: 0, target_quantity: 0, total_lifting: 0 };
        }
        return finalMap[key];
      };

      const finalMap = {};

      productionData.forEach((row) => {
        const entry = getOrCreate(getKey(row), {
          bspc_id: row.bspc_id,
          year: row.year,
          season: row.season,
          crop_code: row.crop_code,
          crop_name: row['m_crop.crop_name'] ?? null,
          variety_code: row.variety_code,
          variety_name: row['m_variety.variety_name'] ?? null, // ✅ fixed typo: was row.vareity_name
        });
        entry.total_produced += parseFloat(row.total_produced) || 0;
      });

      sumTargetData.forEach((row) => {

        const entry = getOrCreate(getKey(row), {
          bspc_id: row.bspc_id,
          year: row.year,
          season: row.season,
          crop_code: row.crop_code,
          variety_code: row.variety_code,
          variety_name: row.variety_name ?? null,
        });
        entry.target_quantity += parseFloat(row.target_qunatity) || 0;
      });

      liftingData.forEach((row) => {
        const entry = getOrCreate(
          getKey({ bspc_id: row.user_id, crop_code: row.crop_code, variety_code: row.variety_code, year: row.year, season: row.season }),
          {
            bspc_id: row.user_id,
            year: row.year,
            season: row.season,
            crop_code: row.crop_code,
            variety_name: row.variety_name ?? null,
          },
        );
        entry.total_lifting += parseFloat(row.total_lifting) || 0;
      });

      const formattedData = Object.values(finalMap);

      return response(res, status.DATA_AVAILABLE, 200, formattedData);

    } catch (error) {
      console.error(error, 'getVarietyByBspcData error');
      return response(res, status.UNEXPECTED_ERROR, 500, {});
    }
  };
  static getCropByBspcData = async (req, res) => {
    try {
      const breederId = req.body.loginedUserid.id || 442;
      const { year, season, bspc_id } = req.body.search || {};

      const searchWhere = {
        ...(year && { year }),
        ...(season && { season }),
        ...(bspc_id && bspc_id !== 'all' && { bspc_id }),
      };

      const cropInclude = {
        required: true,
        model: cropModel,
        where: { breeder_id: breederId, is_active: 1 },
        attributes: [],
        raw: true
      };

      const [productionData, targetData, liftingData] = await Promise.all([

        // Production Qty
        db.seedProcessingRegisterModel.findAll({
          attributes: [
            'bspc_id',
            'year',
            'season',
            'crop_code',
            [
              db.Sequelize.fn(
                'SUM',
                db.Sequelize.col('total_processed_qty')
              ),
              'total_produced',
            ],
            [

              db.Sequelize.col('m_crop.crop_name'),

              'crop_name',
            ],
          ],
          where: searchWhere,
          include: [cropInclude],
          group: [
            'bspc_id',
            'seed_processing_register.crop_code',
            'm_crop.crop_name',
            'seed_processing_register.year',
            'seed_processing_register.season',
            // 'm_crop.id',
          ],
          raw: true,
        }),

        // Target Qty Crop Wise
        db.bspPerformaBspOne.findAll({
          attributes: ['id', 'crop_code', 'year', 'season'],
          where: {
            year: year, season: season
          },
          include: [cropInclude],
          group: ['bsp_proforma_1s.id', 'bsp_proforma_1s.year', 'bsp_proforma_1s.season', 'bsp_proforma_1s.crop_code'],
          raw: true,
        }),

        db.liftingSeedDetailsModel.findAll({
          attributes: [
            'user_id',
            'year',
            'season',
            'crop_code',
            [
              sequelize.fn(
                'SUM',
                sequelize.literal('(bag_weight * no_of_bag)/100')
              ),
              'total_lifting',
            ],
            [
              db.Sequelize.col('m_crop.crop_name'),
              'crop_name',
            ],
          ],

          where: {
            year: year,
            season: season,
            user_id: bspc_id,
          },

          include: [cropInclude],

          group: [
            'lifting_seed_details.user_id',
            'lifting_seed_details.year',
            'lifting_seed_details.season',
            'lifting_seed_details.crop_code',
            'm_crop.crop_name',
          ],

          raw: true,
        })
      ]);

      const bspProformaIds = targetData.map((item) => item.id);


      const sumTargetData = bspProformaIds.length
        ? await db.bspProformaOneBspc.findAll({
          attributes: [
            'bspc_id',

            [
              sequelize.col('bsp_proforma_1.year'),
              'year',
            ],
            [
              sequelize.col('bsp_proforma_1.season'),
              'season',
            ],
            [
              sequelize.col('bsp_proforma_1.crop_code'),
              'crop_code',
            ],

            [
              sequelize.fn(
                'SUM',
                sequelize.col('target_qunatity')
              ),
              'target_quantity',
            ],
          ],

          where: {
            bspc_proforma_1_id: {
              [Op.in]: bspProformaIds,
            },
            bspc_id: bspc_id,
          },
          include: [{
            model: db.bspPerformaBspOne,
            attributes: [],
            required: true
          }],
          group: [
            'bspc_id',

            'bsp_proforma_1.year',
            'bsp_proforma_1.season',
            'bsp_proforma_1.crop_code'
          ],

          raw: true,
        })
        : [];


      const finalMap = {};

      const getKey = (row) =>
        `${row.bspc_id || row.user_id}|${row.crop_code}|${row.year}|${row.season}`;

      const getOrCreate = (key, defaults) => {
        if (!finalMap[key]) {
          finalMap[key] = {
            ...defaults,
            total_produced: 0,
            target_quantity: 0,
            total_lifting: 0,
          };
        }

        return finalMap[key];
      };

      /* Production Data */
      productionData.forEach((row) => {
        const key = getKey(row);

        const entry = getOrCreate(key, {
          bspc_id: row.bspc_id,
          year: row.year,
          season: row.season,
          crop_code: row.crop_code,
          crop_name: row.crop_name,
        });

        entry.total_produced += parseFloat(row.total_produced) || 0;
      });


      sumTargetData.forEach((row) => {

        const key = getKey({
          bspc_id: row.bspc_id,
          crop_code: row.crop_code,
          year: row.year,
          season: row.season,
        });

        const entry = getOrCreate(key, {

          bspc_id: row.bspc_id,
          year: row.year,
          season: row.season,
          crop_code: row.crop_code,
          crop_name: row.crop_name,
        });

        entry.target_quantity += parseFloat(row.target_quantity) || 0;
      });

      /* Lifting Data */
      liftingData.forEach((row) => {
        const key = getKey({
          bspc_id: row.user_id,
          crop_code: row.crop_code,
          year: row.year,
          season: row.season,
        });

        const entry = getOrCreate(key, {
          bspc_id: row.user_id,
          year: row.year,
          season: row.season,
          crop_code: row.crop_code,
          crop_name: row.crop_name,
        });

        entry.total_lifting += parseFloat(row.total_lifting) || 0;
      });

      const formattedData = Object.values(finalMap);
      return response(
        res,
        status.DATA_AVAILABLE,
        200,
        formattedData
      );
    } catch (error) {
      console.log(error, "error")
      return response(
        res,
        status.UNEXPECTED_ERROR,
        500,
        {}
      );
    }
  };
  static getBspcData = async (req, res) => {

    try {
      const { state_code, district_code, user_id } = req.body || {}


      const breederId = req.body.loginedUserid.id || 442;
      const bspcData = await db.assignCropNewFlow.findAll({
        where: {
          year: req.body.year, season: req.body.season,

          user_id: breederId
        },
        attributes: ['id', 'crop_code']
      });


      const assignCropIds = bspcData.map(item => item.id);

      const bspcCountData = await db.assignBspcCropNewFlow.findAll({
        where: {
          assign_crop_id: {
            [Op.in]: assignCropIds
          }
        },
        attributes: ['bspc_id'],
        raw: true
      });
      const bspc_id = bspcCountData.map((item) => {
        return item.bspc_id

      })

      const agencyData = await db.agencyDetailModel.findAll({
        where: {
          user_id: {
            [Op.in]: bspc_id
          },
          ...(user_id &&
            user_id !== 'All' &&
          {
            user_id: user_id,
          }),

        },

        attributes: ['agency_name', 'address', 'short_name', 'contact_person_name', 'contact_person_designation', 'mobile_number', 'email', 'is_active'],
        // attributes:[]
        include: [
          {
            model: districtModel,
            attributes: ['district_name'],
            where: {
              ...(district_code &&
                district_code !== 'All' &&
              {
                district_code: district_code,
              }),
            }
          },
          {
            model: stateModel,
            attributes: ['state_code', 'state_name'],
            where: {
              ...(state_code &&
                state_code !== 'All' &&
              {
                state_code: state_code,
              }),
            }

          },
          {
            model: designationModel,
            attributes: ['name']
          },
          {
            model: db.userModel,
            attributes: ['mobile_number', 'code'],
            required: true
          }

        ],
        raw: true

      })
      const formateData = agencyData.map((item) => {
        return {
          agency_name: item.agency_name,
          address: item.address,
          state: item['m_state.state_name'],
          district: item['m_district.district_name'],
          designation: item['m_designation.name'],
          contact_person_name: item.contact_person_name,
          phone_number: item.phone_number,
          short_name: item.short_name,
          email: item.email,
          mobile_number: item.mobile_number,
          status: item.is_active,
          code: item['users.code']


        }
      })

      return response(
        res,
        status.DATA_AVAILABLE,
        200,
        { count: agencyData.length, rows: formateData }
      );
    }
    catch (error) {
      console.log(error, "error")
      return response(
        res,
        status.UNEXPECTED_ERROR,
        500,
        []
      );
    }
  }
  static getBspcState = async (req, res) => {
    try {
      const breederId = req.body.loginedUserid.id || 442;
      const bspcData = await db.assignCropNewFlow.findAll({
        where: {
          year: req.body.year, season: req.body.season,

          user_id: breederId
        },
        attributes: ['id', 'crop_code']
      });
      const assignCropIds = bspcData.map(item => item.id);
      const bspcCountData = await db.assignBspcCropNewFlow.findAll({
        where: {
          assign_crop_id: {
            [Op.in]: assignCropIds
          }
        },
        attributes: ['bspc_id'],
        raw: true
      });
      const bspc_id = bspcCountData.map((item) => {
        return item.bspc_id
      })
      const agencyData = await db.agencyDetailModel.findAll({
        where: {
          user_id: {
            [Op.in]: bspc_id
          }
        },

        attributes: [],
        include: [
          {
            model: stateModel,
            attributes: [[sequelize.fn('DISTINCT', sequelize.col('m_state.state_code')), 'state_code'], 'state_name']
          },
        ],
        raw: true,
      })
      const formateData = agencyData.map((item) => {
        return {
          state_name: item['m_state.state_name'],
          state_code: item['m_state.state_code']
        }
      })

      return response(
        res,
        status.DATA_AVAILABLE,
        200,
        formateData
      );
    }
    catch (error) {
      console.log(error, "error")
      return response(
        res,
        status.UNEXPECTED_ERROR,
        500,
        []
      );
    }
  }
  static getBspcDistrict = async (req, res) => {
    try {
      const state_code = req.body.state_code
      console.log(state_code)
      const breederId = req.body.loginedUserid.id || 442;
      const bspcData = await db.assignCropNewFlow.findAll({
        where: {
          year: req.body.year, season: req.body.season,

          user_id: breederId
        },
        attributes: ['id', 'crop_code']
      });
      const assignCropIds = bspcData.map(item => item.id);
      const bspcCountData = await db.assignBspcCropNewFlow.findAll({
        where: {
          assign_crop_id: {
            [Op.in]: assignCropIds
          }
        },
        attributes: ['bspc_id'],
        raw: true
      });
      const bspc_id = bspcCountData.map((item) => {
        return item.bspc_id
      })
      const agencyData = await db.agencyDetailModel.findAll({
        where: {
          user_id: {
            [Op.in]: bspc_id
          }
        },

        attributes: [],

        include: [
          {
            model: stateModel,
            attributes: [
              'state_code',
              'state_name'
            ]
          },
          {
            model: db.districtModel,
            attributes: [
              'district_code',
              'district_name'
            ],
            where: {
              ...(state_code &&
                state_code !== 'All' &&
              {
                state_code: state_code,
              }),
            }
          }
        ],

        group: [
          'm_state.state_code',
          'm_state.state_name',
          'm_district.district_code',
          'm_district.district_name'
        ],

        raw: true,
      });
      const uniqueData = [...new Map(
        agencyData.map(item => [
          item['m_district.district_code'],
          item
        ])
      ).values()];
      const formateData = uniqueData.map((item) => {
        return {
          district_name: item['m_district.district_name'],
          district_code: item['m_district.district_code']
        }
      })

      return response(
        res,
        status.DATA_AVAILABLE,
        200,
        formateData
      );
    }
    catch (error) {
      console.log(error, "error")
      return response(
        res,
        status.UNEXPECTED_ERROR,
        500,
        []
      );
    }
  }
  static getProductionAgency = async (req, res) => {
    try {
      const breederId = req.body.loginedUserid.id || 442;
      const { district_code, state_code } = req.body
      // const state_code = req.body.state_code

      const bspcData = await db.assignCropNewFlow.findAll({
        where: {
          year: req.body.year, season: req.body.season,

          user_id: breederId
        },
        attributes: ['id', 'crop_code']
      });
      const assignCropIds = bspcData.map(item => item.id);
      const bspcCountData = await db.assignBspcCropNewFlow.findAll({
        where: {
          assign_crop_id: {
            [Op.in]: assignCropIds
          }
        },
        attributes: ['bspc_id'],
        raw: true
      });
      const bspc_id = bspcCountData.map((item) => {
        return item.bspc_id
      })
      const agencyData = await db.agencyDetailModel.findAll({
        where: {
          user_id: {
            [Op.in]: bspc_id,

          },

        },
        include: [{
          model: db.stateModel,
          where: {
            ...(state_code &&
              state_code !== 'All' &&
            {
              state_code: state_code,
            }),
          }
        },
        {
          model: db.districtModel,
          where: {
            ...(district_code &&
              district_code !== 'All' &&
            {
              district_code: district_code,
            }),
          }
        }],
        attributes: ["user_id", 'agency_name', "state_id", "district_id"],


        raw: true,
      });

      const uniqueData = [...new Map(
        agencyData.map(item => [
          item.user_id,
          item
        ])
      ).values()];
      const formateData = uniqueData.map((item) => {
        return {
          agency_name: item['agency_name'],
          user_id: item['user_id']
        }
      })

      return response(
        res,
        status.DATA_AVAILABLE,
        200,
        formateData
      );
    }
    catch (error) {
      console.log(error, "error")
      return response(
        res,
        status.UNEXPECTED_ERROR,
        500,
        []
      );
    }
  }

  static getCropDetailsByBspc = async (req, res) => {
    try {

      const { search } = req.body;
      const now = new Date();

      let whereCondition1 = {
        is_active: 1
      };

      let whereClause = {};

      // ---------------- NORMAL FILTER ----------------

      if (search?.group_code) {
        whereClause.group_code = search.group_code;
      }

      if (search?.search_filter) {
        whereClause.crop_name = {
          [Op.iLike]: `%${search.search_filter}%`
        };
      }

      if (search?.seasons && search.seasons.length > 0) {
        whereClause["$m_crops.season$"] = {
          [Op.in]: search.seasons
        };
      }

      if (search?.year_from || search?.year_to) {
        const fromDate = search.year_from
          ? new Date(`${search.year_from}-01-01T00:00:00`)
          : new Date("1900-01-01T00:00:00");

        const toDate = search.year_to
          ? new Date(`${search.year_to}-12-31T23:59:59`)
          : now;

        whereClause["$m_crop_varieties.not_date$"] = {
          [Op.between]: [fromDate, toDate]
        };
      }

      // ---------------- INDENT FILTER ----------------

      const indentFilter = search?.indentFilter || {};

      const hasIndentFilter =
        (indentFilter?.indeint_season &&
          indentFilter.indeint_season !== "") ||
        (indentFilter?.indent_year &&
          indentFilter.indent_year !== "") ||
        (indentFilter?.indent_group_code &&
          indentFilter.indent_group_code !== "");

      // ---------------- INDENT WHERE ----------------

      let indentWhere = [];
      indentWhere.push(`"indent_of_breederseeds"."icar_freeze" = 1`);
      if (indentFilter?.indeint_season && indentFilter.indeint_season !== "") {
        indentWhere.push(
          `"indent_of_breederseeds"."season" = '${indentFilter.indeint_season}'`
        );
      }

      if (indentFilter?.indent_year && indentFilter.indent_year !== "") {
        indentWhere.push(
          `"indent_of_breederseeds"."year" = '${indentFilter.indent_year}'`
        );
      }

      if (indentFilter?.indent_group_code && indentFilter.indent_group_code !== "") {
        indentWhere.push(
          `"indent_of_breederseeds"."group_code" = '${indentFilter.indent_group_code}'`
        );
      }

      // ---------------- INDENT SUB QUERY ----------------

      let indentSubQuery = `
      SELECT DISTINCT("variety_code")
      FROM "indent_of_breederseeds" AS "indent_of_breederseeds"
      WHERE "indent_of_breederseeds"."crop_code" = "m_crops"."crop_code"  
      ${indentWhere.length > 0
          ? `AND ${indentWhere.join(" AND ")}`
          : ""
        }
    `;

      // ---------------- ATTRIBUTES ----------------

      const attributes = [
        "group_code",
        "crop_code",
        "crop_name",
        [sequelize.col("m_crop_group.group_name"), "group_name"]
      ];
      if (hasIndentFilter) {
        attributes.push([
          sequelize.literal(`
          COUNT(
            DISTINCT(
              CASE
                WHEN "m_crop_varieties"."variety_code" IN (
                  ${indentSubQuery}
                )
                THEN "m_crop_varieties"."variety_code"
              END
            )
          )
        `),
          "total_variety_count"
        ]);

      } else {

        // NORMAL COUNT
        attributes.push([
          sequelize.fn(
            "COUNT",
            sequelize.fn(
              "DISTINCT",
              sequelize.col("m_crop_varieties.variety_code")
            )
          ),
          "total_variety_count"
        ]);

      }

      // ---------------- MAIN QUERY ----------------

      const cropData = await db.cropModel.findAll({

        attributes,

        include: [
          {
            model: varietyModel,
            attributes: [],
            required: false,

            where: {
              status: {
                [Op.in]: ["hybrid", "variety"]
              }
            },

            on: sequelize.where(
              sequelize.col("m_crop_varieties.crop_code"),
              "=",
              sequelize.col("m_crops.crop_code")
            )
          },

          {
            model: cropGroupModel,
            attributes: [],
            required: true
          }
        ],

        where: {
          breeder_id: req.body.loginedUserid.id,
          ...whereClause,
          ...whereCondition1,

          // ---------------- FILTER CROP FROM INDENT ----------------

          ...(hasIndentFilter && {
            crop_code: {
              [Op.in]: sequelize.literal(`
              (
                SELECT DISTINCT("crop_code")
                FROM "indent_of_breederseeds" AS "indent_of_breederseeds"
                ${indentWhere.length > 0
                  ? `WHERE ${indentWhere.join(" AND ")}`
                  : ""
                }
              )
            `)
            }
          })
        },

        group: [
          "m_crops.crop_code",       // ✅ FIX 4: m_crop → m_crops (all 4 lines)
          "m_crops.crop_name",
          "m_crops.group_code",
          "m_crop_group.group_name"
        ],

        raw: true,
        subQuery: false,
        logging: console.log
      });

      // ---------------- COUNTS ----------------

      const total_variety_count = cropData.reduce(
        (sum, row) => sum + Number(row.total_variety_count || 0),
        0
      );

      const total_crop_count = cropData.length;

      const total_crop_group = [
        ...new Set(cropData.map(x => x.group_code))
      ].length;

      // ---------------- RESPONSE ----------------

      return response(res, status.DATA_AVAILABLE, 200, {
        total_crop_group,
        total_crop_count,
        total_variety_count,
        data: cropData
      });

    } catch (error) {
      console.error("Error in getCropDetailsByBspc:", error);
      return response(res, status.DATA_NOT_AVAILABLE, 500);
    }
  };

  static getCropDataByGroupCodes = async (req, res) => {
    try {
      const { search } = req.body;
      const now = new Date();

      let whereCondition1 = {
        is_active: 1,
        breeder_id: 7207
      };

      let whereClause = {};

      // ---------------- NORMAL FILTER ----------------

      if (search?.group_code) {
        whereClause.group_code = search.group_code;
      }

      if (search?.search_filter) {
        whereClause.crop_name = {
          [Op.iLike]: `%${search.search_filter}%`
        };
      }

      if (search?.seasons && search.seasons.length > 0) {
        whereClause["$m_crops.season$"] = {
          [Op.in]: search.seasons
        };
      }

      if (search?.year_from || search?.year_to) {
        const fromDate = search.year_from
          ? new Date(`${search.year_from}-01-01T00:00:00`)
          : new Date("1900-01-01T00:00:00");

        const toDate = search.year_to
          ? new Date(`${search.year_to}-12-31T23:59:59`)
          : now;

        whereClause["$m_crop_varieties.not_date$"] = {
          [Op.between]: [fromDate, toDate]
        };
      }

      // ---------------- INDENT FILTER ----------------

      const indentFilter = search?.indentFilter || {};

      const hasIndentFilter =
        (indentFilter?.indeint_season &&
          indentFilter.indeint_season !== "") ||
        (indentFilter?.indent_year &&
          indentFilter.indent_year !== "") ||
        (indentFilter?.indent_group_code &&
          indentFilter.indent_group_code !== "");

      // ---------------- INDENT WHERE ----------------

      let indentWhere = [];
      indentWhere.push(`"indent_of_breederseeds"."icar_freeze" = 1`);
      if (indentFilter?.indeint_season && indentFilter.indeint_season !== "") {
        indentWhere.push(
          `"indent_of_breederseeds"."season" = '${indentFilter.indeint_season}'`
        );
      }

      if (indentFilter?.indent_year && indentFilter.indent_year !== "") {
        indentWhere.push(
          `"indent_of_breederseeds"."year" = '${indentFilter.indent_year}'`
        );
      }

      if (indentFilter?.indent_group_code && indentFilter.indent_group_code !== "") {
        indentWhere.push(
          `"indent_of_breederseeds"."group_code" = '${indentFilter.indent_group_code}'`
        );
      }

      // ---------------- INDENT SUB QUERY ----------------

      let indentSubQuery = `
      SELECT DISTINCT("variety_code")
      FROM "indent_of_breederseeds" AS "indent_of_breederseeds"
      WHERE "indent_of_breederseeds"."variety_code" = "m_crop_variety"."variety_code"  
      ${indentWhere.length > 0
          ? `AND ${indentWhere.join(" AND ")}`
          : ""
        }
    `;
      let indentCropSubQuery = `
      SELECT DISTINCT("crop_code")
      FROM "indent_of_breederseeds" AS "indent_of_breederseeds"
      WHERE "indent_of_breederseeds"."crop_code" = "m_crops"."crop_code"  
      ${indentWhere.length > 0
          ? `AND ${indentWhere.join(" AND ")}`
          : ""
        }
    `;

      // ---------------- ATTRIBUTES ----------------

      const attributes = [
        "group_code",
        "crop_code",
        "crop_name",
        [sequelize.col("m_crop_group.group_name"), "group_name"]
      ];

      if (hasIndentFilter) {
        attributes.push([
          sequelize.literal(`
          COUNT(
            DISTINCT(
              CASE
                WHEN "m_crops"."crop_code" IN (
                  ${indentCropSubQuery}
                )
                THEN "m_crops"."crop_code"
              END
            )
          )
        `),
          "total_crop_count"
        ]);
        attributes.push([
          sequelize.literal(`
          COUNT(
            DISTINCT(
              CASE
                WHEN "m_crop_varieties"."variety_code" IN (
                  ${indentSubQuery}
                )
                THEN "m_crop_varieties"."variety_code"
              END
            )
          )
        `),
          "total_variety_count"
        ]);
      } else {

        console.log("hello world.....................")
        attributes.push([
          sequelize.fn(
            "COUNT",
            sequelize.fn(
              "DISTINCT",
              sequelize.col("m_crops.crop_code")
            )
          ),
          "total_crop_count"
        ]);
        attributes.push([
          sequelize.fn(
            "COUNT",
            sequelize.fn(
              "DISTINCT",
              sequelize.col("m_crop_varieties.variety_code")
            )
          ),
          "total_variety_count"
        ]);
        console.log(attributes, "attributesattributesattributesattributes")
      }

      // ---------------- MAIN QUERY ----------------
      const cropData = await db.cropModel.findAll({

        attributes,

        include: [
          {
            model: varietyModel,
            attributes: [],
            required: true,
            where: {
              status: {
                [Op.in]: ["hybrid", "variety"]
              }
            },
            on: sequelize.where(
              sequelize.col("m_crop_varieties.crop_code"),
              "=",
              sequelize.col("m_crops.crop_code")
            )
          },

          {
            model: cropGroupModel,
            as: "m_crop_group",
            attributes: [],
            required: false   // ✅ FIX
          }
        ],
        where: {
          breeder_id: req.body.loginedUserid.id,
          ...whereClause,
          ...whereCondition1,

          // ---------------- FILTER CROP FROM INDENT ----------------

          ...(hasIndentFilter && {
            crop_code: {
              [Op.in]: sequelize.literal(`
              (
                SELECT DISTINCT("crop_code")
                FROM "indent_of_breederseeds" AS "indent_of_breederseeds"
                ${indentWhere.length > 0
                  ? `WHERE ${indentWhere.join(" AND ")}`
                  : ""
                }
              )
            `)
            }
          })
        },
        group: [
          "m_crops.crop_code",
          "m_crops.crop_name",
          "m_crops.group_code",
          "m_crop_group.group_name"
        ],

        subQuery: false,   // ✅ FIX
        raw: true,

        // 

        // group: [
        //   "m_crops.crop_code",       // ✅ FIX 4: m_crop → m_crops (all 4 lines)
        //   "m_crops.crop_name",
        //   "m_crops.group_code",
        //   "m_crop_group.group_name"
        // ],

        // raw: true,
        // subQuery: true,
        // logging: console.log
      });





      // ---------------- COUNTS ----------------

      const total_variety_count = cropData.reduce(
        (sum, row) => sum + Number(row.total_variety_count || 0),
        0
      );
      console.log(cropData, "cropData")
      const total_crop_count = cropData.length;

      const total_crop_group = [
        ...new Set(cropData.map(x => x.group_code))
      ].length;

      // ---------------- RESPONSE ----------------

      return response(res, status.DATA_AVAILABLE, 200, {
        total_crop_group,
        total_crop_count,
        total_variety_count,
        data: cropData
      });

    } catch (error) {
      console.error("Error in getCropDetailsByBspc:", error);
      return response(res, status.DATA_NOT_AVAILABLE, 500);
    }
  };


  static oldgetCropDataByGroupCode = async (req, res) => {
    try {

      const { search } = req.body;
      const now = new Date();

      let whereCondition1 = {
        is_active: 1
      };

      let whereClause = {};

      // ---------------- NORMAL FILTER ----------------

      if (search?.group_code) {
        whereClause.group_code = search.group_code;
      }

      if (search?.search_filter) {
        whereClause.crop_name = {
          [Op.iLike]: `%${search.search_filter}%`
        };
      }

      if (search?.seasons && search.seasons.length > 0) {
        whereClause["$m_crops.season$"] = {
          [Op.in]: search.seasons
        };
      }

      if (search?.year_from || search?.year_to) {
        const fromDate = search.year_from
          ? new Date(`${search.year_from}-01-01T00:00:00`)
          : new Date("1900-01-01T00:00:00");

        const toDate = search.year_to
          ? new Date(`${search.year_to}-12-31T23:59:59`)
          : now;

        whereClause["$m_crop_varieties.not_date$"] = {
          [Op.between]: [fromDate, toDate]
        };
      }

      // ---------------- INDENT FILTER ----------------

      const indentFilter = search?.indentFilter || {};

      const hasIndentFilter =
        (indentFilter?.indeint_season &&
          indentFilter.indeint_season !== "") ||
        (indentFilter?.indent_year &&
          indentFilter.indent_year !== "") ||
        (indentFilter?.indent_group_code &&
          indentFilter.indent_group_code !== "");

      // ---------------- INDENT WHERE ----------------

      let indentWhere = [];
      indentWhere.push(`"indent_of_breederseeds"."icar_freeze" = 1`);
      if (indentFilter?.indeint_season && indentFilter.indeint_season !== "") {
        indentWhere.push(
          `"indent_of_breederseeds"."season" = '${indentFilter.indeint_season}'`
        );
      }

      if (indentFilter?.indent_year && indentFilter.indent_year !== "") {
        indentWhere.push(
          `"indent_of_breederseeds"."year" = '${indentFilter.indent_year}'`
        );
      }

      if (indentFilter?.indent_group_code && indentFilter.indent_group_code !== "") {
        indentWhere.push(
          `"indent_of_breederseeds"."group_code" = '${indentFilter.indent_group_code}'`
        );
      }

      const indentData = await db.indentorBreederSeedModel.findAll({
        where: {
          year: 2025,
          season: 'R',
          icar_freeze: 1
        },

        attributes: [
          "id",
          "year",
          "season",
          "crop_code",
          "variety_id",
          "variety_code",
          "variety_notification_year",
          "indent_quantity",
          "crop_type",
          "group_code",
          "variety_name",
          "group_name",
          "crop_name",
          "unit",
          "is_active",
          "user_id",
          "is_freeze",
          "is_indenter_freeze",
          "created_at",
          "updated_at",
        ],

        include: [
          {
            model: db.cropModel,
            attributes: ["crop_code", "group_code", "crop_name"],
            required: true,

            where: {
              is_active: 1,
              breeder_id: req.body.loginedUserid.id,
            },

            include: [
              {
                model: db.cropGroupModel,
                attributes: ["group_name", "group_code"],
                required: false,
              },
            ],
          },

          {
            model: varietyModel,
            as: "m_crop_variety",
            attributes: ["variety_code", "variety_name"],
            required: true,
            where: {
              status: {
                [Op.in]: ["hybrid", "variety"]
              }
            },
            on: {
              variety_code: {
                [Op.col]:
                  "indent_of_breederseeds.variety_code",
              },
            },
          },
        ],


        group: [
          "indent_of_breederseeds.id",
          "indent_of_breederseeds.variety_code",
          "m_crop.id",
          "m_crop.crop_code",
          "m_crop.group_code",
          "m_crop.crop_name",
          "m_crop->m_crop_group.id",
          "m_crop->m_crop_group.group_name",
          "m_crop->m_crop_group.group_code",
          "m_crop_variety.variety_code",
          "m_crop_variety.variety_name",
          "m_crop_variety.id"

        ],

        order: [
          ["variety_code", "ASC"],

        ],

        raw: true,


        logging: console.log,
      });
      console.log(indentData.length)
      const formattedData = indentData.map(row => ({
        group_code: row.group_code,
        crop_code: row.crop_code,
        crop_name: row.crop_name,
        group_name: row.group_name,
        total_variety_count: Number(row.total_variety_count || 0)
      }));

      const result = {
        total_crop_group: new Set(indentData.map(i => i.group_code)).size,
        total_crop_count: new Set(indentData.map(i => i.crop_code)).size,
        total_variety_count: formattedData.reduce(
          (sum, i) => sum + Number(i.total_variety_count || 0),
          0
        ),
        data: formattedData
      };


      // ---------------- COUNTS ----------------

      const uniqueCropCodes = new Set();
      const uniqueVarietyCodes = new Set();

      const uniqueGroupCodes = new Set();


      indentData.forEach((indent) => {

        // GROUP CODE COUNT
        if (indent.m_crop?.crop_code) {
          uniqueCropCodes.add(indent.m_crop?.crop_code);
        }

        // VARIETY COUNT
        if (indent.m_crop_variety?.variety_code) {
          uniqueVarietyCodes.add(
            indent.m_crop_variety.variety_code
          );
        }
        if (indent.m_crop?.group_code) {

          uniqueGroupCodes.add(indent.m_crop?.group_code);
        }
      });

      const total_crop_group_count = uniqueGroupCodes.size;
      const total_variety_count = uniqueVarietyCodes.size;

      const total_crop_count = uniqueCropCodes.size;


      return response(res, status.DATA_AVAILABLE, 200, {
        total_crop_count,
        total_variety_count,
        data: result,
        total_crop_group_count
      });

    } catch (error) {
      console.error(
        "Error in getCropDataByGroupCode:",
        error
      );

      return response(
        res,
        status.DATA_NOT_AVAILABLE,
        500,
        error.message
      );
    }
  };
  static Old1getCropDataByGroupCode = async (req, res) => {
    try {

      const indentData = await db.indentorBreederSeedModel.findAll({
        where: {
          year: 2025,
          season: "R",
          icar_freeze: 1
        },

        attributes: [
          "group_code",
          "crop_code",
          "crop_name",
          "group_name",
          "variety_code"
        ],

        include: [
          {
            model: db.cropModel,
            attributes: [],
            required: true,
            where: {
              is_active: 1,
              breeder_id: req.body.loginedUserid.id
            }
          },
          {
            model: varietyModel,
            as: "m_crop_variety",
            attributes: [],
            required: true,
            where: {
              status: { [Op.in]: ["hybrid", "variety"] }
            },
            on: {
              variety_code: {
                [Op.col]: "indent_of_breederseeds.variety_code"
              }
            }
          }
        ],

        raw: true
      });

      // ---------------- GROUP + COUNT VARIETIES ----------------
      const map = new Map();

      indentData.forEach(row => {
        const key = `${row.group_code}-${row.crop_code}`;

        if (!map.has(key)) {
          map.set(key, {
            group_code: row.group_code,
            crop_code: row.crop_code,
            crop_name: row.crop_name,
            group_name: row.group_name,
            total_variety_count: new Set()
          });
        }

        map.get(key).total_variety_count.add(row.variety_code);
      });

      // ---------------- FORMAT FINAL DATA ----------------
      const formattedData = Array.from(map.values()).map(item => ({
        group_code: item.group_code,
        crop_code: item.crop_code,
        crop_name: item.crop_name,
        group_name: item.group_name,
        total_variety_count: item.total_variety_count.size,
        total_variety_count: item.total_variety_count.size
      }));

      // ---------------- TOTALS ----------------
      const total_crop_group = new Set(indentData.map(i => i.group_code)).size;
      const total_crop_count = new Set(indentData.map(i => i.crop_code)).size;

      const total_variety_count = formattedData.reduce(
        (sum, i) => sum + i.total_variety_count,
        0
      );

      return response(res, status.DATA_AVAILABLE, 200, {
        total_crop_group,
        total_crop_count,
        total_variety_count,
        data: formattedData
      });

    } catch (error) {
      console.error("Error:", error);
      return response(res, status.DATA_NOT_AVAILABLE, 500, error.message);
    }
  };

  static getCropDataByGroup1Code = async (req, res) => {
    try {

      const indentData = await db.indentorBreederSeedModel.findAll({
        where: {
          year: 2025,
          season: "R",
          icar_freeze: 1
        },

        attributes: [
          "group_code",
          "crop_code",
          "crop_name",
          "group_name",
          "variety_code"
        ],

        include: [
          {
            model: db.cropModel,
            attributes: [],
            required: true,
            where: {
              is_active: 1,
              breeder_id: req.body.loginedUserid.id
            }
          },
          {
            model: varietyModel,
            as: "m_crop_variety",
            attributes: [],
            required: true,
            where: {
              status: { [Op.in]: ["hybrid", "variety"] }
            },
            on: {
              variety_code: {
                [Op.col]: "indent_of_breederseeds.variety_code"
              }
            }
          }
        ],

        raw: true
      });

      // ---------------- GROUPING ----------------
      const map = new Map();

      indentData.forEach(row => {
        const key = `${row.group_code}-${row.crop_code}`;

        if (!map.has(key)) {
          map.set(key, {
            group_code: row.group_code,
            crop_code: row.crop_code,
            crop_name: row.crop_name,
            group_name: row.group_name,
            total_crop_count: 1,
            varietySet: new Set()
          });
        }

        map.get(key).varietySet.add(row.variety_code);
      });

      // ---------------- FORMAT ----------------
      const formattedData = Array.from(map.values()).map(item => ({
        group_code: item.group_code,
        crop_code: item.crop_code,
        crop_name: item.crop_name,
        group_name: item.group_name,
        total_crop_count: item.total_crop_count,
        total_variety_count: item.varietySet.size
      }));

      // ---------------- TOTALS ----------------
      const total_crop_group = new Set(indentData.map(i => i.group_code)).size;
      const total_crop_count = new Set(indentData.map(i => i.crop_code)).size;
      const total_variety_count = formattedData.reduce(
        (sum, i) => sum + i.total_variety_count,
        0
      );

      return response(res, status.DATA_AVAILABLE, 200, {
        total_crop_group,
        total_crop_count,
        total_variety_count,
        data: formattedData
      });

    } catch (error) {
      console.error("Error:", error);
      return response(res, status.DATA_NOT_AVAILABLE, 500, error.message);
    }
  };
  static getCropDataByGroupCode = async (req, res) => {
  try {

    const { search = {}, indentFilter = {} } = req.body;

    const now = new Date();

    // ---------------- BASE WHERE ----------------
    let whereCondition = {
      icar_freeze: 1
    };

    // ---------------- INDENT FILTER (IMPORTANT FIX) ----------------
    if (indentFilter?.indent_year) {
      whereCondition.year = indentFilter.indent_year;
    }

    if (indentFilter?.indent_season) {
      whereCondition.season = indentFilter.indent_season;
    }

    if (indentFilter?.indent_group_code) {
      whereCondition.group_code = indentFilter.indent_group_code;
    }

    // ---------------- NORMAL SEARCH FILTER ----------------
    let whereClause = {};

    if (search?.group_code) {
      whereClause.group_code = search.group_code;
    }

    if (search?.search_filter) {
      whereClause.crop_name = {
        [Op.iLike]: `%${search.search_filter}%`
      };
    }

    if (search?.seasons && search.seasons.length > 0) {
      whereClause["$m_crops.season$"] = {
        [Op.in]: search.seasons
      };
    }

    if (search?.year_from || search?.year_to) {
      const fromDate = search.year_from
        ? new Date(`${search.year_from}-01-01T00:00:00`)
        : new Date("1900-01-01T00:00:00");

      const toDate = search.year_to
        ? new Date(`${search.year_to}-12-31T23:59:59`)
        : now;

      whereClause["$m_crop_varieties.not_date$"] = {
        [Op.between]: [fromDate, toDate]
      };
    }

    // ---------------- MAIN QUERY ----------------
    const indentData = await db.indentorBreederSeedModel.findAll({
      where: whereCondition,

      attributes: [
        "group_code",
        "crop_code",
        "crop_name",
        "group_name",
        "variety_code"
      ],

      include: [
        {
          model: db.cropModel,
          attributes: [],
          required: true,
          where: {
            is_active: 1,
            breeder_id: req.body.loginedUserid.id,
            ...whereClause
          }
        },
        {
          model: varietyModel,
          as: "m_crop_variety",
          attributes: [],
          required: true,
          where: {
            status: { [Op.in]: ["hybrid", "variety"] }
          },
          on: {
            variety_code: {
              [Op.col]: "indent_of_breederseeds.variety_code"
            }
          }
        }
      ],

      raw: true
    });

    // ---------------- GROUPING ----------------
    const map = new Map();

    indentData.forEach(row => {
      const key = `${row.group_code}-${row.crop_code}`;

      if (!map.has(key)) {
        map.set(key, {
          group_code: row.group_code,
          crop_code: row.crop_code,
          crop_name: row.crop_name,
          group_name: row.group_name,
          varietySet: new Set()
        });
      }

      map.get(key).varietySet.add(row.variety_code);
    });

    // ---------------- FORMAT DATA ----------------
    const formattedData = Array.from(map.values()).map(item => ({
      group_code: item.group_code,
      crop_code: item.crop_code,
      crop_name: item.crop_name,
      group_name: item.group_name,
      total_crop_count: 1,
      total_variety_count: item.varietySet.size
    }));

    // ---------------- TOTALS ----------------
    const total_crop_group = new Set(indentData.map(i => i.group_code)).size;
    const total_crop_count = new Set(indentData.map(i => i.crop_code)).size;
    const total_variety_count = formattedData.reduce(
      (sum, i) => sum + i.total_variety_count,
      0
    );

    return response(res, status.DATA_AVAILABLE, 200, {
      total_crop_group,
      total_crop_count,
      total_variety_count,
      data: formattedData
    });

  } catch (error) {
    console.error("Error:", error);
    return response(res, status.DATA_NOT_AVAILABLE, 500, error.message);
  }
};

  static getVarietyStatisticsReport = async (req, res) => {
    try {
      const { search } = req.body || {};

      const now = new Date();
      const whereClause = {};
      let whereCondition1 = {
        is_active: 1
      };
      if (search?.seasons && search.seasons.length > 0) {
        const seasonCodes = search.seasons;
        whereCondition1.season = {
          [Op.or]: seasonCodes.map(seasonCode => ({
            [Op.iLike]: `%${seasonCode}%`
          }))
        };
      }
      let group_code;
      if (req.body.loginedUserid && req.body.loginedUserid.crop_group_code) {
        group_code = req.body.loginedUserid.crop_group_code;
        console.log("hello world")
      } else if (req.body.search && req.body.search.group_code) {

        group_code = req.body.search.group_code;

      }
      let cropWhere = {};
      if (group_code && group_code.trim() !== "") {
        cropWhere.group_code = group_code.trim();
      }
      if (search?.crop_code && search.crop_code.trim() !== "") {
        whereClause.crop_code = search.crop_code.trim();
      }

      if (search?.search_filter && search.search_filter.trim() !== "") {
        whereClause.variety_name = { [Op.iLike]: `%${search.search_filter}%` };
      }

      if (
        (search?.year_from && search.year_from !== "ALL") ||
        (search?.year_to && search.year_to !== "ALL")
      ) {
        const fromDate =
          search.year_from && search.year_from !== "ALL"
            ? new Date(`${search.year_from}-01-01T00:00:00`)
            : new Date("1900-01-01T00:00:00");
        const toDate =
          search.year_to && search.year_to !== "ALL"
            ? new Date(`${search.year_to}-12-31T23:59:59`)
            : now;
        whereClause.not_date = { [Op.between]: [fromDate, toDate] };
      }
      whereClause.status = { [Op.in]: ['hybrid', 'variety'] };

      let varietyData = [];
      const indentFilter = search?.indentFilter || {};
      let finalWhereClause = {
        ...whereClause
      };

      const useIndentFilter =
        ((
          indentFilter?.indent_year &&
          indentFilter?.indent_year !== ""
        ) &&
          (
            indentFilter?.indeint_season &&
            indentFilter?.indeint_season !== ""
          )) ||
        (
          indentFilter?.indent_group_code &&
          indentFilter?.indent_group_code !== ""
        );

      let groupCodeCondition = "";

      if (
        indentFilter?.indent_group_code &&
        indentFilter?.indent_group_code !== ""
      ) {
        groupCodeCondition = `
          AND "indent_of_breederseeds"."group_code" = '${indentFilter.indent_group_code}'
        `;
      }


      if (useIndentFilter) {
        console.log("hello world........................")
        varietyData = await db.cropVerietyModel.findAll({
          distinct: true,
          col: 'variety_code',
          attributes: [
            [
              sequelize.literal(
                'DISTINCT ON("m_crop_varieties"."variety_code") "m_crop_varieties"."variety_code"'
              ),
              "variety_code",
            ],

            "crop_code",
            "variety_name",
            "developed_by",
            "is_notified",

            ["status", "select_type"],
            ["introduce_year", "year_of_introduction"],
            ["meeting_number", "meeting_number"],
            ["not_number", "notification_number"],
            ["not_date", "notification_date"],

            // Crop related fields
            [sequelize.col("m_crop.m_crop_group.group_name"), "group_name"],
            [sequelize.col("m_crop.crop_name"), "crop_name"],
            [sequelize.col("m_crop.season"), "season"],
            [sequelize.col("m_crop.crop_code"), "crop_code_dup"],
            [sequelize.col("m_crop.botanic_name"), "botanic_name"],
            [sequelize.col("m_crop.hindi_name"), "crop_name_hindi"],

            [sequelize.col("m_variety_characteristic.state_data"), "recommended_states"],
            [sequelize.col("m_variety_characteristic.climate_resilience_json"), "climate_resilience"],
            [sequelize.col("m_variety_characteristic.reaction_major_diseases_json"), "disease_resistant"],
            [sequelize.col("m_variety_characteristic.reaction_to_pets_json"), "reaction_insect_pests"],

            [sequelize.col("m_variety_characteristic.average_yeild_from"), "yield_range_from"],
            [sequelize.col("m_variety_characteristic.average_yeild_to"), "yield_range_to"],

            [sequelize.col("m_variety_characteristic.ip_protected_reg_no"), "ip_protected"],
            [sequelize.col("m_variety_characteristic.gi_tagged_reg_no"), "gi_tagged"],

            [sequelize.col("m_variety_characteristic.select_state_release"), "state_of_release"],
            [sequelize.col("m_variety_characteristic.year_of_release"), "year_of_release"],

            [sequelize.col("m_variety_characteristic.matuarity_day_from"), "maturity_days_from"],
            [sequelize.col("m_variety_characteristic.matuarity_day_to"), "maturity_days_to"],

            [sequelize.col("m_variety_characteristic.m_state.is_state"), "released_by_code"],
            [sequelize.col("m_variety_characteristic.m_state.state_name"), "state_name"],

            [
              sequelize.col(
                "m_variety_characteristic.m_agro_logical_region_state.m_agro_ecological_region.regions_name"
              ),
              "agro_ecological_regions",
            ],

            [sequelize.col("m_variety_characteristic.m_matuarity_days.days"), "maturity_type"],
          ],
          where: {
            ...whereClause,
            variety_code: {
              [Op.in]: sequelize.literal(`(
              SELECT "variety_code"
              FROM "indent_of_breederseeds" AS "indent_of_breederseeds"
              WHERE "indent_of_breederseeds"."season" = '${indentFilter.indeint_season}'
              AND "indent_of_breederseeds"."year" = '${indentFilter.indent_year}'
              ${groupCodeCondition}
            )`)
            },
          },
          include: [
            {
              model: db.cropModel,

              attributes: [],
              required: true,
              where: {
                breeder_id: 7207,
                ...whereCondition1,
                ...cropWhere
              },
              include: [
                {
                  model: cropGroupModel,
                  as: "m_crop_group",
                  attributes: [],
                  required: true,
                },
              ],
            },
            {
              model: db.cropCharactersticsModel,
              as: "m_variety_characteristic",
              attributes: [],
              required: false,
              include: [
                {
                  model: stateModel,
                  as: "m_state",
                  attributes: [],
                  required: false,
                  on: sequelize.literal(`CAST("m_variety_characteristic"."state_id" AS INTEGER) = "m_variety_characteristic->m_state"."state_code"`)
                },
                {
                  model: db.mAgroLogicalRegionstatesModel,
                  as: "m_agro_logical_region_state",
                  attributes: [],
                  required: false,
                  on: sequelize.literal(`CAST("m_variety_characteristic"."state_id" AS INTEGER) = "m_variety_characteristic->m_agro_logical_region_state"."state_code"`),
                  include: [
                    {
                      model: db.mAgroEcologicalRegionsModel,
                      as: "m_agro_ecological_region",
                      attributes: [],
                      required: false,
                    }
                  ]
                },
                {
                  model: db.mMatuarityDaysModel,
                  as: "m_matuarity_days",
                  attributes: [],
                  required: false,
                  on: sequelize.literal(
                    `CAST("m_variety_characteristic"."matuarity_day_to" AS TEXT) = CAST("m_variety_characteristic->m_matuarity_days"."id" AS TEXT)`
                  )
                }
              ]
            },
          ],
          raw: true,
          logging: console.log,
        });
        console.log(varietyData.length, "variety")
      }

      else {
        console.log("kitttu............................")
        varietyData = await db.cropVerietyModel.findAll({
          distinct: true,
          col: 'variety_code',
          attributes: [
            [
              sequelize.literal(
                'DISTINCT ON("m_crop_varieties"."variety_code") "m_crop_varieties"."variety_code"'
              ),
              "variety_code",
            ],

            "crop_code",
            "variety_name",
            "developed_by",
            "is_notified",

            ["status", "select_type"],
            ["introduce_year", "year_of_introduction"],
            ["meeting_number", "meeting_number"],
            ["not_number", "notification_number"],
            ["not_date", "notification_date"],

            // Crop related fields
            [sequelize.col("m_crop.m_crop_group.group_name"), "group_name"],
            [sequelize.col("m_crop.crop_name"), "crop_name"],
            [sequelize.col("m_crop.season"), "season"],
            [sequelize.col("m_crop.crop_code"), "crop_code_dup"],
            [sequelize.col("m_crop.botanic_name"), "botanic_name"],
            [sequelize.col("m_crop.hindi_name"), "crop_name_hindi"],

            [sequelize.col("m_variety_characteristic.state_data"), "recommended_states"],
            [sequelize.col("m_variety_characteristic.climate_resilience_json"), "climate_resilience"],
            [sequelize.col("m_variety_characteristic.reaction_major_diseases_json"), "disease_resistant"],
            [sequelize.col("m_variety_characteristic.reaction_to_pets_json"), "reaction_insect_pests"],

            [sequelize.col("m_variety_characteristic.average_yeild_from"), "yield_range_from"],
            [sequelize.col("m_variety_characteristic.average_yeild_to"), "yield_range_to"],

            [sequelize.col("m_variety_characteristic.ip_protected_reg_no"), "ip_protected"],
            [sequelize.col("m_variety_characteristic.gi_tagged_reg_no"), "gi_tagged"],

            [sequelize.col("m_variety_characteristic.select_state_release"), "state_of_release"],
            [sequelize.col("m_variety_characteristic.year_of_release"), "year_of_release"],

            [sequelize.col("m_variety_characteristic.matuarity_day_from"), "maturity_days_from"],
            [sequelize.col("m_variety_characteristic.matuarity_day_to"), "maturity_days_to"],

            [sequelize.col("m_variety_characteristic.m_state.is_state"), "released_by_code"],
            [sequelize.col("m_variety_characteristic.m_state.state_name"), "state_name"],

            [
              sequelize.col(
                "m_variety_characteristic.m_agro_logical_region_state.m_agro_ecological_region.regions_name"
              ),
              "agro_ecological_regions",
            ],

            [sequelize.col("m_variety_characteristic.m_matuarity_days.days"), "maturity_type"],
          ],
          where: whereClause,
          include: [
            {
              model: cropModel,
              as: "m_crop",
              attributes: [],
              required: true,
              where: {
                breeder_id: 7207,
                ...whereCondition1,
                ...cropWhere
              },
              include: [
                {
                  model: cropGroupModel,
                  as: "m_crop_group",
                  attributes: [],
                  required: true,
                },
              ],
            },
            {
              model: db.cropCharactersticsModel,
              as: "m_variety_characteristic",
              attributes: [],
              required: false,
              include: [
                {
                  model: stateModel,
                  as: "m_state",
                  attributes: [],
                  required: false,
                  on: sequelize.literal(`CAST("m_variety_characteristic"."state_id" AS INTEGER) = "m_variety_characteristic->m_state"."state_code"`)
                },
                {
                  model: db.mAgroLogicalRegionstatesModel,
                  as: "m_agro_logical_region_state",
                  attributes: [],
                  required: false,
                  on: sequelize.literal(`CAST("m_variety_characteristic"."state_id" AS INTEGER) = "m_variety_characteristic->m_agro_logical_region_state"."state_code"`),
                  include: [
                    {
                      model: db.mAgroEcologicalRegionsModel,
                      as: "m_agro_ecological_region",
                      attributes: [],
                      required: false,
                    }
                  ]
                },
                {
                  model: db.mMatuarityDaysModel,
                  as: "m_matuarity_days",
                  attributes: [],
                  required: false,
                  on: sequelize.literal(
                    `CAST("m_variety_characteristic"."matuarity_day_to" AS TEXT) = CAST("m_variety_characteristic->m_matuarity_days"."id" AS TEXT)`
                  )
                }
              ]
            },
          ],
          raw: true,
          logging: console.log,
        });
      }

      let finalVarietyData = [];

      if (useIndentFilter) {

        const indentWhere = {
          season: indentFilter?.indeint_season,
          year: indentFilter?.indent_year,
        };

        // OPTIONAL GROUP CODE
        if (
          indentFilter?.indent_group_code &&
          indentFilter.indent_group_code.trim() !== ""
        ) {
          indentWhere.group_code =
            indentFilter.indent_group_code.trim();
        }

        // GET DISTINCT VARIETY CODES
        const indentVarieties =
          await db.indentorBreederSeedModel.findAll({

            attributes: [
              [
                sequelize.literal(
                  'DISTINCT ON("indent_of_breederseeds"."variety_code") "indent_of_breederseeds"."variety_code"'
                ),
                "variety_code",
              ],
            ],

            include: [{
              model: db.cropModel,
              where: {
                breeder_id: 7207
              }
            }],

            where: { ...indentWhere, icar_freeze: 1, is_active: 1 },

            group: ["indent_of_breederseeds.variety_code", "m_crop.id"],

            raw: true,
          });
        console.log(indentVarieties.length, "indentVarietiesindentVarieties")
        // DISTINCT VARIETY CODES ARRAY
        const indentCodes = indentVarieties.map(
          (x) => x.variety_code
        );

        // EXISTING DATA MAP
        const varietyMap = new Map();

        varietyData.forEach((item) => {

          if (
            item?.variety_code &&
            !varietyMap.has(item.variety_code)
          ) {
            varietyMap.set(
              item.variety_code,
              item
            );
          }
        });

        // FINAL DATA
        finalVarietyData = indentCodes.map(
          (code) =>
            varietyMap.get(code) || {
              variety_code: code,
              crop_code: null,
              variety_name: null,
            }
        );

      } else {

        // REMOVE DUPLICATES
        const uniqueVarietyMap = new Map();

        varietyData.forEach((item) => {

          if (
            item?.variety_code &&
            !uniqueVarietyMap.has(item.variety_code)
          ) {
            uniqueVarietyMap.set(
              item.variety_code,
              item
            );
          }
        });

        finalVarietyData = Array.from(
          uniqueVarietyMap.values()
        );
      }
      // get all distinct variety codes from indent table
      const varietyCodes = finalVarietyData.map(v => v.variety_code);

      let allCategories = [];
      if (varietyCodes.length > 0) {
        const categoryData = await db.varietyCategoryMappingModel.findAll({
          attributes: [
            sequelize.literal(
              'DISTINCT ON("m_variety_category_mapping"."variety_code") "m_variety_category_mapping"."variety_code"'
            ),
            "variety_code",
          ],
          include: [
            {
              model: db.varietyCategoryModel,
              as: 'varietyCategory',
              attributes: ['id', 'category']
            }
          ],
          where: {
            variety_code: {
              [Op.in]: varietyCodes
            }
          },
          raw: true
        });
        allCategories = categoryData.reduce((acc, item) => {
          const varietyCode = item.variety_code;
          if (!acc[varietyCode]) {
            acc[varietyCode] = [];
          }
          acc[varietyCode].push({
            id: item['varietyCategory.id'],
            category: item['varietyCategory.category']
          });
          return acc;
        }, {});
      }

      const formattedData = finalVarietyData.map(variety => {
        const from = variety.yield_range_from ? parseFloat(variety.yield_range_from) : null;
        const to = variety.yield_range_to ? parseFloat(variety.yield_range_to) : null;
        const yieldRange = from && to ? `${from} - ${to} Qt/Ha` : from ? `${from}+ Qt/Ha` : 'N/A';

        const maturityDays = variety.maturity_days_from && variety.maturity_days_to
          ? `${variety.maturity_days_from} - ${variety.maturity_days_to} Day`
          : variety.maturity_days_from
            ? `${variety.maturity_days_from} Day`
            : 'N/A';

        let diseaseResistantInfo = 'N/A';
        if (variety.disease_resistant) {
          try {
            const diseaseData = JSON.parse(variety.disease_resistant);
            if (Array.isArray(diseaseData) && diseaseData.length > 0) {
              diseaseResistantInfo = diseaseData.map(d =>
                `${d.disease || d.disease_name} (${d.resistance || d.resistance_level})`
              ).join(', ');
            } else if (typeof diseaseData === 'object') {
              diseaseResistantInfo = `${diseaseData.disease_name || 'N/A'} (${diseaseData.resistance_level || 'N/A'})`;
            }
          } catch (e) {
            diseaseResistantInfo = variety.disease_resistant;
          }
        }

        let reactionInsectPestsInfo = 'N/A';
        if (variety.reaction_insect_pests) {
          try {
            const pestsData = JSON.parse(variety.reaction_insect_pests);
            if (Array.isArray(pestsData) && pestsData.length > 0) {
              reactionInsectPestsInfo = pestsData.map(p =>
                `${p.pest || p.pest_name} (${p.reaction || p.reaction_level})`
              ).join(', ');
            } else if (typeof pestsData === 'object') {
              reactionInsectPestsInfo = `${pestsData.pest_name || 'N/A'} (${pestsData.reaction_level || 'N/A'})`;
            }
          } catch (e) {
            reactionInsectPestsInfo = variety.reaction_insect_pests;
          }
        }

        let climateResilienceData = [];
        if (variety.climate_resilience) {
          try {
            const climateData = JSON.parse(variety.climate_resilience);
            if (Array.isArray(climateData)) {
              climateResilienceData = climateData;
            } else if (typeof climateData === 'object') {
              climateResilienceData = [climateData];
            }
          } catch (e) {
            climateResilienceData = variety.climate_resilience;
          }
        }

        const varietyCategories = allCategories[variety.variety_code] || [];

        return {
          // Basic variety info
          crop_code: variety.crop_code,
          variety_code: variety.variety_code,
          variety_name: variety.variety_name,
          developed_by: variety.developed_by || 'N/A',
          is_notified: variety.is_notified || 'N/A',
          select_type: variety.select_type || 'N/A',
          year_of_introduction: variety.year_of_introduction || 'N/A',
          meeting_number: variety.meeting_number || 'N/A',
          notification_number: variety.notification_number,
          notification_date: variety.notification_date,

          group_name: variety.group_name,
          crop_name: variety.crop_name,
          season: variety.season || 'N/A',
          crop_code_dup: variety.crop_code_dup,
          botanic_name: variety.botanic_name || 'N/A',
          crop_name_hindi: variety.crop_name_hindi || 'N/A',

          recommended_states: variety.recommended_states || 'N/A',
          climate_resilience: climateResilienceData,
          categories: varietyCategories,

          state_name: variety.state_name || 'N/A',
          agro_ecological_regions: variety.agro_ecological_regions || 'N/A',

          // yield_range_raw: {
          //   from: variety.yield_range_from,
          //   to: variety.yield_range_to
          // },
          yield_range_formatted: yieldRange,

          disease_resistant_raw: variety.disease_resistant,
          disease_resistant_formatted: diseaseResistantInfo,

          reaction_insect_pests_raw: variety.reaction_insect_pests,
          reaction_insect_pests_formatted: reactionInsectPestsInfo,

          maturity_days_raw: {
            from: variety.maturity_days_from,
            to: variety.maturity_days_to
          },
          maturity_days_formatted: maturityDays,
          maturity_type: variety.maturity_type || 'N/A',
          maturity_range: variety.maturity_type || 'N/A',

          year_of_release: variety.year_of_release,
          state_of_release: variety.state_of_release,
          released_by_code: variety.released_by_code || 'N/A',

          ip_protected: variety.ip_protected || 'N/A',
          gi_tagged: variety.gi_tagged || 'N/A',

        };
      });
      // Total Counts
      const total_crop_group = [...new Set(
        finalVarietyData.map(item => item.group_name).filter(Boolean)
      )].length;

      const total_crop_count = [...new Set(
        finalVarietyData.map(item => item.crop_code).filter(Boolean)
      )].length;

      const total_variety_count = finalVarietyData.length;

      // formattedData.total_crop_group = total_crop_group;
      // formattedData.total_crop_count = total_crop_count;
      // formattedData.total_variety_count = total_variety_count;

      const responseData = {
        total_crop_group,
        total_crop_count, total_variety_count,
        //total_vari1ety_count,
        data: formattedData
      };

      return response(res, status.DATA_AVAILABLE, 200, responseData);



    } catch (error) {
      console.error("Error in getDataVarietyWiseReportOne:", error);
      response(res, status.DATA_NOT_AVAILABLE, 500);
    }
  };

  //  
}
module.exports = dashboardControllerController