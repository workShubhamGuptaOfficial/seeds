require('dotenv').config()
let Validator = require("validatorjs");
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const db = require("../models");
const { stateModel, districtModel, bsp3ProformaReinspectionsModel, commentsModel, agencytypeModel, bspProforma3MembersModel, indentOfBrseedDirectLineModel, varietyCategoryMappingModel, designationModel, monitoringTeamOfBspc, monitoringTeamOfBspcMember, bspProforma1BspcsModel, bspProforma1sModel, cropModel, bspProrforma3Model, bspProrforma2Model, agencyDetailModel, varietyModel, directIndentModel, indentYearModel, userModel, investHarvestingModel, seedProcessingRegisterModel, liftingSeedDetailsModel, allocationToIndentorLiftingSeed, allocationToIndentorProductionCenterSeed, availibiltyOfBreederSeed, indentOfBreederseedModel, mCropGroup, cropGroupModel,assignCropsNewFlow } = db;
const sequelize = require('sequelize');
const ConditionCreator = require('../_helpers/condition-creator');
// const { cropGroupModel } = require('../models');
const bsp_proforma_3_membersModel = require('../models/bsp_proforma_3_members.model');
const productiohelper = require('../_helpers/productionhelper');
const { where } = require('../models/db');
const attributes = require('validatorjs/src/attributes');
const { includes, truncate } = require('lodash');
// const { seedProcessingRegisterModel } = require('../../../ms-nb-005-seed-division-center/app/models');
const varietyLinesModel = db.varietyLinesModel;
const Op = require('sequelize').Op;

class IndentorController {

    static getProcessingDataDirect = async (year, season, cropTypeFilter) => {
        try {


            // Build WHERE conditions
            let whereConditions = [
                `year = ${year}`,
                `season = '${season}'`,
                `is_active = 1`
            ];

            // Add crop code filter
            if (cropTypeFilter.crop_code && cropTypeFilter.crop_code[Op.like]) {
                const cropPattern = cropTypeFilter.crop_code[Op.like];
                whereConditions.push(`crop_code LIKE '${cropPattern}'`);
            }

            const whereClause = whereConditions.join(' AND ');

            const query = `
        SELECT crop_code, variety_code, lot_no, lot_qty, total_processed_qty, class_of_seed
        FROM seed_processing_register 
        WHERE ${whereClause}
      `;



            const [processingData] = await db.sequelize.query(query);


            return processingData;

        } catch (error) {

            return [];
        }
    }

    static getChartDataDirectFromDB = async (year, season, cropTypeFilter) => {
        try {
            console.log('=== GET DIRECT CHART VALUES FROM DATABASE ===');


            const breederData = await db.seedProcessingRegisterModel.findOne({
                where: {
                    year: year,
                    season: season,
                    class_of_seed: 'Breeder',
                    ...cropTypeFilter
                },
                attributes: [
                    [sequelize.fn('SUM', sequelize.col('target_quantity')), 'total_target'],
                    [sequelize.fn('SUM', sequelize.col('produced_quantity')), 'total_produced'],
                    [sequelize.fn('SUM', sequelize.col('lifted_quantity')), 'total_lifted']
                ],
                raw: true
            });

            // Foundation seeds data directly from database
            const foundationData = await db.seedProcessingRegisterModel.findOne({
                where: {
                    year: year,
                    season: season,
                    class_of_seed: 'Foundation',
                    ...cropTypeFilter
                },
                attributes: [
                    [sequelize.fn('SUM', sequelize.col('target_quantity')), 'total_target'],
                    [sequelize.fn('SUM', sequelize.col('produced_quantity')), 'total_produced'],
                    [sequelize.fn('SUM', sequelize.col('lifted_quantity')), 'total_lifted']
                ],
                raw: true
            });

            // Certified seeds data directly from database
            const certifiedData = await db.seedProcessingRegisterModel.findOne({
                where: {
                    year: year,
                    season: season,
                    class_of_seed: 'Certified',
                    ...cropTypeFilter
                },
                attributes: [
                    [sequelize.fn('SUM', sequelize.col('target_quantity')), 'total_target'],
                    [sequelize.fn('SUM', sequelize.col('produced_quantity')), 'total_produced'],
                    [sequelize.fn('SUM', sequelize.col('lifted_quantity')), 'total_lifted']
                ],
                raw: true
            });

            return {
                breederSeeds: {
                    target: breederData?.total_target || 0,
                    produced: breederData?.total_produced || 0,
                    lifted: breederData?.total_lifted || 0
                },
                foundationSeeds: {
                    target: foundationData?.total_target || 0,
                    produced: foundationData?.total_produced || 0,
                    lifted: foundationData?.total_lifted || 0
                },
                certifiedSeeds: {
                    target: certifiedData?.total_target || 0,
                    produced: certifiedData?.total_produced || 0,
                    lifted: certifiedData?.total_lifted || 0
                }
            };

        } catch (error) {

            return {
                breederSeeds: { target: 0, produced: 0, lifted: 0 },
                foundationSeeds: { target: 0, produced: 0, lifted: 0 },
                certifiedSeeds: { target: 0, produced: 0, lifted: 0 }
            };
        }
    }

    static getTotalProducedQuantityDirect = async (year, season, cropTypeFilter) => {
        try {

            let whereConditions = [
                `spr.year = ${year}`,
                `spr.season = '${season}'`,
                `spr.is_active = 1`
            ];


            if (cropTypeFilter.crop_code && cropTypeFilter.crop_code[Op.like]) {
                const cropPattern = cropTypeFilter.crop_code[Op.like];
                whereConditions.push(`spr.crop_code LIKE '${cropPattern}'`);
            }

            const whereClause = whereConditions.join(' AND ');


            const query = `
            SELECT SUM(spr.total_processed_qty) as total_produced_qnt
            FROM seed_processing_register AS spr
            INNER JOIN stl_report_status AS stl 
                ON spr.lot_id = stl.lot_id
            WHERE ${whereClause}
                AND stl.status = 'success'
        `;

            const [results] = await db.sequelize.query(query);

            return results[0]?.total_produced_qnt || 0;

        } catch (error) {
            console.error('Error in getTotalProducedQuantityDirect:', error);
            return 0;
        }
    }
    static getAllocationLiftingData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string',
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const { year: yearFromRequest, season: seasonFromRequest, cropType: cropTypeFromRequest } = searchData;


            let userFilters = {};
            let cropTypeFilter = {};

            if (req.body.loginedUserid) {


            }

            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropTypeFilter.crop_code = { [Op.like]: 'A%' };
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropTypeFilter.crop_code = { [Op.like]: 'H%' };
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropTypeFilter.crop_code = { [Op.like]: firstLetter + '%' };
            }

            const yearNumber = parseInt(yearFromRequest.split('-')[0]);

            let whereConditions = [
                `a.year = ${yearNumber}`,
                `a.season = '${seasonFromRequest}'`,
                `a.is_active = 1`
            ];


            if (cropTypeFilter.crop_code && cropTypeFilter.crop_code[Op.like]) {
                const cropPattern = cropTypeFilter.crop_code[Op.like];
                whereConditions.push(`a.crop_code LIKE '${cropPattern}'`);
            }

            const whereClause = whereConditions.join(' AND ');

            const query = `
            SELECT 
                a.variety_code AS variety_code, 
                SUM(p.allocated_quantity) AS allocated_quantity 
            FROM allocation_to_indentor_for_lifting_seeds AS a 
            LEFT OUTER JOIN allocation_to_indentor_for_lifting_seed_production_cnters AS p
            ON a.id = p.allocation_to_indentor_for_lifting_seed_id
            WHERE ${whereClause} 
            GROUP BY a.variety_code
        `;
            const [allocationData] = await db.sequelize.query(query);

            const totalLiftingQnt = await this.getTotalLiftingQuantity(yearNumber, seasonFromRequest, cropTypeFilter);



            const formattedData = allocationData.map(item => ({
                variety_code: item.variety_code,
                allocated_quantity: parseFloat(item.allocated_quantity) || 0
            }));

            const totalAllocated = formattedData.reduce((sum, item) => sum + item.allocated_quantity, 0);

            const finalAvailableQuantity = totalAllocated - totalLiftingQnt;

            const finalResponse = {
                allocation_lifting_data: formattedData,
                total_records: formattedData.length,
                total_allocated_quantity: totalAllocated,
                total_lifting_quantity: totalLiftingQnt,
                final_available_quantity: finalAvailableQuantity
            }



            if (finalResponse.allocation_lifting_data.length > 0) {
                return response(res, status.DATA_AVAILABLE, 200, finalResponse);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {
                    allocation_lifting_data: [],
                    total_records: 0,
                    total_allocated_quantity: 0,
                    total_lifting_quantity: 0,
                    final_available_quantity: 0
                })
            }
        } catch (error) {

            return response(res, status.UNEXPECTED_ERROR, 501, {
                allocation_lifting_data: [],
                total_records: 0,
                total_allocated_quantity: 0,
                total_lifting_quantity: 0,
                final_available_quantity: 0
            })
        }
    }

    static productionDetailReport = async (req, res) => {
        try {
            let { year, season, cropType, crop_code } = req.body.search || {};
            let whereClause = {};

            if (!year) {
                return response(res, status.BAD_REQUEST, 400, status.YEAR_REQUIRED, null);
            }
            if (!season) {
                return response(res, status.BAD_REQUEST, 400, status.SEASON_REQUIRED, null);
            }
            if (!cropType) {
                return response(res, status.BAD_REQUEST, 400, status.CROP_TYPE_REQUIRED, null);
            }
            if (req.body.loginedUserid?.crop_group_code) {
                whereClause.crop_code = { [Op.like]: `${req?.body?.loginedUserid?.crop_group_code}%` };
            }
            if (req.body.loginedUserid?.user_type === "HICAR") {
                whereClause.crop_code = { [Op.like]: 'H%' };
            } else if (req.body.loginedUserid?.user_type === "AICAR") {
                whereClause.crop_code = { [Op.like]: 'A%' };
            } else if (crop_code) {
                whereClause.crop_code = crop_code;
            }

            year = year?.split('-')[0];
            cropType = cropType?.charAt(0).toUpperCase();

            whereClause.year = year;
            whereClause.season = season;
            whereClause.crop_code = { [Op.like]: cropType + '%' };

            const targetData = await db.bspPerformaBspOne.findOne({
                include: [
                    {
                        model: db.bspProformaOneBspc,
                        required: false,
                        attributes: [],
                    },
                ],
                attributes: [
                    [sequelize.fn("SUM", sequelize.col("bsp_proforma_1_bspc.target_qunatity")), "target_qunatity"],
                ],
                where: whereClause,
                raw: true,
            });

            const producedData = await db.availabilityOfBreederSeedModel.findOne({
                attributes: [
                    [sequelize.fn("SUM", sequelize.col("allocate_qty")), "produced_quantity"],
                ],
                include: [
                    { model: varietyModel, required: true, attributes: [] },
                    {
                        model: cropModel, required: true, attributes: [],
                        include: [
                            { model: cropGroupModel, required: true, attributes: [] }
                        ],
                    },

                ],
                where: {
                    ...whereClause,
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${year}'and 
                            b.season = '${season}'
                            and b.crop_code LIKE '${cropType}%'
                            and b.indent_quantity > 0
                        )`)
                    }
                },
                raw: true,
            });

            const liftedData = await db.liftingSeedDetailsModel.findOne({
                attributes: [
                    [sequelize.literal('SUM(COALESCE("no_of_bag",0) * COALESCE("bag_weight",0))'), "lifted_quantity"],
                ],
                where: {
                    ...whereClause,
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                    SELECT variety_code
                    FROM "indent_of_breederseeds" b
                    WHERE b.year = '${year}'and 
                    b.season = '${season}'
                    and b.crop_code LIKE '${cropType}%'
                )`)
                    }
                },
                raw: true,
            });

            const indentData = await db.indentOfBreederseedModel.findOne({
                attributes: [
                    [sequelize.fn('SUM', sequelize.col('indent_quantity')), 'indent_quantity'],
                ],
                include: [
                    { model: varietyModel, required: true, attributes: [] },
                    { model: cropModel, required: true, attributes: [] }
                ],
                where: whereClause,
                having: sequelize.where(
                    sequelize.fn('SUM', sequelize.col('indent_of_breederseeds.indent_quantity')),
                    { [Op.gt]: 0 }
                ),
                raw: true,
            });

            const totalLiftedRaw = Number(liftedData?.lifted_quantity) || 0;
            const totalLifted = cropType && cropType.startsWith("A") ? totalLiftedRaw / 100 : totalLiftedRaw;

            const data = {
                total_target_quantity: Number(targetData?.target_qunatity).toFixed(3) || 0,
                total_produced_quantity: Number(producedData?.produced_quantity).toFixed(3) || 0,
                total_indent_quantity: Number(indentData?.indent_quantity).toFixed(3) || 0,
                total_lifting_quantity: totalLifted.toFixed(3)
            };

            return response(res, status.DATA_AVAILABLE, 200, data);
        } catch (error) {
            console.error(error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error);
        }
    };

    static getTotalLiftingQuantityLokeshBackup = async (year, season, cropTypeFilter) => {



        try {


            //  WHERE conditions
            let whereConditions = [
                `year = ${year}`,
                `season = '${season}'`
            ];

            // Add crop code filter
            if (cropTypeFilter.crop_code && cropTypeFilter.crop_code[Op.like]) {
                const cropPattern = cropTypeFilter.crop_code[Op.like];
                whereConditions.push(`crop_code LIKE '${cropPattern}'`);
            }

            const whereClause = whereConditions.join(' AND ');

            // Calculate lifting_qnt = bag_weight * no_of_bag
            const query = `
        SELECT SUM(bag_weight * no_of_bag) as total_lifting_qnt
        FROM lifting_seed_details 
        WHERE ${whereClause}
      `;



            const [results] = await db.sequelize.query(query);


            return results[0]?.total_lifting_qnt || 0;

        } catch (error) {

            return 0;
        }
    }
    static getTotalLiftingQuantity = async (year, season, cropTypeFilter) => {
        try {
            const whereCondition = {
                year,
                season,
                is_self: 0,
            };

            // Apply crop_code LIKE filter if present
            if (cropTypeFilter?.crop_code?.[Op.like]) {
                whereCondition.crop_code = {
                    [Op.like]: cropTypeFilter.crop_code[Op.like],
                };
            }

            const result = await db.liftingSeedDetailsModel.findOne({
                attributes: [
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal('"bag_weight" * "no_of_bag"')
                        ),
                        'total_lifting_qnt',
                    ],
                ],
                where: whereCondition,
                raw: true,
            });

            return result?.total_lifting_qnt || 0;
        } catch (error) {
            console.error('Error in getTotalLiftingQuantity:', error);
            return 0;
        }
    };

    static getBSPData = async (req, baseConditions) => {
        try {
            const result = await db.bspProforma1sModel.findAll({
                where: {
                    year: baseConditions.year,
                    season: baseConditions.season,
                    ...(baseConditions.crop_code && {
                        crop_code: {
                            [Op.like]: baseConditions.crop_code + '%'
                        }
                    })
                },
                include: [
                    {
                        model: db.bspProforma1BspcsModel,
                        required: false,
                        attributes: []
                    }
                ],
                attributes: [
                    [
                        db.sequelize.fn(
                            'SUM',
                            db.sequelize.col('bsp_proforma_1_bspcs.target_qunatity') // ✅ FIX
                        ),
                        'total_target_quantity'
                    ]
                ],
                raw: true
            });

            return {
                data: result,
                total_target_quantity: Number(result?.[0]?.total_target_quantity || 0)
            };

        } catch (error) {
            console.error('Error in getBSPData:', error);
            return {
                data: [],
                total_target_quantity: 0
            };
        }
    };

    static getBSPDataLokeshBackup = async (req, baseConditions) => {
        try {
            const bspData = await db.bspProforma1BspcsModel.findAll({
                include: [{
                    model: db.bspProforma1sModel,
                    where: {
                        year: baseConditions.year,
                        season: baseConditions.season
                    },
                    attributes: []
                }],
                attributes: [
                    'id',
                    'target_qunatity',
                    'production_type'
                ],
                raw: true
            });

            //  CALCULATE TOTAL TARGET FROM BSP DATA WITH NULL HANDLING
            const totalTargetFromBSP = bspData.reduce((sum, item) => {
                const quantity = parseFloat(item.target_qunatity);
                return sum + (isNaN(quantity) ? 0 : quantity);
            }, 0);



            return {
                data: bspData,
                total_target_quantity: totalTargetFromBSP
            };

        } catch (error) {
            console.log('Error in getBSPData:', error);
            return {
                data: [],
                total_target_quantity: 0
            };
        }
    }



    static getChartData = async (cropWiseData, processingData, bspData, totalProducedQnt = 0, totalLiftingQnt = 0, totalTargetQnt = 0) => {
        try {
            // Calculate actual totals from your data
            const totalTarget = parseFloat(totalTargetQnt) || 0;
            const totalProcessed = parseFloat(totalProducedQnt) || 0;
            const totalLifted = parseFloat(totalLiftingQnt) || 0;

            // Calculate total indent from crop wise data
            const totalIndent = cropWiseData.reduce((sum, item) => {
                return sum + (parseFloat(item.total_quantity) || 0);
            }, 0);
            //  Use fixed percentages
            const breederPercent = 1;
            const foundationPercent = 1;
            const certifiedPercent = 1;


            let breederProduced = 0;
            let foundationProduced = 0;
            let certifiedProduced = 0;

            if (processingData && processingData.length > 0) {
                processingData.forEach(item => {
                    const quantity = parseFloat(item.total_processed_qty) || 0;
                    const seedClass = item.class_of_seed?.toLowerCase();

                    if (seedClass === 'breeder' || seedClass === 'bs') {
                        breederProduced += quantity;
                    } else if (seedClass === 'foundation' || seedClass === 'fs') {
                        foundationProduced += quantity;
                    } else if (seedClass === 'certified' || seedClass === 'cs') {
                        certifiedProduced += quantity;
                    }
                });
            }

            // Use actual data if available, otherwise use percentages
            const useActualData = (breederProduced + foundationProduced + certifiedProduced) > 0;

            const chartData = {
                breederSeeds: {
                    target: useActualData ? Math.round(totalTarget * (breederProduced / totalProcessed)) : Math.round(totalTarget * breederPercent),
                    produced: useActualData ? Math.round(breederProduced) : Math.round(totalProcessed * breederPercent),
                    lifted: useActualData ? Math.round(totalLifted * (breederProduced / totalProcessed)) : Math.round(totalLifted * breederPercent)
                },
                foundationSeeds: {
                    target: useActualData ? Math.round(totalTarget * (foundationProduced / totalProcessed)) : Math.round(totalTarget * foundationPercent),
                    produced: useActualData ? Math.round(foundationProduced) : Math.round(totalProcessed * foundationPercent),
                    lifted: useActualData ? Math.round(totalLifted * (foundationProduced / totalProcessed)) : Math.round(totalLifted * foundationPercent)
                },
                certifiedSeeds: {
                    target: useActualData ? Math.round(totalTarget * (certifiedProduced / totalProcessed)) : Math.round(totalTarget * certifiedPercent),
                    produced: useActualData ? Math.round(certifiedProduced) : Math.round(totalProcessed * certifiedPercent),
                    lifted: useActualData ? Math.round(totalLifted * (certifiedProduced / totalProcessed)) : Math.round(totalLifted * certifiedPercent)
                }
            };
            return chartData;

        } catch (error) {
            console.log('Error in getChartData:', error);
            // percentage based calculation
            const totalTarget = parseFloat(totalTargetQnt) || 0;
            const totalProcessed = parseFloat(totalProducedQnt) || 0;
            const totalLifted = parseFloat(totalLiftingQnt) || 0;

            return {
                breederSeeds: {
                    target: Math.round(totalTarget * 0.3),
                    produced: Math.round(totalProcessed * 0.3),
                    lifted: Math.round(totalLifted * 0.3)
                },
                foundationSeeds: {
                    target: Math.round(totalTarget * 0.4),
                    produced: Math.round(totalProcessed * 0.4),
                    lifted: Math.round(totalLifted * 0.4)
                },
                certifiedSeeds: {
                    target: Math.round(totalTarget * 0.3),
                    produced: Math.round(totalProcessed * 0.3),
                    lifted: Math.round(totalLifted * 0.3)
                }
            };
        }
    }

    static getChartData = async (cropWiseData, processingData, bspData, totalProducedQnt = 0, totalLiftingQnt = 0, totalTargetQnt = 0) => {
        try {
            // Calculate totals from actual data
            const totalTarget = totalTargetQnt;
            const totalProcessed = totalProducedQnt;
            const totalIndent = cropWiseData.reduce((sum, item) => sum + (parseFloat(item.total_quantity) || 0), 0);
            const totalLifted = totalLiftingQnt;



            // Use actual percentages
            const breederPercent = 0.3;
            const foundationPercent = 0.4;
            const certifiedPercent = 0.3;

            return {
                breederSeeds: {
                    target: Math.round(totalTarget * breederPercent),
                    produced: Math.round(totalProcessed * breederPercent),
                    lifted: Math.round(totalLifted * breederPercent)
                },
                foundationSeeds: {
                    target: Math.round(totalTarget * foundationPercent),
                    produced: Math.round(totalProcessed * foundationPercent),
                    lifted: Math.round(totalLifted * foundationPercent)
                },
                certifiedSeeds: {
                    target: Math.round(totalTarget * certifiedPercent),
                    produced: Math.round(totalProcessed * certifiedPercent),
                    lifted: Math.round(totalLifted * certifiedPercent)
                }
            };
        } catch (error) {

            return {
                breederSeeds: { target: 0, produced: 0, lifted: 0 },
                foundationSeeds: { target: 0, produced: 0, lifted: 0 },
                certifiedSeeds: { target: 0, produced: 0, lifted: 0 }
            };
        }
    }
    static getCropWiseBreederData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }


            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string',
                "user_id": 'required|string'
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const {
                year: yearFromRequest,
                season: seasonFromRequest,
                cropType: cropTypeFromRequest,
                user_id: stateUserId
            } = searchData;

            // Year conversion
            const yearNumber = parseInt(yearFromRequest.split('-')[0]);

            // Crop Type filter
            let cropCodeFilter = {};
            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropCodeFilter = { [Op.like]: 'A%' };
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropCodeFilter = { [Op.like]: 'H%' };
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropCodeFilter = { [Op.like]: firstLetter + '%' };
            }


            const cropData = await db.indentOfBreederseedModel.findAll({
                where: {
                    year: yearNumber,
                    season: seasonFromRequest,
                    is_active: 1,
                    crop_code: cropCodeFilter,
                    user_id: stateUserId
                },
                attributes: [
                    'crop_code',
                    'crop_name',
                    [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('variety_code'))), 'total_varieties_count'],
                    [sequelize.fn('SUM', sequelize.col('indent_quantity')), 'total_indent_quantity']
                ],
                group: ['crop_code', 'crop_name'],
                raw: true
            });




            const cropCodes = cropData.map(item => item.crop_code);

            let targetQuantityMap = new Map();
            let producedQuantityMap = new Map();
            let liftingQuantityMap = new Map();
            let allocationMap = new Map();

            if (cropCodes.length > 0) {

                try {
                    const targetData = await db.sequelize.query(`
                    SELECT 
                        bsp1.crop_code,
                        SUM(bsp1_bspc.target_qunatity) as total_target_quantity
                    FROM bsp_proforma_1s bsp1
                    INNER JOIN bsp_proforma_1_bspcs bsp1_bspc ON bsp1.id = bsp1_bspc.bspc_proforma_1_id
                    WHERE bsp1.crop_code IN (:cropCodes)
                    AND bsp1.year = :year
                    AND bsp1.season = :season
                    AND bsp1.user_id = :userId  
                    GROUP BY bsp1.crop_code
                `, {
                        replacements: {
                            cropCodes: cropCodes,
                            year: yearNumber,
                            season: seasonFromRequest,
                            userId: stateUserId
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    targetData.forEach(item => {
                        targetQuantityMap.set(item.crop_code, parseFloat(item.total_target_quantity) || 0);
                    });


                } catch (targetError) {

                }


                try {
                    const producedData = await db.sequelize.query(`
                    SELECT 
                        spr.crop_code,
                        SUM(spr.total_processed_qty) as total_produced_quantity
                    FROM seed_processing_register spr
                    INNER JOIN indent_of_breederseeds iob ON spr.crop_code = iob.crop_code 
                        AND spr.year = iob.year 
                        AND spr.season = iob.season
                    WHERE spr.crop_code IN (:cropCodes)
                    AND spr.year = :year
                    AND spr.season = :season
                    AND iob.user_id = :userId
                    AND spr.is_active = 1
                    GROUP BY spr.crop_code
                `, {
                        replacements: {
                            cropCodes: cropCodes,
                            year: yearNumber,
                            season: seasonFromRequest,
                            userId: stateUserId
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    producedData.forEach(item => {
                        producedQuantityMap.set(item.crop_code, parseFloat(item.total_produced_quantity) || 0);
                    });


                } catch (producedError) {

                }


                try {
                    const liftingData = await db.sequelize.query(`
                    SELECT 
                        lsd.crop_code,
                        SUM(lsd.bag_weight * lsd.no_of_bag) as total_lifting_quantity
                    FROM lifting_seed_details lsd
                    INNER JOIN indent_of_breederseeds iob ON lsd.crop_code = iob.crop_code 
                        AND lsd.year = iob.year 
                        AND lsd.season = iob.season
                    WHERE lsd.crop_code IN (:cropCodes)
                    AND lsd.year = :year
                    AND lsd.season = :season
                    AND iob.user_id = :userId
                    GROUP BY lsd.crop_code
                `, {
                        replacements: {
                            cropCodes: cropCodes,
                            year: yearNumber,
                            season: seasonFromRequest,
                            userId: stateUserId
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    liftingData.forEach(item => {
                        liftingQuantityMap.set(item.crop_code, parseFloat(item.total_lifting_quantity) || 0);
                    });


                } catch (liftingError) {

                }


                try {
                    const allocationData = await db.sequelize.query(`
                    SELECT 
                        ails.crop_code,
                        SUM(ails.quantity) as total_quantity,
                        SUM(COALESCE(ailspc.allocated_quantity, 0)) as total_allocated_quantity,
                        SUM(COALESCE(ailspc.quantity_left_for_allocation, 0)) as total_quantity_left_for_allocation
                    FROM allocation_to_indentor_for_lifting_seeds ails
                    LEFT JOIN allocation_to_indentor_for_lifting_seed_production_cnters ailspc 
                        ON ails.id = ailspc.allocation_to_indentor_for_lifting_seed_id
                    INNER JOIN indent_of_breederseeds iob ON ails.crop_code = iob.crop_code 
                        AND ails.year = iob.year 
                        AND ails.season = iob.season
                    WHERE ails.crop_code IN (:cropCodes)
                    AND ails.year = :year
                    AND ails.season = :season
                    AND iob.user_id = :userId
                    AND ails.is_active = 1
                    GROUP BY ails.crop_code
                `, {
                        replacements: {
                            cropCodes: cropCodes,
                            year: yearNumber,
                            season: seasonFromRequest,
                            userId: stateUserId
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    allocationData.forEach(item => {
                        allocationMap.set(item.crop_code, {
                            total_quantity: parseFloat(item.total_quantity) || 0,
                            total_allocated_quantity: parseFloat(item.total_allocated_quantity) || 0,
                            total_quantity_left_for_allocation: parseFloat(item.total_quantity_left_for_allocation) || 0
                        });
                    });


                } catch (allocationError) {

                }
            }

            const cropWiseData = cropData.map(crop => {
                const cropCode = crop.crop_code;
                const allocationData = allocationMap.get(cropCode) || {
                    total_quantity: 0,
                    total_allocated_quantity: 0,
                    total_quantity_left_for_allocation: 0
                };


                const calculatedValue = allocationData.total_allocated_quantity - allocationData.total_quantity_left_for_allocation;
                let allocationStatus;
                if (calculatedValue < 0) {
                    allocationStatus = `+${Math.abs(calculatedValue)}`;
                } else if (calculatedValue > 0) {
                    allocationStatus = `-${calculatedValue}`;
                } else {
                    allocationStatus = '0';
                }

                return {
                    crop_code: cropCode,
                    crop_name: crop.crop_name || 'N/A',
                    total_varieties_count: parseInt(crop.total_varieties_count) || 0,
                    total_indent_quantity: parseFloat(crop.total_indent_quantity) || 0,
                    total_target_quantity: targetQuantityMap.get(cropCode) || 0,
                    total_produced_quantity: producedQuantityMap.get(cropCode) || 0,
                    total_lifting_quantity: liftingQuantityMap.get(cropCode) || 0,
                    allocation_data: {
                        total_quantity: allocationData.total_quantity,
                        total_allocated_quantity: allocationData.total_allocated_quantity,
                        total_quantity_left_for_allocation: allocationData.total_quantity_left_for_allocation,
                        allocation_status: allocationStatus
                    }
                };
            });


            const grandTotals = {
                total_crops: cropWiseData.length,
                total_varieties: cropWiseData.reduce((sum, crop) => sum + crop.total_varieties_count, 0),
                total_indent_quantity: cropWiseData.reduce((sum, crop) => sum + crop.total_indent_quantity, 0),
                total_target_quantity: cropWiseData.reduce((sum, crop) => sum + crop.total_target_quantity, 0),
                total_produced_quantity: cropWiseData.reduce((sum, crop) => sum + crop.total_produced_quantity, 0),
                total_lifting_quantity: cropWiseData.reduce((sum, crop) => sum + crop.total_lifting_quantity, 0),
                total_allocation_quantity: cropWiseData.reduce((sum, crop) => sum + crop.allocation_data.total_quantity, 0),
                total_allocated_quantity: cropWiseData.reduce((sum, crop) => sum + crop.allocation_data.total_allocated_quantity, 0),
                total_quantity_left_for_allocation: cropWiseData.reduce((sum, crop) => sum + crop.allocation_data.total_quantity_left_for_allocation, 0)
            };


            const finalResponse = {
                crop_wise_data: cropWiseData,
                grand_totals: grandTotals,
                summary: {
                    applied_filters: {
                        year: yearFromRequest,
                        season: seasonFromRequest,
                        cropType: cropTypeFromRequest,
                        user_id: stateUserId,
                        crop_code_filter: cropCodeFilter
                    },
                    production_analysis: {
                        production_vs_target_percentage: grandTotals.total_target_quantity > 0 ?
                            ((grandTotals.total_produced_quantity / grandTotals.total_target_quantity) * 100).toFixed(2) + '%' : 'N/A',
                        lifting_vs_production_percentage: grandTotals.total_produced_quantity > 0 ?
                            ((grandTotals.total_lifting_quantity / grandTotals.total_produced_quantity) * 100).toFixed(2) + '%' : 'N/A'
                    }
                }
            };



            if (finalResponse.crop_wise_data.length > 0) {
                return response(res, status.DATA_AVAILABLE, 200, finalResponse);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {
                    crop_wise_data: [],
                    grand_totals: {
                        total_crops: 0,
                        total_varieties: 0,
                        total_indent_quantity: 0,
                        total_target_quantity: 0,
                        total_produced_quantity: 0,
                        total_lifting_quantity: 0,
                        total_allocation_quantity: 0,
                        total_allocated_quantity: 0,
                        total_quantity_left_for_allocation: 0
                    },
                    summary: {
                        applied_filters: {
                            year: yearFromRequest,
                            season: seasonFromRequest,
                            cropType: cropTypeFromRequest,
                            user_id: stateUserId,
                            crop_code_filter: cropCodeFilter
                        }
                    }
                })
            }
        } catch (error) {

            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message,
                crop_wise_data: [],
                grand_totals: {
                    total_crops: 0,
                    total_varieties: 0,
                    total_indent_quantity: 0,
                    total_target_quantity: 0,
                    total_produced_quantity: 0,
                    total_lifting_quantity: 0
                }
            })
        }
    }

    static getUsersIndentDetails = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string',
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const {
                year: yearFromRequest,
                season: seasonFromRequest,
                cropType: cropTypeFromRequest
            } = searchData;

            // Year conversion
            const yearNumber = parseInt(yearFromRequest.split('-')[0]);

            // Crop Type filter for JOIN condition
            let cropTypeFilter = {};
            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropTypeFilter.crop_code = { [Op.like]: 'A%' };
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropTypeFilter.crop_code = { [Op.like]: 'H%' };
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropTypeFilter.crop_code = { [Op.like]: firstLetter + '%' };
            }

            // Main query - Users with their indent details
            const usersData = await db.userModel.findAll({
                where: {
                    is_active: 1,
                    is_deleted: 0
                },
                include: [{
                    model: db.indentOfBreederseedModel,
                    where: {
                        year: yearNumber,
                        season: seasonFromRequest,
                        is_active: 1,
                        ...cropTypeFilter
                    },
                    attributes: [
                        'id', 'year', 'season', 'crop_code', 'crop_name',
                        'variety_name', 'variety_code', 'indent_quantity', 'unit', 'group_name'
                    ],
                    required: false
                }],
                attributes: [
                    'id', 'name', 'user_type', 'institution_name',
                    'state_code', 'district_code', 'email_id', 'mobile_number'
                ],
                order: [['name', 'ASC']],
                raw: false
            });


            const userIds = usersData.map(user => user.id);


            let allocatedQuantityMap = new Map();
            if (userIds.length > 0) {
                try {
                    const allocatedData = await db.sequelize.query(`
                    SELECT 
                        ails.user_id,
                        SUM(CAST(ailspc.allocated_quantity AS DECIMAL)) as total_allocated_quantity
                    FROM allocation_to_indentor_for_lifting_seeds ails
                    LEFT OUTER JOIN allocation_to_indentor_for_lifting_seed_production_cnters ailspc
                    ON ails.id = ailspc.allocation_to_indentor_for_lifting_seed_id
                    WHERE ails.user_id IN (:userIds)
                    AND ails.year = :year
                    AND ails.season = :season
                    AND ails.is_active = 1
                    AND ailspc.allocated_quantity IS NOT NULL
                    GROUP BY ails.user_id
                `, {
                        replacements: {
                            userIds: userIds,
                            year: yearNumber,
                            season: seasonFromRequest
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    allocatedData.forEach(item => {
                        const allocatedQty = parseFloat(item.total_allocated_quantity) || 0;
                        allocatedQuantityMap.set(item.user_id, allocatedQty);
                    });

                } catch (allocatedError) {
                    console.error('Allocated quantity error:', allocatedError);
                }
            }

            const formattedData = usersData.map(user => {
                const userIndents = user.indent_of_breederseeds || [];
                const allocatedQty = allocatedQuantityMap.get(user.id) || 0;

                return {
                    user_id: user.id,
                    user_name: user.name,
                    user_type: user.user_type,
                    institution_name: user.institution_name,
                    state_code: user.state_code,
                    district_code: user.district_code,
                    email: user.email_id,
                    mobile: user.mobile_number,
                    total_indents: userIndents.length,
                    total_indent_quantity: userIndents.reduce((sum, indent) => sum + (parseFloat(indent.indent_quantity) || 0), 0),
                    total_allocated_quantity: allocatedQty,
                    indent_details: userIndents.map(indent => ({
                        indent_id: indent.id,
                        year: indent.year,
                        season: indent.season,
                        crop_code: indent.crop_code,
                        crop_name: indent.crop_name,
                        variety_name: indent.variety_name,
                        variety_code: indent.variety_code,
                        indent_quantity: indent.indent_quantity,
                        unit: indent.unit,
                        group_name: indent.group_name
                    }))
                };
            });

            const usersWithIndents = formattedData.filter(user => user.total_indents > 0);

            const finalResponse = {
                users_data: usersWithIndents,
                total_users: usersWithIndents.length,
                total_records: usersWithIndents.reduce((sum, user) => sum + user.total_indents, 0),
                total_indent_quantity: usersWithIndents.reduce((sum, user) => sum + user.total_indent_quantity, 0),
                total_allocated_quantity: usersWithIndents.reduce((sum, user) => sum + user.total_allocated_quantity, 0) // Added
            };

            if (finalResponse.users_data.length > 0) {
                return response(res, status.DATA_AVAILABLE, 200, finalResponse);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {
                    users_data: [],
                    total_users: 0,
                    total_records: 0,
                    total_indent_quantity: 0,
                    total_allocated_quantity: 0
                })
            }
        } catch (error) {
            console.error('Error in getUsersIndentDetails:', error);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                users_data: [],
                total_users: 0,
                total_records: 0,
                total_indent_quantity: 0,
                total_allocated_quantity: 0
            })
        }
    }

    static getAllocationLiftingData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string',
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const { year: yearFromRequest, season: seasonFromRequest, cropType: cropTypeFromRequest } = searchData;


            let userFilters = {};
            let cropTypeFilter = {};

            if (req.body.loginedUserid) {


            }

            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropTypeFilter.crop_code = { [Op.like]: 'A%' };
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropTypeFilter.crop_code = { [Op.like]: 'H%' };
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropTypeFilter.crop_code = { [Op.like]: firstLetter + '%' };
            }

            const yearNumber = parseInt(yearFromRequest.split('-')[0]);

            let whereConditions = [
                `a.year = ${yearNumber}`,
                `a.season = '${seasonFromRequest}'`,
                `a.is_active = 1`
            ];


            if (cropTypeFilter.crop_code && cropTypeFilter.crop_code[Op.like]) {
                const cropPattern = cropTypeFilter.crop_code[Op.like];
                whereConditions.push(`a.crop_code LIKE '${cropPattern}'`);
            }

            const whereClause = whereConditions.join(' AND ');


            const query = `
            SELECT 
                a.variety_code AS variety_code, 
                SUM(p.allocated_quantity) AS allocated_quantity 
            FROM allocation_to_indentor_for_lifting_seeds AS a 
            LEFT OUTER JOIN allocation_to_indentor_for_lifting_seed_production_cnters AS p
            ON a.id = p.allocation_to_indentor_for_lifting_seed_id
            WHERE ${whereClause} 
            GROUP BY a.variety_code
        `;



            const [allocationData] = await db.sequelize.query(query);



            const totalLiftingQnt = await this.getTotalLiftingQuantity(yearNumber, seasonFromRequest, cropTypeFilter);



            const formattedData = allocationData.map(item => ({
                variety_code: item.variety_code,
                allocated_quantity: parseFloat(item.allocated_quantity) || 0
            }));

            const totalAllocated = formattedData.reduce((sum, item) => sum + item.allocated_quantity, 0);

            const finalAvailableQuantity = totalAllocated - totalLiftingQnt;

            const finalResponse = {
                allocation_lifting_data: formattedData,
                total_records: formattedData.length,
                total_allocated_quantity: totalAllocated,
                total_lifting_quantity: totalLiftingQnt,
                final_available_quantity: finalAvailableQuantity
            }



            if (finalResponse.allocation_lifting_data.length > 0) {
                return response(res, status.DATA_AVAILABLE, 200, finalResponse);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {
                    allocation_lifting_data: [],
                    total_records: 0,
                    total_allocated_quantity: 0,
                    total_lifting_quantity: 0,
                    final_available_quantity: 0
                })
            }
        } catch (error) {

            return response(res, status.UNEXPECTED_ERROR, 501, {
                allocation_lifting_data: [],
                total_records: 0,
                total_allocated_quantity: 0,
                total_lifting_quantity: 0,
                final_available_quantity: 0
            })
        }
    }

    static getDataVarietyWiseReportOne1 = async (req, res) => {
        try {
            const { search } = req.body;
            const now = new Date();
            let whereClause = {};

            if (search?.group_code) {
                whereClause.crop_code = { [Op.like]: `${search.group_code}%` };
            }
            if (search?.crop_code) {
                whereClause.crop_code = search.crop_code;
            }
            if (search?.search_filter) {
                whereClause.variety_name = { [Op.iLike]: `%${search.search_filter}%` };
            }
            if (search?.year_from || search?.year_to) {
                const fromDate = search.year_from ? new Date(`${search.year_from}-01-01T00:00:00`) : new Date('1900-01-01T00:00:00');
                const toDate = search.year_to ? new Date(`${search.year_to}-12-31T23:59:59`) : now;
                whereClause.not_date = {
                    [Op.between]: [fromDate, toDate]
                };
            }

            // Variety data fetch karein
            const varietyData = await varietyModel.findAll({
                attributes: [
                    'crop_code',
                    'variety_code',
                    'variety_name',
                    ['not_number', 'notification_number'],
                    ['not_date', 'notification_date'],
                    [sequelize.col('m_crop.m_crop_group.group_name'), 'group_name'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                ],
                required: true,
                where: whereClause,
                include: [
                    {
                        model: cropModel,
                        attributes: [],
                        required: true,
                        include: [
                            {
                                model: cropGroupModel,
                                attributes: [],
                                required: true,
                            }
                        ]
                    }
                ],
                raw: true,
            });

            // Seed processing data variety-wise
            const varietyCodes = varietyData.map(item => item.variety_code).filter(code => code !== null);

            let seedProcessingData = [];
            let targetQuantityData = [];
            let liftingQuantityData = [];
            let allocationData = []; // NEW: Allocation data variety-wise

            if (varietyCodes.length > 0) {
                let seedWhereClause = {
                    variety_code: { [Op.in]: varietyCodes }
                };


                if (search?.year_from) {
                    seedWhereClause.year = {
                        ...seedWhereClause.year,
                        [Op.gte]: parseInt(search.year_from)
                    };
                }
                if (search?.year_to) {
                    seedWhereClause.year = {
                        ...seedWhereClause.year,
                        [Op.lte]: parseInt(search.year_to)
                    };
                }

                // Seed processing data
                seedProcessingData = await seedProcessingRegisterModel.findAll({
                    attributes: [
                        'variety_code',
                        [sequelize.fn('SUM', sequelize.col('total_processed_qty')), 'total_produced_quantity'],
                        [sequelize.fn('SUM', sequelize.col('lot_qty')), 'total_lot_quantity']
                    ],
                    where: seedWhereClause,
                    group: ['variety_code'],
                    raw: true,
                });

                // Target quantity data variety-wise
                let targetWhereClause = {
                    variety_code: { [Op.in]: varietyCodes }
                };

                // Year filter for target quantity
                if (search?.year_from) {
                    targetWhereClause.year = {
                        ...targetWhereClause.year,
                        [Op.gte]: parseInt(search.year_from)
                    };
                }
                if (search?.year_to) {
                    targetWhereClause.year = {
                        ...targetWhereClause.year,
                        [Op.lte]: parseInt(search.year_to)
                    };
                }

                // Target quantity data
                targetQuantityData = await db.sequelize.query(`
          SELECT 
            bsp.variety_code,
            SUM(bspc.target_qunatity) as total_target_quantity
          FROM bsp_proforma_1s bsp
          INNER JOIN bsp_proforma_1_bspcs bspc ON bsp.id = bspc.bspc_proforma_1_id
          WHERE bsp.variety_code IN (:varietyCodes)
          ${search?.year_from ? 'AND bsp.year >= :yearFrom' : ''}
          ${search?.year_to ? 'AND bsp.year <= :yearTo' : ''}
          GROUP BY bsp.variety_code
        `, {
                    replacements: {
                        varietyCodes: varietyCodes,
                        yearFrom: search?.year_from ? parseInt(search.year_from) : null,
                        yearTo: search?.year_to ? parseInt(search.year_to) : null
                    },
                    type: db.sequelize.QueryTypes.SELECT
                });

                // Lifting quantity data
                let liftingWhereClause = {
                    variety_code: { [Op.in]: varietyCodes }
                };

                // Year filter for lifting quantity
                if (search?.year_from) {
                    liftingWhereClause.year = {
                        ...liftingWhereClause.year,
                        [Op.gte]: parseInt(search.year_from)
                    };
                }
                if (search?.year_to) {
                    liftingWhereClause.year = {
                        ...liftingWhereClause.year,
                        [Op.lte]: parseInt(search.year_to)
                    };
                }

                // Lifting quantity calculate: bag_weight * no_of_bag
                liftingQuantityData = await liftingSeedDetailsModel.findAll({
                    attributes: [
                        'variety_code',
                        [
                            sequelize.fn('SUM',
                                sequelize.literal('"bag_weight" * "no_of_bag"')
                            ),
                            'total_lifting_quantity'
                        ]
                    ],
                    where: liftingWhereClause,
                    group: ['variety_code'],
                    raw: true,
                });


                let allocationWhereConditions = [];
                let allocationQueryParams = { varietyCodes };

                allocationWhereConditions.push('ails.variety_code IN (:varietyCodes)');

                if (search?.year_from) {
                    allocationWhereConditions.push('ails.year >= :yearFrom');
                    allocationQueryParams.yearFrom = parseInt(search.year_from);
                }
                if (search?.year_to) {
                    allocationWhereConditions.push('ails.year <= :yearTo');
                    allocationQueryParams.yearTo = parseInt(search.year_to);
                }

                const allocationQuery = `
          SELECT 
            ails.variety_code,
            SUM(ails.quantity) as total_quantity,
            SUM(COALESCE(ailspc.allocated_quantity, 0)) as total_allocated_quantity,
            SUM(COALESCE(ailspc.quantity_left_for_allocation, 0)) as total_quantity_left_for_allocation
          FROM allocation_to_indentor_for_lifting_seeds ails
          LEFT JOIN allocation_to_indentor_for_lifting_seed_production_cnters ailspc 
            ON ails.id = ailspc.allocation_to_indentor_for_lifting_seed_id
          WHERE ${allocationWhereConditions.join(' AND ')}
          GROUP BY ails.variety_code
        `;

                allocationData = await db.sequelize.query(allocationQuery, {
                    replacements: allocationQueryParams,
                    type: sequelize.QueryTypes.SELECT
                });

                console.log('Allocation Data Variety-wise:', allocationData);
            }


            const combinedData = varietyData.map(variety => {
                const seedData = seedProcessingData.find(s => s.variety_code === variety.variety_code);
                const targetData = targetQuantityData.find(t => t.variety_code === variety.variety_code);
                const liftingData = liftingQuantityData.find(l => l.variety_code === variety.variety_code);
                const allocationDataItem = allocationData.find(a => a.variety_code === variety.variety_code);


                const totalAllocatedQty = allocationDataItem ? parseFloat(allocationDataItem.total_allocated_quantity || 0) : 0;
                const totalQtyLeftForAllocation = allocationDataItem ? parseFloat(allocationDataItem.total_quantity_left_for_allocation || 0) : 0;


                const calculatedValue = totalAllocatedQty - totalQtyLeftForAllocation;


                let calculatedValueWithSymbol;
                if (calculatedValue < 0) {
                    calculatedValueWithSymbol = `+${Math.abs(calculatedValue)}`;
                } else if (calculatedValue > 0) {
                    calculatedValueWithSymbol = `-${calculatedValue}`;
                } else {
                    calculatedValueWithSymbol = '0';
                }

                return {
                    ...variety,
                    total_produced_quantity: seedData ? parseFloat(seedData.total_produced_quantity || 0) : 0,
                    total_lot_quantity: seedData ? parseFloat(seedData.total_lot_quantity || 0) : 0,
                    total_target_quantity: targetData ? parseFloat(targetData.total_target_quantity || 0) : 0,
                    total_lifting_quantity: liftingData ? parseFloat(liftingData.total_lifting_quantity || 0) : 0,

                    total_quantity: allocationDataItem ? parseFloat(allocationDataItem.total_quantity || 0) : 0,
                    total_allocated_quantity: totalAllocatedQty,
                    total_quantity_left_for_allocation: totalQtyLeftForAllocation,

                    calculated_allocation: calculatedValueWithSymbol
                };
            });


            let total_produced_quantity = 0;
            let total_lot_quantity = 0;
            let total_target_quantity = 0;
            let total_lifting_quantity = 0;
            let total_quantity = 0;
            let total_allocated_quantity = 0;
            let total_quantity_left_for_allocation = 0;
            let total_calculated_allocation = 0;

            combinedData.forEach(item => {
                total_produced_quantity += parseFloat(item.total_produced_quantity || 0);
                total_lot_quantity += parseFloat(item.total_lot_quantity || 0);
                total_target_quantity += parseFloat(item.total_target_quantity || 0);
                total_lifting_quantity += parseFloat(item.total_lifting_quantity || 0);
                total_quantity += parseFloat(item.total_quantity || 0);
                total_allocated_quantity += parseFloat(item.total_allocated_quantity || 0);
                total_quantity_left_for_allocation += parseFloat(item.total_quantity_left_for_allocation || 0);


                const calculatedValue = item.total_allocated_quantity - item.total_quantity_left_for_allocation;
                total_calculated_allocation += calculatedValue;
            });


            let totalCalculatedAllocationWithSymbol;
            if (total_calculated_allocation < 0) {
                totalCalculatedAllocationWithSymbol = `+${Math.abs(total_calculated_allocation)}`;
            } else if (total_calculated_allocation > 0) {
                totalCalculatedAllocationWithSymbol = `-${total_calculated_allocation}`;
            } else {
                totalCalculatedAllocationWithSymbol = '0';
            }

            const responseData = {
                total_varieties: combinedData.length,
                total_produced_quantity,
                total_lot_quantity,
                total_target_quantity,
                total_lifting_quantity,
                total_quantity,
                total_allocated_quantity,
                total_quantity_left_for_allocation,
                total_calculated_allocation: totalCalculatedAllocationWithSymbol, // NEW
                data: combinedData,
            };

            response(res, status.DATA_AVAILABLE, 200, responseData);
        } catch (error) {
            console.error('Error in getDataVarietyWiseReportOne:', error);
            response(res, status.DATA_NOT_AVAILABLE, 500);
        }
    };



    static getReportYears = async (req, res) => {
        try {


            const yearsData = await db.indentOfBreederseedModel.findAll({
                where: {
                    is_active: 1

                },
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('year')), 'year']
                ],
                order: [['year', 'DESC']],
                raw: true
            });


            const formattedYears = yearsData
                .filter(item => item.year && !isNaN(item.year))
                .map(item => {
                    const year = parseInt(item.year);
                    return `${year}-${(year + 1).toString().slice(-2)}`;
                });



            if (formattedYears && formattedYears.length) {
                return response(res, status.DATA_AVAILABLE, 200, formattedYears);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, [])
            }
        } catch (error) {

            return response(res, status.UNEXPECTED_ERROR, 501, [])
        }
    }

    static getReportSeasons = async (req, res) => {
        try {
            let rules = {
                "year": 'required|string'
            };

            let validation = new Validator(req.body.search, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const year = req.body.search.year;
            const yearNumber = parseInt(year.split('-')[0]);

            const seasonsData = await db.indentOfBreederseedModel.findAll({
                where: {
                    year: yearNumber,
                    is_active: 1
                },
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('season')), 'season']
                ],
                raw: true,
                order: [['season', 'ASC']],
            });

            const seasons = seasonsData
                .map(item => item.season)
                .filter(season => season && season.trim() !== '');

            if (seasons && seasons.length) {
                return response(res, status.DATA_AVAILABLE, 200, seasons);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, [])
            }
        } catch (error) {

            return response(res, status.UNEXPECTED_ERROR, 501, [])
        }
    }

    static getReportCrops = async (req, res) => {
        try {
            let rules = {
                "year": 'required|string',
                "season": 'required|string'
            };

            let validation = new Validator(req.body.search, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const { year, season } = req.body.search;
            const yearNumber = parseInt(year.split('-')[0]);

            const cropsData = await db.indentOfBreederseedModel.findAll({
                where: {
                    year: yearNumber,
                    season: season,
                    is_active: 1

                },
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('crop_type')), 'crop_type']
                ],
                raw: true
            });

            const cropTypes = cropsData
                .map(item => item.crop_type)
                .filter(cropType => cropType && cropType.trim() !== '');

            if (cropTypes && cropTypes.length) {
                return response(res, status.DATA_AVAILABLE, 200, cropTypes);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, [])
            }
        } catch (error) {

            return response(res, status.UNEXPECTED_ERROR, 501, [])
        }
    }
    static getDataCropWiseReportOne1 = async (req, res) => {
        try {
            const { search } = req.body;
            const now = new Date();
            let whereClause = {};

            if (!search?.group_code) {
                return response(res, 'Group code is required', 400, null);
            }
            if (search?.search_filter) {
                whereClause.crop_name = { [Op.iLike]: `%${search.search_filter}%` };
            }
            if (search?.year_from || search?.year_to) {
                const fromDate = search.year_from ? new Date(`${search.year_from}-01-01T00:00:00`) : new Date('1900-01-01T00:00:00');
                const toDate = search.year_to ? new Date(`${search.year_to}-12-31T23:59:59`) : now;
                whereClause['$m_crop_varieties.not_date$'] = { [Op.between]: [fromDate, toDate] };
            }
            whereClause.group_code = search.group_code;

            const cropData = await cropModel.findAll({
                attributes: [
                    'crop_code',
                    'crop_name',
                    [sequelize.fn('MIN', sequelize.col('m_crop_group.group_name')), 'group_name'],
                    [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('m_crop_varieties.id'))), 'total_variety_count'],
                ],
                include: [
                    {
                        model: varietyModel,
                        attributes: [],
                        required: false,
                    },
                    {
                        model: cropGroupModel,
                        attributes: [],
                        required: true,
                    }
                ],
                where: whereClause,
                group: ['m_crop.crop_code', 'm_crop.crop_name'],
                raw: true,
            });

            // Seed processing data
            const cropCodes = cropData.map(item => item.crop_code).filter(code => code !== null);

            let seedProcessingData = [];
            let targetQuantityData = [];
            let liftingQuantityData = [];
            let allocationData = [];

            if (cropCodes.length > 0) {
                let seedWhereClause = {
                    crop_code: { [Op.in]: cropCodes }
                };

                if (search?.year_from) {
                    seedWhereClause.year = {
                        ...seedWhereClause.year,
                        [Op.gte]: parseInt(search.year_from)
                    };
                }
                if (search?.year_to) {
                    seedWhereClause.year = {
                        ...seedWhereClause.year,
                        [Op.lte]: parseInt(search.year_to)
                    };
                }

                // Seed processing data
                seedProcessingData = await seedProcessingRegisterModel.findAll({
                    attributes: [
                        'crop_code',
                        [sequelize.fn('SUM', sequelize.col('total_processed_qty')), 'total_produced_quantity'],
                        [sequelize.fn('SUM', sequelize.col('lot_qty')), 'total_lot_quantity']
                    ],
                    where: seedWhereClause,
                    group: ['crop_code'],
                    raw: true,
                });

                // Target quantity data
                let targetWhereClause = {
                    crop_code: { [Op.in]: cropCodes }
                };

                if (search?.year_from) {
                    targetWhereClause.year = {
                        ...targetWhereClause.year,
                        [Op.gte]: parseInt(search.year_from)
                    };
                }
                if (search?.year_to) {
                    targetWhereClause.year = {
                        ...targetWhereClause.year,
                        [Op.lte]: parseInt(search.year_to)
                    };
                }

                // Target quantity
                targetQuantityData = await bspProformaOneModel.findAll({
                    attributes: [
                        'crop_code',
                        [sequelize.fn('SUM', sequelize.col('bsp_proforma_1_bspc.target_qunatity')), 'total_target_quantity']
                    ],
                    include: [
                        {
                            model: bspProformaOneBspcModel,
                            attributes: [],
                            required: true
                        }
                    ],
                    where: targetWhereClause,
                    group: ['bsp_proforma_1s.crop_code'],
                    raw: true,
                });

                // Lifting quantity data
                let liftingWhereClause = {
                    crop_code: { [Op.in]: cropCodes }
                };

                if (search?.year_from) {
                    liftingWhereClause.year = {
                        ...liftingWhereClause.year,
                        [Op.gte]: parseInt(search.year_from)
                    };
                }
                if (search?.year_to) {
                    liftingWhereClause.year = {
                        ...liftingWhereClause.year,
                        [Op.lte]: parseInt(search.year_to)
                    };
                }

                // Lifting quantity calculate : bag_weight * no_of_bag
                liftingQuantityData = await liftingSeedDetailsModel.findAll({
                    attributes: [
                        'crop_code',
                        [
                            sequelize.fn('SUM',
                                sequelize.literal('"bag_weight" * "no_of_bag"')
                            ),
                            'total_lifting_quantity'
                        ]
                    ],
                    where: liftingWhereClause,
                    group: ['crop_code'],
                    raw: true,
                });

                // Use raw query for allocation data
                let allocationWhereConditions = [];
                let allocationQueryParams = { cropCodes };

                allocationWhereConditions.push('ails.crop_code IN (:cropCodes)');

                if (search?.year_from) {
                    allocationWhereConditions.push('ails.year >= :yearFrom');
                    allocationQueryParams.yearFrom = parseInt(search.year_from);
                }
                if (search?.year_to) {
                    allocationWhereConditions.push('ails.year <= :yearTo');
                    allocationQueryParams.yearTo = parseInt(search.year_to);
                }

                const allocationQuery = `
          SELECT 
            ails.crop_code,
            SUM(ails.quantity) as total_quantity,
            SUM(COALESCE(ailspc.allocated_quantity, 0)) as total_allocated_quantity,
            SUM(COALESCE(ailspc.quantity_left_for_allocation, 0)) as total_quantity_left_for_allocation
          FROM allocation_to_indentor_for_lifting_seeds ails
          LEFT JOIN allocation_to_indentor_for_lifting_seed_production_cnters ailspc 
            ON ails.id = ailspc.allocation_to_indentor_for_lifting_seed_id
          WHERE ${allocationWhereConditions.join(' AND ')}
          GROUP BY ails.crop_code
        `;

                allocationData = await db.sequelize.query(allocationQuery, {
                    replacements: allocationQueryParams,
                    type: sequelize.QueryTypes.SELECT
                });

                console.log('Allocation Data:', allocationData);
            }

            // Data combine
            const combinedData = cropData.map(crop => {
                const seedData = seedProcessingData.find(s => s.crop_code === crop.crop_code);
                const targetData = targetQuantityData.find(t => t.crop_code === crop.crop_code);
                const liftingData = liftingQuantityData.find(l => l.crop_code === crop.crop_code);
                const allocationDataItem = allocationData.find(a => a.crop_code === crop.crop_code);

                // Calculation with + or - symbol
                const totalAllocatedQty = allocationDataItem ? parseFloat(allocationDataItem.total_allocated_quantity || 0) : 0;
                const totalQtyLeftForAllocation = allocationDataItem ? parseFloat(allocationDataItem.total_quantity_left_for_allocation || 0) : 0;

                // Calculation: total_allocated_quantity - total_quantity_left_for_allocation
                const calculatedValue = totalAllocatedQty - totalQtyLeftForAllocation;

                // Condition: + ya - symbol lagaye
                let calculatedValueWithSymbol;
                if (calculatedValue < 0) {
                    calculatedValueWithSymbol = `+${Math.abs(calculatedValue)}`;
                } else if (calculatedValue > 0) {
                    calculatedValueWithSymbol = `-${calculatedValue}`;
                } else {
                    calculatedValueWithSymbol = '0';
                }

                return {
                    ...crop,
                    total_produced_quantity: seedData ? parseFloat(seedData.total_produced_quantity || 0) : 0,
                    total_lot_quantity: seedData ? parseFloat(seedData.total_lot_quantity || 0) : 0,
                    total_target_quantity: targetData ? parseFloat(targetData.total_target_quantity || 0) : 0,
                    total_lifting_quantity: liftingData ? parseFloat(liftingData.total_lifting_quantity || 0) : 0,
                    // Allocation fields
                    total_quantity: allocationDataItem ? parseFloat(allocationDataItem.total_quantity || 0) : 0,
                    total_allocated_quantity: totalAllocatedQty,
                    total_quantity_left_for_allocation: totalQtyLeftForAllocation,
                    // NEW: Calculated field with + or - symbol
                    calculated_allocation: calculatedValueWithSymbol
                };
            });

            // Grand totals
            let total_variety_count = 0;
            let total_produced_quantity = 0;
            let total_lot_quantity = 0;
            let total_target_quantity = 0;
            let total_lifting_quantity = 0;
            let total_quantity = 0;
            let total_allocated_quantity = 0;
            let total_quantity_left_for_allocation = 0;
            let total_calculated_allocation = 0;

            combinedData.forEach(item => {
                total_variety_count += parseInt(item.total_variety_count || 0);
                total_produced_quantity += parseFloat(item.total_produced_quantity || 0);
                total_lot_quantity += parseFloat(item.total_lot_quantity || 0);
                total_target_quantity += parseFloat(item.total_target_quantity || 0);
                total_lifting_quantity += parseFloat(item.total_lifting_quantity || 0);
                total_quantity += parseFloat(item.total_quantity || 0);
                total_allocated_quantity += parseFloat(item.total_allocated_quantity || 0);
                total_quantity_left_for_allocation += parseFloat(item.total_quantity_left_for_allocation || 0);

                const calculatedValue = item.total_allocated_quantity - item.total_quantity_left_for_allocation;
                total_calculated_allocation += calculatedValue;
            });

            let totalCalculatedAllocationWithSymbol;
            if (total_calculated_allocation < 0) {
                totalCalculatedAllocationWithSymbol = `+${Math.abs(total_calculated_allocation)}`;
            } else if (total_calculated_allocation > 0) {
                totalCalculatedAllocationWithSymbol = `-${total_calculated_allocation}`;
            } else {
                totalCalculatedAllocationWithSymbol = '0';
            }

            const responseData = {
                total_variety_count,
                total_produced_quantity,
                total_lot_quantity,
                total_target_quantity,
                total_lifting_quantity,
                total_quantity,
                total_allocated_quantity,
                total_quantity_left_for_allocation,
                total_calculated_allocation: totalCalculatedAllocationWithSymbol, // NEW
                data: combinedData,
            };

            response(res, status.DATA_AVAILABLE, 200, responseData);
        } catch (error) {
            console.error('Error in getDataGroupCodeWise:', error);
            response(res, status.DATA_NOT_AVAILABLE, 500);
        }
    };


    static getCropWiseReportCompleteDatabackup = async (req, res) => {
        try {
            const { search } = req.body;
            const { year, season, crop_type } = search || {};

            const normalizedCropType = crop_type ? crop_type.toLowerCase() : '';

            let cropGroupLike = null;
            if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
                cropGroupLike = 'A04%';
            }
            if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
                cropGroupLike = 'A03%';
            }

            let yearNumber = null;
            if (year) {
                yearNumber = parseInt(year.split('-')[0]);
            }

            let groupCodePattern = '';
            if (normalizedCropType === 'agriculture') {
                groupCodePattern = 'A%';
            } else if (normalizedCropType === 'horticulture') {
                groupCodePattern = 'H%';
            }

            let cropCodeFilter = '';
            if (normalizedCropType === 'agriculture') {
                cropCodeFilter = `AND bsp1.crop_code LIKE 'A%'`;
            } else if (normalizedCropType === 'horticulture') {
                cropCodeFilter = `AND bsp1.crop_code LIKE 'H%'`;
            }

            let yearFilter = '';
            let seasonFilter = '';

            if (yearNumber) {
                yearFilter = `AND bsp1.year = ${yearNumber}`;
            }

            if (season) {
                seasonFilter = `AND bsp1.season = '${season}'`;
            }

            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")

            const targetQuery = `
      SELECT 
        bsp1.crop_code,
        SUM(bsp1_bspc.target_qunatity) as total_target_quantity
      FROM bsp_proforma_1s bsp1
      INNER JOIN bsp_proforma_1_bspcs bsp1_bspc ON bsp1.id = bsp1_bspc.bspc_proforma_1_id
      WHERE 1=1 
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
      GROUP BY bsp1.crop_code
    `;
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")
            console.log("----********************************* ")

            const producedQuery = `
      SELECT 
        spr.crop_code,
        spr.lot_no,
        SUM(spr.total_processed_qty) as total_produced_quantity
      FROM seed_processing_register spr
      INNER JOIN stl_report_status stl ON spr.lot_no = stl.lot_no
      WHERE spr.is_active = 1
        AND stl.status = 'success'
        ${yearNumber ? `AND spr.year = ${yearNumber}` : ''}
        ${season ? `AND spr.season = '${season}'` : ''}
        ${normalizedCropType === 'agriculture' ? `AND spr.crop_code LIKE 'A%'` : ''}
        ${normalizedCropType === 'horticulture' ? `AND spr.crop_code LIKE 'H%'` : ''}
      GROUP BY spr.crop_code, spr.lot_no
    `;

            const liftingQuery = `
      SELECT 
        crop_code,
        SUM(bag_weight * no_of_bag) as total_lifting_quantity
      FROM lifting_seed_details 
      WHERE 1=1
        ${yearNumber ? `AND year = ${yearNumber}` : ''}
        ${season ? `AND season = '${season}'` : ''}
        ${normalizedCropType === 'agriculture' ? `AND crop_code LIKE 'A%'` : ''}
        ${normalizedCropType === 'horticulture' ? `AND crop_code LIKE 'H%'` : ''}
      GROUP BY crop_code
    `;

            const allocationQuery = `
      SELECT 
        ails.crop_code,
        SUM(ails.quantity) as total_quantity,
        SUM(COALESCE(ailspc.allocated_quantity, 0)) as total_allocated_quantity,
        SUM(COALESCE(ailspc.quantity_left_for_allocation, 0)) as total_quantity_left_for_allocation
      FROM allocation_to_indentor_for_lifting_seeds ails
      LEFT JOIN allocation_to_indentor_for_lifting_seed_production_cnters ailspc 
        ON ails.id = ailspc.allocation_to_indentor_for_lifting_seed_id
      WHERE 1=1
        ${yearNumber ? `AND ails.year = ${yearNumber}` : ''}
        ${season ? `AND ails.season = '${season}'` : ''}
        ${normalizedCropType === 'agriculture' ? `AND ails.crop_code LIKE 'A%'` : ''}
        ${normalizedCropType === 'horticulture' ? `AND ails.crop_code LIKE 'H%'` : ''}
      GROUP BY ails.crop_code
    `;

            const varietyAllocationQuery = `
      SELECT 
        ails.crop_code,
        ails.variety_code,
        SUM(COALESCE(ailspc.allocated_quantity, 0)) as allocated_quantity
      FROM allocation_to_indentor_for_lifting_seeds ails
      LEFT JOIN allocation_to_indentor_for_lifting_seed_production_cnters ailspc 
        ON ails.id = ailspc.allocation_to_indentor_for_lifting_seed_id
      WHERE 1=1
        ${yearNumber ? `AND ails.year = ${yearNumber}` : ''}
        ${season ? `AND ails.season = '${season}'` : ''}
        ${normalizedCropType === 'agriculture' ? `AND ails.crop_code LIKE 'A%'` : ''}
        ${normalizedCropType === 'horticulture' ? `AND ails.crop_code LIKE 'H%'` : ''}
      GROUP BY ails.crop_code, ails.variety_code
    `;

            const [targetData, producedData, liftingData, allocationData, varietyAllocationData] = await Promise.all([
                db.sequelize.query(targetQuery, { type: sequelize.QueryTypes.SELECT }),
                db.sequelize.query(producedQuery, { type: sequelize.QueryTypes.SELECT }),
                db.sequelize.query(liftingQuery, { type: sequelize.QueryTypes.SELECT }),
                db.sequelize.query(allocationQuery, { type: sequelize.QueryTypes.SELECT }),
                db.sequelize.query(varietyAllocationQuery, { type: sequelize.QueryTypes.SELECT })
            ]);

            let groupQuery = `
      SELECT 
        mcg.group_code,
        mcg.group_name,
        COUNT(DISTINCT mc.id) as total_crop_count,
        COUNT(DISTINCT mcv.id) as total_variety_count
      FROM m_crop_groups mcg
      LEFT JOIN m_crops mc ON mcg.group_code = mc.group_code AND mc.is_active = 1
      LEFT JOIN m_crop_varieties mcv ON mc.crop_code = mcv.crop_code AND mcv.is_active = 1
      WHERE mcg.is_active = 1
    `;

            if (groupCodePattern) {
                groupQuery += ` AND mcg.group_code LIKE '${groupCodePattern}'`;
            }

            if (cropGroupLike) {
                groupQuery += ` AND mc.crop_code LIKE '${cropGroupLike}'`;
            }

            groupQuery += ` GROUP BY mcg.group_code, mcg.group_name ORDER BY mcg.group_name`;

            const groupData = await db.sequelize.query(groupQuery, {
                type: sequelize.QueryTypes.SELECT
            });

            const allCropsQuery = `
      SELECT mc.group_code, mc.crop_code 
      FROM m_crops mc
      WHERE mc.is_active = 1
      ${groupCodePattern ? `AND mc.group_code LIKE '${groupCodePattern}'` : ''}
      ${cropGroupLike ? `AND mc.crop_code LIKE '${cropGroupLike}'` : ''}
    `;

            const allCrops = await db.sequelize.query(allCropsQuery, {
                type: sequelize.QueryTypes.SELECT
            });

            const allVarietiesQuery = `
      SELECT mc.group_code, mcv.id 
      FROM m_crop_varieties mcv
      JOIN m_crops mc ON mcv.crop_code = mc.crop_code
      WHERE mcv.is_active = 1
      ${groupCodePattern ? `AND mc.group_code LIKE '${groupCodePattern}'` : ''}
      ${cropGroupLike ? `AND mc.crop_code LIKE '${cropGroupLike}'` : ''}
    `;

            const allVarieties = await db.sequelize.query(allVarietiesQuery, {
                type: sequelize.QueryTypes.SELECT
            });

            let grandTotalTargetQty = 0;
            let grandTotalProducedQty = 0;
            let grandTotalLiftingQty = 0;
            let grandTotalQuantity = 0;
            let grandTotalAllocatedQty = 0;
            let grandTotalQtyLeftForAllocation = 0;
            let grandTotalCalculatedAllocation = 0;
            let grandTotalCropCount = 0;
            let grandTotalVarietyCount = 0;

            const groupDataWithQuantities = groupData.map((group) => {
                const groupCrops = allCrops.filter(crop => crop.group_code === group.group_code);

                let groupTargetQty = 0;
                let groupProducedQty = 0;
                let groupLiftingQty = 0;
                let groupQuantity = 0;
                let groupAllocatedQty = 0;
                let groupQtyLeftForAllocation = 0;
                let lotDetails = [];

                groupCrops.forEach(crop => {
                    const targetInfo = targetData.find(t => t.crop_code === crop.crop_code);
                    if (targetInfo && targetInfo.total_target_quantity) {
                        groupTargetQty += parseFloat(targetInfo.total_target_quantity);
                    }

                    const producedInfos = producedData.filter(p => p.crop_code === crop.crop_code);
                    producedInfos.forEach(producedInfo => {
                        if (producedInfo && producedInfo.total_produced_quantity) {
                            const qty = parseFloat(producedInfo.total_produced_quantity);
                            groupProducedQty += qty;

                            lotDetails.push({
                                crop_code: crop.crop_code,
                                lot_no: producedInfo.lot_no,
                                produced_quantity: qty
                            });
                        }
                    });

                    const liftingInfo = liftingData.find(l => l.crop_code === crop.crop_code);
                    if (liftingInfo && liftingInfo.total_lifting_quantity) {
                        groupLiftingQty += parseFloat(liftingInfo.total_lifting_quantity);
                    }

                    const allocationInfo = allocationData.find(a => a.crop_code === crop.crop_code);
                    if (allocationInfo) {
                        groupQuantity += parseFloat(allocationInfo.total_quantity || 0);
                        groupAllocatedQty += parseFloat(allocationInfo.total_allocated_quantity || 0);
                        groupQtyLeftForAllocation += parseFloat(allocationInfo.total_quantity_left_for_allocation || 0);
                    }
                });

                const calculatedValue = groupAllocatedQty - groupQtyLeftForAllocation;

                let calculatedValueWithSymbol;
                if (calculatedValue < 0) {
                    calculatedValueWithSymbol = `+${Math.abs(calculatedValue)}`;
                } else if (calculatedValue > 0) {
                    calculatedValueWithSymbol = `-${calculatedValue}`;
                } else {
                    calculatedValueWithSymbol = '0';
                }

                grandTotalTargetQty += groupTargetQty;
                grandTotalProducedQty += groupProducedQty;
                grandTotalLiftingQty += groupLiftingQty;
                grandTotalQuantity += groupQuantity;
                grandTotalAllocatedQty += groupAllocatedQty;
                grandTotalQtyLeftForAllocation += groupQtyLeftForAllocation;
                grandTotalCalculatedAllocation += calculatedValue;
                grandTotalCropCount += parseInt(group.total_crop_count || 0);
                grandTotalVarietyCount += parseInt(group.total_variety_count || 0);

                return {
                    group_code: group.group_code,
                    group_name: group.group_name,
                    total_crop_count: group.total_crop_count,
                    total_variety_count: group.total_variety_count,
                    total_target_quantity: groupTargetQty,
                    total_produced_quantity: groupProducedQty,
                    total_lifting_quantity: groupLiftingQty,
                    total_quantity: groupQuantity,
                    total_allocated_quantity: groupAllocatedQty,
                    total_quantity_left_for_allocation: groupQtyLeftForAllocation,
                    calculated_allocation: calculatedValueWithSymbol,
                    lot_details: lotDetails
                };
            });

            let grandTotalCalculatedAllocationWithSymbol;
            if (grandTotalCalculatedAllocation < 0) {
                grandTotalCalculatedAllocationWithSymbol = `+${Math.abs(grandTotalCalculatedAllocation)}`;
            } else if (grandTotalCalculatedAllocation > 0) {
                grandTotalCalculatedAllocationWithSymbol = `-${grandTotalCalculatedAllocation}`;
            } else {
                grandTotalCalculatedAllocationWithSymbol = '0';
            }

            const responseData = {
                total_crop_count: grandTotalCropCount,
                total_variety_count: grandTotalVarietyCount,
                total_target_quantity: grandTotalTargetQty,
                total_produced_quantity: grandTotalProducedQty,
                total_lifting_quantity: grandTotalLiftingQty,
                total_quantity: grandTotalQuantity,
                total_allocated_quantity: grandTotalAllocatedQty,
                total_quantity_left_for_allocation: grandTotalQtyLeftForAllocation,
                total_calculated_allocation: grandTotalCalculatedAllocationWithSymbol,
                data: groupDataWithQuantities,
                applied_filters: {
                    year: year || 'All',
                    season: season || 'All',
                    crop_type: crop_type || 'All',
                    normalized_crop_type: normalizedCropType || 'All'
                },
                base_allocation_data: varietyAllocationData,
                debug_info: {
                    target_records: targetData.length,
                    produced_records: producedData.length,
                    lifting_records: liftingData.length,
                    allocation_records: allocationData.length,
                    variety_allocation_records: varietyAllocationData.length,
                    group_records: groupData.length,
                    all_crops_records: allCrops.length,
                    all_varieties_records: allVarieties.length,
                    filters_applied: {
                        year: !!year,
                        season: !!season,
                        crop_type: !!crop_type,
                        group_code_pattern: groupCodePattern,
                        crop_group_like: cropGroupLike
                    }
                }
            };

            response(res, status.DATA_AVAILABLE, 200, responseData);

        } catch (error) {
            response(res, status.DATA_NOT_AVAILABLE, 500);
        }
    };
    static getDataGroupCodeWiseReportOne1 = async (req, res) => {
        try {
            const { search } = req.body;
            const { year, season, crop_type } = search || {};

            let cropGroupLike = null;
            if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
                cropGroupLike = 'A04%';
            }
            if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
                cropGroupLike = 'A03%';
            }

            let yearNumber = null;
            if (year) {
                yearNumber = parseInt(year.split('-')[0]);
            }

            let cropCodeFilter = '';
            if (crop_type === 'agriculture') {
                cropCodeFilter = `AND bsp1.crop_code LIKE 'A%'`;
            } else if (crop_type === 'horticulture') {
                cropCodeFilter = `AND bsp1.crop_code LIKE 'H%'`;
            }

            let yearFilter = '';
            let seasonFilter = '';

            if (yearNumber) {
                yearFilter = `AND bsp1.year = ${yearNumber}`;
            }

            if (season) {
                seasonFilter = `AND bsp1.season = '${season}'`;
            }

            const targetQuery = `
      SELECT 
        bsp1.crop_code,
        SUM(bsp1_bspc.target_qunatity) as total_target_quantity
      FROM bsp_proforma_1s bsp1
      INNER JOIN bsp_proforma_1_bspcs bsp1_bspc ON bsp1.id = bsp1_bspc.bspc_proforma_1_id
      WHERE 1=1 
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
      GROUP BY bsp1.crop_code
    `;


            const producedQuery = `
      SELECT 
        crop_code,
        SUM(total_processed_qty) as total_produced_quantity
      FROM seed_processing_register 
      WHERE is_active = 1
        ${yearNumber ? `AND year = ${yearNumber}` : ''}
        ${season ? `AND season = '${season}'` : ''}
        ${crop_type === 'agriculture' ? `AND crop_code LIKE 'A%'` : ''}
        ${crop_type === 'horticulture' ? `AND crop_code LIKE 'H%'` : ''}
      GROUP BY crop_code
    `;
            const liftingQuery = `
      SELECT 
        crop_code,
        SUM(bag_weight * no_of_bag) as total_lifting_quantity
      FROM lifting_seed_details 
      WHERE 1=1
        ${yearNumber ? `AND year = ${yearNumber}` : ''}
        ${season ? `AND season = '${season}'` : ''}
        ${crop_type === 'agriculture' ? `AND crop_code LIKE 'A%'` : ''}
        ${crop_type === 'horticulture' ? `AND crop_code LIKE 'H%'` : ''}
      GROUP BY crop_code
    `;


            const allocationQuery = `
      SELECT 
        ails.crop_code,
        SUM(ails.quantity) as total_quantity,
        SUM(COALESCE(ailspc.allocated_quantity, 0)) as total_allocated_quantity,
        SUM(COALESCE(ailspc.quantity_left_for_allocation, 0)) as total_quantity_left_for_allocation
      FROM allocation_to_indentor_for_lifting_seeds ails
      LEFT JOIN allocation_to_indentor_for_lifting_seed_production_cnters ailspc 
        ON ails.id = ailspc.allocation_to_indentor_for_lifting_seed_id
      WHERE 1=1
        ${yearNumber ? `AND ails.year = ${yearNumber}` : ''}
        ${season ? `AND ails.season = '${season}'` : ''}
        ${crop_type === 'agriculture' ? `AND ails.crop_code LIKE 'A%'` : ''}
        ${crop_type === 'horticulture' ? `AND ails.crop_code LIKE 'H%'` : ''}
      GROUP BY ails.crop_code
    `;

            const varietyAllocationQuery = `
      SELECT 
        ails.crop_code,
        ails.variety_code,
        SUM(COALESCE(ailspc.allocated_quantity, 0)) as allocated_quantity
      FROM allocation_to_indentor_for_lifting_seeds ails
      LEFT JOIN allocation_to_indentor_for_lifting_seed_production_cnters ailspc 
        ON ails.id = ailspc.allocation_to_indentor_for_lifting_seed_id
      WHERE 1=1
        ${yearNumber ? `AND ails.year = ${yearNumber}` : ''}
        ${season ? `AND ails.season = '${season}'` : ''}
        ${crop_type === 'agriculture' ? `AND ails.crop_code LIKE 'A%'` : ''}
        ${crop_type === 'horticulture' ? `AND ails.crop_code LIKE 'H%'` : ''}
      GROUP BY ails.crop_code, ails.variety_code
    `;

            const [targetData, producedData, liftingData, allocationData, varietyAllocationData] = await Promise.all([
                db.sequelize.query(targetQuery, { type: sequelize.QueryTypes.SELECT }),
                db.sequelize.query(producedQuery, { type: sequelize.QueryTypes.SELECT }),
                db.sequelize.query(liftingQuery, { type: sequelize.QueryTypes.SELECT }),
                db.sequelize.query(allocationQuery, { type: sequelize.QueryTypes.SELECT }),
                db.sequelize.query(varietyAllocationQuery, { type: sequelize.QueryTypes.SELECT })
            ]);

            let groupQuery = `
      SELECT 
        mcg.group_code,
        mcg.group_name,
        COUNT(DISTINCT mc.id) as total_crop_count,
        COUNT(DISTINCT mcv.id) as total_variety_count
      FROM m_crop_groups mcg
      LEFT JOIN m_crops mc ON mcg.group_code = mc.group_code
      LEFT JOIN m_crop_varieties mcv ON mc.crop_code = mcv.crop_code
      WHERE 1=1
    `;

            if (crop_type === 'agriculture') {
                groupQuery += ` AND mc.crop_code LIKE 'A%'`;
            } else if (crop_type === 'horticulture') {
                groupQuery += ` AND mc.crop_code LIKE 'H%'`;
            }

            if (cropGroupLike) {
                groupQuery += ` AND mcv.crop_code LIKE '${cropGroupLike}'`;
            }

            groupQuery += ` GROUP BY mcg.group_code, mcg.group_name ORDER BY mcg.group_name`;

            const groupData = await db.sequelize.query(groupQuery, {
                type: sequelize.QueryTypes.SELECT
            });


            const allCropsQuery = `
      SELECT group_code, crop_code 
      FROM m_crops 
      WHERE is_active = 1
      ${crop_type === 'agriculture' ? `AND crop_code LIKE 'A%'` : ''}
      ${crop_type === 'horticulture' ? `AND crop_code LIKE 'H%'` : ''}
    `;
            const allCrops = await db.sequelize.query(allCropsQuery, {
                type: sequelize.QueryTypes.SELECT
            });

            const allVarietiesQuery = `
      SELECT mc.group_code, mcv.id 
      FROM m_crop_varieties mcv
      JOIN m_crops mc ON mcv.crop_code = mc.crop_code
      WHERE mcv.is_active = 1
      ${crop_type === 'agriculture' ? `AND mcv.crop_code LIKE 'A%'` : ''}
      ${crop_type === 'horticulture' ? `AND mcv.crop_code LIKE 'H%'` : ''}
      ${cropGroupLike ? `AND mcv.crop_code LIKE '${cropGroupLike}'` : ''}
    `;
            const allVarieties = await db.sequelize.query(allVarietiesQuery, {
                type: sequelize.QueryTypes.SELECT
            });


            let grandTotalTargetQty = 0;
            let grandTotalProducedQty = 0;
            let grandTotalLiftingQty = 0;
            let grandTotalQuantity = 0;
            let grandTotalAllocatedQty = 0;
            let grandTotalQtyLeftForAllocation = 0;
            let grandTotalCalculatedAllocation = 0;
            let grandTotalCropCount = 0;
            let grandTotalVarietyCount = 0;

            const groupDataWithQuantities = groupData.map((group) => {
                const groupCrops = allCrops.filter(crop => crop.group_code === group.group_code);

                let groupTargetQty = 0;
                let groupProducedQty = 0;
                let groupLiftingQty = 0;
                let groupQuantity = 0;
                let groupAllocatedQty = 0;
                let groupQtyLeftForAllocation = 0;


                groupCrops.forEach(crop => {

                    const targetInfo = targetData.find(t => t.crop_code === crop.crop_code);
                    if (targetInfo && targetInfo.total_target_quantity) {
                        groupTargetQty += parseFloat(targetInfo.total_target_quantity);
                    }


                    const producedInfo = producedData.find(p => p.crop_code === crop.crop_code);
                    if (producedInfo && producedInfo.total_produced_quantity) {
                        groupProducedQty += parseFloat(producedInfo.total_produced_quantity);
                    }


                    const liftingInfo = liftingData.find(l => l.crop_code === crop.crop_code);
                    if (liftingInfo && liftingInfo.total_lifting_quantity) {
                        groupLiftingQty += parseFloat(liftingInfo.total_lifting_quantity);
                    }


                    const allocationInfo = allocationData.find(a => a.crop_code === crop.crop_code);
                    if (allocationInfo) {
                        groupQuantity += parseFloat(allocationInfo.total_quantity || 0);
                        groupAllocatedQty += parseFloat(allocationInfo.total_allocated_quantity || 0);
                        groupQtyLeftForAllocation += parseFloat(allocationInfo.total_quantity_left_for_allocation || 0);
                    }
                });


                const calculatedValue = groupAllocatedQty - groupQtyLeftForAllocation;

                let calculatedValueWithSymbol;
                if (calculatedValue < 0) {
                    calculatedValueWithSymbol = `+${Math.abs(calculatedValue)}`;
                } else if (calculatedValue > 0) {
                    calculatedValueWithSymbol = `-${calculatedValue}`;
                } else {
                    calculatedValueWithSymbol = '0';
                }


                grandTotalTargetQty += groupTargetQty;
                grandTotalProducedQty += groupProducedQty;
                grandTotalLiftingQty += groupLiftingQty;
                grandTotalQuantity += groupQuantity;
                grandTotalAllocatedQty += groupAllocatedQty;
                grandTotalQtyLeftForAllocation += groupQtyLeftForAllocation;
                grandTotalCalculatedAllocation += calculatedValue;
                grandTotalCropCount += parseInt(group.total_crop_count || 0);
                grandTotalVarietyCount += parseInt(group.total_variety_count || 0);

                return {
                    group_code: group.group_code,
                    group_name: group.group_name,
                    total_crop_count: group.total_crop_count,
                    total_variety_count: group.total_variety_count,
                    total_target_quantity: groupTargetQty,
                    total_produced_quantity: groupProducedQty,
                    total_lifting_quantity: groupLiftingQty,
                    total_quantity: groupQuantity,
                    total_allocated_quantity: groupAllocatedQty,
                    total_quantity_left_for_allocation: groupQtyLeftForAllocation,
                    calculated_allocation: calculatedValueWithSymbol
                };
            });


            let grandTotalCalculatedAllocationWithSymbol;
            if (grandTotalCalculatedAllocation < 0) {
                grandTotalCalculatedAllocationWithSymbol = `+${Math.abs(grandTotalCalculatedAllocation)}`;
            } else if (grandTotalCalculatedAllocation > 0) {
                grandTotalCalculatedAllocationWithSymbol = `-${grandTotalCalculatedAllocation}`;
            } else {
                grandTotalCalculatedAllocationWithSymbol = '0';
            }

            //
            const responseData = {
                total_crop_count: grandTotalCropCount,
                total_variety_count: grandTotalVarietyCount,
                total_target_quantity: grandTotalTargetQty,
                total_produced_quantity: grandTotalProducedQty,
                total_lifting_quantity: grandTotalLiftingQty,
                total_quantity: grandTotalQuantity,
                total_allocated_quantity: grandTotalAllocatedQty,
                total_quantity_left_for_allocation: grandTotalQtyLeftForAllocation,
                total_calculated_allocation: grandTotalCalculatedAllocationWithSymbol,
                data: groupDataWithQuantities,
                applied_filters: {
                    year: year || 'All',
                    season: season || 'All',
                    crop_type: crop_type || 'All'
                },

                base_allocation_data: varietyAllocationData,
                debug_info: {
                    target_records: targetData.length,
                    produced_records: producedData.length,
                    lifting_records: liftingData.length,
                    allocation_records: allocationData.length,
                    variety_allocation_records: varietyAllocationData.length,
                    group_records: groupData.length,
                    filters_applied: {
                        year: !!year,
                        season: !!season,
                        crop_type: !!crop_type
                    }
                }
            };

            response(res, status.DATA_AVAILABLE, 200, responseData);

        } catch (error) {
            console.error(' Error in getDataGroupCodeWiseReportOne1:', error);
            response(res, status.DATA_NOT_AVAILABLE, 500);
        }
    };

    static getVarietyWiseReport = async (req, res) => {

        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string',
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const {
                year: yearFromRequest,
                season: seasonFromRequest,
                cropType: cropTypeFromRequest,
                user_id: userIdFromRequest,
                user_name: userNameFromRequest
            } = searchData;

            const yearNumber = parseInt(yearFromRequest.split('-')[0]);

            let cropCodeFilter = {};
            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropCodeFilter = { [Op.like]: 'A%' };
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropCodeFilter = { [Op.like]: 'H%' };
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropCodeFilter = { [Op.like]: firstLetter + '%' };
            }

            let userWhereClause = {};

            if (userIdFromRequest) {
                userWhereClause.id = userIdFromRequest;
            } else if (userNameFromRequest) {
                userWhereClause.name = { [Op.iLike]: `%${userNameFromRequest}%` };
            } else {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Either user_id or user_name is required'
                });
            }

            const userDetails = await db.userModel.findOne({
                where: userWhereClause,
                attributes: ['id', 'name', 'user_type', 'institution_name', 'state_code'],
                raw: true
            });

            if (!userDetails) {
                return response(res, status.DATA_NOT_AVAILABLE, 404, {
                    message: 'User not found'
                });
            }

            const actualUserId = userDetails.id;


            let combinedVarietyData = [];


            try {
                const stateTableData = await db.indentOfBreederseedModel.findAll({
                    where: {
                        year: yearNumber,
                        season: seasonFromRequest,
                        is_active: 1,
                        crop_code: cropCodeFilter,
                        user_id: actualUserId,
                        [Op.and]: [
                            { variety_code: { [Op.not]: null } },
                            { variety_code: { [Op.ne]: '' } }
                        ]
                    },
                    attributes: [
                        'variety_code', 'variety_name', 'crop_code', 'crop_name',
                        'indent_quantity', 'unit', 'group_name', 'group_code'
                    ],
                    raw: true
                });

                stateTableData.forEach(item => {
                    combinedVarietyData.push({
                        source: 'state_table',
                        variety_code: item.variety_code,
                        variety_name: item.variety_name,
                        crop_code: item.crop_code,
                        crop_name: item.crop_name,
                        indent_quantity: parseFloat(item.indent_quantity) || 0,
                        unit: item.unit,
                        group_name: item.group_name,
                        group_code: item.group_code
                    });
                });

            } catch (stateTableError) {
                console.error('State table error:', stateTableError);
            }

            try {
                const detailsTableData = await db.sequelize.query(`
                SELECT 
                    variety_code,
                    crop_code,
                    indent_quantity,
                    unit
                FROM indent_of_spas 
                WHERE year = :year
                    AND season = :season
                    AND is_active = 1
                    AND user_id = :userId
                    AND crop_code LIKE :cropFilter
                    AND variety_code IS NOT NULL
                    AND variety_code != ''
                GROUP BY variety_code, crop_code, indent_quantity, unit
            `, {
                    replacements: {
                        year: yearNumber,
                        season: seasonFromRequest,
                        userId: actualUserId,
                        cropFilter: cropCodeFilter[Op.like]
                    },
                    type: db.sequelize.QueryTypes.SELECT
                });


                for (let item of detailsTableData) {

                    const nameData = await db.indentOfBreederseedModel.findOne({
                        where: {
                            variety_code: item.variety_code,
                            crop_code: item.crop_code,
                            is_active: 1
                        },
                        attributes: ['variety_name', 'crop_name'],
                        raw: true
                    });

                    const varietyName = nameData?.variety_name || `Variety ${item.variety_code}`;
                    const cropName = nameData?.crop_name || `Crop ${item.crop_code}`;


                    const existingVariety = combinedVarietyData.find(v =>
                        v.variety_code === item.variety_code && v.crop_code === item.crop_code
                    );

                    if (!existingVariety) {

                        combinedVarietyData.push({
                            source: 'details_table',
                            variety_code: item.variety_code,
                            variety_name: varietyName,
                            crop_code: item.crop_code,
                            crop_name: cropName,
                            indent_quantity: parseFloat(item.indent_quantity) || 0,
                            unit: item.unit,
                            group_name: null,
                            group_code: null
                        });
                    } else {

                        existingVariety.indent_quantity += parseFloat(item.indent_quantity) || 0;
                        existingVariety.source = 'both_tables';


                        if (existingVariety.variety_name.startsWith('Variety') && varietyName !== `Variety ${item.variety_code}`) {
                            existingVariety.variety_name = varietyName;
                        }
                        if (existingVariety.crop_name.startsWith('Crop') && cropName !== `Crop ${item.crop_code}`) {
                            existingVariety.crop_name = cropName;
                        }
                    }
                }

            } catch (detailsTableError) {
                console.error('Details table error:', detailsTableError);
            }



            if (combinedVarietyData.length === 0) {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {
                    user_details: userDetails,
                    varieties_data: [],
                    totals: {
                        total_varieties: 0,
                        total_indent_quantity: 0,
                        total_target_quantity: 0,
                        total_produced_quantity: 0,
                        total_allocated_quantity: 0,
                        total_lifting_quantity: 0
                    },
                    summary: {
                        total_varieties: 0,
                        total_indent_quantity: 0,
                        total_target_quantity: 0,
                        total_produced_quantity: 0,
                        total_allocated_quantity: 0,
                        total_lifting_quantity: 0,
                        performance_analysis: {
                            indent_vs_target_percentage: '0%',
                            production_vs_target_percentage: '0%',
                            allocated_vs_target_percentage: '0%',
                            lifting_vs_production_percentage: '0%',
                            lifting_vs_allocated_percentage: '0%',
                            overall_achievement_rate: '0%'
                        }
                    },
                    applied_filters: {
                        year: yearFromRequest,
                        season: seasonFromRequest,
                        cropType: cropTypeFromRequest,
                        crop_code_filter: cropCodeFilter,
                        user_id: actualUserId,
                        user_name: userDetails.name,
                        data_sources: ['state_table', 'details_table']
                    }
                });
            }


            const varietyCodes = [...new Set(combinedVarietyData.map(item => item.variety_code))].filter(Boolean);
            const cropCodes = [...new Set(combinedVarietyData.map(item => item.crop_code))].filter(Boolean);

            let targetQuantityMap = new Map();
            if (varietyCodes.length > 0) {
                try {
                    const targetData = await db.sequelize.query(`
                    SELECT 
                        bsp1.variety_code,
                        SUM(bsp1_bspc.target_qunatity) as total_target_quantity
                    FROM bsp_proforma_1s bsp1
                    INNER JOIN bsp_proforma_1_bspcs bsp1_bspc ON bsp1.id = bsp1_bspc.bspc_proforma_1_id
                    WHERE bsp1_bspc.bspc_id = :userId
                    AND bsp1.year = :year
                    AND bsp1.season = :season
                    AND bsp1.variety_code IN (:varietyCodes)
                    AND bsp1.crop_code LIKE :cropFilter
                    GROUP BY bsp1.variety_code
                `, {
                        replacements: {
                            userId: actualUserId,
                            year: yearNumber,
                            season: seasonFromRequest,
                            varietyCodes: varietyCodes,
                            cropFilter: cropCodeFilter[Op.like]
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    targetData.forEach(item => {
                        const targetQty = parseFloat(item.total_target_quantity) || 0;
                        targetQuantityMap.set(item.variety_code, targetQty);
                    });

                } catch (targetError) {
                    console.error('Target quantity error:', targetError);
                }
            }

            let producedQuantityMap = new Map();
            try {
                const producedData = await db.sequelize.query(`
                SELECT 
                    variety_code,
                    SUM(COALESCE(total_processed_qty, 0)) as total_produced_quantity
                FROM seed_processing_register 
                WHERE user_id = :userId
                AND year = :year
                AND season = :season
                AND is_active = 1
                AND variety_code IN (:varietyCodes)
                AND crop_code LIKE :cropFilter
                GROUP BY variety_code
            `, {
                    replacements: {
                        userId: actualUserId,
                        year: yearNumber,
                        season: seasonFromRequest,
                        varietyCodes: varietyCodes,
                        cropFilter: cropCodeFilter[Op.like]
                    },
                    type: db.sequelize.QueryTypes.SELECT
                });

                producedData.forEach(item => {
                    const producedQty = parseFloat(item.total_produced_quantity) || 0;
                    producedQuantityMap.set(item.variety_code, producedQty);
                });

            } catch (producedError) {
                console.error('Produced quantity error:', producedError);
            }


            let allocatedQuantityMap = new Map();
            try {
                const allocatedData = await db.sequelize.query(`
                SELECT 
                    "allocation_to_indentor_for_lifting_seeds"."variety_code" AS "variety_code", 
                    SUM("productionCenter"."allocated_quantity") AS "allocated_quantity"
                FROM "allocation_to_indentor_for_lifting_seeds" AS "allocation_to_indentor_for_lifting_seeds" 
                LEFT OUTER JOIN "allocation_to_indentor_for_lifting_seed_production_cnters" AS "productionCenter"
                ON "allocation_to_indentor_for_lifting_seeds"."id" = "productionCenter"."allocation_to_indentor_for_lifting_seed_id"
                WHERE "allocation_to_indentor_for_lifting_seeds"."user_id" = :userId
                AND "allocation_to_indentor_for_lifting_seeds"."year" = :year 
                AND "allocation_to_indentor_for_lifting_seeds"."season" = :season 
                AND "allocation_to_indentor_for_lifting_seeds"."crop_code" IN (:cropCodes)
                AND "productionCenter"."allocated_quantity" IS NOT NULL
                GROUP BY "allocation_to_indentor_for_lifting_seeds"."variety_code"
            `, {
                    replacements: {
                        userId: actualUserId,
                        year: yearNumber,
                        season: seasonFromRequest,
                        cropCodes: cropCodes
                    },
                    type: db.sequelize.QueryTypes.SELECT
                });

                allocatedData.forEach(item => {
                    const allocatedQty = parseFloat(item.allocated_quantity) || 0;
                    allocatedQuantityMap.set(item.variety_code, allocatedQty);
                });

            } catch (allocatedError) {
                console.error('Allocated quantity error:', allocatedError);
            }


            let liftingQuantityMap = new Map();
            try {
                const liftingData = await db.sequelize.query(`
                SELECT 
                    variety_code,
                    SUM(bag_weight * no_of_bag) as total_lifting_quantity
                FROM lifting_seed_details 
                WHERE user_id = :userId
                AND year = :year
                AND season = :season
                AND variety_code IN (:varietyCodes)
                AND crop_code LIKE :cropFilter
                GROUP BY variety_code
            `, {
                    replacements: {
                        userId: actualUserId,
                        year: yearNumber,
                        season: seasonFromRequest,
                        varietyCodes: varietyCodes,
                        cropFilter: cropCodeFilter[Op.like]
                    },
                    type: db.sequelize.QueryTypes.SELECT
                });

                liftingData.forEach(item => {
                    const liftingQty = parseFloat(item.total_lifting_quantity) || 0;
                    liftingQuantityMap.set(item.variety_code, liftingQty);
                });

            } catch (liftingError) {
                console.error('Lifting quantity error:', liftingError);
            }


            const varietyWiseData = combinedVarietyData.map(item => {
                const varietyCode = item.variety_code;

                const indentQty = item.indent_quantity;
                const targetQty = targetQuantityMap.get(varietyCode) || 0;
                const producedQty = producedQuantityMap.get(varietyCode) || 0;
                const allocatedQty = allocatedQuantityMap.get(varietyCode) || 0;
                const liftingQty = liftingQuantityMap.get(varietyCode) || 0;

                return {
                    variety_code: varietyCode,
                    variety_name: item.variety_name,
                    crop_code: item.crop_code,
                    crop_name: item.crop_name,


                    indent_quantity: indentQty,
                    target_quantity: targetQty,
                    produced_quantity: producedQty,
                    allocated_quantity: allocatedQty,
                    lifting_quantity: liftingQty,

                    unit: item.unit,
                    group_name: item.group_name,
                    group_code: item.group_code,
                    data_source: item.source,


                    achievement_percentage: targetQty > 0 ? ((producedQty / targetQty) * 100).toFixed(2) + '%' : '0%',
                    allocated_vs_target_percentage: targetQty > 0 ? ((allocatedQty / targetQty) * 100).toFixed(2) + '%' : '0%',
                    lifting_vs_produced_percentage: producedQty > 0 ? ((liftingQty / producedQty) * 100).toFixed(2) + '%' : '0%',
                    lifting_vs_allocated_percentage: allocatedQty > 0 ? ((liftingQty / allocatedQty) * 100).toFixed(2) + '%' : '0%',
                    indent_vs_target_percentage: targetQty > 0 ? ((indentQty / targetQty) * 100).toFixed(2) + '%' : '0%'
                };
            });


            const totalVarieties = varietyWiseData.length;
            const totalIndentQty = varietyWiseData.reduce((sum, variety) => sum + variety.indent_quantity, 0);
            const totalTargetQty = varietyWiseData.reduce((sum, variety) => sum + variety.target_quantity, 0);
            const totalProducedQty = varietyWiseData.reduce((sum, variety) => sum + variety.produced_quantity, 0);
            const totalAllocatedQty = varietyWiseData.reduce((sum, variety) => sum + variety.allocated_quantity, 0);
            const totalLiftingQty = varietyWiseData.reduce((sum, variety) => sum + variety.lifting_quantity, 0);


            const stateTableCount = varietyWiseData.filter(v => v.data_source === 'state_table').length;
            const detailsTableCount = varietyWiseData.filter(v => v.data_source === 'details_table').length;
            const bothTablesCount = varietyWiseData.filter(v => v.data_source === 'both_tables').length;

            const indentVsTargetPercent = totalTargetQty > 0 ? ((totalIndentQty / totalTargetQty) * 100).toFixed(2) + '%' : '0%';
            const productionVsTargetPercent = totalTargetQty > 0 ? ((totalProducedQty / totalTargetQty) * 100).toFixed(2) + '%' : '0%';
            const allocatedVsTargetPercent = totalTargetQty > 0 ? ((totalAllocatedQty / totalTargetQty) * 100).toFixed(2) + '%' : '0%';
            const liftingVsProductionPercent = totalProducedQty > 0 ? ((totalLiftingQty / totalProducedQty) * 100).toFixed(2) + '%' : '0%';
            const liftingVsAllocatedPercent = totalAllocatedQty > 0 ? ((totalLiftingQty / totalAllocatedQty) * 100).toFixed(2) + '%' : '0%';

            const finalResponse = {
                user_details: userDetails,
                varieties_data: varietyWiseData,
                totals: {
                    total_varieties: totalVarieties,
                    total_indent_quantity: totalIndentQty,
                    total_target_quantity: totalTargetQty,
                    total_produced_quantity: totalProducedQty,
                    total_allocated_quantity: totalAllocatedQty,
                    total_lifting_quantity: totalLiftingQty
                },
                data_source_analysis: {
                    state_table_varieties: stateTableCount,
                    details_table_varieties: detailsTableCount,
                    both_tables_varieties: bothTablesCount,
                    total_combined_varieties: totalVarieties
                },
                summary: {
                    total_varieties: totalVarieties,
                    total_indent_quantity: totalIndentQty,
                    total_target_quantity: totalTargetQty,
                    total_produced_quantity: totalProducedQty,
                    total_allocated_quantity: totalAllocatedQty,
                    total_lifting_quantity: totalLiftingQty,
                    performance_analysis: {
                        indent_vs_target_percentage: indentVsTargetPercent,
                        production_vs_target_percentage: productionVsTargetPercent,
                        allocated_vs_target_percentage: allocatedVsTargetPercent,
                        lifting_vs_production_percentage: liftingVsProductionPercent,
                        lifting_vs_allocated_percentage: liftingVsAllocatedPercent,
                        overall_achievement_rate: totalTargetQty > 0 ? ((totalProducedQty / totalTargetQty) * 100).toFixed(2) + '%' : '0%'
                    }
                },
                applied_filters: {
                    year: yearFromRequest,
                    season: seasonFromRequest,
                    cropType: cropTypeFromRequest,
                    crop_code_filter: cropCodeFilter,
                    user_id: actualUserId,
                    user_name: userDetails.name,
                    data_sources: ['state_table', 'details_table']
                }
            };

            return response(res, status.DATA_AVAILABLE, 200, finalResponse);

        } catch (error) {
            console.error('Error in getVarietyWiseReport:', error);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message,
                user_details: null,
                varieties_data: [],
                totals: {
                    total_varieties: 0,
                    total_indent_quantity: 0,
                    total_target_quantity: 0,
                    total_produced_quantity: 0,
                    total_allocated_quantity: 0,
                    total_lifting_quantity: 0
                },
                summary: {
                    total_varieties: 0,
                    total_indent_quantity: 0,
                    total_target_quantity: 0,
                    total_produced_quantity: 0,
                    total_allocated_quantity: 0,
                    total_lifting_quantity: 0,
                    performance_analysis: {
                        indent_vs_target_percentage: '0%',
                        production_vs_target_percentage: '0%',
                        allocated_vs_target_percentage: '0%',
                        lifting_vs_production_percentage: '0%',
                        lifting_vs_allocated_percentage: '0%',
                        overall_achievement_rate: '0%'
                    }
                }
            })
        }
    };
    static getUserWiseCropReport = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            if (!searchData.user_id && !searchData.user_name) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Either user_id or user_name is required'
                });
            }

            const {
                year: yearFromRequest,
                season: seasonFromRequest,
                cropType: cropTypeFromRequest,
                user_id: userIdFromRequest,
                user_name: userNameFromRequest
            } = searchData;

            const yearNumber = parseInt(yearFromRequest.split('-')[0]);

            let cropCodeFilter = {};
            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropCodeFilter = { [Op.like]: 'A%' };
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropCodeFilter = { [Op.like]: 'H%' };
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropCodeFilter = { [Op.like]: firstLetter + '%' };
            }


            let userWhereClause = {};

            if (userIdFromRequest) {
                userWhereClause.id = userIdFromRequest;
            } else {
                userWhereClause.name = { [Op.iLike]: `%${userNameFromRequest}%` };
            }

            const userDetails = await db.userModel.findOne({
                where: userWhereClause,
                attributes: ['id', 'name', 'user_type', 'institution_name', 'state_code'],
                raw: true
            });

            if (!userDetails) {
                return response(res, status.DATA_NOT_AVAILABLE, 404, {
                    message: 'User not found'
                });
            }

            const actualUserId = userDetails.id;

            const indentData = await db.indentOfBreederseedModel.findAll({
                where: {
                    year: yearNumber,
                    season: seasonFromRequest,
                    is_active: 1,
                    crop_code: cropCodeFilter,
                    user_id: actualUserId
                },
                attributes: [
                    'id', 'user_id', 'year', 'season', 'crop_code', 'crop_name',
                    'variety_name', 'variety_code', 'indent_quantity', 'unit',
                    'group_name', 'group_code', 'created_at'
                ],
                order: [['crop_name', 'ASC'], ['variety_name', 'ASC']],
                raw: true
            });

            if (indentData.length === 0) {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {
                    user_details: userDetails,
                    crops_data: [],
                    totals: {
                        total_crops: 0,
                        total_varieties: 0,
                        total_indent_quantity: 0,
                        total_target_quantity: 0,
                        total_produced_quantity: 0,
                        total_allocated_quantity: 0,
                        total_lifting_quantity: 0
                    },
                    summary: {
                        message: 'No data found for this user with applied filters'
                    }
                });
            }

            const cropCodes = [...new Set(indentData.map(item => item.crop_code))];

            const cropDetails = await db.cropModel.findAll({
                where: {
                    crop_code: { [Op.in]: cropCodes }
                },
                attributes: ['crop_code', 'crop_name'],
                raw: true
            });

            const cropNameMap = new Map();
            cropDetails.forEach(crop => {
                cropNameMap.set(crop.crop_code, crop.crop_name);
            });

            let targetQuantityMap = new Map();
            if (cropCodes.length > 0) {
                try {
                    const targetQuery = `
                    SELECT 
                        bsp1.crop_code,
                        SUM(bsp1_bspc.target_qunatity) as total_target_quantity
                    FROM bsp_proforma_1s bsp1
                    INNER JOIN bsp_proforma_1_bspcs bsp1_bspc ON bsp1.id = bsp1_bspc.bspc_proforma_1_id
                    WHERE bsp1_bspc.bspc_id = :userId
                    AND bsp1.year = :year
                    AND bsp1.season = :season
                    AND bsp1.crop_code IN (:cropCodes)
                    GROUP BY bsp1.crop_code
                `;

                    const targetData = await db.sequelize.query(targetQuery, {
                        replacements: {
                            userId: actualUserId,
                            year: yearNumber,
                            season: seasonFromRequest,
                            cropCodes: cropCodes
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    targetData.forEach(item => {
                        const targetQty = parseFloat(item.total_target_quantity) || 0;
                        targetQuantityMap.set(item.crop_code, targetQty);
                    });

                } catch (targetError) {
                    console.error('Target quantity error:', targetError);
                }
            }


            let producedQuantityMap = new Map();
            try {
                const producedData = await db.sequelize.query(`
                SELECT 
                    crop_code,
                    SUM(CAST(producedquantity AS DECIMAL)) as total_produced_quantity
                FROM allocation_to_indentor_for_lifting_seeds 
                WHERE user_id = :userId
                AND year = :year
                AND season = :season
                AND is_active = 1
                AND crop_code IN (:cropCodes)
                GROUP BY crop_code
            `, {
                    replacements: {
                        userId: actualUserId,
                        year: yearNumber,
                        season: seasonFromRequest,
                        cropCodes: cropCodes
                    },
                    type: db.sequelize.QueryTypes.SELECT
                });

                producedData.forEach(item => {
                    const producedQty = parseFloat(item.total_produced_quantity) || 0;
                    producedQuantityMap.set(item.crop_code, producedQty);
                });

            } catch (producedError) {
                console.error('Produced quantity error:', producedError);
            }

            let allocatedQuantityMap = new Map();
            try {
                const allocatedData = await db.sequelize.query(`
                SELECT 
                    ails.crop_code,
                    SUM(CAST(ailspc.allocated_quantity AS DECIMAL)) as total_allocated_quantity
                FROM allocation_to_indentor_for_lifting_seeds ails
                LEFT OUTER JOIN allocation_to_indentor_for_lifting_seed_production_cnters ailspc
                ON ails.id = ailspc.allocation_to_indentor_for_lifting_seed_id
                WHERE ails.user_id = :userId
                AND ails.year = :year
                AND ails.season = :season
                AND ails.is_active = 1
                AND ails.crop_code IN (:cropCodes)
                AND ailspc.allocated_quantity IS NOT NULL
                GROUP BY ails.crop_code
            `, {
                    replacements: {
                        userId: actualUserId,
                        year: yearNumber,
                        season: seasonFromRequest,
                        cropCodes: cropCodes
                    },
                    type: db.sequelize.QueryTypes.SELECT
                });

                allocatedData.forEach(item => {
                    const allocatedQty = parseFloat(item.total_allocated_quantity) || 0;
                    allocatedQuantityMap.set(item.crop_code, allocatedQty);
                });

            } catch (allocatedError) {
                console.error('Allocated quantity error:', allocatedError);
            }

            let liftingQuantityMap = new Map();
            try {
                const liftingData = await db.sequelize.query(`
                SELECT 
                    crop_code,
                    SUM(bag_weight * no_of_bag) as total_lifting_quantity
                FROM lifting_seed_details 
                WHERE user_id = :userId
                AND year = :year
                AND season = :season
                AND crop_code IN (:cropCodes)
                GROUP BY crop_code
            `, {
                    replacements: {
                        userId: actualUserId,
                        year: yearNumber,
                        season: seasonFromRequest,
                        cropCodes: cropCodes
                    },
                    type: db.sequelize.QueryTypes.SELECT
                });

                liftingData.forEach(item => {
                    const liftingQty = parseFloat(item.total_lifting_quantity) || 0;
                    liftingQuantityMap.set(item.crop_code, liftingQty);
                });

            } catch (liftingError) {
                console.error('Lifting quantity error:', liftingError);
            }

            const cropWiseMap = new Map();

            indentData.forEach(item => {
                const cropCode = item.crop_code;
                const cropName = cropNameMap.get(cropCode) || item.crop_name || 'N/A';
                const varietyName = item.variety_name || 'N/A';
                const varietyCode = item.variety_code || 'N/A';
                const indentQty = parseFloat(item.indent_quantity) || 0;

                const targetQty = targetQuantityMap.get(cropCode) || 0;
                const producedQty = producedQuantityMap.get(cropCode) || 0;
                const allocatedQty = allocatedQuantityMap.get(cropCode) || 0;
                const liftingQty = liftingQuantityMap.get(cropCode) || 0;

                if (!cropWiseMap.has(cropCode)) {
                    cropWiseMap.set(cropCode, {
                        crop_code: cropCode,
                        crop_name: cropName,
                        total_indent_quantity: indentQty,
                        total_target_quantity: targetQty,
                        total_produced_quantity: producedQty,
                        total_allocated_quantity: allocatedQty,
                        total_lifting_quantity: liftingQty,
                        total_varieties: 1,
                        varieties: [{
                            variety_name: varietyName,
                            variety_code: varietyCode,
                            indent_quantity: indentQty,
                            unit: item.unit
                        }]
                    });
                } else {
                    const cropData = cropWiseMap.get(cropCode);
                    cropData.total_indent_quantity += indentQty;
                    cropData.total_varieties++;
                    cropData.varieties.push({
                        variety_name: varietyName,
                        variety_code: varietyCode,
                        indent_quantity: indentQty,
                        unit: item.unit
                    });
                }
            });

            const cropWiseData = Array.from(cropWiseMap.values());

            const totalCrops = cropWiseData.length;
            const totalVarieties = cropWiseData.reduce((sum, crop) => sum + crop.total_varieties, 0);
            const totalIndentQty = cropWiseData.reduce((sum, crop) => sum + crop.total_indent_quantity, 0);
            const totalTargetQty = cropWiseData.reduce((sum, crop) => sum + crop.total_target_quantity, 0);
            const totalProducedQty = cropWiseData.reduce((sum, crop) => sum + crop.total_produced_quantity, 0);
            const totalAllocatedQty = cropWiseData.reduce((sum, crop) => sum + crop.total_allocated_quantity, 0);
            const totalLiftingQty = cropWiseData.reduce((sum, crop) => sum + crop.total_lifting_quantity, 0);

            const indentVsTargetPercent = totalTargetQty > 0 ? ((totalIndentQty / totalTargetQty) * 100).toFixed(2) + '%' : '0%';
            const producedVsIndentPercent = totalIndentQty > 0 ? ((totalProducedQty / totalIndentQty) * 100).toFixed(2) + '%' : '0%';
            const allocatedVsIndentPercent = totalIndentQty > 0 ? ((totalAllocatedQty / totalIndentQty) * 100).toFixed(2) + '%' : '0%';
            const liftingVsProducedPercent = totalProducedQty > 0 ? ((totalLiftingQty / totalProducedQty) * 100).toFixed(2) + '%' : '0%';
            const liftingVsAllocatedPercent = totalAllocatedQty > 0 ? ((totalLiftingQty / totalAllocatedQty) * 100).toFixed(2) + '%' : '0%';

            const finalResponse = {
                user_details: userDetails,
                crops_data: cropWiseData,
                totals: {
                    total_crops: totalCrops,
                    total_varieties: totalVarieties,
                    total_indent_quantity: totalIndentQty,
                    total_target_quantity: totalTargetQty,
                    total_produced_quantity: totalProducedQty,
                    total_allocated_quantity: totalAllocatedQty,
                    total_lifting_quantity: totalLiftingQty
                },
                summary: {
                    user_name: userDetails.name,
                    institution: userDetails.institution_name,
                    user_type: userDetails.user_type,
                    applied_filters: {
                        year: yearFromRequest,
                        season: seasonFromRequest,
                        cropType: cropTypeFromRequest,
                        searched_by: userIdFromRequest ? 'user_id' : 'user_name'
                    },
                    performance_analysis: {
                        indent_vs_target_percentage: indentVsTargetPercent,
                        production_vs_indent_percentage: producedVsIndentPercent,
                        allocated_vs_indent_percentage: allocatedVsIndentPercent,
                        lifting_vs_production_percentage: liftingVsProducedPercent,
                        lifting_vs_allocated_percentage: liftingVsAllocatedPercent,
                        achievement_rate: totalTargetQty > 0 ? ((totalProducedQty / totalTargetQty) * 100).toFixed(2) + '%' : '0%'
                    }
                }
            };

            return response(res, status.DATA_AVAILABLE, 200, finalResponse);

        } catch (error) {
            console.error('Error in getUserWiseCropReport:', error);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message,
                user_details: null,
                crops_data: [],
                totals: {
                    total_crops: 0,
                    total_varieties: 0,
                    total_indent_quantity: 0,
                    total_target_quantity: 0,
                    total_produced_quantity: 0,
                    total_allocated_quantity: 0,
                    total_lifting_quantity: 0
                }
            })
        }
    };

    static getIndentBreederStateData = async (req, res) => {

        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string',
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const { year: yearFromRequest, season: seasonFromRequest, cropType: cropTypeFromRequest } = searchData;

            // YEAR CONVERSION
            const yearNumber = parseInt(yearFromRequest.split('-')[0]);

            // CROP TYPE FILTER
            let cropCodeFilter = {};
            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropCodeFilter = { [Op.like]: 'A%' };
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropCodeFilter = { [Op.like]: 'H%' };
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropCodeFilter = { [Op.like]: firstLetter + '%' };
            }

            // STATE MASTER DATA FETCH
            let stateMasterMap = new Map();
            try {
                const stateMasterData = await db.stateModel.findAll({
                    attributes: ['id', 'state_name', 'state_code'],
                    raw: true
                });

                stateMasterData.forEach(state => {
                    stateMasterMap.set(state.state_code, {
                        state_id: state.id,
                        state_name: state.state_name
                    });
                });
            } catch (stateError) {
                console.log('State master data fetch error:', stateError.message);
            }

            let varietyWiseDataMap = new Map();
            try {
                const varietyWiseData = await db.sequelize.query(`
                SELECT 
                    ib.variety_code,
                    ib.variety_name,
                    ib.crop_code,
                    ib.crop_name,
                    -- TARGET QUANTITY
                    COALESCE((
                        SELECT SUM(bs1_bspc.target_qunatity)
                        FROM bsp_proforma_1s bs1
                        INNER JOIN bsp_proforma_1_bspcs bs1_bspc ON bs1.id = bs1_bspc.bspc_proforma_1_id
                        WHERE bs1.variety_code = ib.variety_code
                        AND bs1.year = :year
                        AND bs1.season = :season
                        AND bs1.crop_code LIKE :cropFilter
                    ), 0) as target_quantity,
                    
                    -- PRODUCED QUANTITY
                    COALESCE((
                        SELECT SUM(CAST(producedquantity AS DECIMAL))
                        FROM allocation_to_indentor_for_lifting_seeds 
                        WHERE variety_code = ib.variety_code
                        AND year = :year
                        AND season = :season
                        AND is_active = 1
                        AND crop_code LIKE :cropFilter
                    ), 0) as produced_quantity,
                    
                    -- ALLOCATED QUANTITY (FROM PRODUCTION CENTERS TABLE)
                    COALESCE((
                        SELECT SUM(CAST(apc.allocated_quantity AS DECIMAL))
                        FROM allocation_to_indentor_for_lifting_seeds al
                        INNER JOIN allocation_to_indentor_for_lifting_seed_production_cnters apc 
                            ON al.id = apc.allocation_to_indentor_for_lifting_seed_id
                        WHERE al.variety_code = ib.variety_code
                        AND al.year = :year
                        AND al.season = :season
                        AND al.is_active = 1
                        AND al.crop_code LIKE :cropFilter
                    ), 0) as allocated_quantity,
                    
                    -- LIFTING QUANTITY
                    COALESCE((
                        SELECT SUM(bag_weight * no_of_bag)
                        FROM lifting_seed_details 
                        WHERE variety_code = ib.variety_code
                        AND year = :year
                        AND season = :season
                        AND crop_code LIKE :cropFilter
                    ), 0) as lifting_quantity
                    
                FROM indent_of_breederseeds ib
                WHERE ib.year = :year
                    AND ib.season = :season
                    AND ib.is_active = 1
                    AND ib.crop_code LIKE :cropFilter
                    AND ib.variety_code IS NOT NULL
                    AND ib.variety_code != ''
                GROUP BY ib.variety_code, ib.variety_name, ib.crop_code, ib.crop_name
                ORDER BY ib.crop_name, ib.variety_name
            `, {
                    replacements: {
                        year: yearNumber,
                        season: seasonFromRequest,
                        cropFilter: cropCodeFilter[Op.like]
                    },
                    type: db.sequelize.QueryTypes.SELECT
                });
                varietyWiseData.forEach(item => {
                    varietyWiseDataMap.set(item.variety_code, {
                        variety_name: item.variety_name,
                        crop_code: item.crop_code,
                        crop_name: item.crop_name,
                        target_quantity: parseFloat(item.target_quantity) || 0,
                        produced_quantity: parseFloat(item.produced_quantity) || 0,
                        allocated_quantity: parseFloat(item.allocated_quantity) || 0,
                        lifting_quantity: parseFloat(item.lifting_quantity) || 0
                    });
                });

            } catch (varietyError) {
                console.log('Variety-wise data fetch error:', varietyError);
            }

            if (!db.indentOfSpasModel) {

                try {
                    const spaStateData = await db.sequelize.query(`
                    SELECT 
                        ios.state_code, 
                        ios.user_id,
                        ios.spa_code,
                        ios.crop_code,
                        ios.variety_code,
                        ios.indent_quantity,
                        ios.unit,
                        -- CROP NAME JOIN
                        COALESCE(
                            (SELECT DISTINCT crop_name 
                             FROM indent_of_breederseeds 
                             WHERE crop_code = ios.crop_code 
                             AND crop_name IS NOT NULL 
                             AND crop_name != ''
                             AND is_active = 1
                             LIMIT 1),
                            'Crop ' || ios.crop_code
                        ) as crop_name,
                        -- VARIETY NAME JOIN
                        COALESCE(
                            (SELECT DISTINCT variety_name 
                             FROM indent_of_breederseeds 
                             WHERE variety_code = ios.variety_code 
                             AND variety_name IS NOT NULL 
                             AND variety_name != ''
                             AND is_active = 1
                             LIMIT 1),
                            'Variety ' || ios.variety_code
                        ) as variety_name
                    FROM indent_of_spas ios
                    WHERE ios.year = :year 
                        AND ios.season = :season 
                        AND ios.is_active = 1 
                        AND ios.crop_code LIKE :cropFilter
                `, {
                        replacements: {
                            year: yearNumber,
                            season: seasonFromRequest,
                            cropFilter: cropCodeFilter[Op.like]
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    console.log('Direct SQL SPA State Data Found:', spaStateData ? spaStateData.length : 0, 'records');

                    if (!spaStateData || spaStateData.length === 0) {

                        return response(res, status.DATA_NOT_AVAILABLE, 201, {
                            state_summaries: [],
                            total_states: 0,
                            total_unique_users: 0,
                            total_all_user_entries: 0,
                            total_raw_records: 0,
                            total_indent_quantity: 0,
                            message: 'No SPA data found for given filters',
                            debug: {
                                year: yearNumber,
                                season: seasonFromRequest,
                                cropFilter: cropCodeFilter[Op.like]
                            }
                        });
                    }


                    // USERS KE NAMES FETCH
                    let userNamesMap = new Map();
                    const allUserIds = [...new Set(spaStateData.map(item => item.user_id))];

                    if (allUserIds.length > 0) {
                        try {
                            const usersData = await db.userModel.findAll({
                                where: {
                                    id: { [Op.in]: allUserIds }
                                },
                                attributes: ['id', 'name', 'institution_name'],
                                raw: true
                            });

                            usersData.forEach(user => {
                                userNamesMap.set(user.id, user.name || user.institution_name || 'N/A');
                            });

                        } catch (userError) {
                            console.log('User names fetch error:', userError.message);
                        }
                    }

                    const stateWiseMap = new Map();
                    const userWiseMap = new Map();
                    const varietyWiseSummaryMap = new Map();

                    spaStateData.forEach(item => {
                        const stateCode = item.state_code;
                        const userId = item.user_id;
                        const userName = userNamesMap.get(userId) || `User_${userId}`;
                        const varietyCode = item.variety_code;

                        // STATE ID FETCH FROM MASTER DATA
                        const stateMasterInfo = stateMasterMap.get(stateCode) || {
                            state_id: stateCode,
                            state_name: `State ${stateCode}`
                        };

                        const indentQty = parseFloat(item.indent_quantity) || 0;

                        // VARIETY-WISE DATA FETCH
                        const varietyData = varietyWiseDataMap.get(varietyCode) || {
                            variety_name: item.variety_name || 'N/A',
                            crop_name: item.crop_name || 'N/A',
                            target_quantity: 0,
                            produced_quantity: 0,
                            allocated_quantity: 0,
                            lifting_quantity: 0
                        };

                        // VARIETY-WISE SUMMARY UPDATE
                        if (!varietyWiseSummaryMap.has(varietyCode)) {
                            varietyWiseSummaryMap.set(varietyCode, {
                                variety_code: varietyCode,
                                variety_name: varietyData.variety_name,
                                crop_code: item.crop_code,
                                crop_name: varietyData.crop_name,
                                total_indent_quantity: indentQty,
                                target_quantity: varietyData.target_quantity,
                                produced_quantity: varietyData.produced_quantity,
                                allocated_quantity: varietyData.allocated_quantity,
                                lifting_quantity: varietyData.lifting_quantity,
                                state_codes: [stateCode],
                                user_ids: [userId],
                                total_records: 1
                            });
                        } else {
                            const varietySummary = varietyWiseSummaryMap.get(varietyCode);
                            varietySummary.total_indent_quantity += indentQty;

                            if (!varietySummary.state_codes.includes(stateCode)) {
                                varietySummary.state_codes.push(stateCode);
                            }
                            if (!varietySummary.user_ids.includes(userId)) {
                                varietySummary.user_ids.push(userId);
                            }
                            varietySummary.total_records++;
                        }

                        // STATE-WISE GROUPING
                        if (!stateWiseMap.has(stateCode)) {
                            stateWiseMap.set(stateCode, {
                                state_id: stateMasterInfo.state_id,
                                state_code: stateCode,
                                state_name: stateMasterInfo.state_name,
                                user_ids: [userId],
                                unique_user_ids: new Set([userId]),
                                spa_codes: [item.spa_code],
                                crop_codes: [item.crop_code],
                                crop_names: [item.crop_name || 'N/A'],
                                variety_codes: [varietyCode || 'N/A'],
                                variety_names: [varietyData.variety_name || 'N/A'],
                                indent_quantities: [indentQty],
                                total_indent_quantity: indentQty,
                                unit: item.unit || 'quintal',
                                total_records: 1,
                                // NEW: VARIETY-WISE TOTALS
                                total_target_quantity: varietyData.target_quantity,
                                total_produced_quantity: varietyData.produced_quantity,
                                total_allocated_quantity: varietyData.allocated_quantity,
                                total_lifting_quantity: varietyData.lifting_quantity
                            });
                        } else {
                            const stateData = stateWiseMap.get(stateCode);

                            stateData.user_ids.push(userId);
                            stateData.unique_user_ids.add(userId);

                            if (!stateData.spa_codes.includes(item.spa_code)) {
                                stateData.spa_codes.push(item.spa_code);
                            }

                            if (!stateData.crop_codes.includes(item.crop_code)) {
                                stateData.crop_codes.push(item.crop_code);
                                stateData.crop_names.push(item.crop_name || 'N/A');
                            }

                            if (varietyCode && !stateData.variety_codes.includes(varietyCode)) {
                                stateData.variety_codes.push(varietyCode);
                                stateData.variety_names.push(varietyData.variety_name || 'N/A');

                                // VARIETY-WISE TOTALS UPDATE
                                stateData.total_target_quantity += varietyData.target_quantity;
                                stateData.total_produced_quantity += varietyData.produced_quantity;
                                stateData.total_allocated_quantity += varietyData.allocated_quantity;
                                stateData.total_lifting_quantity += varietyData.lifting_quantity;
                            }

                            stateData.indent_quantities.push(indentQty);
                            stateData.total_indent_quantity += indentQty;
                            stateData.total_records++;
                        }

                        // USER-WISE GROUPING
                        const userKey = `${stateCode}_${userId}`;

                        if (!userWiseMap.has(userKey)) {
                            userWiseMap.set(userKey, {
                                state_id: stateMasterInfo.state_id,
                                state_code: stateCode,
                                state_name: stateMasterInfo.state_name,
                                user_id: userId,
                                user_name: userName,
                                spa_codes: [item.spa_code],
                                crop_codes: [item.crop_code],
                                crop_names: [item.crop_name || 'N/A'],
                                variety_codes: [varietyCode || 'N/A'],
                                variety_names: [varietyData.variety_name || 'N/A'],
                                indent_quantities: [indentQty],
                                total_indent_quantity: indentQty,
                                unit: item.unit || 'quintal',
                                total_records: 1,
                                // NEW: VARIETY-WISE TOTALS FOR USER
                                total_target_quantity: varietyData.target_quantity,
                                total_produced_quantity: varietyData.produced_quantity,
                                total_allocated_quantity: varietyData.allocated_quantity,
                                total_lifting_quantity: varietyData.lifting_quantity
                            });
                        } else {
                            const userData = userWiseMap.get(userKey);

                            if (!userData.spa_codes.includes(item.spa_code)) {
                                userData.spa_codes.push(item.spa_code);
                            }

                            if (!userData.crop_codes.includes(item.crop_code)) {
                                userData.crop_codes.push(item.crop_code);
                                userData.crop_names.push(item.crop_name || 'N/A');
                            }

                            if (varietyCode && !userData.variety_codes.includes(varietyCode)) {
                                userData.variety_codes.push(varietyCode);
                                userData.variety_names.push(varietyData.variety_name || 'N/A');

                                // VARIETY-WISE TOTALS UPDATE FOR USER
                                userData.total_target_quantity += varietyData.target_quantity;
                                userData.total_produced_quantity += varietyData.produced_quantity;
                                userData.total_allocated_quantity += varietyData.allocated_quantity;
                                userData.total_lifting_quantity += varietyData.lifting_quantity;
                            }

                            userData.indent_quantities.push(indentQty);
                            userData.total_indent_quantity += indentQty;
                            userData.total_records++;
                        }
                    });

                    // FINAL STATE SUMMARIES WITH VARIETY DATA
                    const stateSummaries = Array.from(stateWiseMap.entries()).map(([stateCode, stateData]) => {
                        const allUserIds = stateData.user_ids;
                        const uniqueUserIds = Array.from(stateData.unique_user_ids);
                        const userNames = uniqueUserIds.map(userId =>
                            userNamesMap.get(userId) || `User_${userId}`
                        );

                        return {
                            state_id: stateData.state_id,
                            state_code: stateData.state_code,
                            state_name: stateData.state_name,
                            all_user_ids: allUserIds,
                            unique_user_ids: uniqueUserIds,
                            user_names: userNames,
                            total_users: uniqueUserIds.length,
                            total_records: stateData.total_records,
                            total_indent_quantity: stateData.total_indent_quantity,
                            // NEW: VARIETY-WISE TOTALS
                            total_target_quantity: stateData.total_target_quantity || 0,
                            total_produced_quantity: stateData.total_produced_quantity || 0,
                            total_allocated_quantity: stateData.total_allocated_quantity || 0,
                            total_lifting_quantity: stateData.total_lifting_quantity || 0,
                            spa_codes: stateData.spa_codes,
                            total_spas: stateData.spa_codes.length,
                            crop_codes: stateData.crop_codes,
                            crop_names: stateData.crop_names,
                            variety_codes: stateData.variety_codes,
                            variety_names: stateData.variety_names,
                            total_varieties: stateData.variety_codes.length,
                            unit: stateData.unit,
                            source: 'direct_sql_query',
                            crop_data_source: 'indent_of_breederseeds_table',
                            variety_data_source: 'indent_of_breederseeds_table'
                        };
                    });

                    const userDetailsSummaries = Array.from(userWiseMap.entries()).map(([userKey, userData]) => {
                        return {
                            state_id: userData.state_id,
                            state_code: userData.state_code,
                            state_name: userData.state_name,
                            user_id: userData.user_id,
                            user_name: userData.user_name,
                            spa_codes: userData.spa_codes,
                            total_spas: userData.spa_codes.length,
                            crop_codes: userData.crop_codes,
                            crop_names: userData.crop_names,
                            variety_codes: userData.variety_codes,
                            variety_names: userData.variety_names,
                            total_crops: userData.crop_codes.length,
                            total_varieties: userData.variety_codes.length,
                            total_indent_quantity: userData.total_indent_quantity,
                            // VARIETY-WISE TOTALS FOR USER
                            total_target_quantity: userData.total_target_quantity || 0,
                            total_produced_quantity: userData.total_produced_quantity || 0,
                            total_allocated_quantity: userData.total_allocated_quantity || 0,
                            total_lifting_quantity: userData.total_lifting_quantity || 0,
                            total_records: userData.total_records,
                            unit: userData.unit,
                            source: 'direct_sql_query',
                            crop_data_source: 'indent_of_breederseeds_table',
                            variety_data_source: 'indent_of_breederseeds_table'
                        };
                    });

                    // VARIETY-WISE SUMMARIES
                    const varietySummaries = Array.from(varietyWiseSummaryMap.entries()).map(([varietyCode, varietyData]) => {
                        return {
                            variety_code: varietyData.variety_code,
                            variety_name: varietyData.variety_name,
                            crop_code: varietyData.crop_code,
                            crop_name: varietyData.crop_name,
                            total_indent_quantity: varietyData.total_indent_quantity,
                            target_quantity: varietyData.target_quantity,
                            produced_quantity: varietyData.produced_quantity,
                            allocated_quantity: varietyData.allocated_quantity,
                            lifting_quantity: varietyData.lifting_quantity,
                            total_states: [...new Set(varietyData.state_codes)].length,
                            total_users: [...new Set(varietyData.user_ids)].length,
                            total_records: varietyData.total_records,
                            // PERFORMANCE PERCENTAGES
                            achievement_percentage: varietyData.target_quantity > 0 ?
                                ((varietyData.produced_quantity / varietyData.target_quantity) * 100).toFixed(2) + '%' : '0%',
                            allocated_vs_target_percentage: varietyData.target_quantity > 0 ?
                                ((varietyData.allocated_quantity / varietyData.target_quantity) * 100).toFixed(2) + '%' : '0%',
                            lifting_vs_produced_percentage: varietyData.produced_quantity > 0 ?
                                ((varietyData.lifting_quantity / varietyData.produced_quantity) * 100).toFixed(2) + '%' : '0%',
                            lifting_vs_allocated_percentage: varietyData.allocated_quantity > 0 ?
                                ((varietyData.lifting_quantity / varietyData.allocated_quantity) * 100).toFixed(2) + '%' : '0%',
                            indent_vs_target_percentage: varietyData.target_quantity > 0 ?
                                ((varietyData.total_indent_quantity / varietyData.target_quantity) * 100).toFixed(2) + '%' : '0%'
                        };
                    });

                    // CALCULATE TOTALS
                    const totalIndentQty = stateSummaries.reduce((sum, state) => sum + state.total_indent_quantity, 0);
                    const totalTargetQty = stateSummaries.reduce((sum, state) => sum + (state.total_target_quantity || 0), 0);
                    const totalProducedQty = stateSummaries.reduce((sum, state) => sum + (state.total_produced_quantity || 0), 0);
                    const totalAllocatedQty = stateSummaries.reduce((sum, state) => sum + (state.total_allocated_quantity || 0), 0);
                    const totalLiftingQty = stateSummaries.reduce((sum, state) => sum + (state.total_lifting_quantity || 0), 0);
                    const totalStates = stateSummaries.length;
                    const totalUniqueUsers = stateSummaries.reduce((sum, state) => sum + state.total_users, 0);
                    const totalRecords = stateSummaries.reduce((sum, state) => sum + state.total_records, 0);
                    const totalVarieties = stateSummaries.reduce((sum, state) => sum + state.total_varieties, 0);

                    // FINAL RESPONSE WITH ALL DATA
                    const finalResponse = {
                        state_summaries: stateSummaries,
                        user_details_summaries: userDetailsSummaries,
                        variety_wise_summaries: varietySummaries,
                        total_states: totalStates,
                        total_unique_users: totalUniqueUsers,
                        total_all_user_entries: spaStateData.length,
                        total_raw_records: totalRecords,
                        total_varieties: totalVarieties,
                        // NEW: TOTALS WITH VARIETY DATA
                        total_indent_quantity: totalIndentQty,
                        total_target_quantity: totalTargetQty,
                        total_produced_quantity: totalProducedQty,
                        total_allocated_quantity: totalAllocatedQty,
                        total_lifting_quantity: totalLiftingQty,
                        all_user_ids_from_spa: [...new Set(spaStateData.map(item => item.user_id))],
                        applied_filters: {
                            year: yearFromRequest,
                            season: seasonFromRequest,
                            cropType: cropTypeFromRequest,
                            crop_code_filter: cropCodeFilter
                        },
                        data_source: 'direct_sql_query',
                        crop_names_source: 'indent_of_breederseeds_table',
                        variety_names_source: 'indent_of_breederseeds_table',
                        variety_data_source: 'indent_of_breederseeds_table',
                        crop_mapping_stats: {
                            total_crops_in_master: varietyWiseDataMap.size,
                            crops_found_in_response: [...new Set(spaStateData.map(item => item.crop_code))].length,
                            total_varieties_in_master: varietyWiseDataMap.size,
                            varieties_found_in_response: [...new Set(spaStateData.map(item => item.variety_code))].length,
                            sample_variety_data: varietySummaries.slice(0, 3)
                        }
                    }

                    return response(res, status.DATA_AVAILABLE, 200, finalResponse);

                } catch (sqlError) {
                    console.log('SQL Error:', sqlError.message);
                    return response(res, status.UNEXPECTED_ERROR, 501, {
                        error: sqlError.message,
                        state_summaries: [],
                        user_details_summaries: [],
                        variety_wise_summaries: [],
                        total_states: 0,
                        total_unique_users: 0,
                        total_all_user_entries: 0,
                        total_raw_records: 0,
                        total_indent_quantity: 0,
                        total_target_quantity: 0,
                        total_produced_quantity: 0,
                        total_allocated_quantity: 0,
                        total_lifting_quantity: 0,
                        total_varieties: 0
                    });
                }
            }

        } catch (error) {
            console.log('Unexpected error in getIndentBreederStateData:', error.message);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message,
                state_summaries: [],
                user_details_summaries: [],
                variety_wise_summaries: [],
                total_states: 0,
                total_unique_users: 0,
                total_all_user_entries: 0,
                total_raw_records: 0,
                total_indent_quantity: 0,
                total_target_quantity: 0,
                total_produced_quantity: 0,
                total_allocated_quantity: 0,
                total_lifting_quantity: 0,
                total_varieties: 0
            })
        }
    }

    static getIndentBreederDataSQL = async (req, res) => {
        try {


            const searchData = req.body.search || req.body;

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string',
            };

            let validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const { year: yearFromRequest, season: seasonFromRequest, cropType: cropTypeFromRequest } = searchData;
            const yearNumber = parseInt(yearFromRequest.split('-')[0]);


            let whereConditions = [
                `i.year = ${yearNumber}`,
                `i.season = '${seasonFromRequest}'`,
                `i.is_active = 1`,
                `u.is_active = 1`,
                `u.is_deleted = 0`
            ];


            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                whereConditions.push(`i.crop_code LIKE 'A%'`);
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                whereConditions.push(`i.crop_code LIKE 'H%'`);
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                whereConditions.push(`i.crop_code LIKE '${firstLetter}%'`);
            }

            const whereClause = whereConditions.join(' AND ');


            const query = `
                SELECT 
                    i.id,
                    i.user_id,
                    u.name as user_name,
                    u.user_type,
                    u.institution_name,
                    i.year,
                    i.season,
                    i.crop_code,
                    i.crop_name,
                    i.variety_name,
                    i.variety_code,
                    i.indent_quantity,
                    i.unit,
                    i.group_name,
                    i.group_code,
                    i.created_at
                FROM indent_of_breederseeds i
                LEFT JOIN users u ON i.user_id = u.id
                WHERE ${whereClause}
                ORDER BY i.created_at DESC
            `;



            const [results] = await db.sequelize.query(query);


            const finalResponse = {
                indent_data: results,
                total_records: results.length,
                total_indent_quantity: results.reduce((sum, item) => sum + (parseFloat(item.indent_quantity) || 0), 0)
            }

            if (finalResponse.indent_data.length > 0) {
                return response(res, status.DATA_AVAILABLE, 200, finalResponse);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {
                    indent_data: [],
                    total_records: 0,
                    total_indent_quantity: 0
                })
            }
        } catch (error) {

            return response(res, status.UNEXPECTED_ERROR, 501, {
                indent_data: [],
                total_records: 0,
                total_indent_quantity: 0
            })
        }
    }

    static getIndentBreederData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string',
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const { year: yearFromRequest, season: seasonFromRequest, cropType: cropTypeFromRequest } = searchData;

            // Year conversion
            const yearNumber = parseInt(yearFromRequest.split('-')[0]);

            // Crop Type filter
            let cropCodeFilter = {};
            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropCodeFilter = { [Op.like]: 'A%' };
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropCodeFilter = { [Op.like]: 'H%' };
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropCodeFilter = { [Op.like]: firstLetter + '%' };
            }

            // Main query with JOIN - INDENT DATA
            const indentData = await db.indentOfBreederseedModel.findAll({
                where: {
                    year: yearNumber,
                    season: seasonFromRequest,
                    is_active: 1,
                    crop_code: cropCodeFilter
                },
                include: [
                    {
                        model: db.userModel,
                        attributes: ['id', 'name', 'user_type', 'institution_name', 'state_code'],
                        required: false
                    }
                ],
                attributes: [
                    'id', 'user_id', 'year', 'season', 'crop_code', 'crop_name',
                    'variety_name', 'variety_code', 'indent_quantity', 'unit',
                    'group_name', 'group_code', 'created_at'
                ],
                order: [['created_at', 'DESC']],
                raw: false
            });



            //  GET TARGET QUANTITY FROM bsp_proforma_1_bspcs TABLE
            const userIds = [...new Set(indentData.map(item => item.user_id))];

            let targetQuantityMap = new Map();
            let allocationProducedQuantityMap = new Map();
            let liftingQuantityMap = new Map();
            let allocatedQuantityMap = new Map();

            if (userIds.length > 0) {
                console.log(' Processing User IDs:', userIds);

                // TARGET QUANTITY WITH JOIN AND FILTERS
                try {
                    const targetData = await db.sequelize.query(`
                    SELECT 
                        bsp1_bspc.bspc_id as user_id,
                        SUM(bsp1_bspc.target_qunatity) as total_target_quantity
                    FROM bsp_proforma_1s bsp1
                    INNER JOIN bsp_proforma_1_bspcs bsp1_bspc 
                        ON bsp1.id = bsp1_bspc.bspc_proforma_1_id
                    WHERE bsp1_bspc.bspc_id IN (:userIds)
                        AND bsp1.year = :year
                        AND bsp1.season = :season
                        AND bsp1.crop_code LIKE :cropFilter
                    GROUP BY bsp1_bspc.bspc_id
                `, {
                        replacements: {
                            userIds: userIds,
                            year: yearNumber,
                            season: seasonFromRequest,
                            cropFilter: cropCodeFilter[Op.like]
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    targetData.forEach(item => {
                        const targetQty = parseFloat(item.total_target_quantity) || 0;
                        targetQuantityMap.set(item.user_id, targetQty);
                    });

                } catch (targetError) {

                }

                //  PRODUCED QUANTITY - seed_processing_register table se
                try {


                    const producedData = await db.sequelize.query(`
                    SELECT 
                        user_id,
                        SUM(COALESCE(total_processed_qty, 0)) as total_produced_quantity
                    FROM seed_processing_register 
                    WHERE user_id IN (:userIds)
                    AND year = :year
                    AND season = :season
                    AND is_active = 1
                    AND crop_code LIKE :cropFilter
                    GROUP BY user_id
                `, {
                        replacements: {
                            userIds: userIds,
                            year: yearNumber,
                            season: seasonFromRequest,
                            cropFilter: cropCodeFilter[Op.like]
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    producedData.forEach(item => {
                        const producedQty = parseFloat(item.total_produced_quantity) || 0;
                        allocationProducedQuantityMap.set(item.user_id, producedQty);
                    });

                } catch (producedError) {
                }

                //  ALLOCATED QUANTITY
                try {

                    const allocatedData = await db.sequelize.query(`
                    SELECT 
                        "allocation_to_indentor_for_lifting_seeds"."user_id" AS "user_id",
                        SUM(CAST("productionCenter"."allocated_quantity" AS DECIMAL)) AS "total_allocated_quantity"
                    FROM "allocation_to_indentor_for_lifting_seeds" AS "allocation_to_indentor_for_lifting_seeds" 
                    LEFT OUTER JOIN "allocation_to_indentor_for_lifting_seed_production_cnters" AS "productionCenter"
                    ON "allocation_to_indentor_for_lifting_seeds"."id" = "productionCenter"."allocation_to_indentor_for_lifting_seed_id"
                    WHERE "allocation_to_indentor_for_lifting_seeds"."user_id" IN (:userIds)
                    AND "allocation_to_indentor_for_lifting_seeds"."year" = :year 
                    AND "allocation_to_indentor_for_lifting_seeds"."season" = :season 
                    AND "allocation_to_indentor_for_lifting_seeds"."crop_code" LIKE :cropFilter
                    AND "allocation_to_indentor_for_lifting_seeds"."is_active" = 1
                    GROUP BY "allocation_to_indentor_for_lifting_seeds"."user_id"
                `, {
                        replacements: {
                            userIds: userIds,
                            year: yearNumber,
                            season: seasonFromRequest,
                            cropFilter: cropCodeFilter[Op.like]
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    allocatedData.forEach(item => {
                        const allocatedQty = parseFloat(item.total_allocated_quantity) || 0;
                        allocatedQuantityMap.set(item.user_id, allocatedQty);
                    });

                } catch (allocatedError) {

                }

                //  LIFTING QUANTITY
                try {


                    const liftingData = await db.sequelize.query(`
                    SELECT 
                        user_id,
                        SUM(bag_weight * no_of_bag) as total_lifting_quantity
                    FROM lifting_seed_details 
                    WHERE user_id IN (:userIds)
                    AND year = :year
                    AND season = :season
                    AND crop_code LIKE :cropFilter
                    GROUP BY user_id
                `, {
                        replacements: {
                            userIds: userIds,
                            year: yearNumber,
                            season: seasonFromRequest,
                            cropFilter: cropCodeFilter[Op.like]
                        },
                        type: db.sequelize.QueryTypes.SELECT
                    });



                    liftingData.forEach(item => {
                        const liftingQty = parseFloat(item.total_lifting_quantity) || 0;
                        liftingQuantityMap.set(item.user_id, liftingQty);
                    });

                } catch (liftingError) {

                }
            }

            // DISTINCT USER PROCESSING - WITH ALL QUANTITIES
            const userSummaryMap = new Map();

            indentData.forEach(item => {
                const userName = item.user ? item.user.name : 'N/A';
                const userId = item.user_id;
                const indentQty = parseFloat(item.indent_quantity) || 0;

                //  Target quantity get
                const targetQty = targetQuantityMap.get(userId) || 0;

                //  Produced quantity get
                const producedQty = allocationProducedQuantityMap.get(userId) || 0;

                //  Allocated quantity get
                const allocatedQty = allocatedQuantityMap.get(userId) || 0;

                //  Lifting quantity get
                const liftingQty = liftingQuantityMap.get(userId) || 0;

                if (!userSummaryMap.has(userName)) {
                    userSummaryMap.set(userName, {
                        user_name: userName,
                        user_id: userId,
                        user_type: item.user ? item.user.user_type : 'N/A',
                        institution_name: item.user ? item.user.institution_name : 'N/A',
                        total_indent_quantity: indentQty,
                        total_target_quantity: targetQty,
                        total_produced_quantity: producedQty,
                        total_allocated_quantity: allocatedQty,
                        total_lifting_quantity: liftingQty,
                        total_records: 1,
                        total_crops: 1,
                        total_varieties: 1,
                        crop_codes: [item.crop_code],
                        crop_names: [item.crop_name || 'N/A'],
                        sample_crop: item.crop_name || 'N/A',
                        sample_variety: item.variety_name || 'N/A',
                        sample_crop_code: item.crop_code,
                        unit: item.unit
                    });
                } else {
                    const userSummary = userSummaryMap.get(userName);
                    userSummary.total_indent_quantity += indentQty;
                    userSummary.total_records++;

                    //  UNIQUE CROPS COUNT
                    if (!userSummary.crop_codes.includes(item.crop_code)) {
                        userSummary.crop_codes.push(item.crop_code);
                        userSummary.crop_names.push(item.crop_name || 'N/A');
                        userSummary.total_crops++;
                    }

                    userSummary.total_varieties++;
                }
            });

            const userSummaries = Array.from(userSummaryMap.values());

            //  CALCULATE TOTALS - ALL QUANTITIES
            const totalIndentQty = userSummaries.reduce((sum, user) => sum + user.total_indent_quantity, 0);
            const totalTargetQty = userSummaries.reduce((sum, user) => sum + user.total_target_quantity, 0);
            const totalProducedQty = userSummaries.reduce((sum, user) => sum + user.total_produced_quantity, 0);
            const totalAllocatedQty = userSummaries.reduce((sum, user) => sum + user.total_allocated_quantity, 0);
            const totalLiftingQty = userSummaries.reduce((sum, user) => sum + user.total_lifting_quantity, 0);

            // Final response with all quantities
            const finalResponse = {
                user_summaries: userSummaries,
                total_distinct_users: userSummaries.length,
                total_raw_records: indentData.length,
                total_indent_quantity: totalIndentQty,
                total_target_quantity: totalTargetQty,
                total_produced_quantity: totalProducedQty,
                total_allocated_quantity: totalAllocatedQty,
                total_lifting_quantity: totalLiftingQty,
                applied_filters: {
                    year: yearFromRequest,
                    season: seasonFromRequest,
                    cropType: cropTypeFromRequest,
                    crop_code_filter: cropCodeFilter
                },
                summary: {
                    total_users: userSummaries.length,
                    total_entries: indentData.length,
                    average_entries_per_user: userSummaries.length > 0 ? (indentData.length / userSummaries.length).toFixed(2) : '0',
                    total_indent_vs_target: {
                        indent_quantity: totalIndentQty,
                        target_quantity: totalTargetQty,
                        difference: totalIndentQty - totalTargetQty,
                        percentage: totalTargetQty > 0 ? ((totalIndentQty / totalTargetQty) * 100).toFixed(2) + '%' : 'N/A'
                    },
                    production_analysis: {
                        total_produced_quantity: totalProducedQty,
                        production_vs_indent_percentage: totalIndentQty > 0 ? ((totalProducedQty / totalIndentQty) * 100).toFixed(2) + '%' : 'N/A',
                        production_vs_target_percentage: totalTargetQty > 0 ? ((totalProducedQty / totalTargetQty) * 100).toFixed(2) + '%' : 'N/A'
                    },
                    allocation_analysis: {
                        total_allocated_quantity: totalAllocatedQty,
                        allocated_vs_indent_percentage: totalIndentQty > 0 ? ((totalAllocatedQty / totalIndentQty) * 100).toFixed(2) + '%' : 'N/A',
                        allocated_vs_target_percentage: totalTargetQty > 0 ? ((totalAllocatedQty / totalTargetQty) * 100).toFixed(2) + '%' : 'N/A',
                        allocated_vs_production_percentage: totalProducedQty > 0 ? ((totalAllocatedQty / totalProducedQty) * 100).toFixed(2) + '%' : 'N/A'
                    },
                    lifting_analysis: {
                        total_lifting_quantity: totalLiftingQty,
                        lifting_vs_indent_percentage: totalIndentQty > 0 ? ((totalLiftingQty / totalIndentQty) * 100).toFixed(2) + '%' : 'N/A',
                        lifting_vs_target_percentage: totalTargetQty > 0 ? ((totalLiftingQty / totalTargetQty) * 100).toFixed(2) + '%' : 'N/A',
                        lifting_vs_production_percentage: totalProducedQty > 0 ? ((totalLiftingQty / totalProducedQty) * 100).toFixed(2) + '%' : 'N/A',
                        lifting_vs_allocated_percentage: totalAllocatedQty > 0 ? ((totalLiftingQty / totalAllocatedQty) * 100).toFixed(2) + '%' : 'N/A'
                    }
                }
            }

            if (finalResponse.user_summaries.length > 0) {
                return response(res, status.DATA_AVAILABLE, 200, finalResponse);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {
                    user_summaries: [],
                    total_distinct_users: 0,
                    total_raw_records: 0,
                    total_indent_quantity: 0,
                    total_target_quantity: 0,
                    total_produced_quantity: 0,
                    total_allocated_quantity: 0,
                    total_lifting_quantity: 0,
                    applied_filters: {
                        year: yearFromRequest,
                        season: seasonFromRequest,
                        cropType: cropTypeFromRequest,
                        crop_code_filter: cropCodeFilter
                    },
                    summary: {
                        total_users: 0,
                        total_entries: 0,
                        average_entries_per_user: 0,
                        total_indent_vs_target: {
                            indent_quantity: 0,
                            target_quantity: 0,
                            difference: 0,
                            percentage: '0%'
                        },
                        production_analysis: {
                            total_produced_quantity: 0,
                            production_vs_indent_percentage: '0%',
                            production_vs_target_percentage: '0%'
                        },
                        allocation_analysis: {
                            total_allocated_quantity: 0,
                            allocated_vs_indent_percentage: '0%',
                            allocated_vs_target_percentage: '0%',
                            allocated_vs_production_percentage: '0%'
                        },
                        lifting_analysis: {
                            total_lifting_quantity: 0,
                            lifting_vs_indent_percentage: '0%',
                            lifting_vs_target_percentage: '0%',
                            lifting_vs_production_percentage: '0%',
                            lifting_vs_allocated_percentage: '0%'
                        }
                    }
                })
            }
        } catch (error) {
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message,
                user_summaries: [],
                total_distinct_users: 0,
                total_raw_records: 0,
                total_indent_quantity: 0,
                total_target_quantity: 0,
                total_produced_quantity: 0,
                total_allocated_quantity: 0,
                total_lifting_quantity: 0
            })
        }
    }

    static getVarietyWiseReport2 = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            const {
                year: yearFromRequest,
                season: seasonFromRequest,
                cropType: cropTypeFromRequest,
                user_id: userIdFromRequest,
                user_name: userNameFromRequest,
                search_filter,
                year_from,
                year_to
            } = searchData;

            let userFilter = '';
            if (userIdFromRequest && userIdFromRequest !== '' && userIdFromRequest !== 0) {
                userFilter = `AND bsp.user_id = ${userIdFromRequest}`;
            }

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string'
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }


            let yearNumber = null;
            if (yearFromRequest) {
                yearNumber = parseInt(yearFromRequest.split('-')[0]);
            }

            console.log('Year from request:', yearFromRequest);
            console.log('Year number extracted:', yearNumber);
            console.log('Season:', seasonFromRequest);


            let cropCodeFilter = '';

            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropCodeFilter = `AND bsp.crop_code LIKE 'A%'`;
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropCodeFilter = `AND bsp.crop_code LIKE 'H%'`;
            } else if (cropTypeFromRequest) {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropCodeFilter = `AND bsp.crop_code LIKE '${firstLetter}%'`;
            }


            // YEAR AND SEASON FILTERS
            let yearFilter = '';
            let seasonFilter = '';

            if (yearNumber) {
                yearFilter = `AND bsp.year = ${yearNumber}`;
            }

            if (seasonFromRequest) {
                seasonFilter = `AND bsp.season = '${seasonFromRequest}'`;
            }

            let searchNameFilter = '';
            if (userNameFromRequest && userNameFromRequest.trim() !== '') {
                try {
                    const userDetails = await db.userModel.findOne({
                        where: {
                            name: { [Op.iLike]: `%${userNameFromRequest}%` }
                        },
                        attributes: ['id'],
                        raw: true
                    });

                    if (userDetails && userDetails.id) {
                        searchNameFilter = `AND bsp.user_id = ${userDetails.id}`;
                    }
                } catch (error) {
                    // Error handling
                }
            }

            let yearRangeFilter = '';
            if (year_from && year_to) {
                const yearFromNum = parseInt(year_from.split('-')[0]);
                const yearToNum = parseInt(year_to.split('-')[0]);
                yearRangeFilter = `AND bsp.year BETWEEN ${yearFromNum} AND ${yearToNum}`;
            } else if (year_from) {
                const yearFromNum = parseInt(year_from.split('-')[0]);
                yearRangeFilter = `AND bsp.year >= ${yearFromNum}`;
            } else if (year_to) {
                const yearToNum = parseInt(year_to.split('-')[0]);
                yearRangeFilter = `AND bsp.year <= ${yearToNum}`;
            }


            const varietyDataQuery = `
      SELECT 
        bsp.variety_code,
        COALESCE(indent.variety_name, bsp.variety_code) as variety_name,
        '' as variety_hindi_name,
        '' as variety_class,       
        '' as variety_release_year, 
        bsp.crop_code,
        COALESCE(indent.crop_name, bsp.crop_code) as crop_name,
        '' as crop_hindi_name,
        COALESCE(indent.group_name, '') as crop_group,
        bsp.id as bsp_id,
        bsp.user_id,
        bsp.is_freezed,
        bsp.is_final_submit,
        bsp.production_type,
        bsp.ref_no,
        bsp.variety_line_code,
        bsp.created_at,
        bsp.year,
        bsp.season
      FROM bsp_proforma_1s bsp
      LEFT JOIN (
        SELECT DISTINCT ON (variety_code, crop_code) 
          variety_code, 
          variety_name, 
          crop_code, 
          crop_name,
          group_name
        FROM indent_of_breederseeds 
        WHERE is_active = 1 
          AND variety_code IS NOT NULL 
          AND variety_code != ''
        ORDER BY variety_code, crop_code, created_at DESC
      ) indent ON bsp.variety_code = indent.variety_code 
        AND bsp.crop_code = indent.crop_code
      WHERE bsp.is_active = 1
        AND bsp.variety_code IS NOT NULL
        AND bsp.variety_code != ''
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
        ${userFilter}
        ${searchNameFilter}
        ${yearRangeFilter}
      ORDER BY bsp.variety_code, bsp.crop_code, bsp.id
    `;

            console.log('Variety Data Query:', varietyDataQuery);

            const varietyData = await db.sequelize.query(varietyDataQuery, {
                type: db.sequelize.QueryTypes.SELECT
            });

            console.log('Variety Data found:', varietyData.length);

            if (!varietyData || varietyData.length === 0) {
                return response(res, status.DATA_AVAILABLE, 200, {
                    status: 'success',
                    message: 'No variety data found for the given filters',
                    summary: {
                        total_varieties: 0,
                        total_entries: 0,
                        total_users: 0,
                        total_bsp_ids: 0,
                        total_target_quantity: 0,
                        total_processed_quantity: 0,
                        total_lifting_quantity: 0,
                        total_allocation_ids: 0,
                        total_allocated_quantity: 0
                    },
                    varieties_data: [],
                    applied_filters: {
                        year: yearFromRequest,
                        season: seasonFromRequest,
                        cropType: cropTypeFromRequest,
                        user_id: userIdFromRequest,
                        user_name: userNameFromRequest
                    }
                });
            }

            const bspIds = varietyData.map(item => item.bsp_id).filter(id => id);
            const uniqueVarietyCodes = [...new Set(varietyData.map(item => item.variety_code))].filter(code => code);

            console.log('Unique Variety Codes:', uniqueVarietyCodes);
            console.log('BSP IDs:', bspIds);


            let allocationIdsByVariety = {};

            if (yearNumber && seasonFromRequest && uniqueVarietyCodes.length > 0) {
                try {

                    const allocationYear = yearNumber; // 2024


                    const allocationQuery = `
          SELECT 
            variety_code,
            crop_code,
            array_agg(id ORDER BY id) as allocation_ids,
            COUNT(id) as allocation_count
          FROM allocation_to_indentor_for_lifting_seeds
          WHERE year = ${allocationYear}
            AND season = '${seasonFromRequest}'
            AND variety_code IN (${uniqueVarietyCodes.map(code => `'${code}'`).join(',')})
            AND is_active = 1
          GROUP BY variety_code, crop_code
          ORDER BY variety_code, crop_code
        `;

                    console.log('Allocation Query (Method 1):', allocationQuery);

                    const allocationResults = await db.sequelize.query(allocationQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    console.log('Allocation Results (Method 1):', allocationResults);

                    if (allocationResults.length > 0) {
                        allocationResults.forEach(item => {
                            const key = `${item.variety_code}_${item.crop_code}`;
                            allocationIdsByVariety[key] = {
                                allocation_ids: item.allocation_ids || [],
                                allocation_count: parseInt(item.allocation_count) || 0
                            };
                        });
                    } else {
                        // **METHOD 2: Try without year filter**
                        console.log('Method 1 failed, trying Method 2...');

                        const allocationQuery2 = `
            SELECT 
              variety_code,
              crop_code,
              array_agg(id ORDER BY id) as allocation_ids,
              COUNT(id) as allocation_count
            FROM allocation_to_indentor_for_lifting_seeds
            WHERE season = '${seasonFromRequest}'
              AND variety_code IN (${uniqueVarietyCodes.map(code => `'${code}'`).join(',')})
              AND is_active = 1
            GROUP BY variety_code, crop_code
            ORDER BY variety_code, crop_code
          `;

                        console.log('Allocation Query (Method 2):', allocationQuery2);

                        const allocationResults2 = await db.sequelize.query(allocationQuery2, {
                            type: db.sequelize.QueryTypes.SELECT
                        });

                        console.log('Allocation Results (Method 2):', allocationResults2);

                        if (allocationResults2.length > 0) {
                            allocationResults2.forEach(item => {
                                const key = `${item.variety_code}_${item.crop_code}`;
                                allocationIdsByVariety[key] = {
                                    allocation_ids: item.allocation_ids || [],
                                    allocation_count: parseInt(item.allocation_count) || 0
                                };
                            });
                        } else {
                            // **METHOD 3: Try with any year (most recent)**
                            console.log('Method 2 failed, trying Method 3...');

                            const allocationQuery3 = `
              SELECT 
                variety_code,
                crop_code,
                array_agg(id ORDER BY year DESC, id DESC) as allocation_ids,
                COUNT(id) as allocation_count
            FROM allocation_to_indentor_for_lifting_seeds
            WHERE variety_code IN (${uniqueVarietyCodes.map(code => `'${code}'`).join(',')})
                AND is_active = 1
            GROUP BY variety_code, crop_code
            ORDER BY variety_code, crop_code
            `;

                            console.log('Allocation Query (Method 3):', allocationQuery3);

                            const allocationResults3 = await db.sequelize.query(allocationQuery3, {
                                type: db.sequelize.QueryTypes.SELECT
                            });

                            console.log('Allocation Results (Method 3):', allocationResults3);

                            if (allocationResults3.length > 0) {
                                allocationResults3.forEach(item => {
                                    const key = `${item.variety_code}_${item.crop_code}`;
                                    allocationIdsByVariety[key] = {
                                        allocation_ids: item.allocation_ids || [],
                                        allocation_count: parseInt(item.allocation_count) || 0
                                    };
                                });
                            }
                        }
                    }

                } catch (error) {
                    console.error('Error fetching allocation IDs:', error.message);
                }
            }

            console.log('Allocation IDs by variety:', allocationIdsByVariety);

            // ============ STEP 2: FETCH TARGET QUANTITY ============
            let varietyTargetQuantityData = {};

            if (uniqueVarietyCodes.length > 0) {
                try {
                    const targetQuantityQuery = `
          SELECT 
            bsp.variety_code,
            bsp.crop_code,
            SUM(
              CASE 
                WHEN bspc.target_qunatity IS NULL THEN 0
                WHEN TRIM(bspc.target_qunatity::TEXT) = '' THEN 0
                ELSE COALESCE(CAST(bspc.target_qunatity AS FLOAT), 0)
              END
            ) as total_target_quantity_for_variety,
            
            COUNT(DISTINCT bsp.id) as total_bsp_ids_for_variety
            
          FROM bsp_proforma_1s bsp
          INNER JOIN bsp_proforma_1_bspcs bspc ON bsp.id = bspc.bspc_proforma_1_id
          
          WHERE bsp.variety_code IN (${uniqueVarietyCodes.map(code => `'${code}'`).join(',')})
            AND bsp.is_active = 1
            ${yearFilter}
            ${seasonFilter}
            ${cropCodeFilter}
            ${userFilter}
            
          GROUP BY bsp.variety_code, bsp.crop_code
        `;

                    const quantityResults = await db.sequelize.query(targetQuantityQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    quantityResults.forEach(item => {
                        const key = `${item.variety_code}_${item.crop_code}`;
                        varietyTargetQuantityData[key] = {
                            total_target_quantity: parseFloat(item.total_target_quantity_for_variety) || 0,
                            total_bsp_ids: parseInt(item.total_bsp_ids_for_variety) || 0
                        };
                    });

                    if (quantityResults.length === 0) {
                        const altQuery = `
            SELECT 
              bsp.variety_code,
              bsp.crop_code,
              SUM(COALESCE(bspc.target_qunatity, 0)) as total_target_quantity_for_variety
            FROM bsp_proforma_1s bsp
            INNER JOIN bsp_proforma_1_bspcs bspc ON bsp.id = bspc.bspc_proforma_1_id
            WHERE bsp.variety_code = '${uniqueVarietyCodes[0]}'
              AND bsp.is_active = 1
              ${yearFilter}
              ${seasonFilter}
              ${cropCodeFilter}
              ${userFilter}
            GROUP BY bsp.variety_code, bsp.crop_code
          `;

                        const altResults = await db.sequelize.query(altQuery, {
                            type: db.sequelize.QueryTypes.SELECT
                        });

                        altResults.forEach(item => {
                            const key = `${item.variety_code}_${item.crop_code}`;
                            varietyTargetQuantityData[key] = {
                                total_target_quantity: parseFloat(item.total_target_quantity_for_variety) || 0,
                                total_bsp_ids: 1
                            };
                        });
                    }

                } catch (error) {
                    console.error('Error fetching target quantity:', error.message);
                }
            }

            // ============ STEP 3: FETCH PROCESSED QUANTITY ============
            let varietyProcessedQuantityData = {};
            let lotDetailsByVariety = {};

            if (yearNumber && seasonFromRequest && uniqueVarietyCodes.length > 0) {
                try {
                    const processedQuantityQuery = `
          SELECT 
            spr.variety_code,
            spr.crop_code,
            spr.lot_no,
            spr.total_processed_qty,
            spr.lot_qty,
            spr.class_of_seed,
            spr.no_of_bags,
            spr.godown_no,
            spr.stack_no,
            MAX(stl.status) as stl_status,
            MAX(stl.germination) as germination,
            MAX(stl.pure_seed) as pure_seed
          FROM seed_processing_register spr
          LEFT JOIN stl_report_status stl ON spr.lot_no = stl.lot_no 
            AND spr.year = stl.year 
            AND spr.season = stl.season
            AND spr.crop_code = stl.crop_code
          WHERE spr.year = ${yearNumber}
            AND spr.season = '${seasonFromRequest}'
            AND spr.variety_code IN (${uniqueVarietyCodes.map(code => `'${code}'`).join(',')})
            AND spr.is_active = 1
            AND spr.total_processed_qty IS NOT NULL
            AND (stl.status IS NULL OR LOWER(stl.status) = 'success')
          GROUP BY spr.variety_code, spr.crop_code, spr.lot_no, spr.total_processed_qty, 
                   spr.lot_qty, spr.class_of_seed, spr.no_of_bags, spr.godown_no, spr.stack_no
          ORDER BY spr.variety_code, spr.crop_code, spr.lot_no
        `;

                    const processedResults = await db.sequelize.query(processedQuantityQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    const processedByVariety = {};
                    processedResults.forEach(item => {
                        const key = `${item.variety_code}_${item.crop_code}`;
                        const processedQty = parseFloat(item.total_processed_qty) || 0;

                        if (!processedByVariety[key]) {
                            processedByVariety[key] = {
                                total_processed_quantity: 0,
                                total_records: 0,
                                lot_details: [],
                                unique_lots: new Set()
                            };
                        }

                        const lotKey = `${item.lot_no}_${item.variety_code}_${processedQty}`;
                        if (processedByVariety[key].unique_lots.has(lotKey)) {
                            return;
                        }

                        processedByVariety[key].unique_lots.add(lotKey);
                        processedByVariety[key].total_processed_quantity += processedQty;
                        processedByVariety[key].total_records += 1;

                        processedByVariety[key].lot_details.push({
                            lot_no: item.lot_no,
                            processed_quantity: processedQty,
                            lot_qty: item.lot_qty,
                            class_of_seed: item.class_of_seed,
                            no_of_bags: item.no_of_bags,
                            godown_no: item.godown_no,
                            stack_no: item.stack_no,
                            stl_status: item.stl_status || 'No STL',
                            germination: item.germination,
                            pure_seed: item.pure_seed
                        });

                        if (!lotDetailsByVariety[key]) {
                            lotDetailsByVariety[key] = [];
                        }
                        lotDetailsByVariety[key].push({
                            lot_no: item.lot_no,
                            processed_quantity: processedQty,
                            lot_qty: item.lot_qty,
                            class_of_seed: item.class_of_seed,
                            no_of_bags: item.no_of_bags,
                            godown_no: item.godown_no,
                            stack_no: item.stack_no,
                            stl_status: item.stl_status || 'No STL',
                            germination: item.germination,
                            pure_seed: item.pure_seed
                        });
                    });

                    Object.keys(processedByVariety).forEach(key => {
                        varietyProcessedQuantityData[key] = {
                            total_processed_quantity: processedByVariety[key].total_processed_quantity,
                            total_records: processedByVariety[key].total_records,
                            lot_details: processedByVariety[key].lot_details,
                            total_lots: processedByVariety[key].lot_details.length,
                            unique_lots_count: processedByVariety[key].unique_lots.size
                        };
                    });

                } catch (error) {
                    console.error('Error fetching processed quantity:', error.message);
                }
            }

            // ============ STEP 4: FETCH LIFTING QUANTITY ============
            let varietyLiftingQuantityData = {};
            let liftingDetailsByVariety = {};

            if (yearNumber && seasonFromRequest && uniqueVarietyCodes.length > 0) {
                try {
                    const liftingQuantityQuery = `
          SELECT 
            variety_code,
            crop_code,
            SUM((bag_weight * no_of_bag)) as total_lifting_quantity,
            COUNT(DISTINCT id) as total_lifting_records
          FROM lifting_seed_details
          WHERE year = ${yearNumber}
            AND season = '${seasonFromRequest}'
            AND variety_code IN (${uniqueVarietyCodes.map(code => `'${code}'`).join(',')})
            AND is_self = 0
            AND bag_weight IS NOT NULL
            AND no_of_bag IS NOT NULL
          GROUP BY variety_code, crop_code
          ORDER BY variety_code, crop_code
        `;

                    const liftingResults = await db.sequelize.query(liftingQuantityQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    const liftingDetailsQuery = `
          SELECT DISTINCT ON (variety_code, crop_code, lifting_bill_no, spa_code, (bag_weight * no_of_bag))
            variety_code,
            crop_code,
            (bag_weight * no_of_bag) as lifting_quantity,
            bag_weight,
            no_of_bag,
            lifting_bill_no,
            user_id,
            per_unit_price,
            total_price,
            final_payable_amt,
            spa_code,
            breeder_class
          FROM lifting_seed_details
          WHERE year = ${yearNumber}
            AND season = '${seasonFromRequest}'
            AND variety_code IN (${uniqueVarietyCodes.map(code => `'${code}'`).join(',')})
            AND is_self = 0
            AND bag_weight IS NOT NULL
            AND no_of_bag IS NOT NULL
          ORDER BY variety_code, crop_code, lifting_bill_no, spa_code, lifting_quantity
        `;

                    const liftingDetailsResults = await db.sequelize.query(liftingDetailsQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    liftingResults.forEach(item => {
                        const key = `${item.variety_code}_${item.crop_code}`;
                        varietyLiftingQuantityData[key] = {
                            total_lifting_quantity: parseFloat(item.total_lifting_quantity) || 0,
                            total_lifting_records: parseInt(item.total_lifting_records) || 0
                        };
                    });

                    const liftingByVariety = {};
                    liftingDetailsResults.forEach(item => {
                        const key = `${item.variety_code}_${item.crop_code}`;
                        const liftingQty = parseFloat(item.lifting_quantity) || 0;

                        if (!liftingByVariety[key]) {
                            liftingByVariety[key] = {
                                lifting_details: []
                            };
                        }

                        const isDuplicate = liftingByVariety[key].lifting_details.some(detail =>
                            detail.lifting_bill_no === item.lifting_bill_no &&
                            detail.spa_code === item.spa_code &&
                            Math.abs(detail.lifting_quantity - liftingQty) < 0.01
                        );

                        if (!isDuplicate) {
                            liftingByVariety[key].lifting_details.push({
                                lifting_quantity: liftingQty,
                                bag_weight: item.bag_weight,
                                no_of_bag: item.no_of_bag,
                                lifting_bill_no: item.lifting_bill_no,
                                user_id: item.user_id,
                                per_unit_price: item.per_unit_price,
                                total_price: item.total_price,
                                final_payable_amt: item.final_payable_amt,
                                spa_code: item.spa_code,
                                breeder_class: item.breeder_class
                            });
                        }
                    });

                    Object.keys(liftingByVariety).forEach(key => {
                        if (!liftingDetailsByVariety[key]) {
                            liftingDetailsByVariety[key] = [];
                        }
                        liftingDetailsByVariety[key] = liftingByVariety[key].lifting_details;
                    });

                } catch (error) {
                    console.error('Error fetching lifting quantity:', error.message);
                }
            }

            const varietyWiseData = {};

            varietyData.forEach(item => {
                const key = `${item.variety_code}_${item.crop_code}`;

                if (!varietyWiseData[key]) {
                    const processedData = varietyProcessedQuantityData[key];
                    const liftingData = varietyLiftingQuantityData[key];
                    const targetData = varietyTargetQuantityData[key];
                    const allocationData = allocationIdsByVariety[key];

                    let totalProcessedQty = 0;
                    let uniqueLotDetails = [];
                    let uniqueLotSet = new Set();

                    if (processedData && processedData.lot_details) {
                        processedData.lot_details.forEach(lot => {
                            const lotKey = `${lot.lot_no}_${lot.processed_quantity}`;
                            if (!uniqueLotSet.has(lotKey)) {
                                uniqueLotSet.add(lotKey);
                                totalProcessedQty += lot.processed_quantity || 0;
                                uniqueLotDetails.push(lot);
                            }
                        });
                    }

                    const totalLiftingQty = liftingData ? liftingData.total_lifting_quantity : 0;
                    const totalTargetQty = targetData ? targetData.total_target_quantity : 0;
                    const allocationIds = allocationData ? allocationData.allocation_ids : [];
                    const allocationCount = allocationData ? allocationData.allocation_count : 0;

                    varietyWiseData[key] = {
                        variety_code: item.variety_code,
                        variety_name: item.variety_name || item.variety_code,
                        variety_hindi_name: item.variety_hindi_name || '',
                        variety_class: item.variety_class || '',
                        variety_release_year: item.variety_release_year || '',
                        crop_code: item.crop_code,
                        crop_name: item.crop_name || item.crop_code,
                        crop_hindi_name: item.crop_hindi_name || '',
                        crop_group: item.crop_group || '',
                        total_entries: 0,
                        total_users: new Set(),
                        bsp_ids: [],
                        user_ids: [],
                        // **CHANGED: Removed user_ids_sample since we'll use bsp_ids**
                        // **Variety-wise quantities**
                        total_target_quantity: totalTargetQty,
                        total_processed_quantity: totalProcessedQty,
                        total_lifting_quantity: totalLiftingQty,
                        // **Allocation data**
                        allocation_ids: allocationIds,
                        allocation_count: allocationCount,
                        total_allocated_quantity: 0,
                        allocation_counter_records: 0,
                        // **Lot details**
                        lot_details: uniqueLotDetails,
                        total_lots: uniqueLotDetails.length,
                        // **Lifting details**
                        lifting_details: liftingDetailsByVariety[key] || [],
                        total_lifting_records: liftingData ? liftingData.total_lifting_records : 0,
                        // **Calculated fields**
                        balance_quantity: 0,
                        available_quantity: 0,
                        unique_lot_set: uniqueLotSet
                    };

                    varietyWiseData[key].balance_quantity = totalTargetQty - totalProcessedQty;
                    varietyWiseData[key].available_quantity = totalProcessedQty - totalLiftingQty;
                }

                const variety = varietyWiseData[key];

                if (item.bsp_id && !variety.bsp_ids.includes(item.bsp_id)) {
                    variety.bsp_ids.push(item.bsp_id);
                }

                if (item.user_id) {
                    variety.total_users.add(item.user_id);
                    if (!variety.user_ids.includes(item.user_id)) {
                        variety.user_ids.push(item.user_id);
                    }
                }

                variety.total_entries += 1;
            });

            // ============ NEW STEP: FETCH ALLOCATED QUANTITY FROM PRODUCTION COUNTERS ============
            console.log('Variety Wise Data with bsp_ids:', Object.keys(varietyWiseData).map(key => ({
                variety_code: varietyWiseData[key].variety_code,
                bsp_ids: varietyWiseData[key].bsp_ids,
                allocation_ids: varietyWiseData[key].allocation_ids
            })));

            // Create promises array for all allocation queries
            const allocationPromises = Object.keys(varietyWiseData).map(async (key) => {
                const variety = varietyWiseData[key];

                if (variety.allocation_ids && variety.allocation_ids.length > 0 &&
                    variety.bsp_ids && variety.bsp_ids.length > 0) {

                    const allocationIds = variety.allocation_ids;
                    const bspSampleIds = variety.bsp_ids.slice(0, 5); // Use bsp_ids instead of user_ids

                    console.log(`Fetching allocated quantity for ${variety.variety_code}:`);
                    console.log('  Allocation IDs:', allocationIds);
                    console.log('  BSP Sample IDs (from bsp_proforma_1s.id):', bspSampleIds);

                    try {
                        // **CHANGED: Now using bsp_proforma_1s.id (bsp_ids) to match with production_center_id**
                        const allocatedQuantityQuery = `
            SELECT 
              SUM(COALESCE(ailspc.allocated_quantity, 0)) as total_allocated_quantity,
              COUNT(DISTINCT ailspc.id) as allocation_counter_records
            FROM allocation_to_indentor_for_lifting_seed_production_cnters ailspc
            WHERE ailspc.allocation_to_indentor_for_lifting_seed_id IN (${allocationIds.join(',')})
              AND ailspc.production_center_id IN (${bspSampleIds.join(',')})
              AND COALESCE(ailspc.allocated_quantity, 0) > 0
          `;

                        console.log('Allocated Quantity Query for', variety.variety_code, ':', allocatedQuantityQuery);

                        const allocatedQuantityResults = await db.sequelize.query(allocatedQuantityQuery, {
                            type: db.sequelize.QueryTypes.SELECT
                        });

                        console.log('Allocated Quantity Results for', variety.variety_code, ':', allocatedQuantityResults);

                        if (allocatedQuantityResults && allocatedQuantityResults.length > 0) {
                            const result = allocatedQuantityResults[0];
                            variety.total_allocated_quantity = parseFloat(result.total_allocated_quantity) || 0;
                            variety.allocation_counter_records = parseInt(result.allocation_counter_records) || 0;

                            console.log(`Allocated quantity for ${variety.variety_code}: ${variety.total_allocated_quantity}`);
                        } else {
                            console.log(`No allocated quantity found for ${variety.variety_code}`);
                        }
                    } catch (error) {
                        console.error(`Error fetching allocated quantity for ${variety.variety_code}:`, error.message);
                    }
                }
            });

            // Wait for all allocation queries to complete
            await Promise.all(allocationPromises);

            const varietiesArray = Object.values(varietyWiseData).map(variety => {
                const targetVsProcessedPercentage = variety.total_target_quantity > 0 ?
                    ((variety.total_processed_quantity / variety.total_target_quantity) * 100).toFixed(2) + '%' : '0%';

                const processedVsLiftingPercentage = variety.total_processed_quantity > 0 ?
                    ((variety.total_lifting_quantity / variety.total_processed_quantity) * 100).toFixed(2) + '%' : '0%';

                const allocatedVsTargetPercentage = variety.total_target_quantity > 0 ?
                    ((variety.total_allocated_quantity / variety.total_target_quantity) * 100).toFixed(2) + '%' : '0%';

                const allocatedVsProcessedPercentage = variety.total_processed_quantity > 0 ?
                    ((variety.total_allocated_quantity / variety.total_processed_quantity) * 100).toFixed(2) + '%' : '0%';

                const remainingPercentage = variety.total_target_quantity > 0 ?
                    ((variety.balance_quantity / variety.total_target_quantity) * 100).toFixed(2) + '%' : '0%';

                const availableVsProcessedPercentage = variety.total_processed_quantity > 0 ?
                    ((variety.available_quantity / variety.total_processed_quantity) * 100).toFixed(2) + '%' : '0%';

                const lotSummary = variety.lot_details.slice(0, 5).map(lot => ({
                    lot_no: lot.lot_no,
                    processed_quantity: lot.processed_quantity,
                    stl_status: lot.stl_status,
                    germination: lot.germination,
                    pure_seed: lot.pure_seed
                }));

                const liftingSummary = [];
                const seenLiftingKeys = new Set();

                variety.lifting_details.slice(0, 10).forEach(lifting => {
                    const liftingKey = `${lifting.lifting_bill_no}_${lifting.spa_code}_${lifting.lifting_quantity}`;
                    if (!seenLiftingKeys.has(liftingKey)) {
                        seenLiftingKeys.add(liftingKey);
                        liftingSummary.push({
                            lifting_quantity: lifting.lifting_quantity,
                            lifting_bill_no: lifting.lifting_bill_no,
                            spa_code: lifting.spa_code
                        });
                    }
                });

                return {
                    variety_code: variety.variety_code,
                    variety_name: variety.variety_name,
                    variety_hindi_name: variety.variety_hindi_name,
                    variety_class: variety.variety_class,
                    variety_release_year: variety.variety_release_year,
                    crop_code: variety.crop_code,
                    crop_name: variety.crop_name,
                    crop_hindi_name: variety.crop_hindi_name,
                    crop_group: variety.crop_group,
                    total_entries: variety.total_entries,
                    total_users: variety.total_users.size,
                    total_bsp_ids: variety.bsp_ids.length,
                    bsp_ids_sample: variety.bsp_ids.slice(0, 5), // Using bsp_ids_sample
                    user_ids: variety.user_ids,
                    // **CHANGED: Removed user_ids_sample from response**
                    // **Allocation data**
                    allocation_ids: variety.allocation_ids || [],
                    allocation_count: variety.allocation_count || 0,
                    allocation_ids_sample: (variety.allocation_ids || []).slice(0, 5),
                    total_allocated_quantity: variety.total_allocated_quantity || 0,
                    allocation_counter_records: variety.allocation_counter_records || 0,
                    // **All quantities**
                    total_target_quantity: variety.total_target_quantity,
                    total_processed_quantity: variety.total_processed_quantity,
                    total_lifting_quantity: variety.total_lifting_quantity,
                    balance_quantity: variety.balance_quantity,
                    available_quantity: variety.available_quantity,
                    // **Lot details**
                    total_lots: variety.total_lots,
                    lot_details_summary: lotSummary,
                    // **Lifting details**
                    total_lifting_records: variety.total_lifting_records,
                    lifting_details_summary: liftingSummary,

                    quantity_analysis: {
                        target: variety.total_target_quantity,
                        processed: variety.total_processed_quantity,
                        lifting: variety.total_lifting_quantity,
                        allocated: variety.total_allocated_quantity,
                        available: variety.available_quantity,
                        balance: variety.balance_quantity,
                        processed_percentage: targetVsProcessedPercentage,
                        lifting_percentage: processedVsLiftingPercentage,
                        allocated_vs_target_percentage: allocatedVsTargetPercentage,
                        allocated_vs_processed_percentage: allocatedVsProcessedPercentage,
                        available_percentage: availableVsProcessedPercentage,
                        remaining_percentage: remainingPercentage,
                        processing_status: variety.balance_quantity > 0 ? 'Pending Processing' :
                            variety.balance_quantity < 0 ? 'Over Processed' : 'Processing Completed',
                        lifting_status: variety.available_quantity > 0 ? 'Available for Lifting' :
                            variety.available_quantity < 0 ? 'Over Lifted' : 'Fully Lifted',
                        allocation_status: variety.total_allocated_quantity > 0 ? 'Allocated' : 'Not Allocated',
                        overall_status: variety.balance_quantity > 0 ? 'In Progress' :
                            (variety.balance_quantity <= 0 && variety.available_quantity > 0) ? 'Ready for Lifting' :
                                (variety.balance_quantity <= 0 && variety.available_quantity <= 0) ? 'Completed' : 'In Progress'
                    }
                };
            });

            varietiesArray.sort((a, b) => a.variety_code.localeCompare(b.variety_code));

            const totalSummary = {
                total_varieties: varietiesArray.length,
                total_unique_variety_codes: uniqueVarietyCodes.length,
                total_entries: varietyData.length,
                total_target_quantity: varietiesArray.reduce((sum, variety) => sum + variety.total_target_quantity, 0),
                total_processed_quantity: varietiesArray.reduce((sum, variety) => sum + variety.total_processed_quantity, 0),
                total_lifting_quantity: varietiesArray.reduce((sum, variety) => sum + variety.total_lifting_quantity, 0),
                total_balance_quantity: varietiesArray.reduce((sum, variety) => sum + variety.balance_quantity, 0),
                total_available_quantity: varietiesArray.reduce((sum, variety) => sum + variety.available_quantity, 0),
                total_allocation_records: varietiesArray.reduce((sum, variety) => sum + variety.allocation_count, 0),
                total_allocated_quantity: varietiesArray.reduce((sum, variety) => sum + variety.total_allocated_quantity, 0)
            };

            const responseData = {
                status: 'success',
                message: 'Variety-wise report with target, processed, lifting and allocated quantities fetched successfully',

                applied_filters: {
                    year: yearFromRequest,
                    season: seasonFromRequest,
                    cropType: cropTypeFromRequest,
                    user_id: userIdFromRequest,
                    user_name: userNameFromRequest
                },

                summary: totalSummary,

                varieties_data: varietiesArray,

                metadata: {
                    timestamp: new Date().toISOString(),
                    total_variety_records: varietyData.length,
                    unique_variety_codes: uniqueVarietyCodes.length,
                    data_sources: {
                        bsp_proforma_1s: "Variety codes and BSP IDs",
                        indent_of_breederseeds: "Variety and crop names (primary source)",
                        bsp_proforma_1_bspcs: "Target quantities",
                        seed_processing_register: "Processed quantities with lot details",
                        stl_report_status: "STL testing status",
                        lifting_seed_details: "Lifting quantities (where is_self = 0)",
                        allocation_to_indentor_for_lifting_seeds: "Allocation IDs",
                        allocation_to_indentor_for_lifting_seed_production_cnters: "Allocated quantities"
                    },
                    notes: [
                        "Target quantities fetched from bsp_proforma_1_bspcs table",
                        "Allocation IDs fetched from allocation_to_indentor_for_lifting_seeds table",
                        "Allocated quantities fetched from allocation_to_indentor_for_lifting_seed_production_cnters table",
                        "Join conditions:",
                        "  - allocation_to_indentor_for_lifting_seed_id IN (allocation_ids)",
                        "  - production_center_id IN (bsp_ids_sample)",
                        "Both conditions must match for allocated quantity to be shown",
                        "Empty strings in target_qunatity are treated as 0",
                        "Processed quantities include both with and without STL status"
                    ],
                    allocation_debug: {
                        year_used: yearNumber,
                        season_used: seasonFromRequest,
                        variety_codes_searched: uniqueVarietyCodes,
                        allocation_found: Object.keys(allocationIdsByVariety).length > 0,
                        total_allocation_ids: Object.values(allocationIdsByVariety).reduce((sum, data) => sum + (data.allocation_ids ? data.allocation_ids.length : 0), 0),
                        total_bsp_ids: bspIds.length,
                        join_type: "production_center_id based join (with bsp_proforma_1s.id)",
                        allocation_query_condition: "ailspc.production_center_id IN (bsp_ids_sample)"
                    }
                }
            };

            console.log('Final Response - Summary:', {
                total_allocation_records: totalSummary.total_allocation_records,
                total_allocated_quantity: totalSummary.total_allocated_quantity
            });

            console.log('Final Response - Varieties allocated quantity check:');
            varietiesArray.forEach(variety => {
                console.log(`  ${variety.variety_code}: allocated=${variety.total_allocated_quantity}, allocation_ids=${variety.allocation_ids.length}, bsp_ids_sample=${variety.bsp_ids_sample.length}`);
            });

            return response(res, status.DATA_AVAILABLE, 200, responseData);

        } catch (error) {
            console.error('Error in getVarietyWiseReport2:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                error: error.message,
                details: "Error fetching variety-wise report"
            });
        }
    };

    static getCropCodesWithVarietiesLokeshBackup = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            const {
                year: yearFromRequest,
                season: seasonFromRequest,
                cropType: cropTypeFromRequest,
                user_id: userIdFromRequest,
                user_name: userNameFromRequest,
                search_filter,
                year_from,
                year_to
            } = searchData;

            let userFilter = '';
            if (userIdFromRequest && userIdFromRequest !== '' && userIdFromRequest !== 0) {
                userFilter = `AND bsp.user_id = ${userIdFromRequest}`;
                console.log(`Applying user filter for user_id: ${userIdFromRequest}`);
            } else {
                console.log('No user_id provided, fetching all users data');
            }

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string'
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            // YEAR CONVERSION
            let yearNumber = null;
            if (yearFromRequest) {
                yearNumber = parseInt(yearFromRequest.split('-')[0]);
            }

            // CROP TYPE FILTER
            let cropCodeFilter = '';

            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropCodeFilter = `AND bsp.crop_code LIKE 'A%'`;
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropCodeFilter = `AND bsp.crop_code LIKE 'H%'`;
            } else if (cropTypeFromRequest) {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropCodeFilter = `AND bsp.crop_code LIKE '${firstLetter}%'`;
            }

            // YEAR AND SEASON FILTERS
            let yearFilter = '';
            let seasonFilter = '';

            if (yearNumber) {
                yearFilter = `AND bsp.year = ${yearNumber}`;
            }

            if (seasonFromRequest) {
                seasonFilter = `AND bsp.season = '${seasonFromRequest}'`;
            }

            let searchNameFilter = '';
            if (userNameFromRequest && userNameFromRequest.trim() !== '') {
                try {
                    const userDetails = await db.userModel.findOne({
                        where: {
                            name: { [Op.iLike]: `%${userNameFromRequest}%` }
                        },
                        attributes: ['id'],
                        raw: true
                    });

                    if (userDetails && userDetails.id) {
                        searchNameFilter = `AND bsp.user_id = ${userDetails.id}`;
                        console.log(`Found user_id ${userDetails.id} for user_name: ${userNameFromRequest}`);
                    } else {
                        console.log(`No user found with name: ${userNameFromRequest}`);
                    }
                } catch (error) {
                    console.warn('Error searching user by name:', error.message);
                }
            }

            let yearRangeFilter = '';
            if (year_from && year_to) {
                const yearFromNum = parseInt(year_from.split('-')[0]);
                const yearToNum = parseInt(year_to.split('-')[0]);
                yearRangeFilter = `AND bsp.year BETWEEN ${yearFromNum} AND ${yearToNum}`;
            } else if (year_from) {
                const yearFromNum = parseInt(year_from.split('-')[0]);
                yearRangeFilter = `AND bsp.year >= ${yearFromNum}`;
            } else if (year_to) {
                const yearToNum = parseInt(year_to.split('-')[0]);
                yearRangeFilter = `AND bsp.year <= ${yearToNum}`;
            }

            // MAIN QUERY: Crop codes with IDs and variety details
            const cropDataQuery = `
      SELECT 
        bsp.crop_code,
        mc.crop_name,
        mc.hindi_name,
        mc.scientific_name,
        mc.botanic_name,
        mc.crop_group,
        mc.season as crop_season,
        bsp.variety_code,
        bsp.id as bsp_id,
        bsp.user_id,
        bsp.is_freezed,
        bsp.is_final_submit,
        bsp.production_type,
        bsp.ref_no,
        bsp.variety_line_code,
        bsp.created_at
      FROM bsp_proforma_1s bsp
      LEFT JOIN m_crops mc ON bsp.crop_code = mc.crop_code AND mc.is_active = 1
      WHERE bsp.is_active = 1
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
        ${userFilter}
        ${searchNameFilter}
        ${yearRangeFilter}
      ORDER BY bsp.crop_code, bsp.variety_code, bsp.id
    `;

            console.log('Executing Query:', cropDataQuery);

            const cropData = await db.sequelize.query(cropDataQuery, {
                type: db.sequelize.QueryTypes.SELECT
            });

            console.log(`Fetched ${cropData.length} records`);

            if (!cropData || cropData.length === 0) {
                return response(res, status.DATA_AVAILABLE, 200, {
                    status: 'success',
                    message: 'No data found for the given filters',
                    summary: {
                        total_crops: 0,
                        total_varieties: 0,
                        total_entries: 0,
                        total_users: 0,
                        total_bsp_ids: 0,
                        total_target_quantity: 0,
                        total_processed_quantity: 0,
                        total_lifting_quantity: 0,
                        total_allocated_quantity: 0
                    },
                    crops_data: [],
                    applied_filters: {
                        year: yearFromRequest,
                        season: seasonFromRequest,
                        cropType: cropTypeFromRequest,
                        user_id: userIdFromRequest,
                        user_name: userNameFromRequest,
                        search_filter: search_filter,
                        year_from: year_from,
                        year_to: year_to
                    }
                });
            }

            const bspIds = cropData.map(item => item.bsp_id).filter(id => id);
            const uniqueCropCodes = [...new Set(cropData.map(item => item.crop_code))];

            // ============ STEP 1: GET ALLOCATION IDs FOR CROPS ============
            let allocationIdsByCrop = {};

            if (yearNumber && seasonFromRequest && uniqueCropCodes.length > 0) {
                try {
                    const allocationYear = yearNumber;

                    // METHOD 1: Try with year and season filter
                    const allocationQuery = `
          SELECT 
            crop_code,
            array_agg(id ORDER BY id) as allocation_ids,
            COUNT(id) as allocation_count
          FROM allocation_to_indentor_for_lifting_seeds
          WHERE year = ${allocationYear}
            AND season = '${seasonFromRequest}'
            AND crop_code IN (${uniqueCropCodes.map(code => `'${code}'`).join(',')})
            AND is_active = 1
          GROUP BY crop_code
          ORDER BY crop_code
        `;

                    console.log('Allocation Query for Crops (Method 1):', allocationQuery);

                    const allocationResults = await db.sequelize.query(allocationQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    console.log('Allocation Results for Crops (Method 1):', allocationResults);

                    if (allocationResults.length > 0) {
                        allocationResults.forEach(item => {
                            allocationIdsByCrop[item.crop_code] = {
                                allocation_ids: item.allocation_ids || [],
                                allocation_count: parseInt(item.allocation_count) || 0
                            };
                        });
                    } else {
                        // METHOD 2: Try without year filter
                        console.log('Method 1 failed, trying Method 2...');

                        const allocationQuery2 = `
            SELECT 
              crop_code,
              array_agg(id ORDER BY id) as allocation_ids,
              COUNT(id) as allocation_count
            FROM allocation_to_indentor_for_lifting_seeds
            WHERE season = '${seasonFromRequest}'
              AND crop_code IN (${uniqueCropCodes.map(code => `'${code}'`).join(',')})
              AND is_active = 1
            GROUP BY crop_code
            ORDER BY crop_code
          `;

                        console.log('Allocation Query for Crops (Method 2):', allocationQuery2);

                        const allocationResults2 = await db.sequelize.query(allocationQuery2, {
                            type: db.sequelize.QueryTypes.SELECT
                        });

                        console.log('Allocation Results for Crops (Method 2):', allocationResults2);

                        if (allocationResults2.length > 0) {
                            allocationResults2.forEach(item => {
                                allocationIdsByCrop[item.crop_code] = {
                                    allocation_ids: item.allocation_ids || [],
                                    allocation_count: parseInt(item.allocation_count) || 0
                                };
                            });
                        } else {
                            // METHOD 3: Try with any year (most recent)
                            console.log('Method 2 failed, trying Method 3...');

                            const allocationQuery3 = `
              SELECT 
                crop_code,
                array_agg(id ORDER BY year DESC, id DESC) as allocation_ids,
                COUNT(id) as allocation_count
              FROM allocation_to_indentor_for_lifting_seeds
              WHERE crop_code IN (${uniqueCropCodes.map(code => `'${code}'`).join(',')})
                AND is_active = 1
              GROUP BY crop_code
              ORDER BY crop_code
            `;

                            console.log('Allocation Query for Crops (Method 3):', allocationQuery3);

                            const allocationResults3 = await db.sequelize.query(allocationQuery3, {
                                type: db.sequelize.QueryTypes.SELECT
                            });

                            console.log('Allocation Results for Crops (Method 3):', allocationResults3);

                            if (allocationResults3.length > 0) {
                                allocationResults3.forEach(item => {
                                    allocationIdsByCrop[item.crop_code] = {
                                        allocation_ids: item.allocation_ids || [],
                                        allocation_count: parseInt(item.allocation_count) || 0
                                    };
                                });
                            }
                        }
                    }
                } catch (error) {
                    console.error('Error fetching allocation IDs for crops:', error.message);
                }
            }

            console.log('Allocation IDs by crop:', allocationIdsByCrop);

            // ============ STEP 2: FETCH TARGET QUANTITY ============
            let cropTargetQuantityData = {};

            if (bspIds.length > 0) {
                const targetQuantityQuery = `
        SELECT 
          bsp.crop_code,
          SUM(CAST(bspc.target_qunatity AS DECIMAL(10,2))) as total_target_quantity_for_crop,
          COUNT(DISTINCT bsp.id) as total_bsp_ids_for_crop
        FROM bsp_proforma_1s bsp
        INNER JOIN bsp_proforma_1_bspcs bspc ON bsp.id = bspc.bspc_proforma_1_id
        WHERE bsp.id IN (${bspIds.join(',')})
          AND bspc.target_qunatity IS NOT NULL
          AND bsp.is_active = 1
        GROUP BY bsp.crop_code
      `;

                try {
                    const quantityResults = await db.sequelize.query(targetQuantityQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    console.log('Crop-wise Target Quantity Results:', quantityResults);

                    quantityResults.forEach(item => {
                        cropTargetQuantityData[item.crop_code] = {
                            total_target_quantity: parseFloat(item.total_target_quantity_for_crop) || 0,
                            total_bsp_ids: parseInt(item.total_bsp_ids_for_crop) || 0
                        };
                    });

                    console.log('Crop Target Quantity Data Object:', cropTargetQuantityData);
                } catch (error) {
                    console.warn('Warning: Could not fetch target quantity data:', error.message);
                }
            }

            // ============ STEP 3: FETCH PROCESSED QUANTITY ============
            let cropProcessedQuantityData = {};
            let lotDetailsByCrop = {};

            console.log("------111111111111111111111111111111111111-----------------------")
            console.log("------111111111111111111111111111111111111-----------------------")
            console.log("------111111111111111111111111111111111111-----------------------")
            console.log("------111111111111111111111111111111111111-----------------------")
            console.log("------111111111111111111111111111111111111-----------------------")
            console.log("------111111111111111111111111111111111111-----------------------")


            if (yearNumber && seasonFromRequest && uniqueCropCodes.length > 0) {
                try {
                    const processedQuantityQuery = `
          SELECT 
            spr.crop_code,
            spr.lot_no,
            spr.total_processed_qty,
            spr.variety_code,
            spr.lot_qty,
            spr.class_of_seed,
            spr.no_of_bags,
            spr.godown_no,
            spr.stack_no,
            MAX(stl.status) as stl_status,
            MAX(stl.id) as stl_id,
            MAX(stl.germination) as germination,
            MAX(stl.pure_seed) as pure_seed,
            MAX(stl.date_of_testing) as date_of_testing
          FROM seed_processing_register spr
          INNER JOIN (
            SELECT DISTINCT ON (lot_no, crop_code, year, season) 
              lot_no, crop_code, year, season, status, id, germination, pure_seed, date_of_testing
            FROM stl_report_status
            WHERE LOWER(status) = 'success'
            ORDER BY lot_no, crop_code, year, season, id DESC
          ) stl ON spr.lot_no = stl.lot_no 
            AND spr.year = stl.year 
            AND spr.season = stl.season
            AND spr.crop_code = stl.crop_code
          WHERE spr.year = ${yearNumber}
            AND spr.season = '${seasonFromRequest}'
            AND spr.crop_code IN (${uniqueCropCodes.map(code => `'${code}'`).join(',')})
            AND spr.is_active = 1
            AND spr.total_processed_qty IS NOT NULL
          GROUP BY spr.id, spr.crop_code, spr.lot_no, spr.total_processed_qty, spr.variety_code, 
                   spr.lot_qty, spr.class_of_seed, spr.no_of_bags, spr.godown_no, spr.stack_no
          ORDER BY spr.crop_code, spr.lot_no
        `;

                    const processedResults = await db.sequelize.query(processedQuantityQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    console.log('Crop-wise Processed Quantity Results (DISTINCT lots, ONLY SUCCESS STL):', processedResults.length, 'records');

                    const processedByCrop = {};
                    processedResults.forEach(item => {
                        const cropCode = item.crop_code;
                        const lotNo = item.lot_no;
                        const processedQty = parseFloat(item.total_processed_qty) || 0;

                        if (!processedByCrop[cropCode]) {
                            processedByCrop[cropCode] = {
                                total_processed_quantity: 0,
                                total_records: 0,
                                total_success_stl_records: 0,
                                lot_details: [],
                                unique_lots: new Set()
                            };
                        }

                        const lotKey = `${lotNo}_${item.variety_code}`;
                        if (processedByCrop[cropCode].unique_lots.has(lotKey)) {
                            console.log(`Skipping duplicate lot: ${lotNo} for crop ${cropCode}`);
                            return;
                        }

                        processedByCrop[cropCode].unique_lots.add(lotKey);
                        processedByCrop[cropCode].total_processed_quantity += processedQty;
                        processedByCrop[cropCode].total_records += 1;
                        processedByCrop[cropCode].total_success_stl_records += 1;

                        processedByCrop[cropCode].lot_details.push({
                            lot_no: lotNo,
                            processed_quantity: processedQty,
                            variety_code: item.variety_code,
                            lot_qty: item.lot_qty,
                            class_of_seed: item.class_of_seed,
                            no_of_bags: item.no_of_bags,
                            godown_no: item.godown_no,
                            stack_no: item.stack_no,
                            stl_status: item.stl_status,
                            stl_id: item.stl_id,
                            has_stl_record: true,
                            is_success_stl: true,
                            germination: item.germination,
                            pure_seed: item.pure_seed,
                            date_of_testing: item.date_of_testing
                        });

                        if (!lotDetailsByCrop[cropCode]) {
                            lotDetailsByCrop[cropCode] = [];
                        }
                        lotDetailsByCrop[cropCode].push({
                            lot_no: lotNo,
                            processed_quantity: processedQty,
                            variety_code: item.variety_code,
                            lot_qty: item.lot_qty,
                            class_of_seed: item.class_of_seed,
                            no_of_bags: item.no_of_bags,
                            godown_no: item.godown_no,
                            stack_no: item.stack_no,
                            stl_status: item.stl_status,
                            stl_id: item.stl_id,
                            has_stl_record: true,
                            is_success_stl: true,
                            germination: item.germination,
                            pure_seed: item.pure_seed,
                            date_of_testing: item.date_of_testing
                        });
                    });

                    Object.keys(processedByCrop).forEach(cropCode => {
                        cropProcessedQuantityData[cropCode] = {
                            total_processed_quantity: processedByCrop[cropCode].total_processed_quantity,
                            total_records: processedByCrop[cropCode].total_records,
                            total_success_stl_records: processedByCrop[cropCode].total_success_stl_records,
                            lot_details: processedByCrop[cropCode].lot_details,
                            total_lots: processedByCrop[cropCode].lot_details.length,
                            unique_lots_count: processedByCrop[cropCode].unique_lots.size
                        };
                    });

                    console.log('Crop Processed Quantity Data Object:', Object.keys(cropProcessedQuantityData).length, 'crops');
                } catch (error) {
                    console.warn('Warning: Could not fetch processed quantity data with STL status:', error.message);
                }
            }

            console.log("------22222222222222222222222222222-----------------------")
            console.log("------22222222222222222222222222222-----------------------")
            console.log("------22222222222222222222222222222-----------------------")
            console.log("------22222222222222222222222222222-----------------------")
            console.log("------22222222222222222222222222222-----------------------")
            console.log("------22222222222222222222222222222-----------------------")
            console.log("------22222222222222222222222222222-----------------------")
            console.log("------22222222222222222222222222222-----------------------")

            // ============ STEP 4: FETCH LIFTING QUANTITY ============
            let cropLiftingQuantityData = {};
            let liftingDetailsByCrop = {};

            if (yearNumber && seasonFromRequest && uniqueCropCodes.length > 0) {
                try {
                    const liftingQuantityQuery = `
          SELECT 
            crop_code,
            variety_code,
            bag_weight,
            no_of_bag,
            (bag_weight * no_of_bag) as lifting_quantity,
            lifting_bill_no,
            user_id,
            per_unit_price,
            total_price,
            final_payable_amt,
            spa_code,
            breeder_class
          FROM lifting_seed_details
          WHERE year = ${yearNumber}
            AND season = '${seasonFromRequest}'
            AND crop_code IN (${uniqueCropCodes.map(code => `'${code}'`).join(',')})
            AND is_self = 0
            AND bag_weight IS NOT NULL
            AND no_of_bag IS NOT NULL
          ORDER BY crop_code, variety_code
        `;

                    const liftingResults = await db.sequelize.query(liftingQuantityQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    console.log('Crop-wise Lifting Quantity Results:', liftingResults.length, 'records');

                    const liftingByCrop = {};
                    liftingResults.forEach(item => {
                        const cropCode = item.crop_code;
                        const liftingQty = parseFloat(item.lifting_quantity) || 0;

                        if (!liftingByCrop[cropCode]) {
                            liftingByCrop[cropCode] = {
                                total_lifting_quantity: 0,
                                total_records: 0,
                                lifting_details: []
                            };
                        }

                        liftingByCrop[cropCode].total_lifting_quantity += liftingQty;
                        liftingByCrop[cropCode].total_records += 1;

                        liftingByCrop[cropCode].lifting_details.push({
                            variety_code: item.variety_code,
                            lifting_quantity: liftingQty,
                            bag_weight: item.bag_weight,
                            no_of_bag: item.no_of_bag,
                            lifting_bill_no: item.lifting_bill_no,
                            user_id: item.user_id,
                            per_unit_price: item.per_unit_price,
                            total_price: item.total_price,
                            final_payable_amt: item.final_payable_amt,
                            spa_code: item.spa_code,
                            breeder_class: item.breeder_class
                        });

                        if (!liftingDetailsByCrop[cropCode]) {
                            liftingDetailsByCrop[cropCode] = [];
                        }
                        liftingDetailsByCrop[cropCode].push({
                            variety_code: item.variety_code,
                            lifting_quantity: liftingQty,
                            bag_weight: item.bag_weight,
                            no_of_bag: item.no_of_bag,
                            lifting_bill_no: item.lifting_bill_no,
                            user_id: item.user_id,
                            per_unit_price: item.per_unit_price,
                            total_price: item.total_price,
                            final_payable_amt: item.final_payable_amt,
                            spa_code: item.spa_code,
                            breeder_class: item.breeder_class
                        });
                    });

                    Object.keys(liftingByCrop).forEach(cropCode => {
                        cropLiftingQuantityData[cropCode] = {
                            total_lifting_quantity: liftingByCrop[cropCode].total_lifting_quantity,
                            total_records: liftingByCrop[cropCode].total_records,
                            lifting_details: liftingByCrop[cropCode].lifting_details,
                            total_lifting_records: liftingByCrop[cropCode].lifting_details.length
                        };
                    });

                    console.log('Crop Lifting Quantity Data Object:', Object.keys(cropLiftingQuantityData).length, 'crops');
                } catch (error) {
                    console.warn('Warning: Could not fetch lifting quantity data:', error.message);
                }
            }


            // ============ STEP 5: FETCH ALLOCATED QUANTITY FOR CROPS ============
            let cropAllocatedQuantityData = {};

            // Create promises array for all allocation queries
            const allocationPromises = uniqueCropCodes.map(async (cropCode) => {
                const allocationData = allocationIdsByCrop[cropCode];

                if (allocationData && allocationData.allocation_ids && allocationData.allocation_ids.length > 0) {

                    // Get BSP IDs for this crop
                    const bspIdsForCrop = cropData
                        .filter(item => item.crop_code === cropCode)
                        .map(item => item.bsp_id)
                        .filter(id => id);

                    if (bspIdsForCrop.length > 0) {
                        const bspSampleIds = bspIdsForCrop.slice(0, 5);
                        const allocationIds = allocationData.allocation_ids;

                        console.log(`Fetching allocated quantity for crop ${cropCode}:`);
                        console.log('  Allocation IDs:', allocationIds.length);
                        console.log('  BSP Sample IDs:', bspSampleIds.length);

                        try {
                            // Fetch allocated quantity
                            const allocatedQuantityQuery = `
              SELECT 
                SUM(COALESCE(ailspc.allocated_quantity, 0)) as total_allocated_quantity,
                COUNT(DISTINCT ailspc.id) as allocation_counter_records
              FROM allocation_to_indentor_for_lifting_seed_production_cnters ailspc
              WHERE ailspc.allocation_to_indentor_for_lifting_seed_id IN (${allocationIds.join(',')})
                AND ailspc.production_center_id IN (${bspSampleIds.join(',')})
                AND COALESCE(ailspc.allocated_quantity, 0) > 0
            `;

                            console.log('Allocated Quantity Query for crop', cropCode, ':', allocatedQuantityQuery);

                            const allocatedQuantityResults = await db.sequelize.query(allocatedQuantityQuery, {
                                type: db.sequelize.QueryTypes.SELECT
                            });

                            console.log('Allocated Quantity Results for crop', cropCode, ':', allocatedQuantityResults);

                            if (allocatedQuantityResults && allocatedQuantityResults.length > 0) {
                                const result = allocatedQuantityResults[0];
                                cropAllocatedQuantityData[cropCode] = {
                                    total_allocated_quantity: parseFloat(result.total_allocated_quantity) || 0,
                                    allocation_counter_records: parseInt(result.allocation_counter_records) || 0,
                                    allocation_ids: allocationIds,
                                    allocation_count: allocationData.allocation_count
                                };

                                console.log(`Allocated quantity for crop ${cropCode}: ${cropAllocatedQuantityData[cropCode].total_allocated_quantity}`);
                            } else {
                                console.log(`No allocated quantity found for crop ${cropCode}`);
                                cropAllocatedQuantityData[cropCode] = {
                                    total_allocated_quantity: 0,
                                    allocation_counter_records: 0,
                                    allocation_ids: allocationIds,
                                    allocation_count: allocationData.allocation_count
                                };
                            }
                        } catch (error) {
                            console.error(`Error fetching allocated quantity for crop ${cropCode}:`, error.message);
                            cropAllocatedQuantityData[cropCode] = {
                                total_allocated_quantity: 0,
                                allocation_counter_records: 0,
                                allocation_ids: allocationData.allocation_ids,
                                allocation_count: allocationData.allocation_count
                            };
                        }
                    }
                } else {
                    cropAllocatedQuantityData[cropCode] = {
                        total_allocated_quantity: 0,
                        allocation_counter_records: 0,
                        allocation_ids: [],
                        allocation_count: 0
                    };
                }
            });

            // Wait for all allocation queries to complete
            await Promise.all(allocationPromises);

            console.log('Crop Allocated Quantity Data:', Object.keys(cropAllocatedQuantityData).length, 'crops');

            // Alternative query for target quantity if main query fails
            if (Object.keys(cropTargetQuantityData).length === 0 && bspIds.length > 0) {
                try {
                    const altQuantityQuery = `
          SELECT 
            bspc.bspc_proforma_1_id as bsp_id,
            SUM(CAST(bspc.target_qunatity AS DECIMAL(10,2))) as target_quantity
          FROM bsp_proforma_1_bspcs bspc
          WHERE bspc.bspc_proforma_1_id IN (${bspIds.join(',')})
            AND bspc.target_qunatity IS NOT NULL
          GROUP BY bspc.bspc_proforma_1_id
        `;

                    const altQuantityResults = await db.sequelize.query(altQuantityQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    console.log('Alternative Quantity Results:', altQuantityResults.length, 'records');

                    altQuantityResults.forEach(quantityItem => {
                        const bspId = quantityItem.bsp_id;
                        const targetQty = parseFloat(quantityItem.target_quantity) || 0;

                        const cropItem = cropData.find(item => item.bsp_id === bspId);
                        if (cropItem && cropItem.crop_code) {
                            const cropCode = cropItem.crop_code;

                            if (!cropTargetQuantityData[cropCode]) {
                                cropTargetQuantityData[cropCode] = {
                                    total_target_quantity: 0,
                                    total_bsp_ids: 0,
                                    bsp_ids: []
                                };
                            }

                            cropTargetQuantityData[cropCode].total_target_quantity += targetQty;
                            if (!cropTargetQuantityData[cropCode].bsp_ids.includes(bspId)) {
                                cropTargetQuantityData[cropCode].bsp_ids.push(bspId);
                                cropTargetQuantityData[cropCode].total_bsp_ids += 1;
                            }
                        }
                    });
                } catch (error) {
                    console.warn('Alternative query also failed:', error.message);
                }
            }

            // ============ STEP 6: GROUP DATA BY CROP ============
            const cropWiseData = {};

            cropData.forEach(item => {
                const cropCode = item.crop_code;

                if (!cropWiseData[cropCode]) {
                    const processedData = cropProcessedQuantityData[cropCode];
                    const liftingData = cropLiftingQuantityData[cropCode];
                    const allocatedData = cropAllocatedQuantityData[cropCode];

                    let totalProcessedQty = 0;
                    let uniqueLotDetails = [];
                    let uniqueLotSet = new Set();

                    if (processedData && processedData.lot_details) {
                        processedData.lot_details.forEach(lot => {
                            const lotKey = `${lot.lot_no}_${lot.variety_code}_${lot.processed_quantity}`;
                            if (!uniqueLotSet.has(lotKey)) {
                                uniqueLotSet.add(lotKey);
                                totalProcessedQty += lot.processed_quantity || 0;
                                uniqueLotDetails.push(lot);
                            }
                        });
                    }

                    cropWiseData[cropCode] = {
                        crop_code: cropCode,
                        crop_name: item.crop_name || cropCode,
                        hindi_name: item.hindi_name || '',
                        scientific_name: item.scientific_name || '',
                        botanic_name: item.botanic_name || '',
                        crop_group: item.crop_group || '',
                        crop_season: item.crop_season || '',
                        total_entries: 0,
                        total_users: new Set(),
                        bsp_ids: [],
                        // **Crop-level target quantity**
                        total_target_quantity: cropTargetQuantityData[cropCode] ?
                            cropTargetQuantityData[cropCode].total_target_quantity : 0,
                        // **Crop-level processed quantity (only from success STL, with duplicate check)**
                        total_processed_quantity: totalProcessedQty,
                        // **Crop-level lifting quantity (only where is_self = 0)**
                        total_lifting_quantity: liftingData ?
                            liftingData.total_lifting_quantity : 0,
                        // **Crop-level allocated quantity**
                        total_allocated_quantity: allocatedData ?
                            allocatedData.total_allocated_quantity : 0,
                        allocation_counter_records: allocatedData ?
                            allocatedData.allocation_counter_records : 0,
                        allocation_ids: allocatedData ?
                            allocatedData.allocation_ids : [],
                        allocation_count: allocatedData ?
                            allocatedData.allocation_count : 0,
                        // **Lot details from processing register (only success STL, unique)**
                        lot_details: uniqueLotDetails,
                        total_lots: uniqueLotDetails.length,
                        // **Lifting details (only where is_self = 0)**
                        lifting_details: liftingDetailsByCrop[cropCode] || [],
                        total_lifting_records: liftingData ? liftingData.total_lifting_records : 0,
                        // **STL statistics**
                        stl_stats: processedData ? {
                            total_stl_records: processedData.total_records,
                            success_stl_records: processedData.total_success_stl_records,
                            non_success_stl_records: 0,
                            success_stl_percentage: '100.00%',
                            unique_lots_count: processedData.unique_lots_count || processedData.total_records
                        } : {
                            total_stl_records: 0,
                            success_stl_records: 0,
                            non_success_stl_records: 0,
                            success_stl_percentage: '0%',
                            unique_lots_count: 0
                        },
                        // **Lifting statistics**
                        lifting_stats: liftingData ? {
                            total_lifting_records: liftingData.total_records,
                            total_lifting_quantity: liftingData.total_lifting_quantity,
                            average_lifting_per_record: liftingData.total_records > 0 ?
                                (liftingData.total_lifting_quantity / liftingData.total_records).toFixed(2) : 0
                        } : {
                            total_lifting_records: 0,
                            total_lifting_quantity: 0,
                            average_lifting_per_record: 0
                        },
                        // **Allocation statistics**
                        allocation_stats: allocatedData ? {
                            allocation_count: allocatedData.allocation_count,
                            allocation_counter_records: allocatedData.allocation_counter_records,
                            total_allocated_quantity: allocatedData.total_allocated_quantity,
                            average_per_allocation: allocatedData.allocation_counter_records > 0 ?
                                (allocatedData.total_allocated_quantity / allocatedData.allocation_counter_records).toFixed(2) : 0
                        } : {
                            allocation_count: 0,
                            allocation_counter_records: 0,
                            total_allocated_quantity: 0,
                            average_per_allocation: 0
                        },
                        balance_quantity: 0,
                        available_quantity: 0,
                        varieties: {},
                        unique_lot_set: uniqueLotSet
                    };

                    cropWiseData[cropCode].balance_quantity =
                        cropWiseData[cropCode].total_target_quantity - cropWiseData[cropCode].total_processed_quantity;

                    cropWiseData[cropCode].available_quantity =
                        cropWiseData[cropCode].total_processed_quantity - cropWiseData[cropCode].total_lifting_quantity;
                }

                const crop = cropWiseData[cropCode];

                if (item.bsp_id && !crop.bsp_ids.includes(item.bsp_id)) {
                    crop.bsp_ids.push(item.bsp_id);
                }

                if (item.user_id) {
                    crop.total_users.add(item.user_id);
                }

                crop.total_entries += 1;

                const varietyCode = item.variety_code;
                if (!crop.varieties[varietyCode]) {
                    crop.varieties[varietyCode] = {
                        variety_code: varietyCode,
                        total_entries: 0,
                        bsp_ids: [],
                        users: new Set(),
                        details: []
                    };
                }

                crop.varieties[varietyCode].bsp_ids.push(item.bsp_id);
                crop.varieties[varietyCode].users.add(item.user_id);
                crop.varieties[varietyCode].total_entries += 1;

                crop.varieties[varietyCode].details.push({
                    bsp_id: item.bsp_id,
                    user_id: item.user_id,
                    is_freezed: item.is_freezed,
                    is_final_submit: item.is_final_submit,
                    production_type: item.production_type,
                    ref_no: item.ref_no,
                    variety_line_code: item.variety_line_code,
                    created_at: item.created_at
                });
            });

            // ============ STEP 7: FORMAT RESPONSE DATA ============
            const cropsArray = Object.values(cropWiseData).map(crop => {
                const varietiesArray = Object.values(crop.varieties).map(variety => ({
                    variety_code: variety.variety_code,
                    total_entries: variety.total_entries,
                    total_users: variety.users.size,
                    bsp_ids: variety.bsp_ids,
                    sample_details: variety.details.slice(0, 3).map(detail => ({
                        bsp_id: detail.bsp_id,
                        is_final_submit: detail.is_final_submit
                    })),
                    total_details: variety.details.length
                }));

                varietiesArray.sort((a, b) => b.total_entries - a.total_entries);

                const lotSummary = crop.lot_details.slice(0, 5).map(lot => ({
                    lot_no: lot.lot_no,
                    processed_quantity: lot.processed_quantity,
                    variety_code: lot.variety_code,
                    class_of_seed: lot.class_of_seed,
                    stl_status: lot.stl_status,
                    is_success_stl: lot.is_success_stl,
                    germination: lot.germination,
                    pure_seed: lot.pure_seed
                }));

                const liftingSummary = crop.lifting_details.slice(0, 5).map(lifting => ({
                    variety_code: lifting.variety_code,
                    lifting_quantity: lifting.lifting_quantity,
                    lifting_bill_no: lifting.lifting_bill_no,
                    bag_weight: lifting.bag_weight,
                    no_of_bag: lifting.no_of_bag,
                    spa_code: lifting.spa_code
                }));

                const allocationSummary = {
                    allocation_count: crop.allocation_count,
                    allocation_counter_records: crop.allocation_counter_records,
                    total_allocated_quantity: crop.total_allocated_quantity,
                    allocation_ids_sample: crop.allocation_ids.slice(0, 5),
                    bsp_ids_sample: crop.bsp_ids.slice(0, 5)
                };

                const targetVsProcessedPercentage = crop.total_target_quantity > 0 ?
                    ((crop.total_processed_quantity / crop.total_target_quantity) * 100).toFixed(2) + '%' : '0%';

                const processedVsLiftingPercentage = crop.total_processed_quantity > 0 ?
                    ((crop.total_lifting_quantity / crop.total_processed_quantity) * 100).toFixed(2) + '%' : '0%';

                const allocatedVsTargetPercentage = crop.total_target_quantity > 0 ?
                    ((crop.total_allocated_quantity / crop.total_target_quantity) * 100).toFixed(2) + '%' : '0%';

                const allocatedVsProcessedPercentage = crop.total_processed_quantity > 0 ?
                    ((crop.total_allocated_quantity / crop.total_processed_quantity) * 100).toFixed(2) + '%' : '0%';

                const remainingPercentage = crop.total_target_quantity > 0 ?
                    ((crop.balance_quantity / crop.total_target_quantity) * 100).toFixed(2) + '%' : '0%';

                const availableVsProcessedPercentage = crop.total_processed_quantity > 0 ?
                    ((crop.available_quantity / crop.total_processed_quantity) * 100).toFixed(2) + '%' : '0%';

                return {
                    crop_code: crop.crop_code,
                    crop_name: crop.crop_name,
                    hindi_name: crop.hindi_name,
                    scientific_name: crop.scientific_name,
                    crop_group: crop.crop_group,
                    total_entries: crop.total_entries,
                    total_users: crop.total_users.size,
                    total_target_quantity: crop.total_target_quantity,
                    total_processed_quantity: crop.total_processed_quantity,
                    total_lifting_quantity: crop.total_lifting_quantity,
                    total_allocated_quantity: crop.total_allocated_quantity,
                    balance_quantity: crop.balance_quantity,
                    available_quantity: crop.available_quantity,
                    total_varieties: varietiesArray.length,
                    total_bsp_ids: crop.bsp_ids.length,
                    bsp_ids: crop.bsp_ids,
                    stl_statistics: crop.stl_stats,
                    lifting_statistics: crop.lifting_stats,
                    allocation_statistics: crop.allocation_stats,
                    allocation_details: allocationSummary,
                    lot_details_summary: {
                        total_lots: crop.total_lots,
                        total_success_stl_lots: crop.total_lots,
                        total_no_stl_record_lots: 0,
                        lot_preview: lotSummary,
                        total_unique_varieties_in_lots: [...new Set(crop.lot_details.map(l => l.variety_code))].length,
                        average_quantity_per_lot: crop.total_lots > 0 ?
                            (crop.total_processed_quantity / crop.total_lots).toFixed(2) : 0,
                        average_germination: crop.lot_details.filter(lot => lot.germination).length > 0 ?
                            (crop.lot_details.reduce((sum, lot) => sum + (lot.germination || 0), 0) /
                                crop.lot_details.filter(lot => lot.germination).length).toFixed(2) : null,
                        average_pure_seed: crop.lot_details.filter(lot => lot.pure_seed).length > 0 ?
                            (crop.lot_details.reduce((sum, lot) => sum + (lot.pure_seed || 0), 0) /
                                crop.lot_details.filter(lot => lot.pure_seed).length).toFixed(2) : null,
                        duplicate_prevention_applied: true,
                        unique_lots_count: crop.stl_stats.unique_lots_count
                    },
                    lifting_details_summary: {
                        total_lifting_records: crop.total_lifting_records,
                        lifting_preview: liftingSummary,
                        total_unique_varieties_in_lifting: [...new Set(crop.lifting_details.map(l => l.variety_code))].length,
                        average_quantity_per_lifting: crop.total_lifting_records > 0 ?
                            (crop.total_lifting_quantity / crop.total_lifting_records).toFixed(2) : 0
                    },
                    average_target_per_bsp: crop.bsp_ids.length > 0 ?
                        (crop.total_target_quantity / crop.bsp_ids.length).toFixed(2) : 0,
                    varieties: varietiesArray,
                    quantity_analysis: {
                        target: crop.total_target_quantity,
                        processed: crop.total_processed_quantity,
                        lifting: crop.total_lifting_quantity,
                        allocated: crop.total_allocated_quantity,
                        available: crop.available_quantity,
                        balance: crop.balance_quantity,
                        processed_percentage: targetVsProcessedPercentage,
                        lifting_percentage: processedVsLiftingPercentage,
                        allocated_vs_target_percentage: allocatedVsTargetPercentage,
                        allocated_vs_processed_percentage: allocatedVsProcessedPercentage,
                        available_percentage: availableVsProcessedPercentage,
                        remaining_percentage: remainingPercentage,
                        processing_status: crop.balance_quantity > 0 ? 'Pending Processing' :
                            crop.balance_quantity < 0 ? 'Over Processed' : 'Processing Completed',
                        lifting_status: crop.available_quantity > 0 ? 'Available for Lifting' :
                            crop.available_quantity < 0 ? 'Over Lifted' : 'Fully Lifted',
                        allocation_status: crop.total_allocated_quantity > 0 ? 'Allocated' : 'Not Allocated',
                        overall_status: crop.balance_quantity > 0 ? 'In Progress' :
                            (crop.balance_quantity <= 0 && crop.available_quantity > 0) ? 'Ready for Lifting' :
                                (crop.balance_quantity <= 0 && crop.available_quantity <= 0) ? 'Completed' : 'In Progress',
                        bsp_ids_count: crop.bsp_ids.length,
                        average_per_bsp: crop.bsp_ids.length > 0 ?
                            (crop.total_target_quantity / crop.bsp_ids.length).toFixed(2) : 0,
                        bsp_with_quantity_percentage: cropTargetQuantityData[crop.crop_code] ?
                            ((cropTargetQuantityData[crop.crop_code].total_bsp_ids / crop.bsp_ids.length) * 100).toFixed(2) + '%' : '0%',
                        processed_records: cropProcessedQuantityData[crop.crop_code] ?
                            cropProcessedQuantityData[crop.crop_code].unique_lots_count || cropProcessedQuantityData[crop.crop_code].total_records : 0,
                        lifting_records: cropLiftingQuantityData[crop.crop_code] ?
                            cropLiftingQuantityData[crop.crop_code].total_records : 0,
                        allocated_records: crop.allocation_counter_records,
                        total_lots: crop.total_lots,
                        total_lifting_records: crop.total_lifting_records,
                        stl_success_percentage: '100.00%',
                        duplicate_prevention_applied: true,
                        unique_lots_processed: crop.stl_stats.unique_lots_count
                    },
                    full_lot_details: crop.lot_details,
                    full_lifting_details: crop.lifting_details
                };
            });

            cropsArray.sort((a, b) => b.balance_quantity - a.balance_quantity);

            const totalTargetQuantity = cropsArray.reduce((sum, crop) => sum + crop.total_target_quantity, 0);
            const totalProcessedQuantity = cropsArray.reduce((sum, crop) => sum + crop.total_processed_quantity, 0);
            const totalLiftingQuantity = cropsArray.reduce((sum, crop) => sum + crop.total_lifting_quantity, 0);
            const totalAllocatedQuantity = cropsArray.reduce((sum, crop) => sum + crop.total_allocated_quantity, 0);
            const totalBalanceQuantity = cropsArray.reduce((sum, crop) => sum + crop.balance_quantity, 0);
            const totalAvailableQuantity = cropsArray.reduce((sum, crop) => sum + crop.available_quantity, 0);
            const totalLots = cropsArray.reduce((sum, crop) => sum + crop.total_lots, 0);
            const totalSuccessStlLots = cropsArray.reduce((sum, crop) => sum + (crop.lot_details_summary?.total_success_stl_lots || 0), 0);
            const totalNoStlRecordLots = cropsArray.reduce((sum, crop) => sum + (crop.lot_details_summary?.total_no_stl_record_lots || 0), 0);
            const totalLiftingRecords = cropsArray.reduce((sum, crop) => sum + (crop.lifting_details_summary?.total_lifting_records || 0), 0);
            const totalAllocationRecords = cropsArray.reduce((sum, crop) => sum + (crop.allocation_statistics?.allocation_count || 0), 0);
            const totalAllocationCounterRecords = cropsArray.reduce((sum, crop) => sum + (crop.allocation_statistics?.allocation_counter_records || 0), 0);

            const totalSummary = {
                total_crops: cropsArray.length,
                total_varieties: cropsArray.reduce((sum, crop) => sum + crop.total_varieties, 0),
                total_entries: cropsArray.reduce((sum, crop) => sum + crop.total_entries, 0),
                total_users: cropsArray.reduce((sum, crop) => sum + crop.total_users, 0),
                total_bsp_ids: cropsArray.reduce((sum, crop) => sum + crop.total_bsp_ids, 0),
                total_target_quantity: totalTargetQuantity,
                total_processed_quantity: totalProcessedQuantity,
                total_lifting_quantity: totalLiftingQuantity,
                total_allocated_quantity: totalAllocatedQuantity,
                total_balance_quantity: totalBalanceQuantity,
                total_available_quantity: totalAvailableQuantity,
                total_lots: totalLots,
                total_success_stl_lots: totalSuccessStlLots,
                total_no_stl_record_lots: totalNoStlRecordLots,
                average_lots_per_crop: cropsArray.length > 0 ? (totalLots / cropsArray.length).toFixed(2) : 0,
                total_lifting_records: totalLiftingRecords,
                average_lifting_per_crop: cropsArray.length > 0 ? (totalLiftingQuantity / cropsArray.length).toFixed(2) : 0,
                total_allocation_records: totalAllocationRecords,
                total_allocation_counter_records: totalAllocationCounterRecords,
                average_allocated_per_crop: cropsArray.length > 0 ? (totalAllocatedQuantity / cropsArray.length).toFixed(2) : 0,
                overall_processed_percentage: totalTargetQuantity > 0 ?
                    ((totalProcessedQuantity / totalTargetQuantity) * 100).toFixed(2) + '%' : '0%',
                overall_lifting_percentage: totalProcessedQuantity > 0 ?
                    ((totalLiftingQuantity / totalProcessedQuantity) * 100).toFixed(2) + '%' : '0%',
                overall_allocated_vs_target_percentage: totalTargetQuantity > 0 ?
                    ((totalAllocatedQuantity / totalTargetQuantity) * 100).toFixed(2) + '%' : '0%',
                overall_allocated_vs_processed_percentage: totalProcessedQuantity > 0 ?
                    ((totalAllocatedQuantity / totalProcessedQuantity) * 100).toFixed(2) + '%' : '0%',
                overall_available_percentage: totalProcessedQuantity > 0 ?
                    ((totalAvailableQuantity / totalProcessedQuantity) * 100).toFixed(2) + '%' : '0%',
                overall_remaining_percentage: totalTargetQuantity > 0 ?
                    ((totalBalanceQuantity / totalTargetQuantity) * 100).toFixed(2) + '%' : '0%',
                average_target_per_crop: cropsArray.length > 0 ?
                    (totalTargetQuantity / cropsArray.length).toFixed(2) : 0,
                crops_with_target_quantity: cropsArray.filter(crop => crop.total_target_quantity > 0).length,
                crops_with_processed_quantity: cropsArray.filter(crop => crop.total_processed_quantity > 0).length,
                crops_with_lifting_quantity: cropsArray.filter(crop => crop.total_lifting_quantity > 0).length,
                crops_with_allocated_quantity: cropsArray.filter(crop => crop.total_allocated_quantity > 0).length,
                crops_with_lots: cropsArray.filter(crop => crop.total_lots > 0).length,
                crops_completed_processing: cropsArray.filter(crop => crop.balance_quantity <= 0).length,
                crops_pending_processing: cropsArray.filter(crop => crop.balance_quantity > 0).length,
                crops_available_for_lifting: cropsArray.filter(crop => crop.available_quantity > 0).length,
                crops_fully_lifted: cropsArray.filter(crop => crop.available_quantity <= 0 && crop.total_processed_quantity > 0).length,
                crops_with_allocation: cropsArray.filter(crop => crop.allocation_statistics.allocation_count > 0).length,
                crops_with_success_stl: cropsArray.filter(crop => (crop.stl_statistics?.success_stl_records || 0) > 0).length,
                crops_without_stl_records: cropsArray.filter(crop => (crop.lot_details_summary?.total_no_stl_record_lots || 0) > 0).length,
                crops_with_lifting_records: cropsArray.filter(crop => (crop.lifting_details_summary?.total_lifting_records || 0) > 0).length,
                duplicate_prevention_applied: true,
                unique_lots_total: totalLots
            };

            const responseData = {
                status: 'success',
                message: 'Crop codes with BSP IDs, varieties, target, processed, lifting and allocated quantities (only success STL status and is_self = 0) fetched successfully',
                applied_filters: {
                    year: yearFromRequest,
                    season: seasonFromRequest,
                    cropType: cropTypeFromRequest,
                    user_id: userIdFromRequest,
                    user_name: userNameFromRequest,
                    search_filter: search_filter,
                    year_from: year_from,
                    year_to: year_to,
                    year_number: yearNumber,
                    bsp_ids_fetched: bspIds.length,
                    crops_with_target_data: Object.keys(cropTargetQuantityData).length,
                    crops_with_processed_data: Object.keys(cropProcessedQuantityData).length,
                    crops_with_lifting_data: Object.keys(cropLiftingQuantityData).length,
                    crops_with_allocation_data: Object.keys(cropAllocatedQuantityData).length,
                    total_lots_fetched: totalLots,
                    total_lifting_records_fetched: totalLiftingRecords,
                    stl_status_filter: 'success_only',
                    lifting_condition: 'is_self = 0',
                    processing_filters_applied: {
                        year: yearNumber ? 'Yes' : 'No',
                        season: seasonFromRequest ? 'Yes' : 'No',
                        stl_status: 'success only',
                        lifting_condition: 'is_self = 0',
                        duplicate_prevention: 'Yes'
                    }
                },
                summary: totalSummary,
                crops_data: cropsArray,
                crop_codes_with_quantities: cropsArray.map(crop => ({
                    crop_code: crop.crop_code,
                    crop_name: crop.crop_name,
                    total_bsp_ids: crop.total_bsp_ids,
                    target_quantity: crop.total_target_quantity,
                    processed_quantity: crop.total_processed_quantity,
                    lifting_quantity: crop.total_lifting_quantity,
                    allocated_quantity: crop.total_allocated_quantity,
                    available_quantity: crop.available_quantity,
                    balance_quantity: crop.balance_quantity,
                    processed_percentage: crop.quantity_analysis.processed_percentage,
                    lifting_percentage: crop.quantity_analysis.lifting_percentage,
                    allocated_vs_target_percentage: crop.quantity_analysis.allocated_vs_target_percentage,
                    allocated_vs_processed_percentage: crop.quantity_analysis.allocated_vs_processed_percentage,
                    available_percentage: crop.quantity_analysis.available_percentage,
                    overall_status: crop.quantity_analysis.overall_status,
                    allocation_status: crop.quantity_analysis.allocation_status,
                    stl_success_percentage: '100.00%',
                    total_success_stl_lots: crop.total_lots,
                    total_lifting_records: crop.lifting_details_summary?.total_lifting_records || 0,
                    total_allocation_records: crop.allocation_statistics?.allocation_counter_records || 0,
                    total_lots: crop.total_lots,
                    lot_sample: crop.lot_details_summary?.lot_preview?.map(l => ({
                        lot_no: l.lot_no,
                        stl_status: l.stl_status,
                        germination: l.germination
                    })) || [],
                    lifting_sample: crop.lifting_details_summary?.lifting_preview?.map(l => ({
                        lifting_bill_no: l.lifting_bill_no,
                        lifting_quantity: l.lifting_quantity,
                        spa_code: l.spa_code
                    })) || [],
                    bsp_ids_sample: crop.bsp_ids.slice(0, 5),
                    allocation_ids_sample: crop.allocation_details?.allocation_ids_sample || [],
                    duplicate_prevention_applied: true,
                    unique_lots_count: crop.stl_statistics?.unique_lots_count || crop.total_lots
                })),
                categorized_crops: {
                    processing_pending: cropsArray.filter(crop => crop.balance_quantity > 0).map(crop => ({
                        crop_code: crop.crop_code,
                        crop_name: crop.crop_name,
                        target: crop.total_target_quantity,
                        processed: crop.total_processed_quantity,
                        allocated: crop.total_allocated_quantity,
                        balance: crop.balance_quantity,
                        percentage: crop.quantity_analysis.processed_percentage,
                        success_stl_lots: crop.total_lots,
                        allocated_percentage: crop.quantity_analysis.allocated_vs_target_percentage
                    })),
                    ready_for_lifting: cropsArray.filter(crop => crop.balance_quantity <= 0 && crop.available_quantity > 0).map(crop => ({
                        crop_code: crop.crop_code,
                        crop_name: crop.crop_name,
                        processed: crop.total_processed_quantity,
                        lifting: crop.total_lifting_quantity,
                        allocated: crop.total_allocated_quantity,
                        available: crop.available_quantity,
                        available_percentage: crop.quantity_analysis.available_percentage,
                        total_lots: crop.total_lots,
                        total_lifting_records: crop.lifting_details_summary?.total_lifting_records || 0,
                        allocated_percentage: crop.quantity_analysis.allocated_vs_processed_percentage
                    })),
                    fully_lifted: cropsArray.filter(crop => crop.available_quantity <= 0 && crop.total_processed_quantity > 0).map(crop => ({
                        crop_code: crop.crop_code,
                        crop_name: crop.crop_name,
                        target: crop.total_target_quantity,
                        processed: crop.total_processed_quantity,
                        lifting: crop.total_lifting_quantity,
                        allocated: crop.total_allocated_quantity,
                        lifting_percentage: crop.quantity_analysis.lifting_percentage,
                        total_lots: crop.total_lots,
                        total_lifting_records: crop.lifting_details_summary?.total_lifting_records || 0,
                        allocated_percentage: crop.quantity_analysis.allocated_vs_target_percentage
                    })),
                    over_processed: cropsArray.filter(crop => crop.balance_quantity < 0).map(crop => ({
                        crop_code: crop.crop_code,
                        crop_name: crop.crop_name,
                        target: crop.total_target_quantity,
                        processed: crop.total_processed_quantity,
                        allocated: crop.total_allocated_quantity,
                        over_processed_by: Math.abs(crop.balance_quantity),
                        total_lots: crop.total_lots,
                        success_stl_lots: crop.total_lots,
                        allocated_percentage: crop.quantity_analysis.allocated_vs_target_percentage
                    })),
                    crops_with_allocation: cropsArray.filter(crop => crop.total_allocated_quantity > 0).map(crop => ({
                        crop_code: crop.crop_code,
                        crop_name: crop.crop_name,
                        target: crop.total_target_quantity,
                        processed: crop.total_processed_quantity,
                        allocated: crop.total_allocated_quantity,
                        allocated_vs_target: crop.quantity_analysis.allocated_vs_target_percentage,
                        allocated_vs_processed: crop.quantity_analysis.allocated_vs_processed_percentage,
                        total_allocation_records: crop.allocation_statistics.allocation_counter_records
                    }))
                },
                metadata: {
                    timestamp: new Date().toISOString(),
                    total_records: cropData.length,
                    crops_returned: cropsArray.length,
                    data_sources: {
                        bsp_proforma_1s: "Crop codes and BSP IDs",
                        bsp_proforma_1_bspcs: "Target quantities",
                        seed_processing_register: "Processed quantities with lot details",
                        stl_report_status: "STL testing status (joined with lot_no, year, season, crop_code) - SUCCESS ONLY",
                        lifting_seed_details: "Lifting quantities (where is_self = 0)",
                        allocation_to_indentor_for_lifting_seeds: "Allocation IDs",
                        allocation_to_indentor_for_lifting_seed_production_cnters: "Allocated quantities"
                    },
                    filters_applied: {
                        stl_status_filter: {
                            applied: true,
                            filter_type: "Only include processed quantities where STL status is 'success'",
                            logic: "Processed quantities are only counted if associated stl_report_status.status = 'success' (case-insensitive) and stl record exists"
                        },
                        lifting_filter: {
                            applied: true,
                            filter_type: "Only include lifting quantities where is_self = 0",
                            logic: "Lifting quantities are only counted if lifting_seed_details.is_self = 0"
                        },
                        duplicate_prevention: {
                            applied: true,
                            filter_type: "Prevent duplicate counting of same lot",
                            logic: "Each lot is counted only once even if multiple STL records exist for same lot_no"
                        },
                        allocation_join_logic: {
                            applied: true,
                            filter_type: "Allocation quantity calculation",
                            logic: "Allocated quantity fetched from allocation_to_indentor_for_lifting_seed_production_cnters where allocation_id matches and production_center_id matches bsp_proforma_1s.id"
                        }
                    },
                    notes: [
                        "target_quantity: Sum of all target quantities for each crop code across all BSP IDs",
                        "processed_quantity: Sum of total_processed_qty from seed_processing_register for given year and season WHERE stl_report_status.status = 'success' (only success records)",
                        "lifting_quantity: Sum of (bag_weight * no_of_bag) from lifting_seed_details for given year and season WHERE is_self = 0",
                        "allocated_quantity: Sum of allocated_quantity from allocation_to_indentor_for_lifting_seed_production_cnters where allocation_id matches and production_center_id matches bsp_proforma_1s.id",
                        "available_quantity: processed_quantity - lifting_quantity (quantity still available for lifting)",
                        "balance_quantity: target_quantity - processed_quantity (quantity pending processing)",
                        "allocated_vs_target_percentage: Percentage of allocated quantity compared to target",
                        "allocated_vs_processed_percentage: Percentage of allocated quantity compared to processed",
                        "lot_no: Lot number from seed_processing_register table",
                        "stl_status: Status from stl_report_status table (only 'success' status)",
                        "germination: Germination percentage from STL test",
                        "pure_seed: Pure seed percentage from STL test",
                        "Positive balance means pending processing, negative means over processed",
                        "Positive available quantity means seed available for lifting, negative means over lifted",
                        " DUPLICATE PREVENTION: Each lot is counted only once even if multiple STL records exist",
                        "ALLOCATION LOGIC: allocated quantity fetched where production_center_id matches bsp_proforma_1s.id"
                    ]
                }
            };

            return response(res, status.DATA_AVAILABLE, 200, responseData);

        } catch (error) {
            console.error('Error in getCropCodesWithVarieties:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                error: error.message,
                details: "Error fetching crop codes with target, processed and lifting quantities",
                query_error: error.sql || 'No SQL error',
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
            });
        }
    };

    static getCropCodesWithVarieties = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            // ================= VALIDATION =================
            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string',
                user_id: 'required|integer'
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                Object.keys(rules).forEach(key => {
                    const err = validation.errors.get(key);
                    if (err.length) errorResponse[key] = err;
                });
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, cropType, user_id } = searchData;
            const yearNumber = parseInt(year.split('-')[0]);

            // ================= CROP FILTER =================
            let cropLike = '%';
            if (cropType.toLowerCase() === 'horticulture') {
                cropLike = 'H%';
            } else if (cropType.toLowerCase() === 'agriculture') {
                cropLike = 'A%';
            }

            // ================= BSP DATA (CROP + USER) =================
            const bspData = await bspProforma1sModel.findAll({
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('crop_code')), 'crop_code']
                ],
                where: {
                    year: yearNumber,
                    season: season,
                    user_id: user_id,
                    crop_code: { [Op.like]: cropLike }
                },
                include: [
                    {
                        model: userModel,
                        attributes: ['id', 'name'],
                        required: true
                    }
                ],
                raw: true
            });

            if (!bspData.length) {
                return response(res, status.DATA_NOT_AVAILABLE, 200, {
                    crops_data: []
                });
            }

            const bspcName = bspData[0]['user.name'];
            const cropCodes = bspData.map(item => item.crop_code);

            // ================= BSP VARIETY DATA =================
            const bspVarietyData = await bspProforma1sModel.findAll({
                attributes: ['crop_code', 'variety_code'],
                where: {
                    year: yearNumber,
                    season: season,
                    user_id: user_id,
                    crop_code: { [Op.in]: cropCodes }
                },
                raw: true
            });

            // ================= GROUP VARIETIES PER CROP =================
            const cropVarietyMap = {};
            const allVarietyCodes = new Set();

            bspVarietyData.forEach(item => {
                if (!cropVarietyMap[item.crop_code]) {
                    cropVarietyMap[item.crop_code] = new Set();
                }
                cropVarietyMap[item.crop_code].add(item.variety_code);
                allVarietyCodes.add(item.variety_code);
            });

            // ================= VARIETY MASTER =================
            const varieties = await varietyModel.findAll({
                attributes: ['variety_code', 'variety_name'],
                where: {
                    variety_code: { [Op.in]: [...allVarietyCodes] }
                },
                raw: true
            });

            const varietyMap = {};
            varieties.forEach(v => {
                varietyMap[v.variety_code] = v.variety_name;
            });

            // ================= CROP MASTER =================
            const crops = await cropModel.findAll({
                attributes: ['crop_code', 'crop_name', 'crop_group'],
                where: {
                    crop_code: { [Op.in]: cropCodes },
                    is_active: 1
                },
                raw: true
            });

            // ================= BSP IDS PER CROP =================
            const cropBspIdMap = {};

            const bspIdsData = await bspProforma1sModel.findAll({
                attributes: ['id', 'crop_code'],
                where: {
                    year: yearNumber,
                    season: season,
                    user_id: user_id,
                    crop_code: { [Op.in]: cropCodes }
                },
                raw: true
            });

            bspIdsData.forEach(item => {
                if (!cropBspIdMap[item.crop_code]) {
                    cropBspIdMap[item.crop_code] = [];
                }
                cropBspIdMap[item.crop_code].push(item.id);
            });

            // ================= TARGET QUANTITY =================
            const targetQtyData = await bspProforma1BspcsModel.findAll({
                attributes: [
                    'bspc_proforma_1_id',
                    [sequelize.fn('SUM', sequelize.col('target_qunatity')), 'total_target_quantity']
                ],
                where: {
                    bspc_proforma_1_id: {
                        [Op.in]: bspIdsData.map(i => i.id)
                    }
                },
                group: ['bspc_proforma_1_id'],
                raw: true
            });


            // ================= PROCESSED QUANTITY (AVAILABILITY OF BREEDER SEED) =================
            const processedQtyData = await availibiltyOfBreederSeed.findAll({
                attributes: [
                    'crop_code',
                    [sequelize.fn('SUM', sequelize.col('allocate_qty')), 'total_processed_quantity']
                ],
                where: {
                    year: yearNumber,
                    season: season,
                    user_id: user_id,
                    crop_code: {
                        [Op.in]: cropCodes
                    }
                },
                group: ['crop_code'],
                raw: true
            });

            const cropProcessedQtyMap = {};

            processedQtyData.forEach(item => {
                cropProcessedQtyMap[item.crop_code] =
                    parseFloat(item.total_processed_quantity) || 0;
            });


            // ================= Allocated QUANTITY =================
            const bspUsers = await bspProforma1sModel.findAll({
                attributes: ['user_id'],
                where: {
                    is_active: 1,
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.in]: cropCodes
                    }
                },
                raw: true
            });

            const productionCenterIds = [
                ...new Set(bspUsers.map(u => u.user_id))
            ];

            console.log("------Ids From BSP Performa ", productionCenterIds)


            //   const allocatedResult = await allocationToIndentorLiftingSeed.findAll({
            //     attributes: [
            //       [sequelize.col('productionCenters.production_center_id'), 'user_id'],
            //       [
            //         sequelize.fn(
            //           'SUM',
            //           sequelize.col('productionCenters.allocated_quantity')
            //         ),
            //         'total_allocated_quantity'
            //       ]
            //     ],
            //     where: {
            //       is_active: 1,
            //       is_variety_submitted: 1,
            //       year: yearNumber,
            //       season,
            // crop_code: {
            //             [Op.in]: cropCodes
            //           }
            //     },
            //     include: [
            //       {
            //         model: allocationToIndentorProductionCenterSeed,
            //         as: 'productionCenters',
            //         attributes: [],
            //         required: true,
            //         where: {
            //           production_center_id: {
            //             [Op.in]: productionCenterIds
            //           }
            //         }
            //       }
            //     ],
            //     group: ['productionCenters.production_center_id'],
            //     raw: true
            //   });


            const allocatedResult = await allocationToIndentorLiftingSeed.findAll({
                attributes: [
                    'crop_code',

                    [sequelize.fn('SUM', sequelize.col('productionCenters.allocated_quantity')), 'total_target_quantity']


                    // [
                    //   sequelize.fn(
                    //     'SUM',
                    //     sequelize.col('productionCenters.allocated_quantity')
                    //   )    ]
                ],

                where: {
                    is_active: 1,
                    is_variety_submitted: 1,
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.in]: cropCodes
                    }
                },

                include: [
                    {
                        model: allocationToIndentorProductionCenterSeed,
                        as: 'productionCenters',
                        attributes: [],
                        required: true
                    }
                ],

                group: ['crop_code'],
                raw: true
            });





            //  allocatedResult.forEach(item => {
            //       userAllocatedQuantityMap[item.crop_code] =
            //         parseFloat(item.total_allocated_quantity) || 0;
            //     });


            const cropAllocatedQuantityMap = {};

            allocatedResult.forEach(item => {
                cropAllocatedQuantityMap[item.crop_code] =
                    Number(item.total_target_quantity) || 0;
            });


            console.log("--------------------------------------------------------------")
            console.log("--------------------------------------------------------------")
            console.log("--------------------------------------------------------------",)
            console.log("--------------------------------------------------------------", allocatedResult)
            console.log("--------------------------------------------------------------")
            console.log("--------------------------------------------------------------")
            console.log("--------------------------------------------------------------", cropAllocatedQuantityMap)


            // ================= BSP ID → TARGET MAP =================
            const bspTargetMap = {};
            targetQtyData.forEach(item => {
                bspTargetMap[item.bspc_proforma_1_id] =
                    parseFloat(item.total_target_quantity) || 0;
            });

            // ================= CROP → TARGET MAP =================
            const cropTargetQtyMap = {};
            Object.keys(cropBspIdMap).forEach(cropCode => {
                cropTargetQtyMap[cropCode] = cropBspIdMap[cropCode]
                    .reduce((sum, bspId) => sum + (bspTargetMap[bspId] || 0), 0);
            });

            // ================= FINAL RESPONSE =================
            const cropsData = crops.map(crop => {
                const varietySet = cropVarietyMap[crop.crop_code] || new Set();

                const variety_detail = [...varietySet].map(code => ({
                    variety_code: code,
                    variety_name: varietyMap[code] || ''
                }));

                return {
                    crop_code: crop.crop_code,
                    crop_name: crop.crop_name,
                    crop_group: crop.crop_group || '',
                    bspc_name: bspcName,

                    total_target_quantity: cropTargetQtyMap[crop.crop_code] || 0,

                    total_entries: 0,
                    total_users: 0,
                    total_processed_quantity: cropProcessedQtyMap[crop.crop_code] || 0,
                    total_lifting_quantity: 0,
                    total_allocated_quantity: cropAllocatedQuantityMap[crop.crop_code] || 0,
                    available_quantity: 0,

                    total_varieties: variety_detail.length,
                    variety_detail,

                    total_bsp_ids: (cropBspIdMap[crop.crop_code] || []).length,
                    bsp_ids: cropBspIdMap[crop.crop_code] || []
                };
            });

            return response(res, status.DATA_AVAILABLE, 200, {
                crops_data: cropsData
            });

        } catch (err) {
            console.error(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                error: err.message
            });
        }
    };





    //// Lokesh Code Backup
    static getFilteredUserNamesLokeshBack = async (req, res) => {
        console.log("---Lokesh")
        console.log("---Lokesh")
        console.log("---Lokesh")
        console.log("---Lokesh")
        console.log("---Lokesh")
        console.log("---Lokesh")
        console.log("---Lokesh")

        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            let rules = {
                "year": 'required|string',
                "season": 'required|string',
                "cropType": 'required|string',
            };

            let validation = new Validator(searchData, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            const { year: yearFromRequest, season: seasonFromRequest, cropType: cropTypeFromRequest } = searchData;

            let yearNumber = null;
            if (yearFromRequest) {
                yearNumber = parseInt(yearFromRequest.split('-')[0]);
            }

            // CROP TYPE FILTER
            let cropCodeFilter = '';
            let cropCodeFilterForSubqueries = '';

            if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
                cropCodeFilter = `AND bsp1.crop_code LIKE 'A%'`;
                cropCodeFilterForSubqueries = `AND crop_code LIKE 'A%'`;
            } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
                cropCodeFilter = `AND bsp1.crop_code LIKE 'H%'`;
                cropCodeFilterForSubqueries = `AND crop_code LIKE 'H%'`;
            } else {
                const firstLetter = cropTypeFromRequest.charAt(0).toUpperCase();
                cropCodeFilter = `AND bsp1.crop_code LIKE '${firstLetter}%'`;
                cropCodeFilterForSubqueries = `AND crop_code LIKE '${firstLetter}%'`;
            }

            // YEAR AND SEASON FILTERS
            let yearFilter = '';
            let seasonFilter = '';
            let yearFilterForSubqueries = '';
            let seasonFilterForSubqueries = '';

            if (yearNumber) {
                yearFilter = `AND bsp1.year = ${yearNumber}`;
                yearFilterForSubqueries = `AND year = ${yearNumber}`;
            }

            if (seasonFromRequest) {
                seasonFilter = `AND bsp1.season = '${seasonFromRequest}'`;
                seasonFilterForSubqueries = `AND season = '${seasonFromRequest}'`;
            }

            // 1. Crop Names Query
            const cropNamesQuery = `
      SELECT DISTINCT 
        mc.crop_code,
        mc.crop_name
      FROM m_crops mc
      WHERE mc.is_active = 1
        AND mc.crop_code IN (
          SELECT DISTINCT crop_code FROM bsp_proforma_1s 
          WHERE is_active = 1
          ${yearFilterForSubqueries}
          ${seasonFilterForSubqueries}
          ${cropCodeFilterForSubqueries}
        )
    `;

            // 2. User Query
            const userQuery = `
      SELECT DISTINCT 
        u.id as user_id,
        u.name as user_name,
        u.user_type,
        u.designation_id,
        u.agency_id,
        bsp1.crop_code
      FROM bsp_proforma_1s bsp1
      INNER JOIN users u ON bsp1.user_id = u.id
      WHERE bsp1.is_active = 1 
        AND u.is_active = 1
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
      ORDER BY u.name
    `;

            // 3. Crop Variety Query
            const cropVarietyQuery = `
      SELECT 
        bsp1.crop_code,
        COUNT(DISTINCT bsp1.variety_code) as total_varieties,
        COUNT(bsp1.variety_code) as total_variety_entries
      FROM bsp_proforma_1s bsp1
      WHERE bsp1.is_active = 1
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
      GROUP BY bsp1.crop_code
      ORDER BY bsp1.crop_code
    `;

            // 4. User Crop Variety Query
            const userCropVarietyQuery = `
      SELECT 
        bsp1.user_id,
        COUNT(DISTINCT bsp1.crop_code) as total_crops_per_user,
        COUNT(DISTINCT bsp1.variety_code) as total_varieties_per_user,
        COUNT(bsp1.variety_code) as total_entries_per_user
      FROM bsp_proforma_1s bsp1
      WHERE bsp1.is_active = 1
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
      GROUP BY bsp1.user_id
      ORDER BY bsp1.user_id
    `;

            // 5. Overall Counts Query
            const overallCountsQuery = `
      SELECT 
        COUNT(DISTINCT bsp1.crop_code) as total_crops,
        COUNT(DISTINCT bsp1.variety_code) as total_varieties,
        COUNT(*) as total_entries
      FROM bsp_proforma_1s bsp1
      WHERE bsp1.is_active = 1
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
    `;

            // 6. BSP IDs Query
            const bspIdsQuery = `
      SELECT DISTINCT 
        bsp1.user_id,
        STRING_AGG(bsp1.id::text, ',') as bsp_ids
      FROM bsp_proforma_1s bsp1
      WHERE bsp1.is_active = 1
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
      GROUP BY bsp1.user_id
      ORDER BY bsp1.user_id
    `;

            // 7. Target Quantity Query
            const targetQuantityQuery = `
      SELECT 
        bsp1.id as bsp_id,
        bsp1.user_id,
        bsp1.crop_code,
        SUM(CAST(bspc.target_qunatity AS DECIMAL(10,2))) as total_target_quantity
      FROM bsp_proforma_1s bsp1
      INNER JOIN bsp_proforma_1_bspcs bspc ON bsp1.id = bspc.bspc_proforma_1_id
      WHERE bsp1.is_active = 1
        AND bspc.target_qunatity IS NOT NULL
        ${yearFilter}
        ${seasonFilter}
        ${cropCodeFilter}
      GROUP BY bsp1.id, bsp1.user_id, bsp1.crop_code
      ORDER BY bsp1.user_id
    `;

            // 8. Processed Quantity Query (EXACTLY SAME AS getCropCodesWithVarieties - ONLY SUCCESS STL)
            const processedQuantityQuery = `
      SELECT 
        spr.crop_code,
        spr.lot_no,
        spr.total_processed_qty,
        spr.variety_code,
        spr.lot_qty,
        spr.class_of_seed,
        spr.no_of_bags,
        spr.godown_no,
        spr.stack_no,
        MAX(stl.status) as stl_status,
        MAX(stl.id) as stl_id,
        MAX(stl.germination) as germination,
        MAX(stl.pure_seed) as pure_seed,
        MAX(stl.date_of_testing) as date_of_testing
      FROM seed_processing_register spr
      INNER JOIN (
        SELECT DISTINCT ON (lot_no, crop_code, year, season) 
          lot_no, crop_code, year, season, status, id, germination, pure_seed, date_of_testing
        FROM stl_report_status
        WHERE LOWER(status) = 'success'
        ORDER BY lot_no, crop_code, year, season, id DESC
      ) stl ON spr.lot_no = stl.lot_no 
        AND spr.year = stl.year 
        AND spr.season = stl.season
        AND spr.crop_code = stl.crop_code
      WHERE spr.year = ${yearNumber}
        AND spr.season = '${seasonFromRequest}'
        AND spr.crop_code IN (
          SELECT DISTINCT crop_code FROM bsp_proforma_1s 
          WHERE is_active = 1
          ${yearFilterForSubqueries}
          ${seasonFilterForSubqueries}
          ${cropCodeFilterForSubqueries}
        )
        AND spr.is_active = 1
        AND spr.total_processed_qty IS NOT NULL
      GROUP BY spr.id, spr.crop_code, spr.lot_no, spr.total_processed_qty, spr.variety_code, 
               spr.lot_qty, spr.class_of_seed, spr.no_of_bags, spr.godown_no, spr.stack_no
      ORDER BY spr.crop_code, spr.lot_no
    `;

            // 9. Lifting Quantity Query (EXACTLY SAME AS getCropCodesWithVarieties - ONLY is_self = 0)
            const liftingQuantityQuery = `
      SELECT 
        lsd.user_id,
        lsd.crop_code,
        lsd.variety_code,
        lsd.bag_weight,
        lsd.no_of_bag,
        (lsd.bag_weight * lsd.no_of_bag) as lifting_quantity,
        lsd.lifting_bill_no,
        lsd.per_unit_price,
        lsd.total_price,
        lsd.final_payable_amt,
        lsd.spa_code,
        lsd.breeder_class
      FROM lifting_seed_details lsd
      WHERE lsd.year = ${yearNumber}
        AND lsd.season = '${seasonFromRequest}'
        AND lsd.is_self = 0
        AND lsd.bag_weight IS NOT NULL
        AND lsd.no_of_bag IS NOT NULL
        AND lsd.crop_code IN (
          SELECT DISTINCT crop_code FROM bsp_proforma_1s 
          WHERE is_active = 1
          ${yearFilterForSubqueries}
          ${seasonFilterForSubqueries}
          ${cropCodeFilterForSubqueries}
        )
        AND lsd.user_id IN (
          SELECT DISTINCT user_id FROM bsp_proforma_1s 
          WHERE is_active = 1
          ${yearFilterForSubqueries}
          ${seasonFilterForSubqueries}
          ${cropCodeFilterForSubqueries}
        )
      ORDER BY lsd.user_id, lsd.crop_code
    `;

            // 10. STL Report Query
            const stlReportQuery = `
      SELECT 
        stl.lot_no,
        stl.status,
        stl.date_of_testing as testing_date,
        stl.germination,
        stl.pure_seed,
        stl.inert_matter,
        stl.crop_code,
        stl.variety_code,
        stl.class_of_seed,
        stl.total_processed_qnt,
        stl.godown_no,
        stl.stack_no,
        stl.normal_seeding,
        stl.abnormal_seeding
      FROM stl_report_status stl
      WHERE stl.year = ${yearNumber || 'year'}
        AND stl.season = '${seasonFromRequest || 'season'}'
        AND stl.crop_code IN (
          SELECT DISTINCT crop_code FROM bsp_proforma_1s 
          WHERE is_active = 1
          ${yearFilterForSubqueries}
          ${seasonFilterForSubqueries}
          ${cropCodeFilterForSubqueries}
        )
        AND stl.lot_no IN (
          SELECT DISTINCT spr.lot_no 
          FROM seed_processing_register spr 
          WHERE spr.is_active = 1
          ${yearNumber ? `AND spr.year = ${yearNumber}` : ''}
          ${seasonFromRequest ? `AND spr.season = '${seasonFromRequest}'` : ''}
          AND spr.crop_code IN (
            SELECT DISTINCT crop_code FROM bsp_proforma_1s 
            WHERE is_active = 1
            ${yearFilterForSubqueries}
            ${seasonFilterForSubqueries}
            ${cropCodeFilterForSubqueries}
          )
        )
    `;

            // Execute initial queries
            const [userData, cropNamesData, cropVarietyData, userCropVarietyData,
                overallCountsData, bspIdsData, targetQuantityData,
                processedQuantityData, liftingQuantityData, stlReportData] = await Promise.all([
                    db.sequelize.query(userQuery, { type: db.sequelize.QueryTypes.SELECT }),
                    db.sequelize.query(cropNamesQuery, { type: db.sequelize.QueryTypes.SELECT }),
                    db.sequelize.query(cropVarietyQuery, { type: db.sequelize.QueryTypes.SELECT }),
                    db.sequelize.query(userCropVarietyQuery, { type: db.sequelize.QueryTypes.SELECT }),
                    db.sequelize.query(overallCountsQuery, { type: db.sequelize.QueryTypes.SELECT }),
                    db.sequelize.query(bspIdsQuery, { type: db.sequelize.QueryTypes.SELECT }),
                    db.sequelize.query(targetQuantityQuery, { type: db.sequelize.QueryTypes.SELECT }),
                    db.sequelize.query(processedQuantityQuery, { type: db.sequelize.QueryTypes.SELECT }),
                    db.sequelize.query(liftingQuantityQuery, { type: db.sequelize.QueryTypes.SELECT }),
                    db.sequelize.query(stlReportQuery, { type: db.sequelize.QueryTypes.SELECT })
                ]);

            // Prepare crop name map
            const cropNameMap = {};
            cropNamesData.forEach(item => {
                cropNameMap[item.crop_code] = item.crop_name || `Crop ${item.crop_code}`;
            });

            // Get overall counts
            const overallCounts = overallCountsData[0] || {};

            // Create mappings
            const userCropVarietyMap = {};
            userCropVarietyData.forEach(item => {
                userCropVarietyMap[item.user_id] = {
                    total_crops: parseInt(item.total_crops_per_user) || 0,
                    total_varieties: parseInt(item.total_varieties_per_user) || 0,
                    total_entries: parseInt(item.total_entries_per_user) || 0
                };
            });

            const userBspIdsMap = {};
            bspIdsData.forEach(item => {
                userBspIdsMap[item.user_id] = item.bsp_ids ? item.bsp_ids.split(',').map(id => parseInt(id.trim())) : [];
            });

            // Target quantity mapping
            const bspTargetQuantityMap = {};
            const userTargetQuantityMap = {};
            const cropTargetQuantityMap = {};

            targetQuantityData.forEach(item => {
                const bspId = item.bsp_id;
                const userId = item.user_id;
                const cropCode = item.crop_code;
                const targetQty = parseFloat(item.total_target_quantity) || 0;

                // Map BSP ID to target quantity
                bspTargetQuantityMap[bspId] = targetQty;

                // Map user to target quantity
                userTargetQuantityMap[userId] = (userTargetQuantityMap[userId] || 0) + targetQty;

                // Map crop to target quantity
                if (!cropTargetQuantityMap[cropCode]) {
                    cropTargetQuantityMap[cropCode] = 0;
                }
                cropTargetQuantityMap[cropCode] += targetQty;
            });

            // Processed quantity mapping (SAME AS getCropCodesWithVarieties)
            const userProcessedQuantityMap = {};
            const cropProcessedQuantityMap = {};
            const userLotDetailsMap = {};
            const processedLotUniqueSet = {};

            processedQuantityData.forEach(item => {
                const cropCode = item.crop_code;
                const lotNo = item.lot_no;
                const processedQty = parseFloat(item.total_processed_qty) || 0;

                // Find user for this crop
                const userForCrop = userData.find(u => u.crop_code === cropCode);
                if (userForCrop) {
                    const userId = userForCrop.user_id;

                    // Initialize unique lot set for this user
                    if (!processedLotUniqueSet[userId]) {
                        processedLotUniqueSet[userId] = new Set();
                    }

                    // Create unique key for lot to prevent duplicates
                    const lotKey = `${lotNo}_${item.variety_code}`;

                    // Check if this lot is already processed for this user
                    if (!processedLotUniqueSet[userId].has(lotKey)) {
                        processedLotUniqueSet[userId].add(lotKey);

                        // Add to user processed quantity
                        userProcessedQuantityMap[userId] = (userProcessedQuantityMap[userId] || 0) + processedQty;

                        // Add to crop processed quantity
                        cropProcessedQuantityMap[cropCode] = (cropProcessedQuantityMap[cropCode] || 0) + processedQty;

                        // Store lot details
                        if (!userLotDetailsMap[userId]) {
                            userLotDetailsMap[userId] = [];
                        }
                        userLotDetailsMap[userId].push({
                            lot_no: lotNo,
                            crop_code: cropCode,
                            crop_name: cropNameMap[cropCode] || `Crop ${cropCode}`,
                            processed_quantity: processedQty,
                            variety_code: item.variety_code,
                            lot_qty: item.lot_qty,
                            class_of_seed: item.class_of_seed,
                            no_of_bags: item.no_of_bags,
                            godown_no: item.godown_no,
                            stack_no: item.stack_no,
                            stl_status: item.stl_status,
                            stl_id: item.stl_id,
                            has_stl_record: true,
                            is_success_stl: true,
                            germination: item.germination,
                            pure_seed: item.pure_seed,
                            date_of_testing: item.date_of_testing
                        });
                    }
                }
            });

            // Lifting quantity mapping (SAME AS getCropCodesWithVarieties)
            const userLiftingQuantityMap = {};
            const cropLiftingQuantityMap = {};
            const userLiftingDetailsMap = {};

            liftingQuantityData.forEach(item => {
                const userId = item.user_id;
                const cropCode = item.crop_code;
                const liftingQty = parseFloat(item.lifting_quantity) || 0;

                // Add to user lifting quantity
                userLiftingQuantityMap[userId] = (userLiftingQuantityMap[userId] || 0) + liftingQty;

                // Add to crop lifting quantity
                cropLiftingQuantityMap[cropCode] = (cropLiftingQuantityMap[cropCode] || 0) + liftingQty;

                // Store lifting details
                if (!userLiftingDetailsMap[userId]) {
                    userLiftingDetailsMap[userId] = [];
                }
                userLiftingDetailsMap[userId].push({
                    variety_code: item.variety_code,
                    lifting_quantity: liftingQty,
                    bag_weight: item.bag_weight,
                    no_of_bag: item.no_of_bag,
                    lifting_bill_no: item.lifting_bill_no,
                    user_id: item.user_id,
                    per_unit_price: item.per_unit_price,
                    total_price: item.total_price,
                    final_payable_amt: item.final_payable_amt,
                    spa_code: item.spa_code,
                    breeder_class: item.breeder_class,
                    crop_code: cropCode,
                    crop_name: cropNameMap[cropCode] || `Crop ${cropCode}`
                });
            });

            // STEP 1: GET ALLOCATION IDs FOR CROPS
            const uniqueCropCodes = Object.keys(cropNameMap);
            let allocationIdsByCrop = {};

            if (yearNumber && seasonFromRequest && uniqueCropCodes.length > 0) {
                try {
                    const allocationYear = yearNumber;

                    // METHOD 1: Try with year and season filter
                    const allocationQuery = `
          SELECT 
            crop_code,
            array_agg(id ORDER BY id) as allocation_ids,
            COUNT(id) as allocation_count
          FROM allocation_to_indentor_for_lifting_seeds
          WHERE year = ${allocationYear}
            AND season = '${seasonFromRequest}'
            AND crop_code IN (${uniqueCropCodes.map(code => `'${code}'`).join(',')})
            AND is_active = 1
          GROUP BY crop_code
          ORDER BY crop_code
        `;

                    const allocationResults = await db.sequelize.query(allocationQuery, {
                        type: db.sequelize.QueryTypes.SELECT
                    });

                    if (allocationResults.length > 0) {
                        allocationResults.forEach(item => {
                            allocationIdsByCrop[item.crop_code] = {
                                allocation_ids: item.allocation_ids || [],
                                allocation_count: parseInt(item.allocation_count) || 0
                            };
                        });
                    } else {
                        // METHOD 2: Try without year filter
                        const allocationQuery2 = `
            SELECT 
              crop_code,
              array_agg(id ORDER BY id) as allocation_ids,
              COUNT(id) as allocation_count
            FROM allocation_to_indentor_for_lifting_seeds
            WHERE season = '${seasonFromRequest}'
              AND crop_code IN (${uniqueCropCodes.map(code => `'${code}'`).join(',')})
              AND is_active = 1
            GROUP BY crop_code
            ORDER BY crop_code
          `;

                        const allocationResults2 = await db.sequelize.query(allocationQuery2, {
                            type: db.sequelize.QueryTypes.SELECT
                        });

                        if (allocationResults2.length > 0) {
                            allocationResults2.forEach(item => {
                                allocationIdsByCrop[item.crop_code] = {
                                    allocation_ids: item.allocation_ids || [],
                                    allocation_count: parseInt(item.allocation_count) || 0
                                };
                            });
                        } else {
                            //  Try with any year
                            const allocationQuery3 = `
              SELECT 
                crop_code,
                array_agg(id ORDER BY year DESC, id DESC) as allocation_ids,
                COUNT(id) as allocation_count
              FROM allocation_to_indentor_for_lifting_seeds
              WHERE crop_code IN (${uniqueCropCodes.map(code => `'${code}'`).join(',')})
                AND is_active = 1
              GROUP BY crop_code
              ORDER BY crop_code
            `;

                            const allocationResults3 = await db.sequelize.query(allocationQuery3, {
                                type: db.sequelize.QueryTypes.SELECT
                            });

                            if (allocationResults3.length > 0) {
                                allocationResults3.forEach(item => {
                                    allocationIdsByCrop[item.crop_code] = {
                                        allocation_ids: item.allocation_ids || [],
                                        allocation_count: parseInt(item.allocation_count) || 0
                                    };
                                });
                            }
                        }
                    }
                } catch (error) {
                    console.error('Error fetching allocation IDs for crops:', error.message);
                }
            }

            // STEP 2: GET ALLOCATED QUANTITY FOR EACH CROP (EXACTLY SAME AS getCropCodesWithVarieties)
            let cropAllocatedQuantityData = {};

            // Create promises array for all allocation queries
            const allocationPromises = uniqueCropCodes.map(async (cropCode) => {
                const allocationData = allocationIdsByCrop[cropCode];

                if (allocationData && allocationData.allocation_ids && allocationData.allocation_ids.length > 0) {

                    // Get BSP IDs for this crop
                    const bspIdsForCrop = userBspIdsMap ?
                        Object.values(userBspIdsMap).flat().filter(bspId => {

                            for (const [userId, bspIds] of Object.entries(userBspIdsMap)) {
                                if (bspIds.includes(bspId)) {
                                    const user = userData.find(u => u.user_id == userId);
                                    if (user && user.crop_code === cropCode) {
                                        return true;
                                    }
                                }
                            }
                            return false;
                        }) : [];

                    if (bspIdsForCrop.length > 0) {
                        const allocationIds = allocationData.allocation_ids;

                        try {
                            // Fetch allocated quantity (SAME LOGIC AS getCropCodesWithVarieties)
                            const allocatedQuantityQuery = `
              SELECT 
                SUM(COALESCE(ailspc.allocated_quantity, 0)) as total_allocated_quantity,
                COUNT(DISTINCT ailspc.id) as allocation_counter_records
              FROM allocation_to_indentor_for_lifting_seed_production_cnters ailspc
              WHERE ailspc.allocation_to_indentor_for_lifting_seed_id IN (${allocationIds.join(',')})
                AND ailspc.production_center_id IN (${bspIdsForCrop.join(',')})
                AND COALESCE(ailspc.allocated_quantity, 0) > 0
            `;

                            const allocatedQuantityResults = await db.sequelize.query(allocatedQuantityQuery, {
                                type: db.sequelize.QueryTypes.SELECT
                            });

                            if (allocatedQuantityResults && allocatedQuantityResults.length > 0) {
                                const result = allocatedQuantityResults[0];
                                cropAllocatedQuantityData[cropCode] = {
                                    total_allocated_quantity: parseFloat(result.total_allocated_quantity) || 0,
                                    allocation_counter_records: parseInt(result.allocation_counter_records) || 0,
                                    allocation_ids: allocationIds,
                                    allocation_count: allocationData.allocation_count
                                };
                            } else {
                                cropAllocatedQuantityData[cropCode] = {
                                    total_allocated_quantity: 0,
                                    allocation_counter_records: 0,
                                    allocation_ids: allocationIds,
                                    allocation_count: allocationData.allocation_count
                                };
                            }
                        } catch (error) {
                            console.error(`Error fetching allocated quantity for crop ${cropCode}:`, error.message);
                            cropAllocatedQuantityData[cropCode] = {
                                total_allocated_quantity: 0,
                                allocation_counter_records: 0,
                                allocation_ids: allocationData.allocation_ids,
                                allocation_count: allocationData.allocation_count
                            };
                        }
                    }
                } else {
                    cropAllocatedQuantityData[cropCode] = {
                        total_allocated_quantity: 0,
                        allocation_counter_records: 0,
                        allocation_ids: [],
                        allocation_count: 0
                    };
                }
            });

            // Wait for all allocation queries to complete
            await Promise.all(allocationPromises);

            // Map allocated quantity to users
            const userAllocatedQuantityMap = {};
            const userAllocationDetailsMap = {};

            userData.forEach(user => {
                const userId = user.user_id;
                const cropCode = user.crop_code;

                // Get allocated quantity for this crop
                const cropAllocatedData = cropAllocatedQuantityData[cropCode];
                const allocatedQty = cropAllocatedData ? cropAllocatedData.total_allocated_quantity : 0;

                userAllocatedQuantityMap[userId] = (userAllocatedQuantityMap[userId] || 0) + allocatedQty;

                // Store allocation details
                if (!userAllocationDetailsMap[userId]) {
                    userAllocationDetailsMap[userId] = [];
                }

                if (cropAllocatedData && cropAllocatedData.total_allocated_quantity > 0) {
                    userAllocationDetailsMap[userId].push({
                        crop_code: cropCode,
                        crop_name: cropNameMap[cropCode] || `Crop ${cropCode}`,
                        allocated_quantity: allocatedQty,
                        allocation_ids: cropAllocatedData.allocation_ids,
                        allocation_count: cropAllocatedData.allocation_count,
                        allocation_counter_records: cropAllocatedData.allocation_counter_records
                    });
                }
            });

            // STL Report mapping
            const stlReportMap = {};
            stlReportData.forEach(item => {
                if (!stlReportMap[item.lot_no]) {
                    stlReportMap[item.lot_no] = [];
                }
                stlReportMap[item.lot_no].push({
                    status: item.status,
                    testing_date: item.testing_date,
                    germination: item.germination,
                    pure_seed: item.pure_seed,
                    inert_matter: item.inert_matter,
                    crop_code: item.crop_code,
                    crop_name: cropNameMap[item.crop_code] || `Crop ${item.crop_code}`,
                    variety_code: item.variety_code,
                    class_of_seed: item.class_of_seed,
                    total_processed_qnt: item.total_processed_qnt,
                    godown_no: item.godown_no,
                    stack_no: item.stack_no,
                    normal_seeding: item.normal_seeding,
                    abnormal_seeding: item.abnormal_seeding
                });
            });

            // Prepare crop variety data with names
            const cropVarietyDataWithNames = cropVarietyData.map(item => ({
                ...item,
                crop_name: cropNameMap[item.crop_code] || `Crop ${item.crop_code}`
            }));

            // Final user data
            const userDataWithBspIds = userData.map(user => {
                const userId = user.user_id;
                const userBspIds = userBspIdsMap[userId] || [];

                const userCropVarietyCounts = userCropVarietyMap[userId] || {
                    total_crops: 0,
                    total_varieties: 0,
                    total_entries: 0
                };

                const totalTargetQuantity = userTargetQuantityMap[userId] || 0;
                const totalProcessedQuantity = userProcessedQuantityMap[userId] || 0;
                const totalLiftingQuantity = userLiftingQuantityMap[userId] || 0;
                const totalAllocatedQuantity = userAllocatedQuantityMap[userId] || 0;

                const userLotDetails = userLotDetailsMap[userId] || [];
                const userLiftingDetails = userLiftingDetailsMap[userId] || [];
                const userAllocationDetails = userAllocationDetailsMap[userId] || [];

                // Add STL reports to lot details
                const lotDetailsWithSTL = userLotDetails.map(lot => ({
                    ...lot,
                    stl_reports: stlReportMap[lot.lot_no] || []
                }));

                // BSP Details with allocated quantity
                const bspDetails = [];
                userBspIds.forEach(bspId => {
                    const targetQty = bspTargetQuantityMap[bspId] || 0;

                    bspDetails.push({
                        bsp_id: bspId,
                        target_quantity: targetQty,
                        allocated_quantity: 0 // This will be calculated per BSP-crop combination
                    });
                });

                return {
                    ...user,
                    bsp_total_crops: userCropVarietyCounts.total_crops,
                    bsp_total_varieties: userCropVarietyCounts.total_varieties,
                    bsp_total_entries: userCropVarietyCounts.total_entries,
                    crop_codes: [user.crop_code],
                    crop_names: [cropNameMap[user.crop_code] || `Crop ${user.crop_code}`],
                    bsp_ids: userBspIds,
                    bsp_details: bspDetails,
                    total_target_quantity: totalTargetQuantity,
                    total_processed_quantity: totalProcessedQuantity,
                    total_lifting_quantity: totalLiftingQuantity,
                    total_allocated_quantity: totalAllocatedQuantity,
                    allocation_details: userAllocationDetails,
                    lot_details: lotDetailsWithSTL,
                    lifting_details: userLiftingDetails,
                    // Quantity analysis percentages
                    quantity_analysis: {
                        target: totalTargetQuantity,
                        processed: totalProcessedQuantity,
                        lifting: totalLiftingQuantity,
                        allocated: totalAllocatedQuantity,
                        processed_percentage: totalTargetQuantity > 0 ?
                            ((totalProcessedQuantity / totalTargetQuantity) * 100).toFixed(2) + '%' : '0%',
                        lifting_percentage: totalProcessedQuantity > 0 ?
                            ((totalLiftingQuantity / totalProcessedQuantity) * 100).toFixed(2) + '%' : '0%',
                        allocated_vs_target_percentage: totalTargetQuantity > 0 ?
                            ((totalAllocatedQuantity / totalTargetQuantity) * 100).toFixed(2) + '%' : '0%',
                        allocated_vs_processed_percentage: totalProcessedQuantity > 0 ?
                            ((totalAllocatedQuantity / totalProcessedQuantity) * 100).toFixed(2) + '%' : '0%',
                        overall_status: totalTargetQuantity > 0 ?
                            (totalProcessedQuantity >= totalTargetQuantity ? 'Processing Complete' : 'In Progress') : 'No Target'
                    }
                };
            });

            // Calculate overall totals
            const overallTotalTargetQuantity = userDataWithBspIds.reduce((sum, user) => sum + user.total_target_quantity, 0);
            const overallTotalProcessedQuantity = userDataWithBspIds.reduce((sum, user) => sum + user.total_processed_quantity, 0);
            const overallTotalLiftingQuantity = userDataWithBspIds.reduce((sum, user) => sum + user.total_lifting_quantity, 0);
            const overallTotalAllocatedQuantity = userDataWithBspIds.reduce((sum, user) => sum + user.total_allocated_quantity, 0);

            const totalSTLReports = stlReportData.length;
            const approvedSTLReports = stlReportData.filter(item => item.status === 'Approved').length;
            const pendingSTLReports = stlReportData.filter(item => item.status === 'Pending').length;
            const successSTLReports = stlReportData.filter(item => item.status === 'success').length;

            // FINAL RESPONSE
            const responseData = {
                total_users: userData.length,
                users: userDataWithBspIds,

                bsp_crop_variety_overall_stats: {
                    overall_total_crops: parseInt(overallCounts.total_crops) || 0,
                    overall_total_varieties: parseInt(overallCounts.total_varieties) || 0,
                    overall_total_entries: parseInt(overallCounts.total_entries) || 0,
                    average_crops_per_user: userData.length > 0 ?
                        (parseInt(overallCounts.total_crops) / userData.length).toFixed(2) : 0,
                    average_varieties_per_user: userData.length > 0 ?
                        (parseInt(overallCounts.total_varieties) / userData.length).toFixed(2) : 0,
                    average_entries_per_user: userData.length > 0 ?
                        (parseInt(overallCounts.total_entries) / userData.length).toFixed(2) : 0,
                    data_source: "bsp_proforma_1s table",
                    crop_names_source: "m_crops table (joined for crop names)"
                },

                crop_variety_stats: {
                    total_crop_codes: cropVarietyData.length,
                    crop_wise_breakup: cropVarietyDataWithNames
                },

                target_quantity_summary: {
                    overall_total_target_quantity: overallTotalTargetQuantity,
                    total_unique_bsp_records: targetQuantityData.length
                },

                processed_quantity_summary: {
                    overall_total_processed_quantity: overallTotalProcessedQuantity,
                    total_unique_processed_records: processedQuantityData.length,
                    stl_status_filter: "SUCCESS only",
                    duplicate_prevention: "Applied (unique lots only)"
                },

                lifting_quantity_summary: {
                    overall_total_lifting_quantity: overallTotalLiftingQuantity,
                    total_unique_users_with_lifting: Object.keys(userLiftingQuantityMap).length,
                    lifting_condition: "is_self = 0 only"
                },

                allocated_quantity_summary: {
                    overall_total_allocated_quantity: overallTotalAllocatedQuantity,
                    total_unique_users_with_allocation: Object.keys(userAllocatedQuantityMap).length,
                    calculation_method: "Same as getCropCodesWithVarieties API",
                    tables_used: "allocation_to_indentor_for_lifting_seeds + allocation_to_indentor_for_lifting_seed_production_cnters + bsp_proforma_1s",
                    join_logic: "allocated_quantity fetched where production_center_id matches bsp_proforma_1s.id"
                },

                stl_report_summary: {
                    total_stl_reports: totalSTLReports,
                    approved_reports: approvedSTLReports,
                    pending_reports: pendingSTLReports,
                    success_reports: successSTLReports
                },

                // EXACTLY LIKE getIndentBreederStateData - SAME applied_filters FORMAT
                applied_filters: {
                    year: yearFromRequest,
                    season: seasonFromRequest,
                    cropType: cropTypeFromRequest,
                    crop_code_filter: cropCodeFilter.replace('AND bsp1.crop_code LIKE ', '') || 'No filter',
                    year_number: yearNumber,
                    allocation_calculation: "Exact same as getCropCodesWithVarieties API"
                },

                crop_names_mapping: {
                    total_crops_with_names: Object.keys(cropNameMap).length,
                    source_table: "m_crops",
                    note: "Crop names fetched from m_crops table as bsp_proforma_1s doesn't have crop_name column"
                }
            };

            return response(res, status.DATA_AVAILABLE, 200, responseData);

        } catch (error) {
            console.error('Error in getFilteredUserNames:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                error: error.message,
                details: "Error fetching filtered user names"
            });
        }
    };
    static getBSPCWiseReportCompleteData11 = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }
            // ================= VALIDATION =================
            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string'
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                Object.keys(rules).forEach(key => {
                    const err = validation.errors.get(key);
                    if (err.length) errorResponse[key] = err;
                });
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, cropType } = searchData;
            const yearNumber = parseInt(year.split('-')[0]);

            // ================= UNIT CONDITION =================
            const isAgriculture = cropType.toLowerCase() === 'agriculture';

            const convertQty = (qty) => {
                const value = Number(qty || 0);
                return isAgriculture ? Number((value / 100).toFixed(3)) : value;
            };

            // ================= FILTERS =================
            let cropFilter = {};
            let cropFilterSub = {};

            if (cropType.toLowerCase() === 'agriculture') {
                cropFilter = { crop_code: { [Op.like]: 'A%' } };
                cropFilterSub = { crop_code: { [Op.like]: 'A%' } };
            } else if (cropType.toLowerCase() === 'horticulture') {
                cropFilter = { crop_code: { [Op.like]: 'H%' } };
                cropFilterSub = { crop_code: { [Op.like]: 'H%' } };
            } else {
                const letter = cropType.charAt(0).toUpperCase();
                cropFilter = { crop_code: { [Op.like]: `${letter}%` } };
                cropFilterSub = { crop_code: { [Op.like]: `${letter}%` } };
            }

            // ================= USERS =================
            const userData = await bspProforma1sModel.findAll({
                attributes: [
                    [sequelize.col('user.id'), 'user_id'],
                    [sequelize.col('user.name'), 'user_name'],
                    [sequelize.col('user.user_type'), 'user_type'],
                    [sequelize.col('user.designation_id'), 'designation_id'],
                    [sequelize.col('user.agency_id'), 'agency_id'],
                    // 'crop_code'
                ],
                include: [{
                    model: userModel,
                    as: 'user',
                    attributes: [],
                    where: { is_active: 1 }
                }],
                where: {
                    is_active: 1,
                    year: yearNumber,
                    season,
                    ...cropFilter
                },
                group: [
                    'bsp_proforma_1s.user_id',
                    'user.id',
                    // 'bsp_proforma_1s.crop_code'
                ],
                order: [[sequelize.col('user.name'), 'ASC']],
                raw: true
            });

            // ================= CROP NAMES =================
            const cropNamesData = await cropModel.findAll({
                attributes: ['crop_code', 'crop_name'],
                where: { is_active: 1 },
                raw: true
            });

            // ================= BSP IDS =================
            const bspIdsData = await bspProforma1sModel.findAll({
                attributes: [
                    'user_id',
                    [
                        sequelize.fn(
                            'STRING_AGG',
                            sequelize.cast(sequelize.col('id'), 'TEXT'),
                            ','
                        ),
                        'bsp_ids'
                    ]
                ],
                where: {
                    is_active: 1,
                    year: yearNumber,
                    season,
                    ...cropFilterSub
                },
                group: ['user_id'],
                raw: true
            });



            // ================= USER CROP / VARIETY =================
            const userCropVarietyData = await bspProforma1sModel.findAll({
                attributes: [
                    'user_id',
                    // 'variety_code',
                    [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('crop_code'))), 'total_crops'],
                    [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('variety_code'))), 'total_varieties'],
                    [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('variety_code'))), 'total_varieties'],
                    [sequelize.fn('COUNT', sequelize.col('variety_code')), 'total_entries']
                ],
                where: {
                    is_active: 1,
                    year: yearNumber,
                    season,
                    ...cropFilterSub
                },
                // 'variety_code'
                group: ['user_id'],
                raw: true
            });
            const allVarietyCodes = [
                ...new Set(
                    (Array.isArray(userCropVarietyData) ? userCropVarietyData : [])
                        .map(item => item.variety_code)
                        .filter(Boolean)
                )
            ];
            // ================= TARGET QUANTITY =================
            const targetQuantityData = await bspProforma1sModel.findAll({
                attributes: [
                    ['id', 'bsp_id'],
                    'user_id',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(
                                sequelize.col('bspProformaBspcs.target_qunatity'),
                                'DECIMAL(10,2)'
                            )
                        ),
                        'target_qty'
                    ]
                ],
                include: [{
                    model: bspProforma1BspcsModel,
                    as: 'bspProformaBspcs',
                    attributes: []
                }],
                where: {
                    is_active: 1,
                    year: yearNumber,
                    season,
                    ...cropFilter
                },
                group: ['bsp_proforma_1s.id', 'bsp_proforma_1s.user_id'],
                raw: true
            });

            const bspTargetQuantityMap = {};
            const userTargetQuantityMap = {};
            targetQuantityData.forEach(t => {
                bspTargetQuantityMap[t.bsp_id] = Number(t.target_qty);
                userTargetQuantityMap[t.user_id] =
                    (userTargetQuantityMap[t.user_id] || 0) + Number(t.target_qty);
            });

            // ================= PROCESSED QUANTITY =================

            const processedQuantityData = await availibiltyOfBreederSeed.findAll({
                attributes: [
                    'user_id',
                    'crop_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(
                                sequelize.col('allocate_qty'),
                                'DECIMAL(10,2)'
                            )
                        ),
                        'total_processed_quantity'
                    ]
                ],

                where: {
                    year: yearNumber,
                    season,
                    ...cropFilter,
                    ...(Array.isArray(allVarietyCodes) && allVarietyCodes.length > 0
                        ? { variety_code: { [Op.in]: allVarietyCodes } }
                        : {})
                },

                group: ['user_id', 'crop_code'],

                raw: true
            });

            const userProcessedQuantityMap = {};

            processedQuantityData.forEach(p => {
                userProcessedQuantityMap[p.user_id] =
                    (userProcessedQuantityMap[p.user_id] || 0) +
                    Number(p.total_processed_quantity || 0);
            });

            // ================= Lifting QUANTITY =================
            const liftingQuantityData = await liftingSeedDetailsModel.findAll({
                attributes: [
                    'user_id',
                    'crop_code',
                    'variety_code',
                    'bag_weight',
                    'no_of_bag',
                    [
                        sequelize.literal(
                            '"lifting_seed_details"."bag_weight" * "lifting_seed_details"."no_of_bag"'
                        ),
                        'lifting_quantity'
                    ],
                    'lifting_bill_no',
                    'per_unit_price',
                    'total_price',
                    'final_payable_amt',
                    'spa_code',
                    'breeder_class'
                ],

                include: [
                    {
                        model: bspProforma1sModel,
                        as: 'bsp',
                        attributes: [],
                        required: true,          // ✅ acts like IN (subquery)
                        where: {
                            is_active: 1,
                            year: yearNumber,
                            season: season,
                            ...cropFilterSub        // same as cropCodeFilterForSubqueries
                        }
                    }
                ],

                where: {
                    year: yearNumber,
                    season: season,
                    is_self: 0,
                    bag_weight: { [Op.ne]: null },
                    no_of_bag: { [Op.ne]: null },
                    ...(Array.isArray(allVarietyCodes) && allVarietyCodes.length > 0
                        ? { variety_code: { [Op.in]: allVarietyCodes } }
                        : {})
                },

                order: [
                    ['user_id', 'ASC'],
                    ['crop_code', 'ASC']
                ],

                raw: true,
                distinct: true,
                group: [
                    'lifting_seed_details.id',
                    'lifting_seed_details.user_id',
                    'lifting_seed_details.crop_code',
                    'lifting_seed_details.variety_code',
                    'lifting_seed_details.bag_weight',
                    'lifting_seed_details.no_of_bag',
                    'lifting_seed_details.lifting_bill_no',
                    'lifting_seed_details.per_unit_price',
                    'lifting_seed_details.total_price',
                    'lifting_seed_details.final_payable_amt',
                    'lifting_seed_details.spa_code',
                    'lifting_seed_details.breeder_class'
                ]
            });
            // ================= totalAllocatedPerUser =================
            const productionCenters = await bspProforma1sModel.findAll({
                attributes: ['user_id'],
                where: {
                    is_active: 1,
                    year: yearNumber,
                    season: season,
                    ...cropFilterSub

                },
                raw: true
            });
            const productionCenterIds = [
                ...new Set(productionCenters.map(i => i.user_id))
            ];
            const allocatedResult = await allocationToIndentorLiftingSeed.findAll({
                attributes: [
                    [sequelize.col('productionCenters.production_center_id'), 'user_id'],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.col('productionCenters.allocated_quantity')
                        ),
                        'total_allocated_quantity'
                    ]
                ],
                where: {
                    is_active: 1,
                    is_variety_submitted: 1,
                    year: yearNumber,
                    season,
                    ...cropFilterSub,
                    ...(Array.isArray(allVarietyCodes) && allVarietyCodes.length > 0
                        ? { variety_code: { [Op.in]: allVarietyCodes } }
                        : {})

                },
                include: [
                    {
                        model: allocationToIndentorProductionCenterSeed,
                        as: 'productionCenters',
                        attributes: [],
                        required: true,
                        where: {
                            production_center_id: {
                                [Op.in]: productionCenterIds
                            }
                        }
                    }
                ],
                group: ['productionCenters.production_center_id'],
                raw: true
            });

            const userAllocatedQuantityMap = {};

            allocatedResult.forEach(a => {
                const uid = Number(a.user_id);
                userAllocatedQuantityMap[uid] = Number(a.total_allocated_quantity) || 0;
            });
            const stlReportData = await db.stlReportStatusModel.findAll({
                where: {
                    year: yearNumber,
                    season
                },
                raw: true
            });

            // ================= MAPS =================
            const cropNameMap = {};
            cropNamesData.forEach(c => cropNameMap[c.crop_code] = c.crop_name);

            const userBspIdsMap = {};
            bspIdsData.forEach(b => {
                userBspIdsMap[b.user_id] = b.bsp_ids
                    ? b.bsp_ids.split(',').map(Number)
                    : [];
            });

            const userCropVarietyMap = {};
            userCropVarietyData.forEach(i => {
                userCropVarietyMap[i.user_id] = i;
            });



            const userLotDetailsMap = {};
            // ================= LIFTING MAPS =================
            const userLiftingQuantityMap = {};
            const userLiftingDetailsMap = {};

            liftingQuantityData.forEach(l => {
                const uid = Number(l.user_id); // ✅ FORCE NUMBER
                const liftingQty = Number(l.lifting_quantity) || 0;

                userLiftingQuantityMap[uid] =
                    (userLiftingQuantityMap[uid] || 0) + liftingQty;

                if (!userLiftingDetailsMap[uid]) {
                    userLiftingDetailsMap[uid] = [];
                }

                userLiftingDetailsMap[uid].push({
                    crop_code: l.crop_code,
                    crop_name: cropNameMap[l.crop_code],
                    variety_code: l.variety_code,
                    lifting_quantity: liftingQty,
                    bag_weight: l.bag_weight,
                    no_of_bag: l.no_of_bag,
                    lifting_bill_no: l.lifting_bill_no,
                    per_unit_price: l.per_unit_price,
                    total_price: l.total_price,
                    final_payable_amt: l.final_payable_amt,
                    spa_code: l.spa_code,
                    breeder_class: l.breeder_class
                });
            });

            const stlReportMap = {};
            stlReportData.forEach(s => {
                stlReportMap[s.lot_no] = stlReportMap[s.lot_no] || [];
                stlReportMap[s.lot_no].push(s);
            });

            // ================= FINAL RESPONSE =================
            const users = userData.map(user => {
                // const uid = user.user_id;
                const uid = Number(user.user_id); // ✅ MUST MATCH MAP KEY
                const totalTarget = userTargetQuantityMap[uid] || 0;
                const totalProcessed = userProcessedQuantityMap[uid] || 0;

                const totalLifting = userLiftingQuantityMap[uid] || 0;
                return {
                    user_id: uid,
                    user_name: user.user_name,
                    user_type: user.user_type,
                    designation_id: user.designation_id,
                    agency_id: user.agency_id,
                    crop_code: user.crop_code,
                    total_lifting_quantity: convertQty(totalLifting),
                    lifting_details: userLiftingDetailsMap[uid] || [],
                    bsp_total_crops: userCropVarietyMap[uid]?.total_crops || 0,
                    bsp_total_varieties: userCropVarietyMap[uid]?.total_varieties || 0,
                    bsp_total_entries: userCropVarietyMap[uid]?.total_entries || 0,
                    crop_codes: [user.crop_code],
                    crop_names: [cropNameMap[user.crop_code]],
                    bsp_ids: userBspIdsMap[uid] || [],
                    bsp_details: (userBspIdsMap[uid] || []).map(id => ({
                        bsp_id: id,
                        target_quantity: bspTargetQuantityMap[id] || 0,
                        allocated_quantity: 0
                    })),

                    total_target_quantity: totalTarget,
                    total_processed_quantity: totalProcessed,
                    // total_lifting_quantity: 0,
                    // total_allocated_quantity: 0,
                    total_allocated_quantity: userAllocatedQuantityMap[uid] || 0,
                    allocation_details: [],
                    lot_details: (userLotDetailsMap[uid] || []).map(l => ({
                        ...l,
                        stl_reports: stlReportMap[l.lot_no] || []
                    })),

                    quantity_analysis: {
                        target: totalTarget,
                        processed: totalProcessed,
                        lifting: totalLifting,
                        allocated: 0,
                        processed_percentage: totalTarget
                            ? ((totalProcessed / totalTarget) * 100).toFixed(2) + '%'
                            : '0%',
                        lifting_percentage: '0%',
                        allocated_vs_target_percentage: '0%',
                        allocated_vs_processed_percentage: '0%',
                        overall_status:
                            totalProcessed >= totalTarget ? 'Processing Complete' : 'In Progress'
                    }
                };
            });
            return response(res, status.DATA_AVAILABLE, 200, {
                total_users: users.length,
                users
            });

        } catch (err) {
            console.error(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, { error: err.message });
        }
    };

    static saveDirectIndent = async (req, res) => {
        try {
            let {
                year,
                season,
                crop_code,
                variety_code,
                state_code,
                district_code,
                spa_name,
                spa_id,
                spa_address,
                spa_mobile_number,
                quantity,
                is_active,
                user_id,
                email_id,
                perental_line_array,
                is_self
            } = req.body;

            let rules = {
                year: 'required',
                season: 'required',
                crop_code: 'required',
                user_id: 'required',
            };
            let validation = new Validator(req.body, rules);
            const isValidData = validation.passes();
            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }
            const userExists = await userModel.findByPk(user_id);
            if (!userExists) {
                return response(res, status.BAD_REQUEST, 400, { message: 'User with the provided user_id does not exist.' });
            }
            console.log("userExists", userExists);
            let agencyData;
            let isSelfValue;
            if (is_self) {
                agencyData = await userModel.findOne({
                    include: [
                        {
                            model: db.agencyDetailModel,
                            attributes: [],
                        }
                    ],
                    attributes: [
                        [sequelize.col('agency_detail.id'), 'agency_id'],
                        [sequelize.col('agency_detail.agency_name'), 'agency_name'],
                        [sequelize.col('agency_detail.state_id'), 'state_id'],
                        [sequelize.col('agency_detail.district_id'), 'district_id'],
                        [sequelize.col('agency_detail.address'), 'address'],
                        [sequelize.col('agency_detail.mobile_number'), 'mobile_number'],
                        [sequelize.col('agency_detail.email'), 'email'],
                        [sequelize.col('user.id'), 'user_id'],
                        [sequelize.col('user.name'), 'name'],
                        [sequelize.col('user.mobile_number'), 'mobile'],
                        [sequelize.col('user.email_id'), 'email_id'],
                        [sequelize.col('user.username'), 'username'],
                    ],
                    where: {
                        id: req.body.loginedUserid.id
                    },
                    raw: true
                });
                isSelfValue = {
                    is_self: 1
                }
            }
            // return;


            const newDirectIndent = await directIndentModel.create({
                year: year,
                season: season,
                crop_code: crop_code,
                variety_code: variety_code,
                state_code: state_code ? state_code : agencyData && agencyData.state_id ? agencyData.state_id : null,
                district_code: district_code ? district_code : agencyData && agencyData.district_id ? agencyData.district_id : null,
                spa_name: spa_name ? spa_name : agencyData && agencyData.agency_name ? agencyData.agency_name : null,
                spa_id: spa_id ? spa_id : 0,
                spa_address: spa_address ? spa_address : agencyData && agencyData.address ? agencyData.address : null,
                spa_mobile_number: spa_mobile_number ? spa_mobile_number : agencyData && agencyData.mobile ? agencyData.mobile : null,
                quantity: quantity,
                is_active: is_active,
                user_id: user_id,
                email_id: email_id ? email_id : agencyData && agencyData.email_id ? agencyData.email_id : null,
                ...isSelfValue
            });
            let totalQuantity = 0;
            for (const line of perental_line_array) {
                totalQuantity = totalQuantity + line.quantity;
                const data = await indentOfBrseedDirectLineModel.create({
                    indent_of_breederseed_direct_id: newDirectIndent.id,
                    quantity: line.quantity,
                    variety_code_line: line.variety_code_line,
                });
            }
            if (perental_line_array.length > 0) {
                await directIndentModel.update(
                    { quantity: totalQuantity },
                    { where: { id: newDirectIndent.id } });
            }
            res.status(200).json({
                status: 200,
                message: 'Data saved successfully',
                data: newDirectIndent
            });
        } catch (error) {
            console.error('Error saving data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static getAllDirectIndents = async (req, res) => {
        try {
            const { page, pageSize, crop, year, variety, season, user_id, is_self } = req.body;
            const offset = (page - 1) * pageSize;
            const limit = pageSize;

            const filterOptions = {
                offset,
                limit,
                order: [['created_at', 'DESC']],
                attributes: ['spa_name', 'quantity', 'spa_id', 'variety_code', 'id', 'year', 'season', 'crop_code', 'state_code', 'district_code', 'spa_address', 'spa_mobile_number', 'email_id', 'created_at',
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
                    [sequelize.col('m_state.state_name'), 'state_name'],
                ],
                raw: true,
                include: [
                    {
                        model: cropModel,
                        attributes: [],
                        required: true
                    },
                    {
                        model: varietyModel,
                        attributes: [],
                        required: true
                    },
                    {
                        model: stateModel,
                        attributes: [],
                        required: true
                    }
                ]
            };

            if (crop) {
                filterOptions.where = {
                    crop_code: crop
                };
            }
            if (year) {
                filterOptions.where = {
                    ...filterOptions.where,
                    year: year
                };
            }
            if (variety) {
                filterOptions.where = {
                    ...filterOptions.where,
                    variety_code: variety
                };
            }
            if (season) {
                filterOptions.where = {
                    ...filterOptions.where,
                    season: season
                };
            }
            if (user_id) {
                filterOptions.where = {
                    ...filterOptions.where,
                    user_id: user_id
                };
            }
            // if (is_self) {
            //   filterOptions.where = {
            //     ...filterOptions.where,
            //     is_self: 1
            //   }
            // }
            // if (!is_self) {
            //   filterOptions.where = {
            //     ...filterOptions.where,
            //     is_self: 0
            //   }
            // }
            if (is_self === true) {
                filterOptions.where.is_self = 1;
            } else {
                filterOptions.where.is_self = 0;
            }

            const { count, rows: directIndents } = await directIndentModel.findAndCountAll(filterOptions);
            const directIndentLineData = await indentOfBrseedDirectLineModel.findAll({
                where: {
                    indent_of_breederseed_direct_id: directIndents.map(indent => indent.id),
                },
                attributes: ['indent_of_breederseed_direct_id', 'quantity', 'variety_code_line']
                [sequelize.col('m_variety_lines.line_variety_name'), 'line_variety_name'],
                include: [
                    {
                        model: varietyLinesModel,
                        attributes: ['line_variety_name'],
                        required: false,
                    },
                ],
                row: false
            });
            const formattedDirectIndentLineData = directIndentLineData.map(lineData => {
                const mVarietyLines = lineData.dataValues.m_variety_lines || [];
                const lineVarietyNames = mVarietyLines.map(varietyLine => varietyLine.line_variety_name);
                return {
                    ...lineData.dataValues,
                    m_variety_lines: lineVarietyNames,
                };
            });
            const directIndentLinesMap = new Map();
            formattedDirectIndentLineData.forEach(line => {
                const indentId = line.indent_of_breederseed_direct_id;
                if (indentId !== null && indentId !== undefined) {
                    if (!directIndentLinesMap.has(indentId)) {
                        directIndentLinesMap.set(indentId, []);
                    }
                    directIndentLinesMap.get(indentId).push({
                        quantity: line.quantity,
                        variety_code_line: line.variety_code_line,
                        indent_of_breederseed_direct_id: line.indent_of_breederseed_direct_id,
                        line_variety_name: line.m_variety_lines[0]
                    });
                }
            });

            const directIndentsWithLines = directIndents.map(indent => {
                const lines = directIndentLinesMap.get(indent.id) || [];
                return {
                    ...indent,
                    parental_line: lines.length ? lines : null,
                };
            });
            const varietyCodes = directIndentsWithLines.map(indent => indent.variety_code);
            const notificationYears = await varietyModel.findAll({
                attributes: ['variety_code', 'not_date'],
                where: { variety_code: varietyCodes },
            });

            const directIndentsWithNotificationYears = directIndentsWithLines.map(indent => {
                const notificationYear = notificationYears.find(
                    year => year.variety_code === indent.variety_code
                );
                return {
                    ...indent,
                    notification_year: notificationYear ? new Date(notificationYear.not_date).getFullYear() : null,
                };
            });
            res.status(200).json({
                status: 200,
                message: 'Data retrieved successfully',
                data: {
                    directIndents: directIndentsWithNotificationYears,
                    total: count,
                }
            });
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static viewAllCropForDirectIndent = async (req, res) => {
        try {
            const data = await cropModel.findAll({
                order: [['crop_name', 'ASC']],
            });
            response(res, status.DATA_AVAILABLE, 200, data);
        } catch (error) {
            console.error(error);
            response(res, status.DATA_NOT_AVAILABLE, 500);
        }
    };

    static getIndentYear = async (req, res) => {
        try {
            const activeFinYears = await indentYearModel.findAll({
                where: {
                    is_active: 1
                }
            });

            res.status(200).json({
                status: 200,
                message: 'Active financial years retrieved successfully',
                data: activeFinYears
            });
        } catch (error) {
            console.error('Error fetching active financial years:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static deleteDirectIndent = async (req, res) => {
        try {
            const { id } = req.body;
            if (!id) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: "ID is required in the request body."
                });
            }
            const directIndentRecord = await directIndentModel.findByPk(id);
            if (!directIndentRecord) {
                return response(res, status.NOT_FOUND, 404, { message: 'Direct Indent record not found.' });
            }
            await directIndentRecord.destroy();
            const directIndentlineData = await indentOfBrseedDirectLineModel.findAll({
                where: { indent_of_breederseed_direct_id: id }
            });
            if (directIndentlineData) {
                for (const lineData of directIndentlineData) {
                    await lineData.destroy();
                }
            }
            res.status(200).json({
                status: 200,
                message: 'Data deleted successfully',
            });
        } catch (error) {
            console.error('Error deleting data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static getSpaListOLD = async (req, res) => {
        try {
            const { state_id } = req.body;
            const agencyDetails = await agencyDetailModel.findAll({
                where: {
                    state_id: state_id
                },
                attributes: [
                    [sequelize.col('user.name'), 'spa_name'],
                    [sequelize.col('user.spa_code'), 'spa_code'],
                    [sequelize.col('agency_details.agency_name'), 'name'],
                    [sequelize.col('agency_details.state_id'), 'state_id'],
                    [sequelize.col('agency_details.address'), 'address'],
                    [sequelize.col('agency_details.state_id'), 'state_id'],
                    [sequelize.col('agency_details.mobile_number'), 'mobile_number'],
                    [sequelize.col('agency_details.email'), 'email_id'],
                ],
                raw: true,
                include: [{
                    attributes: ["name", "spa_code"],
                    model: userModel,
                    where: {
                        [Op.and]: [{ user_type: "SPA" },
                        { spa_code: { [Op.not]: null } }]
                    },
                }]
            });
            res.status(200).json({
                status: 200,
                message: 'SPA data retrieved successfully',
                data: agencyDetails
            });
        } catch (error) {
            console.error("Error fetching SPA list:", error);
            return res.status(500).json({ error: "Internal Server Error" });
        }
    }

    static getSpaList = async (req, res) => {
        try {
            const { state_id } = req.body;

            const agencyDetails = await agencyDetailModel.findAll({
                where: {
                    state_id: state_id
                },
                attributes: [
                    [sequelize.col('user.spa_code'), 'spa_code'],
                    [sequelize.fn('MAX', sequelize.col('user.name')), 'spa_name'],
                    [sequelize.fn('MAX', sequelize.col('agency_details.agency_name')), 'name'],
                    [sequelize.fn('MAX', sequelize.col('agency_details.address')), 'address'],
                    [sequelize.fn('MAX', sequelize.col('agency_details.mobile_number')), 'mobile_number'],
                    [sequelize.fn('MAX', sequelize.col('agency_details.email')), 'email_id'],
                    [sequelize.fn('MAX', sequelize.col('agency_details.state_id')), 'state_id']
                ],
                include: [{
                    model: userModel,
                    attributes: [], // ✅ prevent duplicates
                    where: {
                        [Op.and]: [{ user_type: "SPA" },
                        { spa_code: { [Op.not]: null } }]
                    },
                }],
                group: ['user.spa_code'],
                raw: true
            });

            // ✅ Add required keys manually
            const finalData = agencyDetails.map(item => ({
                ...item,
                "user.name": item.spa_name,
                "user.spa_code": item.spa_code
            }));

            res.status(200).json({
                status: 200,
                message: 'SPA data retrieved successfully',
                data: finalData
            });

        } catch (error) {
            console.error("Error fetching SPA list:", error);
            return res.status(500).json({ error: "Internal Server Error" });
        }
    };

    static updateDirectIndent = async (req, res) => {
        try {
            const {
                year,
                season,
                crop_code,
                variety_code,
                state_code,
                district_code,
                spa_name,
                spa_id,
                spa_address,
                spa_mobile_number,
                quantity,
                is_active,
                email_id,
                id,
                perental_line_array
            } = req.body;
            if (!id) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: "ID is required in the request body."
                });
            }
            const dataExists = await directIndentModel.findByPk(id);
            if (!dataExists) {
                return response(res, status.BAD_REQUEST, 400, { message: 'Data does not exist with the provided id.' });
            }
            const updatedDirectIndent = await directIndentModel.update(
                {
                    year,
                    season,
                    crop_code,
                    variety_code,
                    state_code,
                    district_code,
                    spa_name,
                    spa_id,
                    spa_address,
                    spa_mobile_number,
                    quantity,
                    is_active,
                    email_id,
                },
                {
                    where: { id },
                    returning: true,
                }
            );

            if (updatedDirectIndent[0] === 0) {
                return response(res, status.NOT_FOUND, 404, { message: 'Direct indent record not found for the provided id.' });
            }
            if (perental_line_array) {
                await indentOfBrseedDirectLineModel.destroy({
                    where: { indent_of_breederseed_direct_id: id },
                });
                let totalQuantity = 0;
                for (const line of perental_line_array) {
                    totalQuantity = totalQuantity + line.quantity;
                    await indentOfBrseedDirectLineModel.create({
                        indent_of_breederseed_direct_id: id,
                        quantity: line.quantity,
                        variety_code_line: line.variety_code_line,
                    });
                }
                if (perental_line_array.length > 0) {
                    await directIndentModel.update(
                        { quantity: totalQuantity },
                        { where: { id } });
                }
            }
            res.status(200).json({
                status: 200,
                message: 'Data updated successfully',
                data: updatedDirectIndent[1][0],
            });
        } catch (error) {
            console.error('Error updating data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getBspProformaOneDataDynamic = async (req, res) => {
        let data;
        if (req) {
            data = await bspProforma1sModel.findOne({
                include: [
                    {
                        model: bspProforma1BspcsModel,
                        where: {
                            bspc_id: req.user_id
                        },
                        attributes: []
                    }
                ],
                where: {
                    year: req.year,
                    season: req.season,
                    crop_code: req.crop_code,
                    variety_code: req.variety_code
                },
                attributes: ['id', 'created_at'],
                raw: true
            })
        }
        return data
    }
    static getBspProforma3DataReport = async (req, res) => {
        try {
            const { user_id, cropCode, varietyCode, year, season, variety_code_array } = req.body;
            // user_id = '25';
            if (!user_id) {
                return response(res, status.BAD_REQUEST, 400, { message: 'user_id is required in the request body.' });
            }
            const whereClause = {};
            if (cropCode) {
                whereClause.crop_code = cropCode;
            }
            if (varietyCode && varietyCode.length > 0) {
                whereClause.variety_code = {
                    [Op.in]: varietyCode
                };
            }
            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }

            let { page, pageSize } = req.body;
            if (!page) page = 1;
            if (page && pageSize) {
                // condition.limit = pageSize;
                // condition.offset = (page * pageSize) - pageSize;
            }

            const bspProforma3Data = await bspProrforma3Model.findAll({
                where: whereClause,
                attributes: ['id'],
                // limit: pageSize,
                // offset: (page - 1) * pageSize,
                include: [
                    {
                        model: bspProrforma2Model,
                        attributes: [
                            'address',
                            'area_shown',
                            // 'class_of_seed_sown',
                            // 'createdAt',
                            'created_at',
                            'crop_code',
                            'crop_failure',
                            'date_of_showing',
                            // 'district_code',
                            'expected_harvest_from',
                            'expected_harvest_to',
                            // 'expected_inspection_from',
                            // 'expected_inspection_to',
                            'expected_production',
                            // 'field_code',
                            'id',
                            // 'is_active',
                            // 'is_freezed',
                            // 'is_inspected',
                            // 'plot_no',
                            // 'production_type',
                            // 'qty_of_seed_sown',
                            // 'quantity_of_bs_shown',
                            // 'quantity_of_ns_shown',
                            // 'ref_no',
                            'ref_number',
                            'season',
                            // 'state_code',
                            // 'updated_at',
                            'user_id',
                            'variety_code',
                            'variety_line_code',
                            'year',
                            // 'crop_condition',
                            // 'date_of_harvesting',
                            // 'date_of_showing',
                            // 'estimated_production',
                            // 'expected_production',
                            // 'field_img',
                        ],
                        where: { user_id: user_id },
                        as: 'bspProforma2',
                        required: true,
                        include: [
                            {
                                model: stateModel,
                                attributes: ['state_name']
                            },
                            {
                                model: districtModel,
                                attributes: ['district_name']
                            },
                            // {
                            //   model: bspProforma1sModel,
                            //   // id: sequelize.col('bspProforma1BspcsModel.bspc_proforma_1_id'),
                            //   crop_code: sequelize.col('bspProforma2.crop_code'),
                            //   year: sequelize.col('bspProforma2.year'),
                            //   season: sequelize.col('bspProforma2.season'),
                            //   variety_code: sequelize.col('bspProforma2.variety_code'),
                            //   attributes: ['id', 'created_at'],
                            //   include: [
                            //     {
                            //       model: bspProforma1BspcsModel,
                            //       where:{
                            //         bspc_id: sequelize.col('bspProforma2.user_id')
                            //       },
                            //       attributes:[]
                            //     }
                            //   ]
                            //   // model: bspProforma1BspcsModel,
                            //   // attributes: [sequelize.fn("DISTINCT", sequelize.col('bspProforma1BspcsModel.bspc_id')), 'bspc_proforma_1_id'],
                            //   // bspc_id: sequelize.col('bspProrforma2.user_id'),
                            //   // required: false,
                            //   // include: [
                            //   //   {

                            //   //   }
                            //   // ],
                            // },
                        ],
                    },
                    {
                        model: varietyLinesModel,
                        attributes: ['line_variety_name'],
                        required: false
                    },
                    {
                        model: commentsModel,
                        attributes: ['id'],
                        as: 'comment',
                        required: false
                    },
                    {
                        model: varietyModel,
                        attributes: ['variety_name']
                    },
                    {
                        model: cropModel,
                        attributes: ['crop_name']
                    },
                    {
                        model: bspProforma3MembersModel,
                        attributes: ['id', 'is_active'],
                        required: false,
                        as: 'monitoringTeam',
                        // where: whereClause1,
                        include: [
                            {
                                model: monitoringTeamOfBspcMember,
                                id: sequelize.col('monitoringTeam.monitoring_team_of_bspc_members_id'),
                                attributes: ['designation_id', 'state_code', 'district_code', 'name', 'is_active'],
                                as: 'monitoringMember',
                                include: [
                                    {
                                        model: stateModel,
                                        state_code: sequelize.col('monitoringMember.state_code'),
                                        attributes: ['id', 'state_name'],
                                    },
                                    {
                                        model: districtModel,
                                        state_code: sequelize.col('monitoringMember.district_code'),
                                        attributes: ['id', 'district_name'],
                                    },
                                    {
                                        model: designationModel,
                                        id: sequelize.col('monitoringMember.designation_id'),
                                        attributes: ['name', 'type'],
                                    },
                                    {
                                        model: agencytypeModel,
                                        state_code: sequelize.col('monitoringMember.type_of_agency'),
                                        attributes: ['id', 'name'],
                                    },
                                ]
                            }
                        ]
                    },
                    {
                        model: bsp3ProformaReinspectionsModel,
                        // attributes:['id'],
                        required: false,
                        as: 'reinspection_data'
                    },
                ],
                // order: [[sequelize.col('bspProforma2.id'), 'DESC']]
            });
            const agencyDetails = await agencyDetailModel.findOne({
                where: { user_id: user_id },
                include: [
                    {
                        model: stateModel,
                        attributes: []
                    },
                    {
                        model: districtModel,
                        attributes: []
                    },
                ],

                attributes: ['user_id', 'agency_name', 'image_url', 'address',
                    [sequelize.col('m_state.state_name'), 'state_name'],
                    [sequelize.col('m_district.district_name'), 'district_name']
                ]
            });

            const responseData = bspProforma3Data.map(item => {
                return {
                    ...item.toJSON(),
                    agencyDetails: {
                        ...agencyDetails.toJSON()
                    }
                };
            });
            if (responseData && responseData.length) {
                for (const [i, key] of responseData.entries()) {
                    let param = {
                        year: key.bspProforma2.year,
                        crop_code: key.bspProforma2.crop_code,
                        season: key.bspProforma2.season,
                        variety_code: key.bspProforma2.variety_code,
                        user_id: key.bspProforma2.user_id
                    }
                    let bspOneData = await this.getBspProformaOneDataDynamic(param)
                    if (bspOneData) {
                        key.bspProforma2.created_at_bsp1 = bspOneData.created_at;
                    } else {
                        key.bspProforma2.created_at_bsp1 = null;
                    }
                }
            }

            const response = {
                status: 200,
                message: 'bspProforma2 data retrieved successfully',
                // count: bspProforma3Data.count,
                data: responseData,
            };

            res.status(200).json(response);
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getBspProforma3Data = async (req, res) => {
        try {
            const { user_id, cropCode, varietyCode, year, season, variety_code_array } = req.body;
            // user_id = '25';
            if (!user_id) {
                return response(res, status.BAD_REQUEST, 400, { message: 'user_id is required in the request body.' });
            }
            const whereClause = {};
            if (cropCode) {
                whereClause.crop_code = cropCode;
            }
            if (varietyCode && varietyCode.length > 0) {
                whereClause.variety_code = {
                    [Op.in]: varietyCode
                };
            }
            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }

            let { page, pageSize } = req.body;
            if (!page) page = 1;
            if (page && pageSize) {
                // condition.limit = pageSize;
                // condition.offset = (page * pageSize) - pageSize;
            }

            const bspProforma3Data = await bspProrforma3Model.findAndCountAll({
                where: whereClause,
                attributes: {
                    exclude: [
                        'field_img',
                        'longitude',
                        'latitude'
                    ]
                },
                limit: pageSize,
                offset: (page - 1) * pageSize,
                distinct: true,
                include: [
                    {
                        model: bspProrforma2Model,
                        // attributes: ['address', 'area_shown','class_of_seed_sown', 'date_of_showing','expected_harvest_from','expected_harvest_to','expected_inspection_from','expected_inspection_to',
                        //   'expected_production','field_code','id','is_inspected','is_active','is_freezed','m_district','m_state','plot_no','production_type','qty_of_seed_sown',
                        //   'quantity_of_bs_shown','quantity_of_ns_shown','ref_no','ref_number','season','state_code','user_id','variety_code','variety_line_code','year'
                        // ],
                        where: { user_id: user_id },
                        as: 'bspProforma2',
                        required: true,
                        include: [
                            {
                                model: stateModel,
                                attributes: ['state_name']
                            },
                            {
                                model: districtModel,
                                attributes: ['district_name']
                            },
                            // {
                            //   model: bspProforma1sModel,
                            //   // id: sequelize.col('bspProforma1BspcsModel.bspc_proforma_1_id'),
                            //   crop_code: sequelize.col('bspProforma2.crop_code'),
                            //   year: sequelize.col('bspProforma2.year'),
                            //   season: sequelize.col('bspProforma2.season'),
                            //   variety_code: sequelize.col('bspProforma2.variety_code'),
                            //   attributes: ['id', 'created_at'],
                            //   include: [
                            //     {
                            //       model: bspProforma1BspcsModel,
                            //       where:{
                            //         bspc_id: sequelize.col('bspProforma2.user_id')
                            //       },
                            //       attributes:[]
                            //     }
                            //   ]
                            //   // model: bspProforma1BspcsModel,
                            //   // attributes: [sequelize.fn("DISTINCT", sequelize.col('bspProforma1BspcsModel.bspc_id')), 'bspc_proforma_1_id'],
                            //   // bspc_id: sequelize.col('bspProrforma2.user_id'),
                            //   // required: false,
                            //   // include: [
                            //   //   {

                            //   //   }
                            //   // ],
                            // },
                        ],
                    },
                    {
                        model: varietyLinesModel,
                        attributes: ['line_variety_name'],
                        required: false
                    },
                    {
                        model: commentsModel,
                        as: 'comment',
                        required: false
                    },
                    {
                        model: varietyModel,
                        attributes: ['variety_name']
                    },
                    {
                        model: cropModel,
                        attributes: ['crop_name']
                    },
                    {
                        model: bspProforma3MembersModel,
                        attributes: ['id', 'is_active'],
                        required: false,
                        as: 'monitoringTeam',
                        // where: whereClause1,
                        include: [
                            {
                                model: monitoringTeamOfBspcMember,
                                id: sequelize.col('monitoringTeam.monitoring_team_of_bspc_members_id'),
                                attributes: ['designation_id', 'state_code', 'district_code', 'name', 'is_active'],
                                as: 'monitoringMember',
                                include: [
                                    {
                                        model: stateModel,
                                        state_code: sequelize.col('monitoringMember.state_code'),
                                        attributes: ['id', 'state_name'],
                                    },
                                    {
                                        model: districtModel,
                                        state_code: sequelize.col('monitoringMember.district_code'),
                                        attributes: ['id', 'district_name'],
                                    },
                                    {
                                        model: designationModel,
                                        id: sequelize.col('monitoringMember.designation_id'),
                                        attributes: ['name', 'type'],
                                    },
                                    {
                                        model: agencytypeModel,
                                        state_code: sequelize.col('monitoringMember.type_of_agency'),
                                        attributes: ['id', 'name'],
                                    },
                                ]
                            }
                        ]
                    },
                    {
                        model: bsp3ProformaReinspectionsModel,
                        attributes: {
                            exclude: [
                                'field_img',
                                'longitude',
                                'latitude'
                            ]
                        },
                        required: false,
                        as: 'reinspection_data'
                    },
                ],
                // order: [[sequelize.col('bspProforma2.id'), 'DESC']]
            });
            const agencyDetails = await agencyDetailModel.findOne({
                where: { user_id: user_id },
                include: [
                    {
                        model: stateModel,
                        attributes: []
                    },
                    {
                        model: districtModel,
                        attributes: []
                    },
                ],

                attributes: ['user_id', 'agency_name', 'image_url', 'address',
                    [sequelize.col('m_state.state_name'), 'state_name'],
                    [sequelize.col('m_district.district_name'), 'district_name']
                ]
            });

            const responseData = bspProforma3Data.rows.map(item => {
                return {
                    ...item.toJSON(),
                    agencyDetails: {
                        ...agencyDetails.toJSON()
                    }
                };
            });
            if (responseData && responseData.length) {
                for (const [i, key] of responseData.entries()) {
                    let param = {
                        year: key.bspProforma2.year,
                        crop_code: key.bspProforma2.crop_code,
                        season: key.bspProforma2.season,
                        variety_code: key.bspProforma2.variety_code,
                        user_id: key.bspProforma2.user_id
                    }
                    let bspOneData = await this.getBspProformaOneDataDynamic(param)
                    if (bspOneData) {
                        key.bspProforma2.created_at_bsp1 = bspOneData.created_at;
                    } else {
                        key.bspProforma2.created_at_bsp1 = null;
                    }
                }
            }

            const response = {
                status: 200,
                message: 'bspProforma2 data retrieved successfully',
                count: bspProforma3Data.count,
                data: responseData,
            };

            res.status(200).json(response);
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getBspProforma3Data1 = async (req, res) => {
        try {
            const { user_id, cropCode, varietyCode, year, season } = req.body;

            if (!user_id) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'user_id is required'
                });
            }

            const whereClause = {};
            if (cropCode) whereClause.crop_code = cropCode;
            if (varietyCode?.length) {
                whereClause.variety_code = { [Op.in]: varietyCode };
            }
            if (year) whereClause.year = year;
            if (season) whereClause.season = season;

            const page = req.body.page || 1;
            const pageSize = req.body.pageSize || 10;

            //  USE findAndCountAll (to match original count behavior)
            const bspProforma3Data = await bspProrforma3Model.findAndCountAll({
                where: whereClause,
                attributes: {
                    exclude: ['field_img','longitude','latitude','is_variefy','trace_id']
                },
                limit: pageSize,
                offset: (page - 1) * pageSize,
                distinct: true,
                include: [
                    {
                        model: bspProrforma2Model,
                        attributes: {
                            exclude: ['req_data','updated_at','createdAt','updatedAt','created_at']
                        },
                        as: 'bspProforma2',
                        required: true,
                        where: { user_id },
                        //  DO NOT REMOVE ATTRIBUTES (keep full original)
                        include: [
                            { model: stateModel, attributes: ['state_name'] },
                            { model: districtModel, attributes: ['district_name'] }
                        ]
                    },
                    {
                        model: varietyLinesModel,
                        attributes: ['line_variety_name'],
                        required: false
                    },
                    // {
                    //     model: commentsModel,
                    //     as: 'comment',
                    //     required: false
                    // },
                    {
                        model: varietyModel,
                        attributes: ['variety_name']
                    },
                    {
                        model: cropModel,
                        attributes: ['crop_name']
                    },
                    {
                        model: bspProforma3MembersModel,
                        as: 'monitoringTeam',
                        required: false,    
                        include: [
                            {
                                model: monitoringTeamOfBspcMember,
                                attributes: {
                                    exclude: ['is_active','is_synced','is_team_lead','sync_date','otp','user_name','type_of_agency','pin_code']
                                },
                                as: 'monitoringMember',
                                include: [
                                    { model: stateModel, attributes: ['state_name'] },
                                    { model: districtModel, attributes: ['district_name'] },
                                    { model: designationModel, attributes: ['name'] },
                                    { model: agencytypeModel, attributes: ['name'] }
                                ]
                            }
                        ]
                    },
                    // {
                    //     model: bsp3ProformaReinspectionsModel,
                    //     attributes: {
                    //         exclude: ['field_img']
                    //     },
                    //     as: 'reinspection_data',
                    //     // required: false, 
                    //     separate: true, 
                    // }
                    {
                        model: bsp3ProformaReinspectionsModel,
                        as: 'reinspection_data',
                        separate: true,
                        required: false,
                        attributes: {
                           exclude: ['field_img']
                        },
                        limit: 1,
                        order: [['id', 'DESC']] 
                    }
                ]
            });

            //  Agency (same as original)
            const agencyDetails = await agencyDetailModel.findOne({
                where: { user_id },
                include: [
                    { model: stateModel, attributes: [] },
                    { model: districtModel, attributes: [] }
                ],
                attributes: [
                    'user_id', 'agency_name', 'image_url', 'address',
                    [sequelize.col('m_state.state_name'), 'state_name'],
                    [sequelize.col('m_district.district_name'), 'district_name']
                ]
            });

            //  BULK FETCH BSP1 (optimization)
            const paramsArray = bspProforma3Data.rows.map(item => ({
                year: item.bspProforma2.year,
                crop_code: item.bspProforma2.crop_code,
                season: item.bspProforma2.season,
                variety_code: item.bspProforma2.variety_code
            }));

            const bsp1Data = await this.getBspProformaOneBulk(paramsArray, user_id);

            // lookup
            const lookup = {};
            bsp1Data.forEach(item => {
                const key = `${item.year}_${item.crop_code}_${item.season}_${item.variety_code}`;
                lookup[key] = item.created_at;
            });

            //  FINAL RESPONSE (MATCH ORIGINAL STRUCTURE)
            const responseData = bspProforma3Data.rows.map(item => {
                const json = item.toJSON();

                const key = `${json.bspProforma2.year}_${json.bspProforma2.crop_code}_${json.bspProforma2.season}_${json.bspProforma2.variety_code}`;

                return {
                    ...json,
                    bspProforma2: {
                        ...json.bspProforma2,
                        created_at_bsp1: lookup[key] || null
                    },
                    agencyDetails: agencyDetails ? agencyDetails.toJSON() : null
                };
            });

            return res.status(200).json({
                status: 200,
                message: 'bspProforma2 data retrieved successfully', //  restored
                count: bspProforma3Data.count, //  correct count
                data: responseData
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getBspProformaOneBulk = async (paramsArray, user_id) => {
        if (!paramsArray?.length) return [];

        const orConditions = paramsArray.map(p => ({
            year: p.year,
            season: p.season,
            crop_code: p.crop_code,
            variety_code: p.variety_code
        }));

        return await bspProforma1sModel.findAll({
            include: [
                {
                    model: bspProforma1BspcsModel,
                    required: true,
                    attributes: [],
                    where: { bspc_id: user_id }
                }
            ],
            where: { [Op.or]: orConditions },
            attributes: [
                'year',
                'season',
                'crop_code',
                'variety_code',
                'created_at'
            ],
            raw: true
        });
    };
    static getBspProforma3DataById = async (req, res) => {
        try {
            const { id, user_id, isRemonitoring } = req.body;
            if (!id) {
                return response(res, status.BAD_REQUEST, 400, { message: 'id is required in the request body.' });
            }
            const whereClause = {};
            if (id) {
                whereClause.id = id;
            }
            const whereClause1 = {};
            const remonitorData = await bspProforma3MembersModel.findOne({
                where: {
                    is_active: 0
                }
            });
            if (remonitorData && isRemonitoring == true) {
                whereClause1.is_active = 0;
            } else {
                whereClause1.is_active = 1;
            }

            const bspProforma3Data = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        where: { user_id: user_id },
                        as: 'bspProforma2',
                        required: true,
                        include: [
                            {
                                model: stateModel,
                                attributes: ['state_name']
                            },
                            {
                                model: districtModel,
                                attributes: ['district_name']
                            },
                            {
                                model: bspProforma1BspcsModel,
                                attributes: ['bspc_id', 'bspc_proforma_1_id'],
                                bspc_id: sequelize.col('bspProrforma2.user_id'),
                                required: false,
                                include: [
                                    {
                                        model: bspProforma1sModel,
                                        id: sequelize.col('bspProforma1BspcsModel.bspc_proforma_1_id'),
                                        attributes: ['id', 'created_at']
                                    }
                                ]
                            },
                        ],
                        order: [['field_code', 'DESC']]
                    },
                    {
                        model: varietyLinesModel,
                        attributes: ['line_variety_name'],
                        required: false
                    },
                    {
                        model: commentsModel,
                        as: 'comment',
                        required: false
                    },
                    {
                        model: varietyModel,
                        attributes: ['variety_name']
                    },
                    {
                        model: cropModel,
                        attributes: ['crop_name']
                    },
                    {
                        model: bspProforma3MembersModel,
                        attributes: ['id'],
                        required: false,
                        as: 'monitoringTeam',
                        where: whereClause1,
                        include: [
                            {
                                model: monitoringTeamOfBspcMember,
                                id: sequelize.col('monitoringTeam.monitoring_team_of_bspc_members_id'),
                                attributes: ['designation_id', 'state_code', 'district_code', 'name'],
                                as: 'monitoringMember',
                                include: [
                                    {
                                        model: stateModel,
                                        state_code: sequelize.col('monitoringMember.state_code'),
                                        attributes: ['id', 'state_name'],
                                    },
                                    {
                                        model: districtModel,
                                        state_code: sequelize.col('monitoringMember.district_code'),
                                        attributes: ['id', 'district_name'],
                                    },
                                    {
                                        model: designationModel,
                                        id: sequelize.col('monitoringMember.designation_id'),
                                        attributes: ['name', 'type'],
                                    },
                                    {
                                        model: agencytypeModel,
                                        state_code: sequelize.col('monitoringMember.type_of_agency'),
                                        attributes: ['id', 'name'],
                                    },
                                ]
                            }
                        ]
                    },
                    (isRemonitoring) ? {
                        model: bsp3ProformaReinspectionsModel,
                        required: false,
                        as: 'reinspection_data'
                    } : null
                ].filter(Boolean),
            });
            const agencyDetails = await agencyDetailModel.findOne({
                where: { user_id: user_id },
                include: [
                    {
                        model: stateModel,
                        attributes: []
                    },
                    {
                        model: districtModel,
                        attributes: []
                    },
                ],
                attributes: ['agency_name', 'image_url', 'address',
                    [sequelize.col('m_state.state_name'), 'state_name'],
                    [sequelize.col('m_district.district_name'), 'district_name'],

                ]
            });

            const responseData = bspProforma3Data.map(item => {
                return {
                    ...item.toJSON(),
                    agencyDetails: {
                        ...agencyDetails.toJSON()
                    }
                };
            });
            const response = {
                status: 200,
                message: 'bspProforma2 data retrieved successfully',
                data: responseData
            };

            res.status(200).json(response);
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getBspProformaYears = async (req, res) => {
        try {
            const { user_id } = req.body;

            if (!user_id) {
                return response(res, status.BAD_REQUEST, 400, { message: 'user_id is required in the request body.' });
            }
            const bspProforma2Data = await bspProrforma2Model.findAll({
                attributes: ['id'],
                where: {
                    user_id: user_id
                }
            });

            if (!bspProforma2Data || bspProforma2Data.length === 0) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "User ID not found in bsp_proforma_2s."
                });
            }
            const bspProforma2IDs = bspProforma2Data.map((data) => data.id);

            const bspProforma3Data = await bspProrforma3Model.findAll({
                attributes: [
                    [sequelize.literal('DISTINCT "year"'), 'year'],
                ],
                where: {
                    bsp_proforma_2_id: bspProforma2IDs,
                },
                order: [[sequelize.col("year"), "DESC"]]
            });

            res.status(200).json({
                status: 200,
                message: 'Years retrieved successfully',
                data: bspProforma3Data
            });
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getBspProformaSeason = async (req, res) => {
        try {
            const { user_id, year } = req.body;

            if (!user_id) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "user_id is required in the request body."
                });
            }
            if (!year) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "year is required in the request body."
                });
            }
            const bspProforma2Data = await bspProrforma2Model.findAll({
                attributes: ['id'],
                where: {
                    user_id: user_id,
                }
            });

            if (!bspProforma2Data || bspProforma2Data.length === 0) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "User ID not found in bsp_proforma_2s."
                });
            }
            const bspProforma2IDs = bspProforma2Data.map((data) => data.id);

            const bspProforma3Data = await bspProrforma3Model.findAll({
                attributes: [
                    [sequelize.literal('DISTINCT "season"'), 'season']
                ],
                where: {
                    bsp_proforma_2_id: bspProforma2IDs,
                    year: year
                }
            });
            bspProforma3Data.sort((a, b) => {
            const order = { K: 1, R: 2 };
            return (order[a.season] || 99) - (order[b.season] || 99);
            });
            res.status(200).json({
                status: 200,
                message: 'Season retrieved successfully',
                data: bspProforma3Data
            });
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getCropList = async (req, res) => {
        try {
            const { user_id, year, season } = req.body;

            if (!user_id) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "user_id is required in the request body."
                });
            }
            if (!year) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "year is required in the request body."
                });
            }
            if (!season) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "season is required in the request body."
                });
            }

            const bspProforma2Data = await bspProrforma2Model.findAll({
                attributes: ['id'],
                where: {
                    user_id: user_id
                }
            });

            if (!bspProforma2Data || bspProforma2Data.length === 0) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "User ID not found in bsp_proforma_2s."
                });
            }
            const bspProforma2IDs = bspProforma2Data.map((data) => data.id);

            const bspProforma3Data = await bspProrforma3Model.findAll({
                attributes: [
                    [sequelize.literal('DISTINCT bsp_proforma_3s.crop_code'), 'crop_code']
                ],
                where: {
                    bsp_proforma_2_id: bspProforma2IDs,
                    year: year,
                    season: season
                },
                include: [
                    {
                        model: cropModel,
                        attributes: ['crop_name'],
                        required: true
                    }
                ],
                raw: true,
                nest: true
            });

            res.status(200).json({
                status: 200,
                message: 'Crop data retrieved successfully',
                data: bspProforma3Data
            });
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getBSP3rdVarietyList = async (req, res) => {
        try {
            const { user_id, year, season, crop_code } = req.body;

            if (!user_id) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: "user_id is required in the request body."
                });
            }
            if (!year) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: "year is required in the request body."
                });
            }
            if (!season) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: "season is required in the request body."
                });
            }
            if (!crop_code) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: "crop_code is required in the request body."
                });
            }

            const bspProforma2Data = await bspProrforma2Model.findAll({
                attributes: ['id'],
                where: {
                    user_id: user_id
                }
            });

            if (!bspProforma2Data || bspProforma2Data.length === 0) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "User ID not found in bsp_proforma_2s."
                });
            }
            const bspProforma2IDs = bspProforma2Data.map((data) => data.id);

            const bspProforma3Data = await bspProrforma3Model.findAll({
                attributes: [
                    [sequelize.literal('DISTINCT bsp_proforma_3s.variety_code'), 'variety_code']
                ],
                where: {
                    bsp_proforma_2_id: bspProforma2IDs,
                    year: year,
                    season: season,
                    crop_code: crop_code
                },
                include: [
                    {
                        model: varietyModel,
                        attributes: ['variety_name'],
                        required: true
                    }
                ],
                raw: true,
                nest: true
            });

            res.status(200).json({
                status: 200,
                message: 'Variety data retrieved successfully',
                data: bspProforma3Data
            });
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static createNewSpa = async (req, res) => {
        try {
            let {
                spa_name,
                state_id,
                address,
                district_id,
                mobile_number,
                email_id,
                is_self
            } = req.body;
            let existingAgencyData = undefined;
            if (is_self == false) {
                // Agency Name Already Exist
                existingAgencyData = await agencyDetailModel.findAll({
                    // include: [
                    //   {
                    //     model: userModel,
                    //     where: {
                    //       user_type: "SPA"
                    //     }
                    //   }
                    // ],
                    where: {
                        [Op.and]: [
                            {
                                where: sequelize.where(
                                    sequelize.fn('lower', sequelize.col('agency_name')),
                                    sequelize.fn('lower', spa_name),
                                ),
                                // created_by: { [Op.eq]: req.body.created_by }
                            },
                        ]
                    },
                });
                // if (existingAgencyData && existingAgencyData.length) {
                //   return response(res, status.BAD_REQUEST, 401, {
                //     message: "Spa Name Already Exist."
                //   });
                // }

                // Email Already Exists
                let existingEmaiData = await agencyDetailModel.findAll({
                    where: {
                        [Op.and]: [
                            {
                                where: sequelize.where(
                                    sequelize.fn('lower', sequelize.col('email')),
                                    sequelize.fn('lower', email_id),
                                ),
                            },
                        ]
                    },
                });
                // if (existingEmaiData.length != 0) {
                //   return response(res, status.BAD_REQUEST, 401, {
                //     message: "Email Already Exists."
                //   });
                // }
            }
            let agencyData;
            if (is_self) {
                agencyData = await userModel.findOne({
                    include: [
                        {
                            model: db.agencyDetailModel,
                            attributes: [],
                        }
                    ],
                    attributes: [
                        [sequelize.col('agency_detail.id'), 'agency_id'],
                        [sequelize.col('agency_detail.agency_name'), 'agency_name'],
                        [sequelize.col('agency_detail.state_id'), 'state_id'],
                        [sequelize.col('agency_detail.district_id'), 'district_id'],
                        [sequelize.col('agency_detail.address'), 'address'],
                        [sequelize.col('agency_detail.mobile_number'), 'mobile_number'],
                        [sequelize.col('agency_detail.email'), 'email'],
                        [sequelize.col('user.id'), 'user_id'],
                        [sequelize.col('user.name'), 'name'],
                        [sequelize.col('user.mobile_number'), 'mobile'],
                        [sequelize.col('user.email_id'), 'email_id'],
                        [sequelize.col('user.username'), 'username'],
                    ],
                    where: {
                        id: req.body.loginedUserid.id
                    },
                    raw: true
                });
            }
            if (is_self) {
                existingAgencyData = await agencyDetailModel.findAll({
                    include: [
                        {
                            model: userModel,
                            where: {
                                user_type: "SPA"
                            }
                        }
                    ],
                    where: {
                        [Op.and]: [
                            {
                                where: sequelize.where(
                                    sequelize.fn('lower', sequelize.col('agency_name')),
                                    sequelize.fn('lower', agencyData.agency_name),
                                ),
                                // created_by: { [Op.eq]: req.body.created_by }
                            },
                        ]
                    },
                });
                // if (existingAgencyData && existingAgencyData.length) {
                //   return response(res, status.BAD_REQUEST, 201, {
                //     message: "Spa Name Already Exist."
                //   });
                // }

                // Email Already Exists
                let existingEmaiData = await agencyDetailModel.findAll({
                    include: [
                        {
                            model: userModel,
                            where: {
                                user_type: "SPA"
                            }
                        }
                    ],
                    where: {
                        [Op.and]: [
                            {
                                where: sequelize.where(
                                    sequelize.fn('lower', sequelize.col('email')),
                                    sequelize.fn('lower', agencyData.email_id),
                                ),
                            },
                        ]
                    },
                });
                // if (existingEmaiData.length != 0) {
                //   return response(res, status.BAD_REQUEST, 201, {
                //     message: "Email Already Exists."
                //   });
                // }
            }
            // console.log('agencyData==', agencyData);
            // return;
            const userData = await userModel.create({
                name: spa_name ? spa_name : agencyData && agencyData.agency_name ? agencyData.agency_name : null,
                username: email_id ? email_id : agencyData && agencyData.email_id ? 'spa_' + agencyData.email_id : null,
                password: '123456',
                user_type: 'SPA',
                is_active: 1,
                mobile_number: mobile_number ? mobile_number : agencyData && agencyData.mobile ? agencyData.mobile : null,
                email_id: email_id ? email_id : agencyData && agencyData.email_id ? agencyData.email_id : null,
                unm: email_id ? email_id : agencyData && agencyData.email_id ? agencyData.email_id : null,
                spa_code: email_id ? email_id : agencyData && agencyData.email_id ? agencyData.email_id : null,
            });
            let agencydataValue;
            if (userData) {
                agencydataValue = await agencyDetailModel.create({
                    user_id: userData.id,
                    agency_name: spa_name ? spa_name : agencyData && agencyData.agency_name ? agencyData.agency_name : null,
                    state_id: state_id ? state_id : agencyData && agencyData.state_id ? agencyData.state_id : null,
                    district_id: district_id ? district_id : agencyData && agencyData.district_id ? agencyData.district_id : null,
                    address: address ? address : agencyData && agencyData.address ? agencyData.address : null,
                    mobile_number: mobile_number ? mobile_number : agencyData && agencyData.mobile ? agencyData.mobile : null,
                    email: email_id ? email_id : agencyData && agencyData.email_id ? 'spa_' + agencyData.email_id : null,
                    phone_number: mobile_number ? mobile_number : agencyData && agencyData.mobile ? agencyData.mobile : null,
                    is_active: 1,
                    spa_name: spa_name ? spa_name : agencyData && agencyData.agency_name ? agencyData.agency_name : null
                });
                if (agencydataValue) {
                    await userModel.update(
                        { agency_id: agencydataValue.id },
                        { where: { id: userData.id } }
                    );
                }
                res.status(200).json({
                    status: 200,
                    message: 'SPA created successfully',
                    userData: userData
                });
            } else {
                res.status(500).json({ error: "Unable to create SPA" });
            }
        } catch (error) {
            console.error("Error creating new SPA:", error);
            return res.status(500).json({ error: "Internal Server Error" });
        }
    }


    static checkExistingSpa = async (req, res) => {
        try {
            let { state_code, district_code, spa_address, year, season, variety_code, crop_code, spa_mobile_number } = req.body;

            // Convert empty values to null
            state_code = state_code ? parseInt(state_code, 10) : null;
            district_code = district_code ? parseInt(district_code, 10) : null;
            spa_mobile_number = spa_mobile_number && spa_mobile_number.trim() !== "" ? spa_mobile_number : null;


            // Query to check for existing record
            const existingRecord = await directIndentModel.findOne({
                where: {
                    state_code: state_code !== null ? state_code : { [Op.ne]: null },  // Avoid empty integer fields
                    district_code: district_code !== null ? district_code : { [Op.ne]: null },
                    spa_address,
                    year,
                    season,
                    variety_code: variety_code !== null ? variety_code : { [Op.ne]: null },
                    crop_code,
                    spa_mobile_number: spa_mobile_number !== null ? spa_mobile_number : { [Op.ne]: null }
                }
            });

            if (existingRecord) {
                return res.status(200).json({ status: 200, exists: true });
            }
            return res.status(200).json({ status: 200, exists: false });
        } catch (error) {
            console.error("Error checking existing SPA:", error);
            return res.status(500).json({ message: "Server error" });
        }
    };



    static getDirectIndentVarietyList = async (req, res) => {
        try {
            const { crop_code } = req.body
            if (!crop_code) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: "crop_code is required in the request body."
                });
            }

            const data = await varietyModel.findAll({
                attributes: ['variety_code', 'variety_name', "status"],
                where: {
                    crop_code: crop_code,
                    [Op.or]: [
                        {
                            status: {
                                [Op.eq]: null
                            }
                        },
                        {
                            status: {
                                [Op.in]: ['hybrid', 'variety']
                            }
                        },
                        // {
                        //   status: {
                        //     [Op.eq]:' '
                        //   }
                        // },
                    ]
                },
                order: [['variety_name', 'ASC']],
            });

            response(res, status.DATA_AVAILABLE, 200, data)
        } catch (error) {
            console.log(error)
            response(res, status.DATA_NOT_AVAILABLE, 500)
        }
    }

    static getDirectIndentVarietyLineData = async (req, res) => {
        try {
            const { variety_code } = req.body;
            if (!variety_code) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: "variety_code is required in the request body."
                });
            }
            const result = await varietyCategoryMappingModel.findAll({
                attributes: ["line", "line_variety_code", "line_variety_name", [sequelize.literal('"line_variety_code"'), 'variety_code_line']],
                where: {
                    variety_code: variety_code,
                },
            });
            response(res, status.DATA_AVAILABLE, 200, result)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    static getHarvestingIntakeYear = async (req, res) => {
        try {
            const { user_id, cropCode, varietyCode, year, season, variety_code_array, form_type } = req.body.search;

            const whereClause = {};
            let crop_status;
            if (req.body.search.form_type && req.body.search.form_type == "inability_form") {
                // crop_status={crop_failure:0}
            } else {
                crop_status = { crop_failure: 0 }
                whereClause.report = 'satisfactory';
            }
            if (cropCode) {
                whereClause.crop_code = cropCode;
            }
            if (varietyCode && varietyCode.length > 0) {
                whereClause.variety_code = {
                    [Op.in]: varietyCode
                };
            }
            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }

            const bspProforma3Data = await db.bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: db.bspProrforma2Model,
                        where: { user_id: user_id, ...crop_status },
                        as: 'bspProforma2',
                        attributes: []
                    }
                ],
                attributes: [
                    'year'
                    // [sequelize.fn('DISTINCT', sequelize.col('year')), 'year'],
                    // [sequelize.literal('DISTINCT "year"'), 'year'],
                ],
                group: [
                    [sequelize.col('bsp_proforma_3s.year'), 'year']
                ],
                order: [
                    [sequelize.col('bsp_proforma_3s.year'), 'DESC']
                ],
                raw: true
            })

            const responseData = {
                status: 200,
                message: 'bspProforma2 data retrieved successfully',
                data: bspProforma3Data
            };
            return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
            // res.status(200).json(response);
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getHarvestingIntakeSeason = async (req, res) => {
        try {
            const { user_id, year, } = req.body.search;

            const whereClause = {};
            let crop_status;
            if (req.body.search.form_type && req.body.search.form_type == "inability_form") {
                // crop_status={crop_failure:0}
            } else {
                crop_status = { crop_failure: 0 }
                whereClause.report = 'satisfactory';
            }
            if (year) {
                whereClause.year = year;
            }

            const bspProforma3Data = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        as: 'bspProforma2',
                        where: { user_id: user_id, ...crop_status },
                        attributes: []
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_3s.season')), 'season'],
                    // [sequelize.literal('DISTINCT ".season"'), 'season'],
                ],
                raw: true

            })
            return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getHarvestingIntakeCrop = async (req, res) => {
        try {
            const { user_id, year, season, } = req.body.search;

            const whereClause = {};
            let crop_status;
            if (req.body.search.form_type && req.body.search.form_type == "inability_form") {
                // crop_status={crop_failure:0}
            } else {
                crop_status = { crop_failure: 0 }
                whereClause.report = 'satisfactory';
            }
            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }

            const bspProforma3Data = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        as: 'bspProforma2',
                        where: { user_id: user_id, ...crop_status },
                        attributes: []
                    },
                    {
                        model: cropModel,
                        // where: { user_id: user_id },
                        attributes: []
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_3s.crop_code')), 'crop_code'],
                    // [sequelize.literal('DISTINCT "crop_code"'), 'crop_code'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],

                ],
                raw: true

            })
            return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getHarvestingIntakeVariety = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, } = req.body.search;

            const whereClause = {};
            let crop_status;
            if (req.body.search.form_type && req.body.search.form_type == "inability_form") {
                // crop_status={crop_failure:0}
            } else {
                crop_status = { crop_failure: 0 }
                whereClause.report = 'satisfactory';
            }
            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }

            const bspProforma3Data = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        as: 'bspProforma2',
                        where: { user_id: user_id, ...crop_status },
                        attributes: []
                    },
                    {
                        model: varietyModel,
                        // where: { user_id: user_id },
                        attributes: []
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_3s.variety_code')), 'variety_code'],
                    // [sequelize.literal('DISTINCT "variety_code"'), 'variety_code'],
                    // [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
                    [sequelize.col('m_crop_variety.status'), 'status']

                ],
                raw: true
            })

            return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getHarvestingIntakeVarietyLine = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, variety_line_code } = req.body.search;

            const whereClause = {};
            let crop_status;
            if (req.body.search.form_type && req.body.search.form_type == "inability_form") {
                // crop_status={crop_failure:0}
            } else {
                crop_status = { crop_failure: 0 }
                whereClause.report = 'satisfactory';
            }
            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (variety_code) {
                whereClause.variety_code = variety_code;
            }
            if (variety_line_code && variety_line_code.length) {
                whereClause.variety_line_code = {
                    [Op.in]: variety_line_code
                };
            }

            const bspProforma3Data = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        as: 'bspProforma2',
                        where: { user_id: user_id, ...crop_status },
                        attributes: []
                    },
                    {
                        model: varietyLinesModel,
                        attributes: []

                    }

                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_3s.variety_line_code')), 'variety_line_code'],
                    [sequelize.col('m_variety_lines.line_variety_name'), 'line_variety_name']

                ],
                raw: true
            })

            return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getHarvestingIntakeVarietyplot = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, variety_line_code } = req.body.search;

            const whereClause = {};
            let crop_status;
            if (req.body.search.form_type && req.body.search.form_type == "inability_form") {
                // crop_status={crop_failure:0}
            } else {
                crop_status = { crop_failure: 0 }
                whereClause.report = 'satisfactory';
            }
            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (variety_code) {
                whereClause.variety_code = variety_code;
            }
            if (variety_line_code) {
                whereClause.variety_line_code = variety_line_code;
            }

            const bspProforma3Data = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        as: 'bspProforma2',
                        where: { user_id: user_id, ...crop_status },
                        attributes: []
                    },


                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bspProforma2.field_code')), 'field_code'],
                    [sequelize.col('bspProforma2.id'), 'id']
                    // [sequelize.fn('DISTINCT', sequelize.col('bspProforma2.id')), 'id'],
                    // 'id'

                ],
                raw: true
            })

            return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getInabilityIntakeVarietyplot = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, variety_line_code } = req.body.search;

            const whereClause = {};
            let crop_status;
            if (req.body.search.form_type && req.body.search.form_type == "inability_form") {
                // crop_status={crop_failure:0}
            } else {
                crop_status = { crop_failure: 0 }
            }
            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (variety_code) {
                whereClause.variety_code = variety_code;
            }
            if (variety_line_code) {
                whereClause.variety_line_code = variety_line_code;
            }
            // whereClause.report = 'satisfactory';
            const bspProforma3Data = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        as: 'bspProforma2',
                        where: { user_id: user_id, ...crop_status },
                        attributes: [],
                        include: [
                            // old code 25-01-28

                            // {
                            //   required: false,
                            //   model: db.bspPerformaBspOne,
                            //   where: {
                            //     year: [sequelize.col('bspProforma2.year')],
                            //     season: [sequelize.col('bspProforma2.season')],
                            //     crop_code: [sequelize.col('bspProforma2.crop_code')],
                            //     variety_code: [sequelize.col('bspProforma2.variety_code')]
                            //   },
                            //   attributes: [],
                            //   include: [
                            //     {
                            //       required: false,
                            //       model: db.bspProforma1BspcsModel,
                            //       attributes: [],
                            //       where: {
                            //         // bspc_id:sequelize.col('bspProforma2.user_id')
                            //       },
                            //     }
                            //   ]
                            // },
                            // {
                            //   required: false,
                            //   model: db.bspProforma1BspcsModel,
                            //   attributes: [],
                            //   where: {
                            //     // bspc_id:sequelize.col('bspProforma2.user_id')
                            //   },
                            //   include: [
                            //     {
                            //       required: false,
                            //       model: db.bspPerformaBspOne,
                            //       where: {
                            //         year: [sequelize.col('bsp_proforma_3s.year')],
                            //         season: [sequelize.col('bsp_proforma_3s.season')],
                            //         crop_code: [sequelize.col('bsp_proforma_3s.crop_code')],
                            //         variety_code: [sequelize.col('bsp_proforma_3s.variety_code')]
                            //       },
                            //       attributes: [],
                            //     }
                            //   ]
                            // },
                            {
                                required: false,
                                model: db.directIndentModel,
                                attributes: [],
                                where: [
                                    {
                                        year: [sequelize.col('bsp_proforma_3s.year')],
                                        season: [sequelize.col('bsp_proforma_3s.season')],
                                        crop_code: [sequelize.col('bsp_proforma_3s.crop_code')],
                                        variety_code: [sequelize.col('bsp_proforma_3s.variety_code')],
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        required: false,
                        model: db.bspPerformaBspOne,
                        where: {
                            year: [sequelize.col('bsp_proforma_3s.year')],
                            season: [sequelize.col('bsp_proforma_3s.season')],
                            crop_code: [sequelize.col('bsp_proforma_3s.crop_code')],
                            variety_code: [sequelize.col('bsp_proforma_3s.variety_code')],
                        },
                        attributes: [],
                        include: [
                            {
                                required: false,
                                model: db.bspProforma1BspcsModel,
                                attributes: [],
                                where: {
                                    bspc_id: [sequelize.col('bspProforma2.user_id')]
                                },
                            }
                        ]
                    },
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bspProforma2.field_code')), 'field_code'],
                    // [sequelize.col('bspProforma2.field_code'), 'field_code'],
                    [sequelize.col('bspProforma2.id'), 'id'],

                    [sequelize.col('bspProforma2.expected_production'), 'expected_production'],
                    // [sequelize.col('bspProforma2->bsp_proforma_1_bspc.target_qunatity'), 'bspc_assigin_target'],
                    [sequelize.col('bspProforma2->indent_of_breederseed_direct.quantity'), 'indent_direct_target'],

                    // temp code
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc.target_qunatity'), 'bspc_assigin_target'],

                    // [sequelize.col('bspProforma2.estimated_production'), 'estimated_production'],
                    'report', 'estimated_production'
                    // [sequelize.fn('DISTINCT', sequelize.col('bspProforma2.id')), 'id'],
                    // 'id'
                ],

                raw: true
            })
            const groupedData = Object.values(bspProforma3Data.reduce((acc, item) => {
                // Check if the field_code already exists in accumulator
                if (!acc[item.field_code]) {
                    // If not, initialize with the first object's values
                    acc[item.field_code] = { ...item, indent_direct_target: 0 };
                }
                // Add the indent_direct_target to the existing one
                acc[item.field_code].indent_direct_target += item.indent_direct_target;
                return acc;
            }, {}));

            if (groupedData && groupedData.length) {
                const updatedData = groupedData.map(item => {
                    const bspcAssiginTarget = item.bspc_assigin_target || 0; // If it's null, treat it as 0
                    const indentDirectTarget = item.indent_direct_target || 0; // If it's null, treat it as 0
                    const targetQnt = bspcAssiginTarget + indentDirectTarget; // Sum the targets
                    return {
                        ...item,  // Copy all other properties
                        target_qnt: targetQnt,  // Add the new target_qnt key
                    };
                });
                return response(res, status.DATA_NOT_AVAILABLE, 200, updatedData);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 200, []);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.UNEXPECTED_ERROR, 501, []);
            // res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getInspectionArea = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, plotid } = req.body.search;

            const whereClause = {};
            const whereClause2 = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (variety_code) {
                whereClause.variety_code = variety_code;
            }
            if (plotid) {
                whereClause2.field_code = plotid;
            }
            if (user_id) {
                whereClause2.user_id = user_id;
            }
            whereClause.report = 'satisfactory';
            const bspProforma3Data = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        as: 'bspProforma2',
                        where: whereClause2,
                        attributes: []
                    },


                ],
                attributes: [
                    [sequelize.fn('SUM', sequelize.col('bsp_proforma_3s.inspected_area')), 'inspected_area'],

                ],
                raw: true
            })
            const bspProforma3DataexpectedProd = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        as: 'bspProforma2',
                        where: whereClause2,
                        attributes: []
                    },


                ],
                attributes: [
                    [sequelize.fn('SUM', sequelize.col('bsp_proforma_3s.estimated_production')), 'estimated_production'],

                ],
                raw: true
            })
            const bsp3harvestDate = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        as: 'bspProforma2',
                        where: whereClause2,
                        attributes: []
                    },
                ],
                attributes: [
                    [sequelize.col('bsp_proforma_3s.date_of_harvesting'), 'date_of_harvesting'],
                    [sequelize.col('bsp_proforma_3s.harv_to_date'), 'harv_to_date']
                ],
                raw: true
            })
            const bspProforma3DataseedData = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        include: [
                            {
                                model: db.bspPerformaBspTwoSeed,
                                attributes: []
                            }
                        ],
                        as: 'bspProforma2',
                        where: whereClause2,
                        attributes: []
                    },


                ],
                attributes: [
                    [sequelize.col('bspProforma2->bsp_proforma_2_seed.stage_id'), 'stage_id'],
                    [sequelize.col('bspProforma2->bsp_proforma_2_seed.seed_class_id'), 'seed_class_id'],
                    [sequelize.col('bspProforma2->bsp_proforma_2_seed.bsp_proforma_2_id'), 'bsp_proforma_2_id'],
                    [sequelize.col('bspProforma2->bsp_proforma_2_seed.seed_class_id'), 'seed_class_id'],
                    [sequelize.col('bspProforma2->bsp_proforma_2_seed.variety_line_code'), 'variety_line_code'],
                    [sequelize.col('bspProforma2.variety_line_code'), 'line_variety_code'],
                    // [sequelize.col('bspProforma2->bsp_proforma_2_seed.stage_id'), 'stage_id'],

                    // [sequelize.fn('SUM', sequelize.col('bsp_proforma_3s.estimated_production')), 'estimated_production'],

                ],
                raw: true
            })
            const plotAddress = await bspProrforma3Model.findAll({
                where: whereClause,
                include: [
                    {
                        model: bspProrforma2Model,
                        include: [
                            {
                                model: stateModel,
                                attributes: []
                            },
                            {
                                model: districtModel,
                                attributes: []
                            },
                        ],
                        as: 'bspProforma2',
                        where: whereClause2,
                        attributes: []
                    },


                ],
                attributes: [
                    [sequelize.col('bspProforma2.address'), 'address'],
                    [sequelize.col('bspProforma2->m_state.state_name'), 'state_name'],
                    [sequelize.col('bspProforma2->m_district.district_name'), 'district_name'],

                    // [sequelize.fn('SUM', sequelize.col('bsp_proforma_3s.estimated_production')), 'estimated_production'],

                ],
                raw: true
            })


            const responseData = {
                expectedProd: bspProforma3DataexpectedProd,
                inspectionData: bspProforma3Data,
                bspProforma3DataseedData: bspProforma3DataseedData,
                bsp3harvestDate: bsp3harvestDate,
                plotAddress: plotAddress
            }
            return response(res, status.DATA_AVAILABLE, 200, responseData)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getSppData = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, variety_line_code } = req.body.search;

            const whereClause = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (variety_code) {
                whereClause.variety_code = variety_code;
            }
            if (variety_line_code) {
                whereClause.variety_line_code = variety_line_code;
            }
            const bspProforma3Data = await db.userModel.findAll({
                include: [
                    {
                        model: agencyDetailModel,
                        attributes: [],
                        required: true
                    }
                ],
                where: {
                    user_type: 'SPP'
                },
                attributes: [
                    // 'name',
                    [sequelize.col('agency_detail.agency_name'), 'name'],
                    [sequelize.col('agency_detail.id'), 'agency_id'],
                    [sequelize.col('user.id'), 'user_id'],

                ],
                order: [[sequelize.col('agency_detail.agency_name'), 'ASC']],
                raw: true
            })

            return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static saveInvestHarvesting = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, actual_harvest, bag_number, crop
                , parental_line, plot, processing_plant, seed_produced, variety, bag_marka, ref_number, plotId, markBagArr, maximumRange, harvested_data } = req.body;
            const dataRow = {
                user_id: user_id ? user_id : "",
                crop_code: crop ? crop : '',
                year: year ? year : '',
                season: season ? season : '',
                variety_code: variety ? variety : '',
                actual_harvest_date: actual_harvest ? (actual_harvest) : '',
                no_of_bags: bag_number ? bag_number : '',
                plot_code: plot ? plot : '',
                raw_seed_produced: seed_produced ? seed_produced : '',
                spp_id: processing_plant ? processing_plant : '',
                variety_line_code: parental_line ? parental_line : '',
                bag_marka: bag_marka ? bag_marka : '',
                ref_number: ref_number ? ref_number : null,
                plot_id: plotId ? plotId : null,
                class_of_seed_harvested: harvested_data ? harvested_data : null,
                bspc_id: user_id ? user_id : ''
            }
            let subscriberResponse
            let data = await investHarvestingModel.create(dataRow).then(function (item) {
                subscriberResponse = item['_previousDataValues'];
            })
            if (markBagArr && markBagArr.length > 0) {
                for (let i = 0; i < markBagArr.length; i++) {
                    const item = await db.investHarvestingBagModel.create({
                        bags: markBagArr && markBagArr[i] && markBagArr[i].bagrange,
                        investing_harvesting_id: subscriberResponse.id,
                        ref_number: maximumRange,
                        total_number: markBagArr && markBagArr[i] && markBagArr[i].total_num,
                    })
                }

            }
            if (data) {
                return response(res, status.DATA_SAVE, 200, data)
            } else {
                return response(res, status.DATA_NOT_SAVE, 200, data)
            }



            // return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: error });
        }
    };
    static getInvestHarvesting = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, variety_line_code, id, plotid } = req.body.search;

            const whereClause = {};

            if (year) {
                whereClause.year = parseInt(year);
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (variety_code) {
                whereClause.variety_code = variety_code;
            }
            if (variety_line_code) {
                whereClause.variety_line_code = variety_line_code;
            }
            if (variety_line_code) {
                whereClause.variety_line_code = variety_line_code;
            }
            if (user_id) {
                whereClause.user_id = (user_id).toString()
            }
            if (id) {
                whereClause.id = id;
            }
            if (plotid) {
                whereClause.plot_code = plotid
            }
            let bspProforma3Data = await investHarvestingModel.findAll({
                include: [
                    {
                        model: cropModel,
                        attributes: []
                    },
                    {
                        model: varietyModel,
                        attributes: []
                    },
                    {
                        model: varietyLinesModel,
                        attributes: []
                    },
                    {
                        model: agencyDetailModel,
                        attributes: []
                    },
                    // {
                    //   model: db.investHarvestingBagModel,
                    //   attributes: []
                    // },

                    {
                        model: db.bspPerformaBspTwo,

                        include: [
                            {
                                model: stateModel,
                                attributes: []
                            },
                            {
                                model: districtModel,
                                attributes: []
                            },
                            // {
                            //   model: db.bspPerformaBspTwoSeedData,
                            //   attributes: []
                            // },
                        ],
                        // as: 'bspProforma2',
                        where: { user_id: user_id },
                        attributes: []
                    },
                    {
                      model: db.investVerifyModel,
                      attributes: []
                    },
                ],
                attributes: [
                    '*',
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
                    [sequelize.col('m_variety_line.line_variety_name'), 'line_variety_name'],
                    [sequelize.col('agency_detail.agency_name'), 'agency_name'],
                    [sequelize.col('bsp_proforma_2.address'), 'address'],
                    [sequelize.col('bsp_proforma_2->m_state.state_name'), 'state_name'],
                    [sequelize.col('bsp_proforma_2->m_district.district_name'), 'district_name'],
                    [sequelize.col('invest_verification.provision_lot'), 'intake_filled'],
                    // [sequelize.col('investing_harvesting_bag.ref_number'), 'ref_number'],
                    // [sequelize.col('investing_harvesting_bag.bags'), 'bags_range'],
                    // [sequelize.col('investing_harvesting_bag.investing_harvesting_id'), 'investing_harvesting_id'],

                ],

                where: whereClause,
                raw: true
            })
            let filterData = []
            let bsp3Id = []
            bspProforma3Data.forEach((el, index) => {
                bsp3Id.push(el.id)
                let cropIndex
                if (el.variety_line_code) {
                    cropIndex = filterData.findIndex(item => item.variety_code == el.variety_code && item.variety_line_code == el.variety_line_code);
                } else {
                    cropIndex = filterData.findIndex(item => item.variety_code == el.variety_code);
                }
                if (cropIndex == -1) {
                    filterData.push(
                        {
                            "variety_id": el && el.variety_id ? el.variety_id : '',
                            "variety_code": el && el.variety_code ? el.variety_code : '',
                            "crop_name": el && el.crop_name ? el.crop_name : '',
                            "variety_name": el && el.variety_name ? el.variety_name : '',
                            "line_variety_name": el && el.line_variety_name ? el.line_variety_name : '',
                            "variety_line_code": el && el.variety_line_code ? el.variety_line_code : '',
                            "plot_id": el && el.plot_id ? el.plot_id : '',
                            "intake_filled":el && el.intake_filled ? el.intake_filled : '',
                            "class_of_seed_harvested": el && el.class_of_seed_harvested ? el.class_of_seed_harvested : '',
                            "variety_count": 1,
                            "plotDetails":
                                [
                                    {
                                        "actual_harvest_date": el && el.actual_harvest_date ? el.actual_harvest_date : '',
                                        "raw_seed_produced": el && el.raw_seed_produced ? el.raw_seed_produced : '',
                                        "no_of_bags": el && el.no_of_bags ? el.no_of_bags : '',
                                        "bag_marka": el && el.bag_marka ? el.bag_marka : '',
                                        "agency_name": el && el.agency_name ? el.agency_name : '',
                                        "variety_line_code": el && el.variety_line_code ? el.variety_line_code : '',
                                        "plot_code": el && el.plot_code ? el.plot_code : '',
                                        "address": el && el.address ? el.address : '',
                                        "district_name": el && el.district_name ? el.district_name : '',
                                        "state_name": el && el.state_name ? el.state_name : '',
                                        "id": el && el.id ? el.id : '',
                                        "spp_id": el && el.spp_id ? el.spp_id : '',
                                        "plot_id": el && el.plot_id ? el.plot_id : '',
                                        "class_of_seed_harvested": el && el.class_of_seed_harvested ? el.class_of_seed_harvested : ''

                                    }
                                ]
                        }
                    )
                }
                else {
                    // let plotIndex=
                    // console.log(el.id,'plotDetails')
                    // let plotIndex = filterData[cropIndex].plotDetails.findIndex(item => item.plot_id == el.plot_id);
                    // if(plotIndex!=-1){
                    filterData[cropIndex].plotDetails.push({
                        "actual_harvest_date": el && el.actual_harvest_date ? el.actual_harvest_date : '',
                        "raw_seed_produced": el && el.raw_seed_produced ? el.raw_seed_produced : '',
                        "no_of_bags": el && el.no_of_bags ? el.no_of_bags : '',
                        "bag_marka": el && el.bag_marka ? el.bag_marka : '',
                        "agency_name": el && el.agency_name ? el.agency_name : '',
                        "variety_line_code": el && el.variety_line_code ? el.variety_line_code : '',
                        "plot_code": el && el.plot_code ? el.plot_code : '',
                        "address": el && el.address ? el.address : '',
                        "district_name": el && el.district_name ? el.district_name : '',
                        "state_name": el && el.state_name ? el.state_name : '',
                        "id": el && el.id ? el.id : '',
                        "spp_id": el && el.spp_id ? el.spp_id : '',
                        "plot_id": el && el.plot_id ? el.plot_id : '',
                        "class_of_seed_harvested": el && el.class_of_seed_harvested ? el.class_of_seed_harvested : ''

                    })
                    // }

                }

            });
            let bagData = [];
            let responseValue = await db.investHarvestingBagModel.findAll({
                where: {
                    investing_harvesting_id: {
                        [Op.in]: bagData
                    }
                }
            })
            let bsp2Data = await db.investHarvestingModel.findAll({
                include: [
                    {
                        model: db.bspPerformaBspTwo,
                        attributes: [],
                        include: [
                            {
                                model: db.bspPerformaBspTwoSeed,
                                attributes: []
                            },
                            {
                                model: db.userModel,
                                attributes: []
                            }
                        ],
                    }
                ],
                attributes: [
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.seed_class_id'), 'seed_class_id'],
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.stage_id'), 'stage_id'],
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.variety_line_code'), 'variety_line_code'],
                    [sequelize.col('bsp_proforma_2.variety_line_code'), 'line_variety_code'],
                    [sequelize.col('invest_harvesting.variety_code'), 'variety_code'],
                    [sequelize.col('invest_harvesting.plot_code'), 'plot_code'],
                    [sequelize.col('bsp_proforma_2->user.code'), 'code']
                ],
                group: [
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.seed_class_id'), 'seed_class_id'],
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.stage_id'), 'stage_id'],
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.variety_line_code'), 'variety_line_code'],
                    [sequelize.col('bsp_proforma_2.variety_line_code'), 'line_variety_code'],
                    [sequelize.col('invest_harvesting.variety_code'), 'variety_code'],
                    [sequelize.col('invest_harvesting.plot_code'), 'plot_code'],
                    [sequelize.col('bsp_proforma_2->user.code'), 'code']
                ],
                raw: true,
                where: whereClause

            })

            let filterDataArr = {
                filterData: filterData,
                // ...responseValue,
                bsp2Data: bsp2Data
            }


            return response(res, status.DATA_AVAILABLE, 200, filterDataArr)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getBagRange = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, id, editMode, editId } = req.body.search;

            const whereClause = {};
            let filterData = [];
            let filterData2 = [];

            if (year) {
                filterData.push({
                    year: {
                        [Op.eq]: parseInt(year)
                    },

                }
                )
                filterData2.push({
                    year: {
                        [Op.eq]: parseInt(year)
                    },

                }
                )
                whereClause.year = parseInt(year);
            }
            if (season) {
                filterData.push({
                    season: {
                        [Op.eq]: season
                    },

                })
                filterData2.push({
                    season: {
                        [Op.eq]: season
                    },

                })
                whereClause.season = season;
            }
            if (editMode && editId) {
                filterData.push({
                    id: {
                        [Op.ne]: editId
                    },

                })
                // whereClause.id!=id

            }

            if (user_id) {
                filterData.push({
                    user_id: {
                        [Op.eq]: user_id
                    },

                })
                filterData2.push({
                    user_id: {
                        [Op.eq]: user_id
                    },

                })
                whereClause.user_id = (user_id)
            }
            if (id) {
                filterData.push({
                    id: {
                        [Op.eq]: id
                    },

                })
                filterData2.push({
                    id: {
                        [Op.eq]: id
                    },

                })
                whereClause.id = id;
            }
            let bspProforma3Data;
            let investingBagData;
            let investingBagDataofId;
            let actualRefNo;

            bspProforma3Data = await investHarvestingModel.max('ref_number', {
                where: {
                    [Op.and]: filterData ? filterData : [],
                },
                raw: true
            })
            if (editId) {
                actualRefNo = await investHarvestingModel.findAll({
                    where: {
                        id: editId

                    },
                    attributes: ['ref_number'],
                    raw: true
                })
            }
            console.log(id, 'idid')
            if (editId) {
                investingBagData = await db.investHarvestingBagModel.findAll({
                    where: {
                        investing_harvesting_id: {
                            [Op.ne]: editId
                        },
                        // [Op.and]: filterData ? filterData : [],
                    },
                    raw: true
                })
                investingBagDataofId = await db.investHarvestingBagModel.findAll({
                    where: {
                        investing_harvesting_id: {
                            [Op.eq]: editId
                        },
                        // [Op.and]: filterData ? filterData : [],
                    },
                    raw: true
                })
            }
            let responseData = {
                bspProforma3Data,
                investingBagData: investingBagData,
                investingBagDataofId: investingBagDataofId,
                actualRefNo: actualRefNo

            }

            return response(res, status.DATA_AVAILABLE, 200, responseData)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getInvestHarvestingByid = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, variety_line_code, id, plotid, } = req.body.search;

            const whereClause = {};

            if (year) {
                whereClause.year = parseInt(year);
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (variety_code) {
                whereClause.variety_code = variety_code;
            }
            if (variety_line_code) {
                whereClause.variety_line_code = variety_line_code;
            }
            if (variety_line_code) {
                whereClause.variety_line_code = variety_line_code;
            }
            if (user_id) {
                whereClause.user_id = (user_id).toString()
            }
            if (plotid) {
                whereClause.plot_code = plotid
            }
            if (id) {
                whereClause.id = id;
            }
            const bspProforma3Data = await investHarvestingModel.findAll({
                include: [
                    {
                        model: cropModel,
                        attributes: []
                    },
                    {
                        model: varietyModel,
                        attributes: []
                    },
                    {
                        model: varietyLinesModel,
                        attributes: []
                    },
                    {
                        model: agencyDetailModel,
                        attributes: []
                    }
                ],
                attributes: [
                    '*',
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
                    [sequelize.col('m_variety_line.line_variety_name'), 'line_variety_name'],
                    [sequelize.col('agency_detail.agency_name'), 'agency_name'],

                ],


                where: whereClause,
                raw: true
            })
            console.log(id, 'id')
            let responseValue = await db.investHarvestingBagModel.findAll({
                where: {
                    investing_harvesting_id: {
                        [Op.eq]: id
                    }
                },
                attributes: [
                    [sequelize.col('investing_harvesting_bag.bags'), 'bag_range'],
                    [sequelize.col('investing_harvesting_bag.investing_harvesting_id'), 'investing_harvesting_id'],
                    [sequelize.col('investing_harvesting_bag.ref_number'), 'ref_number'],
                ],
                raw: true
            })
            let filterData = {
                bspProforma3Data: bspProforma3Data,
                responseValue: responseValue
            }
            return response(res, status.DATA_AVAILABLE, 200, filterData)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static deleteInvestHarvestingData = async (req, res) => {
        try {
            const { user_id, id } = req.body.search;

            const whereClause = {};


            if (user_id) {
                whereClause.user_id = (user_id)
            }
            if (id) {
                whereClause.id = id;
            }
            const bspProforma3Data = await investHarvestingModel.findAll({
                where: whereClause,
                raw: true
            })
            let datas
            if (bspProforma3Data && bspProforma3Data.length > 0) {
                datas = await investHarvestingModel.destroy({
                    where: {
                        id: id,
                        user_id: user_id
                    }
                })
                let datas2 = await db.investHarvestingBagModel.destroy({
                    where: {
                        investing_harvesting_id: id,
                        // user_id:user_id
                    }
                })
            }
            let datas3 = await db.investVerifyModel.findAll({
                where: {
                    invest_harvesting_id: id,
                    // user_id:user_id
                },
                attributes: ['id'],
                raw: true
            })
            let verifytableData = []
            if (datas3 && datas3.length > 0) {
                datas3.forEach((el, i) => {
                    verifytableData.push(el && el.id ? el.id : '')
                });
            } console.log(verifytableData, 'verifytableData')
            if (datas3 && datas3.length > 0) {


                if (verifytableData && verifytableData.length > 0) {
                    verifytableData = verifytableData.filter(x => x != '')
                    if (verifytableData && verifytableData.length > 0) {
                        let dataVerifyStack = await db.investVerifyStackCompositionModel.destroy({
                            where: {
                                invest_verify_id: {
                                    [Op.in]: verifytableData
                                },
                                // user_id:user_id
                            },

                        })
                    }
                }
                let dataVerify = await db.investVerifyModel.destroy({
                    where: {
                        invest_harvesting_id: id,
                        // user_id:user_id
                    },

                })

            }


            return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static updateInvestHarvesting = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, actual_harvest, bag_number, crop
                , parental_line, plot, processing_plant, seed_produced, variety, bag_marka, ref_number, plotId, id, markBagArr, maximumRange, harvested_data } = req.body;

            let data = await investHarvestingModel.update(
                {
                    user_id: user_id ? user_id : "",
                    crop_code: crop ? crop : '',
                    year: year ? year : '',
                    season: season ? season : '',
                    variety_code: variety ? variety : '',
                    actual_harvest_date: actual_harvest ? actual_harvest : '',
                    no_of_bags: bag_number ? bag_number : '',
                    plot_code: plot ? plot : '',
                    raw_seed_produced: seed_produced ? seed_produced : '',
                    spp_id: processing_plant ? processing_plant : '',
                    variety_line_code: parental_line ? parental_line : '',
                    bag_marka: bag_marka ? bag_marka : '',
                    ref_number: ref_number ? ref_number : null,
                    plot_id: plotId ? plotId : null,
                    class_of_seed_harvested: harvested_data ? harvested_data : null


                },
                {
                    where: {
                        id: id
                    }
                }
            )
            let datas = await db.investHarvestingBagModel.destroy({
                where: {
                    investing_harvesting_id: id
                }
            })
            if (markBagArr && markBagArr.length > 0) {
                for (let i = 0; i < markBagArr.length; i++) {
                    const item = await db.investHarvestingBagModel.create({
                        bags: markBagArr && markBagArr[i] && markBagArr[i].bagrange,
                        investing_harvesting_id: id,
                        ref_number: maximumRange,
                        total_number: markBagArr && markBagArr[i] && markBagArr[i].total_num,
                    })
                }

            }
            if (data) {
                return response(res, status.DATA_UPDATED, 200, data)
            } else {
                return response(res, status.DATA_NOT_SAVE, 200, data)
            }



            // return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error.message)
            // res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getHarvestingVerificationYear = async (req, res) => {
        try {
            const { user_id, cropCode, varietyCode, year, season, variety_code_array } = req.body.search;

            const whereClause = {};
            if (cropCode) {
                whereClause.crop_code = cropCode;
            }
            if (varietyCode && varietyCode.length > 0) {
                whereClause.variety_code = {
                    [Op.in]: varietyCode
                };
            }
            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (user_id) {
                whereClause.spp_id = user_id;
            }
            const bspProforma3Data = await investHarvestingModel.findAll({
                where: whereClause,

                attributes: [
                    'year'
                    // [sequelize.fn('DISTINCT', sequelize.col('year')), 'year'],
                    // [sequelize.literal('DISTINCT "year"'), 'year'],
                ],
                group: [
                    [sequelize.col('invest_harvesting.year'), 'year']
                ],
                order: [[sequelize.col('invest_harvesting.year'), 'DESC']]

            })

            const responseData = {
                status: 200,
                message: 'bspProforma2 data retrieved successfully',
                data: bspProforma3Data
            };
            return response(res, status.DATA_AVAILABLE, 200, bspProforma3Data)
            // res.status(200).json(response);
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getHarvestingVerificationSeason = async (req, res) => {
        try {
            const { user_id, year, } = req.body.search;

            const whereClause = {};

            if (year) {
                whereClause.year = year;
            }
            if (user_id) {
                whereClause.spp_id = user_id;
            }
            const investHarvesting = await investHarvestingModel.findAll({

                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('invest_harvesting.season')), 'season'],
                    // [sequelize.literal('DISTINCT ".season"'), 'season'],
                ],
                raw: true,
                where: whereClause,
                order: [[sequelize.col('invest_harvesting.season'), 'ASC']]

            })

            return response(res, status.DATA_AVAILABLE, 200, investHarvesting)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getHarvestingVerificationCrop = async (req, res) => {
        try {
            const { user_id, year, season } = req.body.search;

            const whereClause = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (user_id) {
                whereClause.spp_id = user_id;
            }
            const investHarvesting = await investHarvestingModel.findAll({
                include: [
                    {
                        model: cropModel,
                        attributes: []
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('invest_harvesting.crop_code')), 'crop_code'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    // [sequelize.literal('DISTINCT ".season"'), 'season'],
                ],
                where: whereClause,
                raw: true,


            })
            return response(res, status.DATA_AVAILABLE, 200, investHarvesting)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getInvestVerificationData = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, variety_line_code, id, plotid } = req.body.search;

            const whereClause = {};

            if (year) {
                whereClause.year = parseInt(year);
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (variety_code && variety_code.length > 0) {
                whereClause.variety_code = {
                    [Op.in]: variety_code
                };
            }
            if (variety_line_code) {
                whereClause.variety_line_code = variety_line_code;
            }
            if (variety_line_code) {
                whereClause.variety_line_code = variety_line_code;
            }

            if (user_id) {
                whereClause.spp_id = (user_id).toString()
            }
            if (id) {
                whereClause.id = id;
            }
            if (plotid) {
                whereClause.plot_code = plotid
            }
            let bspProforma3Data = await investHarvestingModel.findAll({
                include: [
                    {
                        model: cropModel,
                        attributes: []
                    },
                    {
                        model: varietyModel,
                        attributes: []
                    },
                    {
                        model: varietyLinesModel,
                        attributes: []
                    },
                    {
                        model: agencyDetailModel,
                        attributes: []
                    },
                    {
                        model: db.maxLotSizeModel,
                        attributes: []
                    },
                    {
                        model: db.userModel,
                        attributes: []
                    },
                    {
                        model: db.investVerifyModel,
                        // required:true,
                        include: [
                            {
                                model: db.userModel,
                                attributes: []
                            },
                            // {
                            //    model: db.seedProcessingRegister,
                            //    required:false, 
                            //     attributes: [], 
                            //         on: {
                            //             year: sequelize.where( sequelize.col("invest_verification.year"), "=", 
                            //               sequelize.col("invest_verification->seed_processing_register.year")),
                            //             season: sequelize.where( sequelize.col("invest_verification.season"), "=", 
                            //               sequelize.col("invest_verification->seed_processing_register.season")),
                            //             crop_code: sequelize.where( sequelize.col("invest_verification.crop_code"), "=", 
                            //               sequelize.col("invest_verification->seed_processing_register.crop_code")),  
                            //             // lot_no: sequelize.where( sequelize.fn( 'SPLIT_PART', sequelize.col("invest_verification.provision_lot"), '(', 1 ),
                            //             //   '=', sequelize.col("invest_verification->seed_processing_register.lot_no"))  
                            //             lot_no: sequelize.where(sequelize.col("invest_verification.provision_lot"),
                            //               { [Op.iLike]: sequelize.literal( `'%' || "invest_verification->seed_processing_register"."lot_no" 
                            //                 || '%'` ) } )                                       
                            //         }, 
                            // },
                        ],
                        attributes: []
                    },
                    {
                        model: db.userModel,
                        attributes: []
                    },
                     
                ],
                attributes: [
                    '*',
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
                    [sequelize.col('m_variety_line.line_variety_name'), 'line_variety_name'],
                    [sequelize.col('agency_detail.agency_name'), 'agency_name'],
                    [sequelize.col('invest_verification.qty_recieved'), 'qty_recieved'],
                    [sequelize.col('invest_verification.bag_recieved'), 'bag_recieved'],
                    [sequelize.col('invest_verification.lot_num'), 'lot_num'],
                    [sequelize.col('invest_verification.id'), 'verifyid'],
                    [sequelize.col('m_max_lot_size.max_lot_size'), 'max_lot_size'],
                    [sequelize.col('invest_verification->user.code'), 'spp_code'],
                    // [sequelize.col('invest_verification->seed_processing_register.lot_no'), 'flag_data'],
                    // using this to avoid data dublicate issue
                    [sequelize.literal(` ( SELECT spr.lot_no
                      FROM seed_processing_register spr
                      WHERE
                      spr.year = "invest_verification"."year"
                      AND spr.season = "invest_verification"."season"
                      AND spr.crop_code = "invest_verification"."crop_code"
                      AND "invest_verification"."provision_lot" ILIKE '%' || spr.lot_no || '%'
                      LIMIT 1
                      ) `), 'flag_data'
                    ],
                    [sequelize.col('invest_verification.provision_lot'), 'provision_lot'],
                    [sequelize.col('invest_verification->user.spa_code'), 'spa_code'],
                    [sequelize.col('user.spa_code'), 'spa_code_value'],
                    [sequelize.col('user.code'), 'code'],
                    // [sequelize.col('invest_verification->invest_verify_stack_compositions.stack'), 'stack'],
                    // [sequelize.col('bsp_proforma_2.address'), 'address'],
                    // [sequelize.col('investing_harvesting_bag.ref_number'), 'ref_number'],
                    // [sequelize.col('investing_harvesting_bag.bags'), 'bags_range'],
                    // [sequelize.col('investing_harvesting_bag.investing_harvesting_id'), 'investing_harvesting_id'],

                ],

                where: whereClause,
                raw: true
            })
            let filterData = []
            let bsp3Id = []
            bspProforma3Data.forEach((el, index) => {
                bsp3Id.push(el && el.verifyid ? el.verifyid : '')
                let cropIndex
                if (el.variety_line_code) {
                    cropIndex = filterData.findIndex(item => item.variety_code == el.variety_code && item.variety_line_code == el.variety_line_code);
                } else {
                    cropIndex = filterData.findIndex(item => item.variety_code == el.variety_code);
                }
                if (cropIndex == -1) {
                    filterData.push(
                        {
                            "variety_id": el && el.variety_id ? el.variety_id : '',
                            "variety_code": el && el.variety_code ? el.variety_code : '',
                            "crop_name": el && el.crop_name ? el.crop_name : '',
                            "variety_name": el && el.variety_name ? el.variety_name : '',
                            "line_variety_name": el && el.line_variety_name ? el.line_variety_name : '',
                            "variety_line_code": el && el.variety_line_code ? el.variety_line_code : '',
                            "variety_count": 1,
                            "bsp_details": [
                                {
                                    "user_id": el && el.user_id ? el.user_id : '',
                                    "agency_name": el && el.agency_name ? el.agency_name : '',
                                    "plot_code": el && el.plot_code ? el.plot_code : '',
                                    "spp_code": el && el.spp_code ? el.spp_code : "NA",
                                    "spa_code": el && el.spa_code ? el.spa_code : '',
                                    "spa_code_value": el && el.spa_code_value ? el.spa_code_value : '',
                                    "code": el && el.code ? el.code : '',
                                    "plotDetails":
                                        [
                                            {
                                                "actual_harvest_date": el && el.actual_harvest_date ? el.actual_harvest_date : '',
                                                "raw_seed_produced": el && el.raw_seed_produced ? el.raw_seed_produced : '',
                                                "no_of_bags": el && el.no_of_bags ? el.no_of_bags : '',
                                                "bag_marka": el && el.bag_marka ? el.bag_marka : '',
                                                "agency_name": el && el.agency_name ? el.agency_name : '',
                                                "variety_line_code": el && el.variety_line_code ? el.variety_line_code : '',
                                                "plot_code": el && el.plot_code ? el.plot_code : '',
                                                "address": el && el.address ? el.address : '',
                                                "district_name": el && el.district_name ? el.district_name : '',
                                                "state_name": el && el.state_name ? el.state_name : '',
                                                "id": el && el.id ? el.id : '',
                                                "user_id": el && el.user_id ? el.user_id : '',
                                                "check_status": el.check_status,
                                                "qty_recieved": el && el.qty_recieved ? el.qty_recieved : '',
                                                // "godown_no": el && el.godown_no ? el.godown_no : '',
                                                "stack": el && el.stack ? el.stack : '',
                                                "max_lot_size": el && el.max_lot_size ? parseFloat(el.max_lot_size) : '',
                                                "verifyid": el && el.verifyid ? el.verifyid : '',
                                                "bag_recieved": el && el.bag_recieved ? el.bag_recieved : "",
                                                "lot_num": el && el.lot_num ? el.lot_num : "",
                                                "provision_lot": el && el.provision_lot ? el.provision_lot : '',
                                                "flag_data": el && el.flag_data ? el.flag_data : 'null',
                                                "spa_code": el && el.spa_code ? el.spa_code : '',
                                                "spa_code_value": el && el.spa_code_value ? el.spa_code_value : '',
                                                "code": el && el.code ? el.code : '',
                                            }
                                        ]
                                }
                            ]
                        }
                    )
                }
                else {
                    let plotIndex = filterData[cropIndex].bsp_details.findIndex(item => item.user_id == el.user_id && item.plot_code == el.plot_code);
                    if (plotIndex != -1) {
                        filterData[cropIndex].bsp_details[plotIndex].plotDetails.push({
                            "actual_harvest_date": el && el.actual_harvest_date ? el.actual_harvest_date : '',
                            "raw_seed_produced": el && el.raw_seed_produced ? el.raw_seed_produced : '',
                            "no_of_bags": el && el.no_of_bags ? el.no_of_bags : '',
                            "bag_marka": el && el.bag_marka ? el.bag_marka : '',
                            "agency_name": el && el.agency_name ? el.agency_name : '',
                            "variety_line_code": el && el.variety_line_code ? el.variety_line_code : '',
                            "plot_code": el && el.plot_code ? el.plot_code : '',
                            "address": el && el.address ? el.address : '',
                            "district_name": el && el.district_name ? el.district_name : '',
                            "state_name": el && el.state_name ? el.state_name : '',
                            "id": el && el.id ? el.id : '',
                            "user_id": el && el.user_id ? el.user_id : '',
                            "check_status": el.check_status,
                            "qty_recieved": el && el.qty_recieved ? el.qty_recieved : '',
                            // "godown_no": el && el.godown_no ? el.godown_no : '',
                            "stack": el && el.stack ? el.stack : '',
                            "max_lot_size": el && el.max_lot_size ? parseFloat(el.max_lot_size) : '',
                            "verifyid": el && el.verifyid ? el.verifyid : '',
                            "bag_recieved": el && el.bag_recieved ? el.bag_recieved : "",
                            "lot_num": el && el.lot_num ? el.lot_num : "",
                            "provision_lot": el && el.provision_lot ? el.provision_lot : '',
                            "flag_data": el && el.flag_data ? el.flag_data : 'null',
                            "spa_code": el && el.spa_code ? el.spa_code : '',
                            "spa_code_value": el && el.spa_code_value ? el.spa_code_value : '',
                            "code": el && el.code ? el.code : '',
                        })
                    } else {
                        filterData[cropIndex].bsp_details.push({
                            "user_id": el && el.user_id ? el.user_id : '',
                            "agency_name": el && el.agency_name ? el.agency_name : '',
                            "plot_code": el && el.plot_code ? el.plot_code : '',
                            "spp_code": el && el.spp_code ? el.spp_code : "NA",
                            "spa_code": el && el.spa_code ? el.spa_code : '',
                            "spa_code_value": el && el.spa_code_value ? el.spa_code_value : '',
                            "code": el && el.code ? el.code : '',
                            "plotDetails":
                                [
                                    {
                                        "actual_harvest_date": el && el.actual_harvest_date ? el.actual_harvest_date : '',
                                        "raw_seed_produced": el && el.raw_seed_produced ? el.raw_seed_produced : '',
                                        "no_of_bags": el && el.no_of_bags ? el.no_of_bags : '',
                                        "bag_marka": el && el.bag_marka ? el.bag_marka : '',
                                        "agency_name": el && el.agency_name ? el.agency_name : '',
                                        "variety_line_code": el && el.variety_line_code ? el.variety_line_code : '',
                                        "plot_code": el && el.plot_code ? el.plot_code : '',
                                        "address": el && el.address ? el.address : '',
                                        "district_name": el && el.district_name ? el.district_name : '',
                                        "state_name": el && el.state_name ? el.state_name : '',
                                        "id": el && el.id ? el.id : '',
                                        "user_id": el && el.user_id ? el.user_id : '',
                                        "check_status": el.check_status,
                                        "qty_recieved": el && el.qty_recieved ? el.qty_recieved : '',
                                        // "godown_no": el && el.godown_no ? el.godown_no : '',
                                        "stack": el && el.stack ? el.stack : '',
                                        "max_lot_size": el && el.max_lot_size ? parseFloat(el.max_lot_size) : '',
                                        "verifyid": el && el.verifyid ? el.verifyid : '',
                                        "bag_recieved": el && el.bag_recieved ? el.bag_recieved : "",
                                        "lot_num": el && el.lot_num ? el.lot_num : "",
                                        "provision_lot": el && el.provision_lot ? el.provision_lot : '',
                                        "flag_data": el && el.flag_data ? el.flag_data : 'null',
                                        "spa_code": el && el.spa_code ? el.spa_code : '',
                                        "spa_code_value": el && el.spa_code_value ? el.spa_code_value : '',
                                        "code": el && el.code ? el.code : '',
                                    }
                                ]
                        })
                    }
                    // let plotIndex = filterData.findIndex(item => item.variety_code == el.variety_code);

                }

            });
            let bagData = [];
            if (bsp3Id && bsp3Id.length > 0) {
                bsp3Id = bsp3Id.filter(x => x != '')
            }
            const investHarvesting = await db.investVerifyStackCompositionModel.findAll({
                where: {
                    invest_verify_id: {
                        [Op.in]: bsp3Id
                    }
                },
                // include:[
                //  {
                //     model:db.investHarvestingBagModel,
                //    where:{

                //    }
                //  }
                // ],


                raw: true,


            })

            // let bsp3Data = await db.bsp3p
            let bsp2Data = await db.investHarvestingModel.findAll({
                include: [
                    {
                        model: db.bspPerformaBspTwo,
                        attributes: [],
                        include: [
                            {
                                model: db.bspPerformaBspTwoSeed,
                                attributes: []
                            },
                            {
                                model: db.userModel,
                                attributes: []
                            }
                        ],
                    }
                ],
                attributes: [
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.seed_class_id'), 'seed_class_id'],
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.stage_id'), 'stage_id'],
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.variety_line_code'), 'variety_line_code'],
                    [sequelize.col('bsp_proforma_2.variety_line_code'), 'line_variety_code'],
                    [sequelize.col('invest_harvesting.variety_code'), 'variety_code'],
                    [sequelize.col('invest_harvesting.plot_code'), 'plot_code'],
                    [sequelize.col('bsp_proforma_2->user.code'), 'code']
                ],
                group: [
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.seed_class_id'), 'seed_class_id'],
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.stage_id'), 'stage_id'],
                    [sequelize.col('bsp_proforma_2->bsp_proforma_2_seed.variety_line_code'), 'variety_line_code'],
                    [sequelize.col('bsp_proforma_2.variety_line_code'), 'line_variety_code'],
                    [sequelize.col('invest_harvesting.variety_code'), 'variety_code'],
                    [sequelize.col('invest_harvesting.plot_code'), 'plot_code'],
                    [sequelize.col('bsp_proforma_2->user.code'), 'code']
                ],
                raw: true,
                where: whereClause

            })

            // console.log(bsp2Data,'bsp2Data')
            let responseData = {
                filterData: filterData,
                bsp2Data: bsp2Data,
                investVerifyStackComposition: investHarvesting
            }



            return response(res, status.DATA_AVAILABLE, 200, responseData)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static UpdateStatusofInvestingHarvest = async (req, res) => {
        try {
            const { user_id, year, season, status, id } = req.body.search;

            const whereClause = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (id) {
                whereClause.id = id;
            }
            // if (status) {
            //   whereClause.check_status = status;
            // }
            const investHarvesting = await investHarvestingModel.update(
                {
                    check_status: status == 1 ? true : false
                },
                {
                    where: whereClause,
                    raw: true,


                })
            return response(res, status.DATA_AVAILABLE, 200, investHarvesting)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    // static getBagMarka = async (req, res) => {
    //   try {
    //     const { user_id, year, season,status ,id} = req.body.search;

    //     const whereClause = {};

    //     if (year) {
    //       whereClause.year = year;
    //     }
    //     if (season) {
    //       whereClause.season = season;
    //     }

    //     // if (status) {
    //     //   whereClause.check_status = status;
    //     // }
    //     const investHarvesting = await investHarvestingModel.findAll({
    //       attributes:['bag_marka','id'],
    //       raw:true
    //     }
    //     )
    //     console.log(investHarvesting,'investHarvesting')
    //     return response(res, status.DATA_UPDATED, 200, investHarvesting)
    //   } catch (error) {
    //     console.error('Error fetching data:', error);
    //     return response(res, status.DATA_NOT_AVAILABLE, 500, error)
    //     // res.status(500).json({ error: 'Internal server error' });
    //   }
    // };

    static getBagMarka = async (req, res) => {
        try {
            const { user_id, year, season, investharvestid } = req.body.search;

            const whereClause = {};

            // if (year) {
            //   whereClause.year = year;
            // }
            // if (season) {
            //   whereClause.season = season;
            // }
            // if (user_id) {
            //   whereClause.user_id = user_id;
            // }
            if (investharvestid) {
                whereClause.investing_harvesting_id = investharvestid;
            }
            const investHarvesting = await investHarvestingModel.findAll({
                // where: whereClause,
                include: [
                    {
                        model: db.investHarvestingBagModel,
                        where: whereClause,
                        attributes: []
                    },
                    // {
                    //   model: db.investHarvestingModel,
                    //   attributes:[]
                    // },


                ],
                attributes: [
                    [sequelize.col('investing_harvesting_bag.investing_harvesting_id'), 'investing_harvesting_id'],
                    [sequelize.col('investing_harvesting_bag.bags'), 'bags'],
                    [sequelize.col('investing_harvesting_bag.ref_number'), 'ref_number'],
                    [sequelize.col('investing_harvesting_bag.id'), 'id'],
                ],

                raw: true,


            })
            return response(res, status.DATA_AVAILABLE, 200, investHarvesting)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static getStackNo = async (req, res) => {
        try {
            const { user_id, year, season, bspc_id } = req.body.search;

            const whereClause = {};
            const whereClause2 = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (user_id) {
                whereClause2.spp_id = user_id;
            }
            // if (bspc_id) {
            //   whereClause.bspc_id = bspc_id;
            // }
            const investHarvesting = await db.investHarvestingModel.findAll({
                include: [
                    {
                        model: db.investVerifyModel,
                        where: whereClause,
                        attributes: [],

                    }
                ],
                where: whereClause2,
                attributes: [[sequelize.col('invest_verification.id'), 'id']],
                raw: true,
            })

            let investVerifyid = [];
            if (investHarvesting && investHarvesting.length > 0) {
                investHarvesting.forEach((el, i) => {
                    investVerifyid.push(el && el.id ? el.id : '')
                })
            }
            if (investVerifyid && investVerifyid.length > 0) {
                investVerifyid.filter(x => x.id !== '')
            }
            let investVerify
            // if(investVerifyid && investVerifyid.length>0){

            investVerify = await db.investVerifyStackCompositionModel.findAll({
                where: {
                    invest_verify_id: {
                        [Op.in]: investVerifyid
                    }
                },
                raw: true,
                attributes: [
                    [sequelize.literal('DISTINCT invest_verify_stack_composition.stack'), 'stack'],
                ]
                // attributes:['id']
            })
            // }else{
            // investVerify=0
            // }

            // console.log(investVerify, 'investHarvesting')
            return response(res, status.DATA_AVAILABLE, 200, investVerify)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    // static addInvestingVerify = async (req, res) => {
    //   try {
    //     const { user_id, year, season, crop, received_quantity, godown_no, bspc_id, harvestVerify, invest_harvesting_id, lot_num, rangeData, range_data } = req.body;

    //     const whereClause = {};


    //     const dataRow = {
    //       crop_code: crop ? crop : null,
    //       qty_recieved: received_quantity ? received_quantity : null,
    //       season: season ? season : null,
    //       year: year ? year : null,
    //       user_id: user_id ? user_id : null,
    //       bspc_id: bspc_id ? bspc_id : null,
    //       bag_recieved: godown_no ? godown_no : null,
    //       invest_harvesting_id: invest_harvesting_id ? invest_harvesting_id : null,
    //       lot_num: lot_num ? lot_num : null,
    //       provision_lot: rangeData ? rangeData : null
    //     }
    //     let investingResponse;
    //     const investHarvesting = await db.investVerifyModel.create(dataRow).then(function (item) {
    //       investingResponse = item['_previousDataValues'];
    //     })
    //     console.log('investingResponse====', investingResponse);
    //     let investingResponse2;
    //     for (let key in harvestVerify) {
    //       const dataRows = {
    //         year: harvestVerify && harvestVerify[key] && harvestVerify[key].year ? harvestVerify[key].year : null,
    //         season: harvestVerify && harvestVerify[key] && harvestVerify[key].season ? harvestVerify[key].season : null,
    //         bag_marka: harvestVerify && harvestVerify[key] && harvestVerify[key].bag_marka ? harvestVerify[key].bag_marka : null,
    //         invest_verify_id: investingResponse && investingResponse.id ? investingResponse.id : null,
    //         stack: harvestVerify && harvestVerify[key] && harvestVerify[key].showstackNo ? harvestVerify[key].showstackNo : null,
    //         type_of_seed: harvestVerify && harvestVerify[key] && harvestVerify[key].type_of_seed ? harvestVerify[key].type_of_seed : null,
    //         invest_harvesting_id: harvestVerify && harvestVerify[key] && harvestVerify[key].invest_harvesting_id ? harvestVerify[key].invest_harvesting_id : null,
    //         godown_no: harvestVerify && harvestVerify[key] && harvestVerify[key].godown_no ? harvestVerify[key].godown_no : null,
    //         stack_id: harvestVerify && harvestVerify[key] && harvestVerify[key].stack_id ? harvestVerify[key].stack_id : null,
    //       }
    //       const investverifyStack2 = await db.investVerifyStackCompositionModel.create(dataRows).then(function (item) {
    //         investingResponse2 = item['_previousDataValues'];
    //       })
    //       // investverifyStack2.
    //       console.log(investingResponse2, 'investverifyStack')
    //     }
    //     if (range_data && range_data.length > 0) {
    //       // console.log(range_data,'range_data')
    //       for (let key in range_data) {
    //         const dataRows = {
    //           lot_number: range_data && range_data[key] && range_data[key].lot_number ? range_data[key].lot_number : null,
    //           qty: range_data && range_data[key] && range_data[key].qty ? range_data[key].qty : null,
    //           invest_verify_id: investingResponse && investingResponse.id ? investingResponse.id : null,
    //         }
    //         const investverifyTags = await db.intakeVerificationTags.create(dataRows)
    //       }
    //     }
    //     return response(res, status.DATA_SAVE, 200, investingResponse)
    //   } catch (error) {
    //     console.error('Error fetching data:', error);
    //     return response(res, status.DATA_NOT_AVAILABLE, 500, error)
    //     res.status(500).json({ error: 'Internal server error' });
    //   }
    // }

    // static updateInvestingVerify = async (req, res) => {
    //   try {
    //     const { user_id, year, season, crop, received_quantity, godown_no, bspc_id, harvestVerify, invest_harvesting_id, verifyid, rangeData, range_data } = req.body;

    //     const whereClause = {};

    //     console.log(rangeData, 'invest_harvesting_id')

    //     let investingResponse
    //     const investHarvesting = await db.investVerifyModel.update(
    //       {
    //         crop_code: crop ? crop : null,
    //         qty_recieved: received_quantity ? received_quantity : null,
    //         season: season ? season : null,
    //         year: year ? year : null,
    //         user_id: user_id ? user_id : null,
    //         bspc_id: bspc_id ? bspc_id : null,
    //         bag_recieved: godown_no ? godown_no : null,
    //         invest_harvesting_id: invest_harvesting_id ? invest_harvesting_id : null,
    //         provision_lot: rangeData ? rangeData : null
    //       }, {

    //       where: {
    //         id: verifyid
    //       }
    //     }
    //     )
    //     const stackcompose = await db.investVerifyStackCompositionModel.destroy({
    //       where: {
    //         invest_verify_id: verifyid
    //       }
    //     })
    //     for (let key in harvestVerify) {
    //       const dataRows = {
    //         year: harvestVerify && harvestVerify[key] && harvestVerify[key].year ? harvestVerify[key].year : null,
    //         season: harvestVerify && harvestVerify[key] && harvestVerify[key].season ? harvestVerify[key].season : null,
    //         bag_marka: harvestVerify && harvestVerify[key] && harvestVerify[key].bag_marka ? harvestVerify[key].bag_marka : null,
    //         invest_verify_id: verifyid ? verifyid : null,
    //         stack: harvestVerify && harvestVerify[key] && harvestVerify[key].showstackNo ? harvestVerify[key].showstackNo : null,
    //         type_of_seed: harvestVerify && harvestVerify[key] && harvestVerify[key].type_of_seed ? harvestVerify[key].type_of_seed : null,
    //         godown_no: harvestVerify && harvestVerify[key] && harvestVerify[key].godown_no ? harvestVerify[key].godown_no : null,
    //         stack_id: harvestVerify && harvestVerify[key] && harvestVerify[key].stack_id ? harvestVerify[key].stack_id : null,
    //         // invest_harvesting_id:invest_harvesting_id ? invest_harvesting_id : null
    //       }
    //       const investverifyStack = await db.investVerifyStackCompositionModel.create(dataRows)
    //     }
    //     const stackTags = await db.intakeVerificationTags.destroy({
    //       where: {
    //         invest_verify_id: verifyid
    //       }
    //     })
    //     if (range_data && range_data.length > 0) {
    //       for (let key in range_data) {
    //         const dataRows = {
    //           lot_number: range_data && range_data[key] && range_data[key].lot_number ? range_data[key].lot_number : null,
    //           qty: range_data && range_data[key] && range_data[key].qty ? range_data[key].qty : null,
    //           invest_verify_id: verifyid && verifyid ? verifyid : null,
    //         }
    //         const investverifyTags = await db.intakeVerificationTags.create(dataRows)
    //       }
    //     }
    //     return response(res, status.DATA_SAVE, 200, investingResponse)
    //   } catch (error) {
    //     console.error('Error fetching data:', error);
    //     return response(res, status.DATA_NOT_AVAILABLE, 500, error)
    //     res.status(500).json({ error: 'Internal server error' });
    //   }
    // }

    static addInvestingVerify = async (req, res) => {
        try {
            const {
                user_id,
                year,
                season,
                crop,
                received_quantity,
                godown_no,
                bspc_id,
                harvestVerify,
                invest_harvesting_id,
                max_lot_size,
                actualHarvest_date,
                code,
                unit,
                spp_code
            } = req.body;

            const whereClause = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (user_id) {
                whereClause.user_id = user_id;
            }
            const lotData = await db.investVerifyModel.max('lot_num', {
                where: whereClause,
                raw: true,
            });
            const lot_number = lotData ? parseInt(lotData) + 1 : 1;

            // Step 1: Generate rangeData & range_data on backend
            const { rangeDataString, rangeDataArray } = this.getRangeData(
                actualHarvest_date,
                code,
                spp_code,
                lot_number,
                max_lot_size,
                received_quantity,
                unit
            );

            // Step 2: Insert main record
            const dataRow = {
                crop_code: crop || null,
                qty_recieved: received_quantity || null,
                season: season || null,
                year: year || null,
                user_id: user_id || null,
                bspc_id: bspc_id || null,
                bag_recieved: godown_no || null,
                invest_harvesting_id: invest_harvesting_id || null,
                lot_num: lot_number || null,
                provision_lot: rangeDataString || null
            };

            const investingResponse = await db.investVerifyModel.create(dataRow);

            // Step 3: Insert harvest verify stacks
            if (harvestVerify && Object.keys(harvestVerify).length > 0) {
                for (let key in harvestVerify) {
                    const h = harvestVerify[key];
                    await db.investVerifyStackCompositionModel.create({
                        year: h.year || null,
                        season: h.season || null,
                        bag_marka: h.bag_marka || null,
                        invest_verify_id: investingResponse.id,
                        stack: h.showstackNo || null,
                        type_of_seed: h.type_of_seed || null,
                        invest_harvesting_id: h.invest_harvesting_id || null,
                        godown_no: h.godown_no || null,
                        stack_id: h.stack_id || null,
                    });
                }
            }

            // Step 4: Insert tags (lot_number + qty)
            if (rangeDataArray && rangeDataArray.length > 0) {
                for (const tag of rangeDataArray) {
                    await db.intakeVerificationTags.create({
                        lot_number: tag.lot_number,
                        qty: tag.qty,
                        invest_verify_id: investingResponse.id
                    });
                }
            }

            return response(res, status.DATA_SAVE, 200, investingResponse);

        } catch (error) {
            console.error('Error in addInvestingVerify:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error);
        }
    };

    static getRangeData(harvestDate, userCode, spp_code, lotNumber, maxLotSize, totalQty, unit) {
        if (!totalQty) {
            return { rangeDataString: 'NA', rangeDataArray: [] };
        }

        // Converts number to Roman numeral
        function toRoman(num) {
            const romanMap = [
                { value: 1000, numeral: 'M' },
                { value: 900, numeral: 'CM' },
                { value: 500, numeral: 'D' },
                { value: 400, numeral: 'CD' },
                { value: 100, numeral: 'C' },
                { value: 90, numeral: 'XC' },
                { value: 50, numeral: 'L' },
                { value: 40, numeral: 'XL' },
                { value: 10, numeral: 'X' },
                { value: 9, numeral: 'IX' },
                { value: 5, numeral: 'V' },
                { value: 4, numeral: 'IV' },
                { value: 1, numeral: 'I' }
            ];
            let roman = '';
            for (const { value, numeral } of romanMap) {
                while (num >= value) {
                    roman += numeral;
                    num -= value;
                }
            }
            return roman;
        }

        const formattedDate = harvestDate ? harvestDate.toUpperCase() : 'NA';
        const lotParts = [];
        const lotDetails = [];

        if (maxLotSize && totalQty) {
            const fullLots = Math.floor(totalQty / maxLotSize);
            const remainingQty = totalQty - fullLots * maxLotSize;

            // Build array of split quantities
            const lotQuantities = [
                ...Array(fullLots).fill(maxLotSize),
                ...(remainingQty > 0 ? [remainingQty] : [])
            ].map(q => parseFloat(q.toFixed(2)));

            // Multiple lots: append Roman numerals
            if (lotQuantities.length > 1) {
                lotQuantities.forEach((qty, index) => {
                    const lotId = `${formattedDate}-${userCode}-${spp_code}-${lotNumber}(${toRoman(index + 1)})(${qty}${unit})`;
                    lotParts.push(lotId);
                    lotDetails.push({ lot_number: lotId, qty });
                });
            } else {
                // Single lot
                const lotId = `${formattedDate}-${userCode}-${spp_code}-${lotNumber}(${lotQuantities[0]}${unit})`;
                lotParts.push(lotId);
                lotDetails.push({ lot_number: lotId, qty: lotQuantities[0] });
            }
        } else {
            // No max lot size: single lot
            const lotId = `${formattedDate}-${userCode}-${spp_code}-${lotNumber}(${totalQty}${unit})`;
            lotParts.push(lotId);
            lotDetails.push({ lot_number: lotId, qty: totalQty });
        }

        return {
            rangeDataString: lotParts.length > 0 ? lotParts.join(',') : null,
            rangeDataArray: lotDetails
        };
    }

    static updateInvestingVerify = async (req, res) => {
        try {
            const {
                user_id,
                year,
                season,
                crop,
                received_quantity,
                godown_no,
                bspc_id,
                harvestVerify,
                invest_harvesting_id,
                verifyid,
                max_lot_size,
                actualHarvest_date,
                code,
                unit,
                spp_code
            } = req.body;

            if (!verifyid) {
                return response(res, status.BAD_REQUEST, 400, { message: 'Missing verifyid for update' });
            }

            // Step 1: Get existing record to determine lot number (plot index)
            const existingRecord = await db.investVerifyModel.findOne({
                where: { id: verifyid },
                raw: true
            });

            if (!existingRecord) {
                return response(res, status.DATA_NOT_AVAILABLE, 404, { message: 'Record not found' });
            }

            const lotNumber = existingRecord.lot_num || 1;

            // 2: Re-generate lot data using backend logic
            const { rangeDataString, rangeDataArray } = this.getRangeData(
                actualHarvest_date,
                code,
                spp_code,
                lotNumber,
                max_lot_size,
                received_quantity,
                unit
            );
            // Step 3: Update main invest verify record
            await db.investVerifyModel.update(
                {
                    crop_code: crop || null,
                    qty_recieved: received_quantity || null,
                    season: season || null,
                    year: year || null,
                    user_id: user_id || null,
                    bspc_id: bspc_id || null,
                    bag_recieved: godown_no || null,
                    invest_harvesting_id: invest_harvesting_id || null,
                    provision_lot: rangeDataString || null
                },
                { where: { id: verifyid } }
            );

            // Step 4: Remove existing stack compositions and re-insert
            await db.investVerifyStackCompositionModel.destroy({
                where: { invest_verify_id: verifyid }
            });

            if (harvestVerify && harvestVerify.length > 0) {
                for (const item of harvestVerify) {
                    await db.investVerifyStackCompositionModel.create({
                        year: item.year || null,
                        season: item.season || null,
                        bag_marka: item.bag_marka || null,
                        invest_verify_id: verifyid,
                        stack: item.showstackNo || null,
                        type_of_seed: item.type_of_seed || null,
                        godown_no: item.godown_no || null,
                        stack_id: item.stack_id || null,
                        invest_harvesting_id: item.invest_harvesting_id || invest_harvesting_id || null
                    });
                }
            }

            // Step 5: Remove existing intake verification tags and re-insert with updated lot numbers
            await db.intakeVerificationTags.destroy({
                where: { invest_verify_id: verifyid }
            });

            if (rangeDataArray && rangeDataArray.length > 0) {
                for (const tag of rangeDataArray) {
                    await db.intakeVerificationTags.create({
                        lot_number: tag.lot_number,
                        qty: tag.qty,
                        invest_verify_id: verifyid
                    });
                }
            }
            return response(res, status.DATA_SAVE, 200, { message: 'Record updated successfully' });

        } catch (error) {
            console.error('Error in updateInvestingVerify:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error);
        }
    };

    static getInvestingVerifyId = async (req, res) => {
        try {
            const { harvestid } = req.body.search;

            const whereClause = {};


            if (harvestid) {
                whereClause.invest_harvesting_id = harvestid;
            }
            const investHarvesting = await db.investVerifyModel.findAll({
                include: [
                    {
                        model: db.investVerifyStackCompositionModel,
                        //  as:'monitoringTeams1'
                        //  required:true,
                    }
                ],
                where: whereClause,
                // required:true,
                // raw: true,


            })
            return response(res, status.DATA_AVAILABLE, 200, investHarvesting)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    static getBagMarkaData = async (req, res) => {
        try {
            // const {harvestid} = req.body.search;
            const { user_id, year, season, crop_code, variety_code, bspc_id } = req.body.search;

            const whereClause = {};
            const whereClause2 = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (variety_code) {
                whereClause.variety_code = variety_code;
            }
            if (user_id) {
                whereClause.spp_id = user_id;
            }

            // const whereClause = {};


            // if (harvestid) {
            //   whereClause.invest_harvesting_id = harvestid;
            // }
            const investHarvesting = await db.investHarvestingModel.findAll({

                include: [
                    {
                        model: db.investVerifyModel,
                        include: [
                            {
                                model: db.investVerifyStackCompositionModel,
                                where: {
                                    stack_id: {
                                        [Op.eq]: null
                                    }
                                },
                                attributes: []
                            }
                        ],
                        attributes: []
                    }
                ],

                where: whereClause,
                attributes: [
                    // invest_verify_stack_compositions.stack
                    // [sequelize.col('invest_verify_stack_compositions.stack'), 'stack'],
                    // [sequelize.col('invest_verify_stack_composition.id'), 'stack_id'],
                    [sequelize.col('invest_verification.id'), 'invest_verification_id'],
                    [sequelize.col('invest_verification->invest_verify_stack_compositions.stack'), 'stack'],
                    [sequelize.col('invest_verification->invest_verify_stack_compositions.id'), 'stack_id'],

                ],
                raw: true

            })
            return response(res, status.DATA_AVAILABLE, 200, investHarvesting)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    static getInvestingVerifyStack = async (req, res) => {
        try {
            const { investStackId } = req.body.search;
            const whereClause = {};
            if (investStackId) {
                whereClause.id = investStackId;
            }
            const investHarvesting = await db.investVerifyStackCompositionModel.findAll({
                where: whereClause,
            })
            return response(res, status.DATA_AVAILABLE, 200, investHarvesting)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    static getInvestHarvestingVariety = async (req, res) => {
        try {
            const { user_id, crop_code, year, season, variety_code, variety_line_code, id, plotid, } = req.body.search;

            const whereClause = {};
            // const bspProforma3Data = await investHarvestingModel.findAll({
            //   include:[
            //     {
            //       model:varietyModel,
            //       attributes:[]
            //     }
            //   ],
            //   attributes:[
            //     [[sequelize.literal('DISTINCT invest_harvesting.variety_code'), 'id'],
            //     [sequelize.col('m_crop_variety.variety_name'), 'display_text'],
            //   ],
            //   ],
            //   where: {
            //     // variety_code:{
            //     //   [Op.in]:variety_code
            //     // },
            //     user_id:user_id,
            //     year:year,
            //     season:season,
            //     crop_code:crop_code

            //   },
            //   raw: true
            // })
            const data = await investHarvestingModel.findAll({
                include: [
                    {
                        model: varietyModel,
                        attributes: []
                    }
                ],
                attributes: [

                    [sequelize.literal('DISTINCT invest_harvesting.variety_code'), 'variety_code'],
                    [sequelize.col('m_crop_variety.variety_name'), 'display_text'],

                ],
                raw: true
            })


            return response(res, status.DATA_AVAILABLE, 200, data)
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getHarvestingVerificationVariety = async (req, res) => {
        try {
            const { user_id, year, season, crop_code } = req.body.search;

            const whereClause = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (user_id) {
                whereClause.spp_id = user_id;
            }
            const investHarvesting = await investHarvestingModel.findAll({
                include: [
                    {
                        model: varietyModel,
                        attributes: []
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('invest_harvesting.variety_code')), 'variety_code'],
                    [sequelize.col('m_crop_variety.variety_name'), 'display_text'],
                    // [sequelize.literal('DISTINCT ".season"'), 'season'],
                ],
                where: whereClause,
                raw: true,


            })
            return response(res, status.DATA_AVAILABLE, 200, investHarvesting)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    };
    static getLotNo = async (req, res) => {
        try {
            const { user_id, year, season, bspc_id } = req.body.search;

            const whereClause = {};
            const whereClause2 = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (user_id) {
                whereClause.user_id = user_id;
            }
            // if (bspc_id) {
            //   whereClause.bspc_id = bspc_id;
            // }
            const investHarvesting = await db.investVerifyModel.max('lot_num', {
                // include:[
                //   {
                //     model:db.investVerifyModel,
                //     where: whereClause,
                //     attributes:[],

                //   }
                // ],
                where: whereClause,
                // attributes: [[sequelize.col('invest_verification.lot_num'),'lot_num']],
                raw: true,
            })

            console.log(investHarvesting, 'investHarvesting')
            if (investHarvesting) {
                return response(res, status.DATA_AVAILABLE, 200, investHarvesting ? investHarvesting : 0)
            } else {
                return response(res, status.DATA_AVAILABLE, 200, 0)
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
        }
    }
    static gettotalQuantityOfCarryOver = async (req, res) => {
        try {
            const { year, season, user_id, crop_code, variety_code, parental_line_data } = req.body.search;
            let userId;
            let cropCode;
            let variertyCode;
            let parental_data;
            if (req.body.loginedUserid && req.body.loginedUserid.id) {
                userId = {
                    bspc_id: req.body.loginedUserid.id
                }
            }
            if (crop_code) {
                cropCode = {
                    crop_code: crop_code
                }
            }
            if (variety_code) {
                variertyCode = {
                    crop_code: variety_code
                }
            }
            if (parental_line_data) {

                parental_data = {
                    line_variety_code: parental_line_data
                }
            }

            let condition1 = {
                attributes: [
                    [sequelize.col('seed_inventries.crop_code'), "crop_code"],
                    [sequelize.col('seed_inventries.variety_code'), "variety_code"],
                    [sequelize.col('seed_inventries.bspc_id'), "bspc_id"],
                    [sequelize.col('seed_inventries.season'), "season"],
                    [sequelize.fn('SUM', sequelize.col('seed_inventries.quantity')), "quantity"]
                ],
                group: [
                    [sequelize.col('seed_inventries.crop_code'), "crop_code"],
                    [sequelize.col('seed_inventries.bspc_id'), "bspc_id"],
                    [sequelize.col('seed_inventries.season'), "season"],
                    [sequelize.col('seed_inventries.variety_code'), "variety_code"],
                ],
                raw: true,
                where: {
                    ...variertyCode,
                    ...cropCode,
                    ...userId,
                    ...parental_data,
                    [Op.and]: [
                        {
                            seed_class_id: 6
                        }
                    ]
                }
            };

            let condition2 = {
                attributes: [
                    [sequelize.col('seed_inventries.crop_code'), "crop_code"],
                    [sequelize.col('seed_inventries.variety_code'), "variety_code"],
                    [sequelize.col('seed_inventries.bspc_id'), "bspc_id"],
                    [sequelize.col('seed_inventries.season'), "season"],
                    [sequelize.fn('SUM', sequelize.col('seed_inventries.quantity')), "quantity"]
                ],
                group: [
                    [sequelize.col('seed_inventries.crop_code'), "crop_code"],
                    [sequelize.col('seed_inventries.bspc_id'), "bspc_id"],
                    [sequelize.col('seed_inventries.season'), "season"],
                    [sequelize.col('seed_inventries.variety_code'), "variety_code"],
                ],
                raw: true,
                where: {
                    ...variertyCode,
                    ...cropCode,
                    ...userId,
                    ...parental_data,
                    [Op.and]: [
                        {
                            seed_class_id: 7
                        }
                    ]
                }
            };
            let breederQty = await db.bspPerformaBspOne.findAll(condition1);
            let nucleusSeedQty = await db.bspPerformaBspOne.findAll(condition2)
            let responseData = {
                'nucleus_qnt': nucleusSeedQty && nucleusSeedQty[0] && nucleusSeedQty[0].quantity ? nucleusSeedQty[0].quantity : 0,
                'breeder_qnt': breederQty && breederQty[0] && breederQty[0].quantity ? breederQty[0].quantity : 0,
            }
        }
        catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
        }

    }
    static getHarvestingVerificationVarietySecond = async (req, res) => {
        try {
            const { user_id, year, season, crop_code } = req.body.search;

            const whereClause = {};

            if (year) {
                whereClause.year = year;
            }
            if (season) {
                whereClause.season = season;
            }
            if (crop_code) {
                whereClause.crop_code = crop_code;
            }
            if (user_id) {
                whereClause.spp_id = user_id;
            }
            const investHarvesting = await investHarvestingModel.findAll({
                include: [
                    {
                        model: varietyModel,
                        attributes: []
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('invest_harvesting.variety_code')), 'variety_code'],
                    [sequelize.col('m_crop_variety.variety_name'), 'display_text'],
                    // [sequelize.literal('DISTINCT ".season"'), 'season'],
                ],
                where: whereClause,
                raw: true,


            })
            return response(res, status.DATA_AVAILABLE, 200, investHarvesting)
        } catch (error) {
            console.error('Error fetching data:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, error)
            res.status(500).json({ error: 'Internal server error' });
        }
    };

    static getBspProformaOneYearDataReport = async (req, res) => {
        try {
            let { search } = req.body;

            let mCrop;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }

            if (req.body.search && req.body.search.form_type == 'report_1') {
                if (req.body.loginedUserid) {
                    if (req.body.loginedUserid.user_type == 'ICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'A' + '%'
                            }

                        }
                    }
                    if (req.body.loginedUserid.user_type == 'HICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'H' + '%'
                            }
                        }
                    }


                }
                if (req.body.production_type) {
                    if (req.body.production_type == "DELAY") {
                        production_type = { production_type: "DELAY" }
                    }
                    if (req.body.production_type == "NORMAL") {
                        production_type = { production_type: "NORMAL" }
                    }
                    if (req.body.production_type == "REALLOCATION") {
                        production_type = { production_type: "REALLOCATION" }
                    }
                }

            }
            let filter = await ConditionCreator.breederBspFormFilter(search);
            let condition = {
                include: [
                    {
                        model: cropModel,
                        attributes: [],
                        where: {
                            ...mCrop
                        }
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('indent_of_breederseeds.year')), 'year']
                ],
                required: true,
                raw: true,
                where: {
                    ...filter,
                    // willing_to_produce: 1,
                    icar_freeze: 1,
                    ...production_type,
                    ...cropGroup
                },
                order: [['year', 'DESC']]
            }
            let getBspOneYears = await db.indentOfBreederseedModel.findAll(condition);
            return response(res, status.DATA_AVAILABLE, 200, getBspOneYears);

        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }

    static getBspProformaOneSeasonDataReport = async (req, res) => {
        try {
            let { search } = req.body;

            let mCrop;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body.search && req.body.search.form_type == 'report_1') {
                if (req.body.loginedUserid) {
                    if (req.body.loginedUserid.user_type == 'ICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'A' + '%'
                            }

                        }
                    }
                    if (req.body.loginedUserid.user_type == 'HICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'H' + '%'
                            }
                        }
                    }

                }
                if (req.body.production_type) {
                    if (req.body.production_type == "DELAY") {
                        production_type = { production_type: "DELAY" }
                    }
                    if (req.body.production_type == "NORMAL") {
                        production_type = { production_type: "NORMAL" }
                    }
                    if (req.body.production_type == "REALLOCATION") {
                        production_type = { production_type: "REALLOCATION" }
                    }
                }

            }
            let filter = await ConditionCreator.breederBspFormFilter(search);
            let condition = {
                include: [
                    {
                        model: db.seasonModel,
                        attributes: []
                    },
                    {
                        model: cropModel,
                        attributes: [],
                        where: {

                            ...mCrop
                        }
                    }
                ],
                required: true,
                raw: true,
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('indent_of_breederseeds.season')), 'season__code'],
                    [sequelize.col('m_season.season'), 'season_name'],
                ],
                where: {
                    ...filter,
                    // willing_to_produce: 1,
                    icar_freeze: 1,
                    ...production_type,
                    ...cropGroup
                },
                order: [[sequelize.col('indent_of_breederseeds.season'), 'ASC']]
            }
            let getBspOneYears = await db.indentOfBreederseedModel.findAll(condition);
            return response(res, status.DATA_AVAILABLE, 200, getBspOneYears);

        } catch (error) {
            console.log('error', error);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }

    static getBspProformaOneCropDataReport = async (req, res) => {
        try {
            let { search } = req.body;
            let mCrop;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body.search && req.body.search.form_type == 'report_1') {
                if (req.body.loginedUserid) {
                    if (req.body.loginedUserid.user_type == 'ICAR') {

                        mCrop = {
                            crop_code: {
                                [Op.like]: 'A' + '%'
                            }

                        }
                    }
                    if (req.body.loginedUserid.user_type == 'HICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'H' + '%'
                            }
                        }
                    }

                }
                if (req.body.production_type) {
                    if (req.body.production_type == "DELAY") {
                        production_type = { production_type: "DELAY" }
                    }
                    if (req.body.production_type == "NORMAL") {
                        production_type = { production_type: "NORMAL" }
                    }
                    if (req.body.production_type == "REALLOCATION") {
                        production_type = { production_type: "REALLOCATION" }
                    }
                }

            }
            let filter = await ConditionCreator.breederBspFormFilter(search);
            let condition = {
                include: [
                    {
                        model: cropModel,
                        attributes: [],
                        where: {
                            ...mCrop,
                        }
                    }
                ],
                raw: true,
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('m_crop.crop_code')), 'crop_code'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                ],
                where: {
                    ...filter,
                    // willing_to_produce: 1,
                    icar_freeze: 1,
                    ...production_type,
                    ...cropGroup
                },
                order: [[sequelize.col('m_crop.crop_code'), 'ASC']]
            }
            let getBspOneYears = await db.indentOfBreederseedModel.findAll(condition);
            return response(res, status.DATA_AVAILABLE, 200, getBspOneYears);

        } catch (error) {
            console.log('error', error);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }



    static bspOneStatusReport = async (req, res) => {
        try {
            let rules = {
                "year": 'required',
                "season": 'required|string',
                "crop_code": 'required|string',
            };

            let validation = new Validator(req.body.search, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            let mCrop;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body.loginedUserid) {
                if (req.body.loginedUserid.user_type == 'ICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'A' + '%'
                        }

                    }
                }
                if (req.body.loginedUserid.user_type == 'HICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'H' + '%'
                        }
                    }
                }

            }
            if (req.body.production_type) {
                if (req.body.production_type == "DELAY") {
                    production_type = { production_type: "DELAY" }
                }
                if (req.body.production_type == "NORMAL") {
                    production_type = { production_type: "NORMAL" }
                }
                if (req.body.production_type == "REALLOCATION") {
                    production_type = { production_type: "REALLOCATION" }
                }
            }

            let condition = {
                include: [
                    {
                        required: false,
                        model: db.bspPerformaBspOne,
                        where: {
                            year: [sequelize.col('indent_of_breederseeds.year')],
                            season: [sequelize.col('indent_of_breederseeds.season')],
                            crop_code: [sequelize.col('indent_of_breederseeds.crop_code')],
                        },
                        attributes: [],
                    },
                    {
                        model: db.cropModel,
                        attributes: [],
                        include: [

                            {
                                model: db.userModel,
                                attributes: [],
                                include: [
                                    {
                                        model: db.agencyDetailModel,
                                        attributes: []
                                    }
                                ]
                            }
                        ],
                        where: {
                            ...mCrop
                        }
                    },

                ],
                where: {
                    ...production_type,
                    ...cropGroup
                },
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('m_crop->user->agency_detail.user_id')), 'user_id'],
                    [sequelize.col('m_crop->user->agency_detail.agency_name'), 'name'],
                    [sequelize.col('m_crop->user->agency_detail.id'), 'agency_id'],
                    [sequelize.col('m_crop->user.username'), 'user_name'],
                    [sequelize.col('m_crop->user.code'), 'code'],
                    [sequelize.col('indent_of_breederseeds.year'), 'year'],
                    [sequelize.col('indent_of_breederseeds.season'), 'season'],
                    [sequelize.col('indent_of_breederseeds.crop_code'), 'crop_code'],
                ],
                raw: true,
            }
            if (req.body) {
                // console.log("yes", req.body);

                if (req.body.search) {
                    if (req.body.search.year) {
                        condition.where.year = req.body.search.year
                    }
                    if (req.body.search.season) {
                        condition.where.season = req.body.search.season
                    }
                    if (req.body.search.crop_code) {
                        condition.where.crop_code = req.body.search.crop_code
                    }
                    if (req.body.search.variety_code) {
                        condition.where.variety_code = req.body.search.variety_code
                    }
                    if (req.body.search.variety_code_array && req.body.search.variety_code_array.length) {
                        condition.where.variety_code = {
                            [Op.in]: req.body.search.variety_code_array
                        }
                    }
                }
            }
            const data = await db.indentOfBreederseedModel.findAll(condition)
            if (data && data.length) {
                let final_array = [];
                for (let key of data) {
                    if (key && key.user_id) {
                        let request = {
                            "crop_code": key.crop_code,
                            "season": key.season,
                            "year": key.year,
                            "user_id": key.user_id,
                            "report": 2,
                        }
                        let data = await this.bspOneStatusReportCheckStatus(request);
                        final_array.push({
                            "user_id": key.user_id,
                            "name": key.name,
                            "agency_id": key.agency_id,
                            "user_name": key.user_name,
                            "code": key.code,
                            "status": data.status,
                            "submit_date": data.submit_date
                        })
                    }
                }
                return response(res, status.DATA_AVAILABLE, 200, final_array);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {})
            }
        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 501, [])
        }
    }
    static bspOneStatusReportCheckStatus = async (req, res) => {
        try {


            let conditionIndent = {
                where: {},
                attributes: [
                    [sequelize.col('indent_of_breederseeds.icar_freeze'), 'icar_freeze'],

                ],
                raw: true,
            };
            let conditionBsp = {
                where: {},
                attributes: [
                    [sequelize.col('bsp_proforma_1s.is_final_submit'), 'is_final_submit'],
                    [sequelize.col('bsp_proforma_1s.updated_at'), 'updated_at'],
                ],
                raw: true,
            };

            // Apply filters from the request
            if (req) {
                if (req.year) {
                    conditionIndent.where.year = req.year;
                    conditionBsp.where.year = req.year;
                }
                if (req.season) {
                    conditionIndent.where.season = req.season;
                    conditionBsp.where.season = req.season;
                }
                if (req.crop_code) {
                    conditionIndent.where.crop_code = req.crop_code;
                    conditionBsp.where.crop_code = req.crop_code;
                }
            }

            // Fetch data from both models
            const indentData = await db.indentOfBreederseedModel.findOne(conditionIndent);
            const bspData = await db.bspPerformaBspOne.findOne(conditionBsp);

            // console.log("hi", indentData);

            // console.log("hi1", bspData);

            let status = "Pending";
            let submit_date = "";

            // Check conditions based on fetched data
            if (indentData && bspData) {

                // Check if both conditions (icar_freeze and is_final_submit) are met
                if (indentData.icar_freeze == 1 && bspData.is_final_submit == 1) {
                    status = "Completed";
                    submit_date = bspData.updated_at || "";
                } else if (indentData.icar_freeze == 1 && bspData.is_final_submit == 0) {
                    status = "Working";
                    // submit_date = indentData.updated_at || "";
                } else {
                    status = "Pending";
                }
            }

            // Additional logic for report type 3
            if (!bspData) {
                status = "Pending";
            }
            // Additional logic for report type 3
            if (req && req.report == 3 && !bspData) {
                status = "Pending";
                submit_date = "";
            }

            return { status, submit_date };

        } catch (error) {
            console.error('Error:', error);
            return response(res, status.UNEXPECTED_ERROR, 501, []);
        }
    };



    static getBspOnePerformaYearDataReport = async (req, res) => {
        try {
            let breederId;
            let mCrop;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body.search && req.body.search.form_type == 'report_2') {
                if (req.body.loginedUserid) {
                    if (req.body.loginedUserid.user_type == 'ICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'A' + '%'
                            }

                        }
                    }
                    if (req.body.loginedUserid.user_type == 'HICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'H' + '%'
                            }
                        }
                    }
                    if (req.body.loginedUserid.user_type == 'BR') {
                        breederId = {
                            breeder_id: req.body.loginedUserid.id
                        }
                    }
                }
                if (req.body.search.production_type) {
                    if (req.body.search.production_type == "DELAY") {
                        production_type = { production_type: "DELAY" }
                    }
                    if (req.body.search.production_type == "NORMAL") {
                        production_type = { production_type: "NORMAL" }
                    }
                    if (req.body.search.production_type == "REALLOCATION") {
                        production_type = { production_type: "REALLOCATION" }
                    }
                }
            }
            // let { search } = req.body;

            let responseData = await db.bspPerformaBspOne.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            ...breederId,
                            ...mCrop,
                            ...cropGroup
                        }
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.year')), 'year'],
                ],
                where: {
                    // is_freezed: 1,
                    is_active: 1,
                    // meet_target: {
                    //   [Op.ne]: 1
                    // }
                    is_final_submit: 1,
                    ...production_type,
                    ...cropGroup
                },
                raw: true,
                order: [['year', 'DESC']]
            })
            if (responseData) {
                return response(res, status.DATA_AVAILABLE, 200, responseData)
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 200, {})
            }

        } catch (error) {
            console.log(error)
            response(res, status.DATA_NOT_AVAILABLE, 500, error)
        }
    }

    static getBspOnePerformaSeasonReport = async (req, res) => {
        try {
            let breederId;
            let mCrop;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body.search && req.body.search.form_type == 'report_2') {
                if (req.body.loginedUserid) {
                    if (req.body.loginedUserid.user_type == 'ICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'A' + '%'
                            }

                        }
                    }
                    if (req.body.loginedUserid.user_type == 'HICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'H' + '%'
                            }
                        }
                    }
                    if (req.body.loginedUserid.user_type == 'BR') {
                        breederId = {
                            breeder_id: req.body.loginedUserid.id
                        }
                    }
                }
                if (req.body.search.production_type) {
                    if (req.body.search.production_type == "DELAY") {
                        production_type = { production_type: "DELAY" }
                    }
                    if (req.body.search.production_type == "NORMAL") {
                        production_type = { production_type: "NORMAL" }
                    }
                    if (req.body.search.production_type == "REALLOCATION") {
                        production_type = { production_type: "REALLOCATION" }
                    }
                }

            }

            let responseData = await db.bspPerformaBspOne.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            ...breederId,
                            ...mCrop,
                            ...cropGroup
                        }
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.season')), 'season'],
                ],
                raw: true,
                where: {
                    // is_freezed: 1,
                    is_active: 1,
                    year: req.body.search.year,
                    // meet_target: {
                    //   [Op.ne]: 1
                    // }
                    is_final_submit: 1,
                    ...production_type,
                    ...cropGroup

                },
                order: [
                    [sequelize.col('bsp_proforma_1s.season'), 'ASC']
                ]
            })
            if (responseData) {
                return response(res, status.DATA_AVAILABLE, 200, responseData)
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 200, {})
            }

        } catch (error) {
            console.log(error)
            response(res, status.DATA_NOT_AVAILABLE, 500, error)
        }
    }

    static getBspOnePerformaCropReport = async (req, res) => {
        try {
            let breederId;
            let mCrop;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body.search && req.body.search.form_type == 'report_2') {
                if (req.body.loginedUserid) {
                    if (req.body.loginedUserid.user_type == 'ICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'A' + '%'
                            }

                        }
                    }
                    if (req.body.loginedUserid.user_type == 'HICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'H' + '%'
                            }
                        }
                    }
                    if (req.body.loginedUserid.user_type == 'BR') {
                        breederId = {
                            breeder_id: req.body.loginedUserid.id
                        }
                    }
                }
                if (req.body.search.production_type) {
                    if (req.body.search.production_type == "DELAY") {
                        production_type = { production_type: "DELAY" }
                    }
                    if (req.body.search.production_type == "NORMAL") {
                        production_type = { production_type: "NORMAL" }
                    }
                    if (req.body.search.production_type == "REALLOCATION") {
                        production_type = { production_type: "REALLOCATION" }
                    }
                }


            }

            let responseData = await db.bspPerformaBspOne.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            ...breederId,
                            ...mCrop,
                            ...cropGroup
                        }
                    }
                ],
                // include: [
                //   {
                //     model: db.cropModel,
                //     attributes: []
                //   },

                // ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.crop_code')), 'crop_code'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name']
                ],
                raw: true,
                where: {
                    // is_freezed: 1,
                    is_active: 1,
                    year: req.body.search.year,
                    season: req.body.search.season,
                    // meet_target: {
                    //   [Op.ne]: 1
                    // }
                    is_final_submit: 1,
                    ...production_type,
                    ...cropGroup

                },
                // order:[['season','ASC']]
            })
            if (responseData) {
                return response(res, status.DATA_AVAILABLE, 200, responseData)
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 200, {})
            }

        } catch (error) {
            // console.log(error)
            response(res, status.DATA_NOT_AVAILABLE, 500, error)
        }
    }

    static getBspProformaYearsReport = async (req, res) => {
        try {
            const { user_id } = req.body;

            if (!user_id) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: "user_id is required in the request body."
                });
            }
            let breederId;
            let mCrop;
            let production_type;
            let is_inspected;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body && req.body.form_type == 'report_3') {
                if (req.body.loginedUserid) {
                    if (req.body.loginedUserid.user_type == 'ICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'A' + '%'
                            }

                        }
                    }
                    if (req.body.loginedUserid.user_type == 'HICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'H' + '%'
                            }
                        }
                    }
                    if (req.body.loginedUserid.user_type == 'BR') {
                        breederId = {
                            breeder_id: req.body.loginedUserid.id
                        }
                    }
                }
                if (req.body.production_type) {
                    if (req.body.production_type == "DELAY") {
                        production_type = { production_type: "DELAY" }
                    }
                    if (req.body.production_type == "NORMAL") {
                        production_type = { production_type: "NORMAL" }
                    }
                    if (req.body.production_type == "REALLOCATION") {
                        production_type = { production_type: "REALLOCATION" }
                    }
                }
            }

            let bspProforma2Data = await bspProrforma2Model.findAll({
                attributes: ['id', 'year', 'season', 'crop_code', 'user_id', 'is_inspected'],
                where: {
                    ...production_type,
                    // ...is_inspected,
                    ...cropGroup
                },
                raw: true,
                // order: [['user_id', 'ASC']]
            });

            if (!bspProforma2Data || bspProforma2Data.length === 0) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "User ID not found in bsp_proforma_2s."
                });
            }
            let filteredData;
            if (req.body && req.body.report_type == 'intake-report') {
                const grouped = bspProforma2Data.reduce((acc, record) => {
                    const key = `${record.year}-${record.season}-${record.crop_code}-${record.user_id}`;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(record);
                    return acc;
                }, {});

                // Step 2: Filter out groups where any record has is_inspected as false
                filteredData = Object.values(grouped)
                    .filter(group => group.every(record => record.is_inspected === true))
                    .flat(); // Flatten the array back into a single array
            } else {
                filteredData = bspProforma2Data;
            }
            const bspProforma2IDs = filteredData.map((data) => data.id);

            const bspProforma3Data = await bspProrforma3Model.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            ...breederId,
                            ...mCrop,
                            ...cropGroup
                        }
                    }
                ],
                attributes: [
                    [sequelize.literal('DISTINCT "year"'), 'year'],
                ],
                raw: true,
                where: {
                    bsp_proforma_2_id: bspProforma2IDs
                },
                order: [[sequelize.col("year"), "DESC"]]
            });
            res.status(200).json({
                status: 200,
                message: 'Years retrieved successfully',
                data: bspProforma3Data
            });
        } catch (error) {
            console.error('Error fetching data:', error);
            response(res, status.DATA_NOT_AVAILABLE, 500, error)
        }
    };
    static getBspProformaSeasonReport = async (req, res) => {
        try {
            const { user_id, year } = req.body;

            if (!user_id) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "user_id is required in the request body."
                });
            }
            if (!year) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "year is required in the request body."
                });
            }
            let breederId;
            let mCrop;
            let production_type;
            let is_inspected;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body && req.body.form_type == 'report_3') {
                if (req.body.loginedUserid) {
                    if (req.body.loginedUserid.user_type == 'ICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'A' + '%'
                            }

                        }
                    }
                    if (req.body.loginedUserid.user_type == 'HICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'H' + '%'
                            }
                        }
                    }
                    if (req.body.loginedUserid.user_type == 'BR') {
                        breederId = {
                            breeder_id: req.body.loginedUserid.id
                        }
                    }
                }
                if (req.body.production_type) {
                    if (req.body.production_type == "DELAY") {
                        production_type = { production_type: "DELAY" }
                    }
                    if (req.body.production_type == "NORMAL") {
                        production_type = { production_type: "NORMAL" }
                    }
                    if (req.body.production_type == "REALLOCATION") {
                        production_type = { production_type: "REALLOCATION" }
                    }
                }

                if (req.body && req.body.report_type == 'intake-report') {
                    is_inspected = { is_inspected: true };
                }
            }

            const bspProforma2Data = await bspProrforma2Model.findAll({
                attributes: ['id'],
                where: {
                    ...production_type,
                    ...is_inspected,
                    ...cropGroup
                }
            });

            if (!bspProforma2Data || bspProforma2Data.length === 0) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "User ID not found in bsp_proforma_2s."
                });
            }
            const bspProforma2IDs = bspProforma2Data.map((data) => data.id);

            const bspProforma3Data = await bspProrforma3Model.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            ...breederId,
                            ...mCrop,
                            ...cropGroup
                        }
                    }
                ],
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_3s.season')), 'season']
                ],
                raw: true,
                where: {
                    bsp_proforma_2_id: bspProforma2IDs,
                    year: year,
                }
            });

            res.status(200).json({
                status: 200,
                message: 'Season retrieved successfully',
                data: bspProforma3Data
            });
        } catch (error) {
            console.error('Error fetching data:', error);
            response(res, status.DATA_NOT_AVAILABLE, 500, error)
        }
    };
    static getCropListReport = async (req, res) => {
        try {
            const { user_id, year, season } = req.body;

            if (!user_id) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "user_id is required in the request body."
                });
            }
            if (!year) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "year is required in the request body."
                });
            }
            if (!season) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "season is required in the request body."
                });
            }
            let breederId;
            let mCrop;
            let production_type;
            let is_inspected;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body && req.body.form_type == 'report_3') {
                if (req.body.loginedUserid) {
                    if (req.body.loginedUserid.user_type == 'ICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'A' + '%'
                            }

                        }
                    }
                    if (req.body.loginedUserid.user_type == 'HICAR') {
                        mCrop = {
                            crop_code: {
                                [Op.like]: 'H' + '%'
                            }
                        }
                    }
                    if (req.body.loginedUserid.user_type == 'BR') {
                        breederId = {
                            breeder_id: req.body.loginedUserid.id
                        }
                    }
                }
                if (req.body.production_type) {
                    if (req.body.production_type == "DELAY") {
                        production_type = { production_type: "DELAY" }
                    }
                    if (req.body.production_type == "NORMAL") {
                        production_type = { production_type: "NORMAL" }
                    }
                    if (req.body.production_type == "REALLOCATION") {
                        production_type = { production_type: "REALLOCATION" }
                    }
                }

            }


            let bspProforma2Data = await bspProrforma2Model.findAll({
                attributes: ['id', 'year', 'season', 'crop_code', 'user_id', 'is_inspected'],
                where: {
                    ...production_type,
                    year: year,
                    season: season,
                    ...cropGroup
                    // ...is_inspected
                },
                raw: true,
                order: [['user_id', 'ASC']]
            });

            if (!bspProforma2Data || bspProforma2Data.length === 0) {
                return response(res, status.BAD_REQUEST, 202, {
                    message: "User ID not found in bsp_proforma_2s."
                });
            }

            let filteredData;
            if (req.body && req.body.report_type == 'intake-report') {
                const grouped = bspProforma2Data.reduce((acc, record) => {
                    const key = `${record.year}-${record.season}-${record.crop_code}-${record.user_id}`;
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(record);
                    return acc;
                }, {});

                // Step 2: Filter out groups where any record has is_inspected as false
                filteredData = Object.values(grouped)
                    .filter(group => group.every(record => record.is_inspected === true))
                    .flat(); // Flatten the array back into a single array
            } else {
                filteredData = bspProforma2Data;
            }
            const bspProforma2IDs = filteredData.map((data) => data.id);

            const bspProforma3Data = await bspProrforma3Model.findAll({
                attributes: [
                    [sequelize.literal('DISTINCT bsp_proforma_3s.crop_code'), 'crop_code']
                ],
                where: {
                    bsp_proforma_2_id: bspProforma2IDs,
                    year: year,
                    season: season,
                    ...cropGroup
                },
                include: [
                    {
                        model: cropModel,
                        attributes: ['crop_name'],
                        required: true,
                        where: {
                            ...breederId,
                            ...mCrop
                        }
                    }
                ],
                raw: true,
                nest: true
            });

            res.status(200).json({
                status: 200,
                message: 'Crop data retrieved successfully',
                data: bspProforma3Data
            });
            // response(res, 'Crop data retrieved successfully', 200, bspProforma3Data)
        } catch (error) {
            console.error('Error fetching data:', error);
            response(res, status.DATA_NOT_AVAILABLE, 500, error)
        }
    };
    static bspTwoStatusReportCheckStatus = async (req, res) => {
        try {
            let returnResponse;
            // console.log("req34343", req);
            let condition = {
                where: {
                    // ...cropGroup
                },

                attributes: ['is_freezed', 'variety_code', 'updated_at', "is_inspected"
                ],
                raw: true,
            }
            let condition1 = {
                where: {
                    // ...cropGroup
                },

                attributes: ['year', 'season', 'crop_code', 'variety_code'
                ],
                raw: true,
            }

            if (req) {

                if (req.year) {
                    condition.where.year = req.year
                    condition1.where.year = req.year
                }
                if (req.season) {
                    condition.where.season = req.season
                    condition1.where.season = req.season
                }
                if (req.crop_code) {
                    condition.where.crop_code = req.crop_code
                    condition1.where.crop_code = req.crop_code
                }
                if (req.user_id) {
                    condition.where.user_id = req.user_id
                    condition1.where.user_id = req.user_id
                }

            }
            const data = await db.bspPerformaBspTwo.findAll(condition)

            if (data && data.length) {
                let is_freeze;
                let submit_date;
                if (req && req.report == 2) {
                    for (let key of data) {
                        if (key.is_freezed == 0) {
                            submit_date = "";
                            is_freeze = "Working";
                            // return;
                            break;
                        } else {
                            submit_date = key.updated_at;
                            is_freeze = "Completed";
                        }
                    }
                    returnResponse = { "status": is_freeze, "submit_date": submit_date ? submit_date : "" };
                }
                if (req && req.report == 3) {

                    const data1 = await db.bspPerformaBspTwo.findAll(condition1)
                    // console.log("databsp3", data1);
                    if (data1 && data1.length < 1) {
                        returnResponse = { "status": "Pending", "submit_date": "" };
                    }
                    for (let key of data) {
                        if (key.is_inspected == false) {
                            submit_date = "";
                            is_freeze = "Working";
                            // return;
                            break;
                        } else {
                            submit_date = key.updated_at;
                            is_freeze = "Completed";
                        }
                    }
                    returnResponse = { "status": is_freeze, "submit_date": submit_date ? submit_date : "" };
                }
                return returnResponse;
            } else {
                returnResponse = { "status": "Pending", "submit_date": "" };
                return returnResponse;
            }
        } catch (error) {
            // console.log('error====',error);
            response(res, status.UNEXPECTED_ERROR, 501, []);
        }
    }

    static bspTwoStatusReport = async (req, res) => {
        try {
            let rules = {
                "year": 'required',
                "season": 'required|string',
                "crop_code": 'required|string',
            };

            let validation = new Validator(req.body.search, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }
            let breederId;
            let mCrop;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }
            if (req.body.loginedUserid) {
                if (req.body.loginedUserid.user_type == 'ICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'A' + '%'
                        }

                    }
                }
                if (req.body.loginedUserid.user_type == 'HICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'H' + '%'
                        }
                    }
                }
                if (req.body.loginedUserid.user_type == 'BR') {
                    breederId = {
                        breeder_id: req.body.loginedUserid.id
                    }
                }
            }

            if (req.body.production_type) {
                if (req.body.production_type == "DELAY") {
                    production_type = { production_type: "DELAY" }
                }
                if (req.body.production_type == "NORMAL") {
                    production_type = { production_type: "NORMAL" }
                }
                if (req.body.production_type == "REALLOCATION") {
                    production_type = { production_type: "REALLOCATION" }
                }
            }

            let condition = {
                include: [
                    {
                        required: false,
                        model: db.bspPerformaBspTwo,
                        where: {
                            year: [sequelize.col('bsp_proforma_1s.year')],
                            season: [sequelize.col('bsp_proforma_1s.season')],
                            crop_code: [sequelize.col('bsp_proforma_1s.crop_code')],
                        },
                        attributes: [],
                    },
                    {
                        model: db.bspProforma1BspcsModel,
                        where: {
                            [Op.and]: [
                                {
                                    target_qunatity: {
                                        [Op.not]: null
                                    }
                                },
                            ]
                        },
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                include: [
                                    {
                                        model: db.agencyDetailModel,
                                        attributes: []
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            ...mCrop,
                            ...breederId
                        }
                    }
                ],
                where: {
                    ...production_type,
                    ...cropGroup
                },
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1_bspc.bspc_id')), 'user_id'],
                    [sequelize.col('bsp_proforma_1_bspc->user->agency_detail.agency_name'), 'name'],
                    [sequelize.col('bsp_proforma_1_bspc->user->agency_detail.id'), 'agency_id'],
                    [sequelize.col('bsp_proforma_1_bspc->user.username'), 'user_name'],
                    [sequelize.col('bsp_proforma_1_bspc->user.code'), 'code'],
                    [sequelize.col('bsp_proforma_1s.year'), 'year'],
                    [sequelize.col('bsp_proforma_1s.season'), 'season'],
                    [sequelize.col('bsp_proforma_1s.crop_code'), 'crop_code'],
                ],
                raw: true,
            }
            if (req.body) {
                if (req.body.search) {
                    if (req.body.search.year) {
                        condition.where.year = req.body.search.year
                    }
                    if (req.body.search.season) {
                        condition.where.season = req.body.search.season
                    }
                    if (req.body.search.crop_code) {
                        condition.where.crop_code = req.body.search.crop_code
                    }
                    if (req.body.search.variety_code) {
                        condition.where.variety_code = req.body.search.variety_code
                    }
                    if (req.body.search.variety_code_array && req.body.search.variety_code_array.length) {
                        condition.where.variety_code = {
                            [Op.in]: req.body.search.variety_code_array
                        }
                    }
                }
            }
            const data = await db.bspPerformaBspOne.findAll(condition)
            if (data && data.length) {
                let final_array = [];
                for (let key of data) {
                    if (key && key.user_id) {
                        let request = {
                            "crop_code": key.crop_code,
                            "season": key.season,
                            "year": key.year,
                            "user_id": key.user_id,
                            "report": 2,
                        }
                        let data = await this.bspTwoStatusReportCheckStatus(request);
                        final_array.push({
                            "user_id": key.user_id,
                            "name": key.name,
                            "agency_id": key.agency_id,
                            "user_name": key.user_name,
                            "code": key.code,
                            "status": data.status,
                            "submit_date": data.submit_date
                        })
                    }
                }
                return response(res, status.DATA_AVAILABLE, 200, final_array);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {})
            }
        } catch (error) {
            // console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 501, [])
        }
    }

    static bspThreeStatusReport = async (req, res) => {
        try {
            let rules = {
                "year": 'required',
                "season": 'required|string',
                "crop_code": 'required|string',
            };

            let validation = new Validator(req.body.search, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }

            let breederId;
            let mCrop;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }
            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }

            if (req.body.loginedUserid) {
                if (req.body.loginedUserid.user_type == 'ICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'A' + '%'
                        }

                    }
                }
                if (req.body.loginedUserid.user_type == 'HICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'H' + '%'
                        }
                    }
                }
                if (req.body.loginedUserid.user_type == 'BR') {
                    breederId = {
                        breeder_id: req.body.loginedUserid.id
                    }
                }
            }

            if (req.body.production_type) {
                if (req.body.production_type == "DELAY") {
                    production_type = { production_type: "DELAY" }
                }
                if (req.body.production_type == "NORMAL") {
                    production_type = { production_type: "NORMAL" }
                }
                if (req.body.production_type == "REALLOCATION") {
                    production_type = { production_type: "REALLOCATION" }
                }
            }
            let condition = {
                include: [
                    {
                        required: false,
                        model: db.bspPerformaBspThree,
                        where: {
                            year: [sequelize.col('bsp_proforma_2s.year')],
                            season: [sequelize.col('bsp_proforma_2s.season')],
                            crop_code: [sequelize.col('bsp_proforma_2s.crop_code')],
                        },
                        attributes: [],
                        // include: [

                        // ]
                    },
                    {
                        model: db.userModel,
                        attributes: [],
                        include: [
                            {
                                model: db.agencyDetailModel,
                                attributes: []
                            }
                        ]
                    },
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            ...mCrop,
                            ...breederId,
                            ...cropGroup
                        }
                    }
                ],
                where: {
                    ...production_type,
                    ...cropGroup
                },
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_2s.user_id')), 'user_id'],
                    [sequelize.col('user->agency_detail.agency_name'), 'name'],
                    [sequelize.col('user.username'), 'user_name'],
                    [sequelize.col('user.code'), 'code'],
                    'year', 'season', 'crop_code'
                    // [sequelize.col('bsp_proforma_2.is_inspected'), 'is_final_submit'],
                    // [sequelize.col('bsp_proforma_2.updated_at'), 'final_submission_date'],
                ],
                raw: true,
            }
            if (req.body) {
                if (req.body.search) {
                    if (req.body.search.year) {
                        condition.where.year = req.body.search.year
                    }
                    if (req.body.search.season) {
                        condition.where.season = req.body.search.season
                    }
                    if (req.body.search.crop_code) {
                        condition.where.crop_code = req.body.search.crop_code
                    }
                    if (req.body.search.variety_code) {
                        condition.where.variety_code = req.body.search.variety_code
                    }
                    if (req.body.search.variety_code_array && req.body.search.variety_code_array.length) {
                        condition.where.variety_code = {
                            [Op.in]: req.body.search.variety_code_array
                        }
                    }
                }
            }
            const data = await db.bspPerformaBspTwo.findAll(condition)
            if (data && data.length) {
                // console.log(data)
                let final_array = [];
                for (let key of data) {
                    if (key && key.user_id) {
                        let request = {
                            "crop_code": key.crop_code,
                            "season": key.season,
                            "year": key.year,
                            "user_id": key.user_id,
                            "report": 3,
                        }
                        let data = await this.bspTwoStatusReportCheckStatus(request);
                        final_array.push({
                            "user_id": key.user_id,
                            "name": key.name,
                            "user_name": key.user_name,
                            "code": key.code,
                            "status": data.status,
                            "submit_date": data.submit_date
                        })
                    }
                }
                return response(res, status.DATA_AVAILABLE, 200, final_array);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, [])
            }
        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 501, [])
        }
    }

    // start code  Crop Status Report 
    static CropStatusReportOld = async (req, res) => {
        try {
            let rules = {
                "year": 'required',
                "season": 'required|string',
            };
            let validation = new Validator(req.body.search, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            let mCrop;
            let crop_type;
            let production_type;
            let cropGroup;
            // if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            // }
            // if (req.body.loginedUserid.user_type === "PULSESSEEDADMIN") {
            //   cropGroup = { crop_code: { [Op.like]: 'A03%' } };
            // }

            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }

            if (req.body.loginedUserid) {
                if (req.body.loginedUserid.user_type === 'ICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'A' + '%'
                        }
                    };
                } else if (req.body.loginedUserid.user_type === 'HICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'H' + '%'
                        }
                    };
                }
            }
            if (req.body.production_type) {
                if (req.body.production_type == "DELAY") {
                    production_type = { production_type: "DELAY" }
                }
                if (req.body.production_type == "NORMAL") {
                    production_type = { production_type: "NORMAL" }
                }
                if (req.body.production_type == "REALLOCATION") {
                    production_type = { production_type: "REALLOCATION" }
                }
            }
            if (req.body.search.crop_type) {
                if (req.body.search.crop_type == "horticulture") {
                    crop_type = { crop_code: { [Op.like]: 'H' + '%' } }
                }
                if (req.body.search.crop_type == "agriculture") {
                    crop_type = { crop_code: { [Op.like]: 'A' + '%' } }
                }
            }

            let condition = {
                include: [
                    {
                        required: false,
                        model: db.bspPerformaBspOne,
                        where: {
                            year: [sequelize.col('indent_of_breederseeds.year')],
                            season: [sequelize.col('indent_of_breederseeds.season')],
                            crop_code: [sequelize.col('indent_of_breederseeds.crop_code')],
                            production_type: 'NORMAL',
                            ...crop_type,
                            ...cropGroup
                        },
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                where: {
                                    user_type: 'BR'
                                },
                                include: [
                                    {
                                        model: db.agencyDetailModel,
                                        attributes: []

                                    }
                                ]
                            },
                            {
                                model: db.bspProformaOneBspc,
                                attributes: [],
                                include: [
                                    {
                                        model: db.userModel,
                                        attributes: [],
                                        include: [
                                            {
                                                model: db.agencyDetailModel,
                                                attributes: []
                                            }
                                        ]
                                    },
                                ]
                            }

                        ]
                    },
                    // {
                    //   model: db.varietyModel,
                    //   attributes: [],
                    // },
                    {
                        model: db.cropModel,
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                where: {
                                    user_type: 'BR'
                                },
                                include: [
                                    {
                                        model: db.agencyDetailModel,
                                        attributes: []

                                    }
                                ]
                            },
                        ],
                        where: {
                            ...mCrop,
                            ...cropGroup
                        }
                    },

                ],
                where: {
                    ...production_type,
                    ...crop_type,
                    ...cropGroup
                },
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('indent_of_breederseeds.variety_code')), 'variety_code'],
                    [sequelize.col('bsp_proforma_1->user->agency_detail.user_id'), 'user_id'],
                    [sequelize.col('m_crop->user->agency_detail.agency_name'), 'pdpc_name'],
                    [sequelize.col('m_crop.breeder_id'), 'pdpc_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc.bspc_id'), 'bspc_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc->user->agency_detail.agency_name'), 'bspc_name'],
                    [sequelize.col('bsp_proforma_1->user.username'), 'user_name'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('bsp_proforma_1->user.code'), 'code'],
                    [sequelize.col('indent_of_breederseeds.year'), 'year'],
                    [sequelize.col('indent_of_breederseeds.season'), 'season'],
                    [sequelize.col('indent_of_breederseeds.crop_code'), 'crop_code'],
                    [sequelize.col('indent_of_breederseeds.indent_quantity'), 'indent_quantity'],
                ],
                raw: true,
                // group: ['user_id'], // Grouping by user_id
            };

            if (req.body.search) {
                if (req.body.search.year) {
                    condition.where.year = req.body.search.year;
                }
                if (req.body.search.season) {
                    condition.where.season = req.body.search.season;
                }
                if (req.body.search.crop_code) {
                    condition.where.crop_code = req.body.search.crop_code;
                }
                if (req.body.search.variety_code) {
                    condition.where.variety_code = req.body.search.variety_code;
                }
                if (req.body.search.variety_code_array && req.body.search.variety_code_array.length) {
                    condition.where.variety_code = {
                        [Op.in]: req.body.search.variety_code_array
                    };
                }
            }

            const data = await db.indentOfBreederseedModel.findAll(condition);
            if (data && data.length) {
                let final_map = {};
                for (let key of data) {
                    const cropCode1 = key.crop_code;
                    let cropType = '';
                    let unitKgQ = '';

                    if (cropCode1) {
                        if (cropCode1.slice(0, 1) === 'A') {
                            cropType = 'agriculture';
                            unitKgQ = 'Qt';
                        } else if (cropCode1.slice(0, 1) === 'H') {
                            cropType = 'horticulture';
                            unitKgQ = 'kg';
                        }
                    }

                    if (key.crop_code && !key.user_id) {
                        final_map[key.crop_code] = {
                            user_id: key.user_id,
                            crop_type: cropType,
                            Unit: unitKgQ,
                            crop_code: key.crop_code,
                            crop_name: key.crop_name,
                            pdpc_name: key.pdpc_name,
                            pdpc_id: key.pdpc_id,
                            assigned_to_pdpc_crop_status: key.pdpc_id ? "Yes" : "No",
                            user_name: key.user_name,
                            variety_codes: [], // Initialize as an array
                            indent_quantity: [],// Initialize as an array
                            bsp_1_status: 'Pending',
                            bspc_status: [{
                                "bspc_id": key.bspc_id,
                                "bspc_name": key.bspc_name,
                                "bsp_2_status": 'Pending',
                                "bsp_3_status": 'Pending'
                            }]
                        }
                        final_map[key.crop_code].variety_codes.push(key.variety_code);
                        final_map[key.crop_code].indent_quantity.push(key.indent_quantity);

                    }
                    // if (key && key.user_id) {

                    if (req.body.search.crop_type && cropType !== req.body.search.crop_type) {
                        continue;
                    }
                    let request = {
                        "crop_code": key.crop_code,
                        "season": key.season,
                        "year": key.year,
                        "user_id": key.user_id,
                        "report": 2,
                    };
                    let data1 = await this.bspOneStatusReportCheckStatus(request);
                    request.user_id = key.bspc_id;
                    let data2 = await this.bspTwoStatusReportCheckStatus(request);
                    // console.log("data2", data2);
                    request.report = 3;
                    let data3 = await this.bspTwoStatusReportCheckStatus(request);
                    // console.log("data3", data3);

                    // Checks if final_map already contains an entry for crop_code.
                    // If it does NOT exist, a new entry is created with default values.
                    // If it already exists, it skips creating a new entry (to avoid duplicates).
                    if (!final_map[key.user_id]) {
                        final_map[key.user_id] = {
                            user_id: key.user_id,
                            crop_type: cropType,
                            Unit: unitKgQ,
                            crop_code: key.crop_code,
                            crop_name: key.crop_name,
                            pdpc_name: key.pdpc_name,
                            pdpc_id: key.pdpc_id,
                            assigned_to_pdpc_crop_status: key.pdpc_id ? "Yes" : "No",
                            user_name: key.user_name,
                            variety_codes: [], // Initialize as an array
                            indent_quantity: [],// Initialize as an array
                            bsp_1_status: data1.status,
                            bspc_status: []

                        };
                    }
                    final_map[key.user_id].variety_codes.push(key.variety_code);
                    final_map[key.user_id].indent_quantity.push(key.indent_quantity);
                    // Check for duplicate bspc_id before adding and filter out null bspc_id
                    const bspcExists = final_map[key.user_id].bspc_status.some(bspc => bspc.bspc_id === key.bspc_id);
                    if (!bspcExists && key.bspc_id !== null) {
                        final_map[key.user_id].bspc_status.push({
                            "bspc_id": key.bspc_id,
                            "bspc_name": key.bspc_name,
                            "bsp_2_status": data2.status,
                            "bsp_3_status": data3.status
                        });
                    }

                    // }
                }

                // Convert the final_map object into an array
                const final_array = Object.values(final_map);
                return response(res, status.DATA_AVAILABLE, 200, final_array);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {});
            }
        } catch (error) {
            // console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 501, []);
        }
    }
    static CropStatusReportOldNew = async (req, res) => {
        try {

            let rules = {
                "year": 'required',
                "season": 'required|string',
            };

            let validation = new Validator(req.body.search, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            let mCrop;
            let crop_type;
            let production_type;
            let cropGroup;

            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }

            if (req.body.loginedUserid) {
                if (req.body.loginedUserid.user_type === 'ICAR') {
                    mCrop = { crop_code: { [Op.like]: 'A%' } };
                } else if (req.body.loginedUserid.user_type === 'HICAR') {
                    mCrop = { crop_code: { [Op.like]: 'H%' } };
                }
            }

            if (req.body.production_type) {
                production_type = { production_type: req.body.production_type };
            }

            if (req.body.search.crop_type) {
                if (req.body.search.crop_type === "horticulture") {
                    crop_type = { crop_code: { [Op.like]: 'H%' } };
                }
                if (req.body.search.crop_type === "agriculture") {
                    crop_type = { crop_code: { [Op.like]: 'A%' } };
                }
            }
            const { year, season } = req.body.search;

            /*    PRELOAD STATUS DATA (REMOVES N+1)  */
            const [indentStatusData, bsp1Data, bsp2Data] = await Promise.all([
                db.indentOfBreederseedModel.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'icar_freeze'],
                    raw: true
                }),
                db.bspPerformaBspOne.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'user_id', 'is_final_submit', 'updated_at'],
                    raw: true
                }),
                db.bspPerformaBspTwo.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'user_id', 'is_freezed', 'is_inspected', 'updated_at'],
                    raw: true
                })
            ]);

            //   CREATE LOOKUP MAPS 
            const indentMap = new Map();
            indentStatusData.forEach(row => {
                indentMap.set(`${row.year}_${row.season}_${row.crop_code}`, row);
            });

            const bsp1Map = new Map();
            bsp1Data.forEach(row => {
                bsp1Map.set(`${row.year}_${row.season}_${row.crop_code}_${row.user_id}`, row);
            });

            const bsp2GroupedMap = new Map();
            bsp2Data.forEach(row => {
                const key = `${row.year}_${row.season}_${row.crop_code}_${row.user_id}`;
                if (!bsp2GroupedMap.has(key)) {
                    bsp2GroupedMap.set(key, []);
                }
                bsp2GroupedMap.get(key).push(row);
            });
            let condition = {
                include: [
                    {
                        required: false,
                        model: db.bspPerformaBspOne,
                        where: {
                            year: [sequelize.col('indent_of_breederseeds.year')],
                            season: [sequelize.col('indent_of_breederseeds.season')],
                            crop_code: [sequelize.col('indent_of_breederseeds.crop_code')],
                            production_type: 'NORMAL',
                            ...crop_type,
                            ...cropGroup
                        },
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                where: { user_type: 'BR' },
                                include: [{ model: db.agencyDetailModel, attributes: [] }]
                            },
                            {
                                model: db.bspProformaOneBspc,
                                attributes: [],
                                include: [
                                    {
                                        model: db.userModel,
                                        attributes: [],
                                        include: [{ model: db.agencyDetailModel, attributes: [] }]
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        model: db.cropModel,
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                where: { user_type: 'BR' },
                                include: [{ model: db.agencyDetailModel, attributes: [] }]
                            }
                        ],
                        where: { ...mCrop, ...cropGroup }
                    }
                ],
                where: {
                    ...production_type,
                    ...crop_type,
                    ...cropGroup
                },
                attributes: [
                    [sequelize.col('bsp_proforma_1->user->agency_detail.user_id'), 'user_id'],
                    [sequelize.col('m_crop->user->agency_detail.agency_name'), 'pdpc_name'],
                    [sequelize.col('m_crop.breeder_id'), 'pdpc_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc.bspc_id'), 'bspc_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc->user->agency_detail.agency_name'), 'bspc_name'],
                    [sequelize.col('bsp_proforma_1->user.username'), 'user_name'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('indent_of_breederseeds.year'), 'year'],
                    [sequelize.col('indent_of_breederseeds.season'), 'season'],
                    [sequelize.col('indent_of_breederseeds.crop_code'), 'crop_code'],
                    [sequelize.col('indent_of_breederseeds.variety_code'), 'variety_code'],
                    [sequelize.col('indent_of_breederseeds.indent_quantity'), 'indent_quantity'],
                ],
                raw: true,
            };

            if (req.body.search) {
                if (req.body.search.year) condition.where.year = req.body.search.year;
                if (req.body.search.season) condition.where.season = req.body.search.season;
                if (req.body.search.crop_code) condition.where.crop_code = req.body.search.crop_code;
                if (req.body.search.variety_code) condition.where.variety_code = req.body.search.variety_code;
                if (req.body.search.variety_code_array?.length) {
                    condition.where.variety_code = { [Op.in]: req.body.search.variety_code_array };
                }
            }

            const data = await db.indentOfBreederseedModel.findAll(condition);

            if (!data || !data.length) {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {});
            }

            let final_map = {};

            for (let key of data) {
                // Remove null user_id rows
                if (!key.user_id) continue;
                const cropType = key.crop_code.startsWith('A') ? 'agriculture' : 'horticulture';
                const unitKgQ = key.crop_code.startsWith('A') ? 'Qt' : 'kg';
                if (req.body.search.crop_type && cropType !== req.body.search.crop_type) {
                    continue;
                }
                // Group by crop_code + user_id
                const mapKey = `${key.crop_code}_${key.user_id}`;

                let request = {
                    crop_code: key.crop_code,
                    season: key.season,
                    year: key.year,
                    user_id: key.user_id,
                    report: 2,
                };

                let bsponedata = this.bspOneStatusReportCheckStatuscheck(request, indentMap, bsp1Map);
                request.user_id = key.bspc_id;
                let bsptwodata = this.bspTwoStatusReportCheckStatuscheck(request, bsp2GroupedMap);
                request.report = 3;
                let bspthreedata = this.bspTwoStatusReportCheckStatuscheck(request, bsp2GroupedMap);
                if (!final_map[mapKey]) {
                    final_map[mapKey] = {
                        user_id: key.user_id,
                        crop_type: cropType,
                        Unit: unitKgQ,
                        crop_code: key.crop_code,
                        crop_name: key.crop_name,
                        pdpc_name: key.pdpc_name,
                        pdpc_id: key.pdpc_id,
                        assigned_to_pdpc_crop_status: key.pdpc_id ? "Yes" : "No",
                        user_name: key.user_name,
                        variety_codes: [],
                        indent_quantity: [],
                        bsp_1_status: bsponedata.status,
                        bspc_status: []
                    };
                }

                final_map[mapKey].variety_codes.push(key.variety_code);
                final_map[mapKey].indent_quantity.push(key.indent_quantity);

                const bspcExists = final_map[mapKey].bspc_status
                    .some(bspc => bspc.bspc_id === key.bspc_id);

                if (!bspcExists && key.bspc_id !== null) {
                    final_map[mapKey].bspc_status.push({
                        bspc_id: key.bspc_id,
                        bspc_name: key.bspc_name,
                        bsp_2_status: bsptwodata.status,
                        bsp_3_status: bspthreedata.status
                    });
                }
            }
            const final_array = Object.values(final_map);
            return response(res, status.DATA_AVAILABLE, 200, final_array);
        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 501, []);
        }
    };

    static CropStatusReport = async (req, res) => {
        try {

            let rules = {
                "year": 'required',
                "season": 'required|string',
            };

            let validation = new Validator(req.body.search, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            let mCrop;
            let crop_type;
            let production_type;
            let cropGroup;

            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid?.crop_group_code}%` } };
            }

            if (req.body.loginedUserid) {
                if (req.body.loginedUserid.user_type === 'ICAR') {
                    mCrop = { crop_code: { [Op.like]: 'A%' } };
                } else if (req.body.loginedUserid.user_type === 'HICAR') {
                    mCrop = { crop_code: { [Op.like]: 'H%' } };
                }
            }

            if (req.body.production_type) {
                production_type = { production_type: req.body.production_type };
            }

            // single value (old code)
            if (req.body.search.crop_type) {
                if (req.body.search.crop_type === "horticulture") {
                    crop_type = { crop_code: { [Op.like]: 'H%' } };
                }
                if (req.body.search.crop_type === "agriculture") {
                    crop_type = { crop_code: { [Op.like]: 'A%' } };
                }
            }

            let cropTypeFilter = null;

            if (req.body.search.crop_type) {
                const types = Array.isArray(req.body.search.crop_type)
                    ? req.body.search.crop_type
                    : [req.body.search.crop_type];

                const prefixes = [];

                if (types.includes("agriculture")) prefixes.push('A');
                if (types.includes("horticulture")) prefixes.push('H');

                if (prefixes.length > 0) {
                    cropTypeFilter = sequelize.where(
                        sequelize.fn('LEFT', sequelize.col('indent_of_breederseeds.crop_code'), 1),
                        { [Op.in]: prefixes }
                    );
                }
            }
            const { year, season } = req.body.search;

            //  PRELOAD
            const [indentStatusData, bsp1Data, bsp2Data, stlData, bsp4Data] = await Promise.all([
                db.indentOfBreederseedModel.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'icar_freeze'],
                    raw: true
                }),
                db.bspPerformaBspOne.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'user_id', 'is_final_submit', 'updated_at'],
                    raw: true
                }),
                db.bspPerformaBspTwo.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'user_id', 'is_freezed', 'is_inspected', 'updated_at'],
                    raw: true
                }),
                db.stlReportStatusModel.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'status'],
                    raw: true
                }),
                db.availibiltyOfBreederSeed.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'is_final_submit', 'save_as_draft'],
                    raw: true
                })
            ]);

            // 🔥 MAPS
            const indentMap = new Map();
            indentStatusData.forEach(row => {
                indentMap.set(`${row.year}_${row.season}_${row.crop_code}`, row);
            });

            const bsp1Map = new Map();
            bsp1Data.forEach(row => {
                bsp1Map.set(`${row.year}_${row.season}_${row.crop_code}_${row.user_id}`, row);
            });

            const bsp2GroupedMap = new Map();
            bsp2Data.forEach(row => {
                const key = `${row.year}_${row.season}_${row.crop_code}_${row.user_id}`;
                if (!bsp2GroupedMap.has(key)) {
                    bsp2GroupedMap.set(key, []);
                }
                bsp2GroupedMap.get(key).push(row);
            });

            const stlMap = new Map();
            stlData.forEach(row => {
                const key = `${row.year}_${row.season}_${row.crop_code}_${row.variety_code}_${row.user_id}`;
                stlMap.set(key, row);
            });

            const bsp4Map = new Map();
            bsp4Data.forEach(row => {
                const key = `${row.year}_${row.season}_${row.crop_code}_${row.variety_code}_${row.user_id}`;
                bsp4Map.set(key, row);
            });

            let condition = {
                include: [
                    {
                        required: false,
                        model: db.bspPerformaBspOne,
                        where: {
                            year: [sequelize.col('indent_of_breederseeds.year')],
                            season: [sequelize.col('indent_of_breederseeds.season')],
                            crop_code: [sequelize.col('indent_of_breederseeds.crop_code')],
                            production_type: 'NORMAL',
                            // ...crop_type,
                            ...(cropTypeFilter ? { [Op.and]: [cropTypeFilter] } : {}),
                            ...cropGroup
                        },
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                where: { user_type: 'BR' },
                                include: [{ model: db.agencyDetailModel, attributes: [] }]
                            },
                            {
                                model: db.bspProformaOneBspc,
                                attributes: [],
                                include: [
                                    {
                                        model: db.userModel,
                                        attributes: [],
                                        include: [{ model: db.agencyDetailModel, attributes: [] }]
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        model: db.cropModel,
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                where: { user_type: 'BR' },
                                include: [{ model: db.agencyDetailModel, attributes: [] }]
                            }
                        ],
                        where: { ...mCrop, ...cropGroup }
                    }
                ],
                where: {
                    ...production_type,
                    // ...crop_type,
                    ...(cropTypeFilter ? { [Op.and]: [cropTypeFilter] } : {}),
                    ...cropGroup
                },
                attributes: [
                    [sequelize.col('bsp_proforma_1->user->agency_detail.user_id'), 'user_id'],
                    [sequelize.col('m_crop->user->agency_detail.agency_name'), 'pdpc_name'],
                    [sequelize.col('m_crop.breeder_id'), 'pdpc_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc.bspc_id'), 'bspc_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc->user->agency_detail.agency_name'), 'bspc_name'],
                    [sequelize.col('bsp_proforma_1->user.username'), 'user_name'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('indent_of_breederseeds.year'), 'year'],
                    [sequelize.col('indent_of_breederseeds.season'), 'season'],
                    [sequelize.col('indent_of_breederseeds.crop_code'), 'crop_code'],
                    [sequelize.col('indent_of_breederseeds.variety_code'), 'variety_code'],
                    [sequelize.col('indent_of_breederseeds.indent_quantity'), 'indent_quantity'],
                ],
                raw: true,
            };

            if (req.body.search) {
                if (req.body.search.year) condition.where.year = req.body.search.year;
                if (req.body.search.season) condition.where.season = req.body.search.season;
                if (req.body.search.crop_code) condition.where.crop_code = req.body.search.crop_code;
                if (req.body.search.variety_code) condition.where.variety_code = req.body.search.variety_code;
                if (req.body.search.variety_code_array?.length) {
                    condition.where.variety_code = { [Op.in]: req.body.search.variety_code_array };
                }
            }

            const data = await db.indentOfBreederseedModel.findAll(condition);

            if (!data || !data.length) {
                return response(res, status.DATA_NOT_AVAILABLE, 201, {});
            }

            let final_map = {};

            for (let key of data) {

                if (!key.user_id) continue;

                const cropType = key.crop_code.startsWith('A') ? 'agriculture' : 'horticulture';
                const unitKgQ = key.crop_code.startsWith('A') ? 'Qt' : 'kg';

                //  FIXED MULTIPLE FILTER
                let cropTypes = req.body.search.crop_type;

                if (cropTypes) {
                    const types = Array.isArray(cropTypes) ? cropTypes : [cropTypes];

                    if (!types.includes(cropType)) {
                        continue;
                    }
                }

                const mapKey = `${key.crop_code}_${key.user_id}`;

                let request = {
                    crop_code: key.crop_code,
                    season: key.season,
                    year: key.year,
                    user_id: key.user_id,
                    report: 2,
                };

                let bsponedata = this.bspOneStatusReportCheckStatuscheck(request, indentMap, bsp1Map);

                request.user_id = key.bspc_id;
                let bsptwodata = this.bspTwoStatusReportCheckStatuscheck(request, bsp2GroupedMap);

                request.report = 3;
                let bspthreedata = this.bspTwoStatusReportCheckStatuscheck(request, bsp2GroupedMap);

                //  NEW STATUS (bspc_id based)
                let testingLab = this.testingLabStatusCheck({
                    year: key.year,
                    season: key.season,
                    crop_code: key.crop_code,
                    variety_code: key.variety_code,
                    user_id: key.bspc_id
                }, stlMap);

                let bsp4 = this.bspFourStatusCheck({
                    year: key.year,
                    season: key.season,
                    crop_code: key.crop_code,
                    variety_code: key.variety_code,
                    user_id: key.bspc_id
                }, bsp4Map);

                if (!final_map[mapKey]) {
                    final_map[mapKey] = {
                        user_id: key.user_id,
                        crop_type: cropType,
                        Unit: unitKgQ,
                        crop_code: key.crop_code,
                        crop_name: key.crop_name,
                        pdpc_name: key.pdpc_name,
                        pdpc_id: key.pdpc_id,
                        assigned_to_pdpc_crop_status: key.pdpc_id ? "Yes" : "No",
                        user_name: key.user_name,
                        variety_codes: [],
                        indent_quantity: [],
                        bsp_1_status: bsponedata.status,
                        bspc_status: []
                    };
                }

                final_map[mapKey].variety_codes.push(key.variety_code);
                final_map[mapKey].indent_quantity.push(key.indent_quantity);

                const bspcExists = final_map[mapKey].bspc_status
                    .some(bspc => bspc.bspc_id === key.bspc_id);

                if (!bspcExists && key.bspc_id !== null) {
                    final_map[mapKey].bspc_status.push({
                        bspc_id: key.bspc_id,
                        bspc_name: key.bspc_name,
                        bsp_2_status: bsptwodata.status,
                        bsp_3_status: bspthreedata.status,

                        // FINAL STATUS LOGIC
                        testing_lab_status: testingLab?.status || "Pending",
                        bsp_4_status: bsp4?.status || "Pending"
                    });
                }
            }
            return response(res, status.DATA_AVAILABLE, 200, Object.values(final_map));

        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 501, []);
        }
    };

    static CropStatusReportOldNew1 = async (req, res) => {
        try {

            let rules = {
                "year": 'required',
                "season": 'required|string',
            };

            let validation = new Validator(req.body.search, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) errorResponse[key] = error;
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            let mCrop, production_type, cropGroup;

            if (req.body.loginedUserid?.crop_group_code) {
                cropGroup = { crop_code: { [Op.like]: `${req.body.loginedUserid.crop_group_code}%` } };
            }

            if (req.body.loginedUserid) {
                if (req.body.loginedUserid.user_type === 'ICAR') {
                    mCrop = { crop_code: { [Op.like]: 'A%' } };
                } else if (req.body.loginedUserid.user_type === 'HICAR') {
                    mCrop = { crop_code: { [Op.like]: 'H%' } };
                }
            }

            if (req.body.production_type) {
                production_type = { production_type: req.body.production_type };
            }

            //  MULTIPLE crop_type filter
            let cropTypeFilter = null;
            if (req.body.search.crop_type) {
                const types = Array.isArray(req.body.search.crop_type)
                    ? req.body.search.crop_type
                    : [req.body.search.crop_type];

                const prefixes = [];
                if (types.includes("agriculture")) prefixes.push('A');
                if (types.includes("horticulture")) prefixes.push('H');

                if (prefixes.length > 0) {
                    cropTypeFilter = sequelize.where(
                        sequelize.fn('LEFT', sequelize.col('indent_of_breederseeds.crop_code'), 1),
                        { [Op.in]: prefixes }
                    );
                }
            }

            const { year, season } = req.body.search;

            //  PRELOAD
            const [indentStatusData, bsp1Data, bsp2Data, stlData, bsp4Data] = await Promise.all([
                db.indentOfBreederseedModel.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'icar_freeze'],
                    raw: true
                }),
                db.bspPerformaBspOne.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'user_id', 'is_final_submit'],
                    raw: true
                }),
                db.bspPerformaBspTwo.findAll({
                    where: { year, season, production_type: 'NORMAL', },
                    attributes: ['year', 'season', 'crop_code', 'user_id', 'is_freezed', 'is_inspected'],
                    raw: true
                }),
                db.stlReportStatusModel.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'status'],
                    raw: true
                }),
                db.availibiltyOfBreederSeed.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'is_final_submit', 'save_as_draft'],
                    raw: true
                })
            ]);

            //  MAPS
            const indentMap = new Map();
            indentStatusData.forEach(r => indentMap.set(`${r.year}_${r.season}_${r.crop_code}`, r));

            const bsp1Map = new Map();
            bsp1Data.forEach(r => bsp1Map.set(`${r.year}_${r.season}_${r.crop_code}_${r.user_id}`, r));

            const bsp2GroupedMap = new Map();
            bsp2Data.forEach(r => {
                const key = `${r.year}_${r.season}_${r.crop_code}_${r.user_id}`;
                if (!bsp2GroupedMap.has(key)) bsp2GroupedMap.set(key, []);
                bsp2GroupedMap.get(key).push(r);
            });

            const stlMap = new Map();
            stlData.forEach(r => {
                const key = `${r.year}_${r.season}_${r.crop_code}_${r.variety_code}_${r.user_id}`;
                stlMap.set(key, r);
            });

            const bsp4Map = new Map();
            bsp4Data.forEach(r => {
                const key = `${r.year}_${r.season}_${r.crop_code}_${r.variety_code}_${r.user_id}`;
                bsp4Map.set(key, r);
            });

            let condition = {
                include: [
                    {
                        required: false,
                        model: db.bspPerformaBspOne,
                        where: {
                            year: [sequelize.col('indent_of_breederseeds.year')],
                            season: [sequelize.col('indent_of_breederseeds.season')],
                            crop_code: [sequelize.col('indent_of_breederseeds.crop_code')],
                            production_type: 'NORMAL',
                            ...cropGroup
                        },
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                where: { user_type: 'BR' },
                                include: [{ model: db.agencyDetailModel, attributes: [] }]
                            },
                            {
                                model: db.bspProformaOneBspc,
                                attributes: [],
                                include: [
                                    {
                                        model: db.userModel,
                                        attributes: [],
                                        include: [{ model: db.agencyDetailModel, attributes: [] }]
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        model: db.cropModel,
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                where: { user_type: 'BR' },
                                include: [{ model: db.agencyDetailModel, attributes: [] }]
                            }
                        ],
                        where: { ...mCrop, ...cropGroup }
                    }
                ],
                where: {
                    ...production_type,
                    ...cropGroup,
                    ...(cropTypeFilter ? { [Op.and]: [cropTypeFilter] } : {})
                },
                attributes: [
                    [sequelize.col('bsp_proforma_1->user->agency_detail.user_id'), 'user_id'],
                    [sequelize.col('m_crop->user->agency_detail.agency_name'), 'pdpc_name'],
                    [sequelize.col('m_crop.breeder_id'), 'pdpc_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc.bspc_id'), 'bspc_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc->user->agency_detail.agency_name'), 'bspc_name'],
                    [sequelize.col('bsp_proforma_1->user.username'), 'user_name'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('indent_of_breederseeds.year'), 'year'],
                    [sequelize.col('indent_of_breederseeds.season'), 'season'],
                    [sequelize.col('indent_of_breederseeds.crop_code'), 'crop_code'],
                    [sequelize.col('indent_of_breederseeds.variety_code'), 'variety_code'],
                    [sequelize.col('indent_of_breederseeds.indent_quantity'), 'indent_quantity'],
                ],
                raw: true,
            };

            const data = await db.indentOfBreederseedModel.findAll(condition);

            let final_map = {};

            for (let key of data) {

                if (!key.user_id) continue;

                const cropType = key.crop_code.startsWith('A') ? 'agriculture' : 'horticulture';
                const unitKgQ = key.crop_code.startsWith('A') ? 'Qt' : 'kg';

                const mapKey = `${key.crop_code}_${key.user_id}`;

                let request = {
                    crop_code: key.crop_code,
                    season: key.season,
                    year: key.year,
                    user_id: key.user_id,
                    report: 2,
                };

                let bsp1 = this.bspOneStatusReportCheckStatuscheck(request, indentMap, bsp1Map);

                request.user_id = key.bspc_id;
                let bsp2 = this.bspTwoStatusReportCheckStatuscheck(request, bsp2GroupedMap);

                request.report = 3;
                let bsp3 = this.bspTwoStatusReportCheckStatuscheck(request, bsp2GroupedMap);

                let testingLab = this.testingLabStatusCheck({
                    year: key.year,
                    season: key.season,
                    crop_code: key.crop_code,
                    variety_code: key.variety_code,
                    user_id: key.bspc_id
                }, stlMap);

                let bsp4 = this.bspFourStatusCheck({
                    year: key.year,
                    season: key.season,
                    crop_code: key.crop_code,
                    variety_code: key.variety_code,
                    user_id: key.bspc_id
                }, bsp4Map);

                if (!final_map[mapKey]) {
                    final_map[mapKey] = {
                        user_id: key.user_id,
                        crop_type: cropType,
                        Unit: unitKgQ,
                        crop_code: key.crop_code,
                        crop_name: key.crop_name,
                        pdpc_name: key.pdpc_name,
                        pdpc_id: key.pdpc_id,
                        assigned_to_pdpc_crop_status: key.pdpc_id ? "Yes" : "No",
                        user_name: key.user_name,
                        variety_codes: [],
                        indent_quantity: [],
                        bsp_1_status: bsp1.status,
                        bspc_status: []
                    };
                }

                final_map[mapKey].variety_codes.push(key.variety_code);
                final_map[mapKey].indent_quantity.push(key.indent_quantity);

                const exists = final_map[mapKey].bspc_status.some(b => b.bspc_id === key.bspc_id);

                if (!exists && key.bspc_id !== null) {
                    final_map[mapKey].bspc_status.push({
                        bspc_id: key.bspc_id,
                        bspc_name: key.bspc_name,
                        bsp_2_status: bsp2.status,
                        bsp_3_status: bsp3.status,
                        testing_lab_status: testingLab?.status ?? "Pending",
                        bsp_4_status: bsp4?.status ?? "Pending"
                    });
                }
            }

            // ✅ EMPTY BSPC → Pending
            Object.keys(final_map).forEach(k => {
                if (!final_map[k].bspc_status.length) {
                    final_map[k].bspc_status.push({
                        bspc_id: null,
                        bspc_name: "NA",
                        bsp_2_status: "Pending",
                        bsp_3_status: "Pending",
                        testing_lab_status: "Pending",
                        bsp_4_status: "Pending"
                    });
                }
            });

            return response(res, status.DATA_AVAILABLE, 200, Object.values(final_map));

        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    };

    static bspOneStatusReportCheckStatuscheckOld = (req, indentMap, bsp1Map) => {

        const indentKey = `${req.year}_${req.season}_${req.crop_code}`;
        const bspKey = `${req.year}_${req.season}_${req.crop_code}_${req.user_id}`;

        const indentData = indentMap.get(indentKey);
        const bspData = bsp1Map.get(bspKey);

        let status = "Pendingccccc";
        let submit_date = "";

        if (indentData && bspData) {

            if (indentData.icar_freeze == 1 && bspData.is_final_submit == 1) {
                status = "Completed";
                submit_date = bspData.updated_at || "";
            }
            else if (indentData.icar_freeze == 1 && bspData.is_final_submit == 0) {
                status = "Working";
            }
        }

        return { status, submit_date };
    };
    static bspOneStatusReportCheckStatuscheckOld = (req, indentMap, bsp1Map) => {

        const bspKey = `${req.year}_${req.season}_${req.crop_code}_${req.user_id}`;
        const bspData = bsp1Map.get(bspKey);
        console.log('bspData======', bspData);
        //  No entry
        if (!bspData) {
            return { status: "Pending", submit_date: "" };
        }

        // Completed
        if (bspData.is_final_submit == 1) {
            return {
                status: "Completed",
                submit_date: bspData.updated_at || ""
            };
        }
        if (bspData.is_final_submit == 0) {
            return {
                status: "Working",
                submit_date: bspData.updated_at || ""
            };
        }


        //  Working
        // return { status: "Working", submit_date: "" };
    };
    static bspOneStatusReportCheckStatuscheck = (req, indentMap, bsp1Map) => {

        const indentKey = `${req.year}_${req.season}_${req.crop_code}`;
        const bspKey = `${req.year}_${req.season}_${req.crop_code}_${req.user_id}`;

        const indentData = indentMap.get(indentKey);
        const bspData = bsp1Map.get(bspKey);

        //  Safety: indent hi nahi hai
        if (!indentData) {
            return { status: "Pending", submit_date: "" };
        }

        //  No BSP1 entry
        if (!bspData) {
            return { status: "Pending", submit_date: "" };
        }

        //  Completed
        if (bspData.is_final_submit == 1) {
            return {
                status: "Completed",
                submit_date: bspData.updated_at || ""
            };
        }

        //  Working
        return {
            status: "Working",
            submit_date: bspData.updated_at || ""
        };
    };
    static bspTwoStatusReportCheckStatuscheck = (req, bsp2GroupedMap) => {

        const key = `${req.year}_${req.season}_${req.crop_code}_${req.user_id}`;
        const data = bsp2GroupedMap.get(key) || [];

        if (!data.length) {
            return { status: "Pending", submit_date: "" };
        }

        let status = "Pending";
        let submit_date = "";

        if (req.report == 2) {
            const working = data.some(d => d.is_freezed == 0);
            status = working ? "Working" : "Completed";
            submit_date = working ? "" : data[0].updated_at;
        }

        if (req.report == 3) {
            const working = data.some(d => d.is_inspected == false);
            status = working ? "Working" : "Completed";
            submit_date = working ? "" : data[0].updated_at;
        }
        return { status, submit_date };
    };
    static bspTwoStatusReportCheckStatuscheckOld = (req, bsp2GroupedMap) => {

        const key = `${req.year}_${req.season}_${req.crop_code}_${req.user_id}`;
        const data = bsp2GroupedMap.get(key) || [];

        //  No entry
        if (!data.length) {
            return { status: "Pending", submit_date: "" };
        }

        let status = "Working";
        let submit_date = "";

        if (req.report == 2) {
            const allCompleted = data.every(d => d.is_freezed == 1);
            if (allCompleted) {
                status = "Completed";
                submit_date = data[0].updated_at;
            }
        }

        if (req.report == 3) {
            const allCompleted = data.every(d => d.is_inspected == true);
            if (allCompleted) {
                status = "Completed";
                submit_date = data[0].updated_at;
            }
        }

        return { status, submit_date };
    };

    static testingLabStatusCheck = (req, stlMap) => {
        const key = `${req.year}_${req.season}_${req.crop_code}_${req.variety_code}_${req.user_id}`;
        const data = stlMap.get(key);

        if (!data) return { status: "Pending" };

        if (data.status === "success") {
            return { status: "Completed" };
        }

        return { status: "Working" };
    };

    static bspFourStatusCheck = (req, bsp4Map) => {
        const key = `${req.year}_${req.season}_${req.crop_code}_${req.variety_code}_${req.user_id}`;
        const data = bsp4Map.get(key);

        if (!data) return { status: "Pending" };

        if (data.is_final_submit == 1) {
            return { status: "Completed" };
        }
        if (data.save_as_draft == 1) {
            return { status: "Working" };
        }

        return { status: "Working" };
    };

    static bspFourStatusCheckOLd = (req, bsp4Map) => {
        const key = `${req.year}_${req.season}_${req.crop_code}_${req.variety_code}_${req.user_id}`;
        const data = bsp4Map.get(key);

        // No entry
        if (!data) return { status: "Pending" };

        // ⚠ Draft
        if (data.save_as_draft == 1 && data.is_final_submit != 1) {
            return { status: "Working" };
        }

        // ✅ Final submit
        if (data.is_final_submit == 1) {
            return { status: "Completed" };
        }

        return { status: "Working" };
    };
    // finish code Crop Status Report 

    static getIntakeVerificationStatus = async (req, res) => {
        let checkStatusData = await db.investHarvestingModel.findOne(
            {
                where: {
                    year: req.year,
                    season: req.season,
                    crop_code: req.crop_code,
                    variety_code: req.variety_code,
                    user_id: req.user_id
                },
                attributes: ['check_status', 'actual_harvest_date', 'variety_code', 'crop_code', 'user_id', 'year'],
                raw: true
            },

        );

        return checkStatusData
    }



    static getIntakeVerificationRegisterStatusReports = async (req, res) => {
        try {
            let rules = {
                "year": 'required',
                "season": 'required|string',
                "crop_code": 'required|string',
            };

            let validation = new Validator(req.body.search, rules);
            const isValidData = validation.passes();

            if (!isValidData) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) {
                        errorResponse[key] = error;
                    }
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse)
            }
            let breederId;
            let mCrop;
            let production_type;
            let cropGroup;
            if (req.body.loginedUserid.user_type === "OILSEEDADMIN") {
                cropGroup = { crop_code: { [Op.like]: 'A04%' } };
            }
            if (req.body.loginedUserid) {
                if (req.body.loginedUserid.user_type == 'ICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'A' + '%'
                        }

                    }
                }
                if (req.body.loginedUserid.user_type == 'HICAR') {
                    mCrop = {
                        crop_code: {
                            [Op.like]: 'H' + '%'
                        }
                    }
                }
                if (req.body.loginedUserid.user_type == 'BR') {
                    breederId = {
                        breeder_id: req.body.loginedUserid.id
                    }
                }
            }

            if (req.body.production_type) {
                if (req.body.production_type == "DELAY") {
                    production_type = { production_type: "DELAY" }
                }
                if (req.body.production_type == "NORMAL") {
                    production_type = { production_type: "NORMAL" }
                }
                if (req.body.production_type == "REALLOCATION") {
                    production_type = { production_type: "REALLOCATION" }
                }
            }

            let condition = {
                include: [
                    {
                        model: cropModel,
                        attributes: [],
                        where: {
                            ...breederId,
                            ...mCrop,
                            ...cropGroup
                        }
                    },
                    {
                        model: userModel,
                        attributes: [],
                        include: [
                            {
                                model: db.agencyDetailModel,
                                attributes: []
                            }
                        ]
                    },
                    // {
                    //   model: districtModel,
                    //   attributes: []
                    // },
                ],
                attributes: ['id',
                    // [sequelize.fn("DISTINCT",sequelize.col('bsp_proforma_2s.id')), 'id'],
                    [sequelize.col('bsp_proforma_2s.user_id'), 'user_id'],
                    [sequelize.col('bsp_proforma_2s.year'), 'year'],
                    [sequelize.col('bsp_proforma_2s.season'), 'season'],
                    [sequelize.col('bsp_proforma_2s.crop_code'), 'crop_code'],
                    [sequelize.col('bsp_proforma_2s.variety_code'), 'variety_code'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('bsp_proforma_2s.is_inspected'), 'is_inspected'],
                    // [sequelize.col('invest_harvesting.check_status'), 'check_status'],
                    // [sequelize.col('invest_harvesting.actual_harvest_date'), 'actual_harvest_date'],
                    [sequelize.col('user->agency_detail.agency_name'), 'agency_name'],
                    [sequelize.col('user.code'), 'bspc_code'],
                ],
                where: {
                    ...production_type,
                    ...cropGroup
                    // is_inspected: true
                },
                raw: true,
                order: [[sequelize.col('bsp_proforma_2s.user_id'), 'ASC']]
            }
            if (req.body) {
                if (req.body.search) {
                    if (req.body.search.year) {
                        condition.where.year = req.body.search.year
                        // condition.include[0].where.year = req.body.search.year
                    }
                    if (req.body.search.season) {
                        condition.where.season = req.body.search.season
                        // condition.include[0].where.season = req.body.search.season
                    }
                    if (req.body.search.crop_code) {
                        condition.where.crop_code = req.body.search.crop_code
                        // condition.include[0].where.crop_code = req.body.search.crop_code
                    }
                    if (req.body.search.variety_code) {
                        condition.where.variety_code = req.body.search.variety_code
                        // condition.include[0].where.variety_code = req.body.search.variety_code
                    }
                    if (req.body.search.variety_code_array && req.body.search.variety_code_array.length) {
                        condition.where.variety_code = {
                            [Op.in]: req.body.search.variety_code_array
                        }
                    }
                }
            }

            let data = await db.bspPerformaBspTwo.findAll(condition);
            // Function to remove groups where any record has `is_inspected: false`
            let filterData = (data) => {
                // Group the data by year, season, crop_code, and user_id
                const grouped = data.reduce((acc, item) => {
                    const key = `${item.year}-${item.season}-${item.crop_code}-${item.user_id}`;
                    if (!acc[key]) {
                        acc[key] = [];
                    }
                    acc[key].push(item);
                    return acc;
                }, {});

                // Filter out the groups where any record has `is_inspected: false`
                const validGroups = Object.values(grouped).filter(group => {
                    // If any record in this group has is_inspected === false, we exclude the group
                    return !group.some(item => item.is_inspected === false);
                });

                // Flatten the valid groups back into a single array
                return validGroups.flat();
            };
            // Example usage
            let filteredData = filterData(data);
            let checkStatusArray = []
            for (let [i, key] of filteredData.entries()) {
                let statusData = await this.getIntakeVerificationStatus({
                    year: key.year,
                    season: key.season,
                    crop_code: key.crop_code,
                    variety_code: key.variety_code,
                    user_id: key.user_id
                });
                let status;
                if (statusData && statusData.check_status == true) {
                    status = "true"
                } else if (statusData && statusData.check_status == false) {
                    status = "false"
                } else {
                    status = null
                }
                filteredData[i].check_status = status//statusData.check_status ? statusData.check_status : nill;
                filteredData[i].actual_harvest_date = statusData && statusData.actual_harvest_date ? statusData.actual_harvest_date : null
            }
            console.log('filteredData===========', filteredData);
            if (filteredData && filteredData.length) {
                function groupAndDetermineStatus(filteredData) {
                    // Group by year, season, crop, and user_id
                    const groupedData = filteredData.reduce((result, item) => {
                        const key = `${item.year}-${item.season}-${item.crop_code}-${item.user_id}`;
                        if (!result[key]) {
                            result[key] = {
                                year: item && item.year ? item.year : null,
                                season: item && item.season ? item.season : null,
                                crop_name: item && item.crop_name ? item.crop_name : null,
                                crop_code: item && item.crop_code ? item.crop_code : null,
                                user_id: item && item.user_id ? item.user_id : null,
                                name: item && item.agency_name ? item.agency_name : null,
                                code: item && item.bspc_code ? item.bspc_code : null,
                                submit_date: item && item.actual_harvest_date ? item.actual_harvest_date : null,
                                check_status: []
                            };
                        }
                        result[key].check_status.push(item.check_status);
                        return result;
                    }, {});

                    // Transform grouped data to include the status
                    return Object.values(groupedData).map(group => {
                        const { check_status } = group;
                        let status = '';
                        if (check_status.every(status => status === null || status === 'null' || status === '')) {
                            status = 'Pending';
                        } else if (check_status.every(status => status === "true" || status === "false")) {
                            status = 'Completed';
                        } else {
                            status = 'Working';
                        }
                        return {
                            ...group,
                            status: status
                        };
                    });
                }
                const groupedAndStatusData = groupAndDetermineStatus(filteredData);
                return response(res, status.DATA_AVAILABLE, 200, groupedAndStatusData);
            }
            else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, [])
            }
        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 501, [])
        }
    }



    static getBSPCWiseReportCropCodeData11 = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }
            // ================= VALIDATION =================
            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string',
                user_id: 'required|integer'
            };
            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                Object.keys(rules).forEach(key => {
                    const err = validation.errors.get(key);
                    if (err.length) errorResponse[key] = err;
                });
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }
            const { year, season, cropType, user_id } = searchData;

            const isAgriculture = cropType.toLowerCase() === 'agriculture';

            const convertQty = (qty) => {
                const value = Number(qty || 0);
                return isAgriculture ? Number((value / 100).toFixed(3)) : value;
            };

            const yearNumber = parseInt(year.split('-')[0]);
            // ================= CROP FILTER =================
            let cropLike = '%';
            if (cropType.toLowerCase() === 'horticulture') {
                cropLike = 'H%';
            } else if (cropType.toLowerCase() === 'agriculture') {
                cropLike = 'A%';
            }
            // ================= BSP DATA (CROP + USER) =================
            const bspData = await bspProforma1sModel.findAll({
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('crop_code')), 'crop_code']
                ],
                where: {
                    year: yearNumber,
                    season: season,
                    user_id: user_id,
                    crop_code: { [Op.like]: cropLike }
                },
                include: [
                    {
                        model: userModel,
                        attributes: ['id', 'name'],
                        required: true
                    }
                ],
                raw: true
            });
            if (!bspData.length) {
                return response(res, status.DATA_NOT_AVAILABLE, 200, {
                    crops_data: []
                });
            }
            const bspcName = bspData[0]['user.name'];
            const cropCodes = bspData.map(item => item.crop_code);
            // ================= BSP VARIETY DATA =================
            const bspVarietyData = await bspProforma1sModel.findAll({
                attributes: ['crop_code', 'variety_code'],
                where: {
                    year: yearNumber,
                    season: season,
                    user_id: user_id,
                    crop_code: { [Op.in]: cropCodes }
                },
                raw: true
            });
            // ================= GROUP VARIETIES PER CROP =================
            const cropVarietyMap = {};
            const allVarietyCodes = new Set();
            bspVarietyData.forEach(item => {
                if (!cropVarietyMap[item.crop_code]) {
                    cropVarietyMap[item.crop_code] = new Set();
                }
                cropVarietyMap[item.crop_code].add(item.variety_code);
                allVarietyCodes.add(item.variety_code);
            });

            // ================= UNIQUE VARIETY MASTER =================
            bspVarietyData.forEach(item => {
                if (!cropVarietyMap[item.crop_code]) {
                    cropVarietyMap[item.crop_code] = new Set();
                }
                // ✅ Set automatically removes duplicates
                cropVarietyMap[item.crop_code].add(item.variety_code);
                allVarietyCodes.add(item.variety_code);
            });
            // 🔹 Convert Set → Array
            const uniqueAllVarietyCodes = [...allVarietyCodes];


            // ================= VARIETY MASTER =================
            const varieties = await varietyModel.findAll({
                attributes: ['variety_code', 'variety_name'],
                where: {
                    variety_code: { [Op.in]: [...allVarietyCodes] }
                },
                raw: true
            });
            const varietyMap = {};
            varieties.forEach(v => {
                varietyMap[v.variety_code] = v.variety_name;
            });
            // ================= CROP MASTER =================
            const crops = await cropModel.findAll({
                attributes: ['crop_code', 'crop_name', 'crop_group'],
                where: {
                    crop_code: { [Op.in]: cropCodes },
                    is_active: 1
                },
                raw: true
            });
            // ================= BSP IDS PER CROP =================
            const cropBspIdMap = {};
            const bspIdsData = await bspProforma1sModel.findAll({
                attributes: ['id', 'crop_code'],
                where: {
                    year: yearNumber,
                    season: season,
                    user_id: user_id,
                    crop_code: { [Op.in]: cropCodes }
                },
                raw: true
            });
            bspIdsData.forEach(item => {
                if (!cropBspIdMap[item.crop_code]) {
                    cropBspIdMap[item.crop_code] = [];
                }
                cropBspIdMap[item.crop_code].push(item.id);
            });
            // ================= TARGET QUANTITY =================
            const targetQtyData = await bspProforma1BspcsModel.findAll({
                attributes: [
                    'bspc_proforma_1_id',
                    [sequelize.fn('SUM', sequelize.col('target_qunatity')), 'total_target_quantity']
                ],
                where: {
                    bspc_proforma_1_id: {
                        [Op.in]: bspIdsData.map(i => i.id)
                    }
                },
                group: ['bspc_proforma_1_id'],
                raw: true
            });
            // ================= PROCESSED QUANTITY (AVAILABILITY OF BREEDER SEED) =================
            const processedQtyData = await availibiltyOfBreederSeed.findAll({
                attributes: [
                    'crop_code',
                    [sequelize.fn('SUM', sequelize.col('allocate_qty')), 'total_processed_quantity']
                ],
                where: {
                    year: yearNumber,
                    season: season,
                    user_id: user_id,
                    crop_code: {
                        [Op.in]: cropCodes
                    },
                    ...(Array.isArray(uniqueAllVarietyCodes) && allVarietyCodes.length > 0
                        ? { variety_code: { [Op.in]: uniqueAllVarietyCodes } }
                        : {})
                },
                group: ['crop_code'],
                raw: true
            });
            const cropProcessedQtyMap = {};
            processedQtyData.forEach(item => {
                cropProcessedQtyMap[item.crop_code] =
                    parseFloat(item.total_processed_quantity) || 0;
            });
            // ================= Allocated QUANTITY =================
            const bspUsers = await bspProforma1sModel.findAll({
                attributes: ['user_id'],
                where: {
                    is_active: 1,
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.in]: cropCodes
                    }
                },
                raw: true
            });
            const productionCenterIds = [
                ...new Set(bspUsers.map(u => u.user_id))
            ];
            const allocatedResult = await allocationToIndentorLiftingSeed.findAll({
                attributes: [
                    'crop_code',

                    [sequelize.fn('SUM', sequelize.col('productionCenters.qty')), 'total_target_quantity']


                    // [
                    //   sequelize.fn(
                    //     'SUM',
                    //     sequelize.col('productionCenters.allocated_quantity')
                    //   )    ]
                ],

                where: {
                    is_active: 1,
                    is_variety_submitted: 1,
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.in]: cropCodes
                    },
                    ...(Array.isArray(uniqueAllVarietyCodes) && allVarietyCodes.length > 0
                        ? { variety_code: { [Op.in]: uniqueAllVarietyCodes } }
                        : {})
                },

                include: [
                    {
                        model: allocationToIndentorProductionCenterSeed,
                        as: 'productionCenters',
                        attributes: [],
                        required: true
                    }
                ],

                group: ['crop_code'],
                raw: true
            });
            const cropAllocatedQuantityMap = {};
            allocatedResult.forEach(item => {
                cropAllocatedQuantityMap[item.crop_code] =
                    Number(item.total_target_quantity) || 0;
            });
            // ================= Lifted QUANTITY =================
            const liftingQuantityData = await liftingSeedDetailsModel.findAll({
                attributes: [
                    'crop_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                '"lifting_seed_details"."bag_weight" * "lifting_seed_details"."no_of_bag"'
                            )
                        ),
                        'total_lifting_quantity'
                    ]
                ],

                // include: [
                //   {
                //     model: bspProforma1sModel,
                //     as: 'bsp',
                //     attributes: [],
                //     required: true,
                //     where: {
                //       is_active: 1,
                //       year: yearNumber,
                //       season,
                //       crop_code: {
                //         [Op.in]: cropCodes
                //       }
                //     }
                //   }
                // ],

                where: {
                    year: yearNumber,
                    season,
                    is_self: 0,
                    bag_weight: { [Op.ne]: null },
                    no_of_bag: { [Op.ne]: null },
                    crop_code: {
                        [Op.in]: cropCodes
                    },
                    ...(Array.isArray(uniqueAllVarietyCodes) && allVarietyCodes.length > 0
                        ? { variety_code: { [Op.in]: uniqueAllVarietyCodes } }
                        : {})
                },

                group: ['lifting_seed_details.crop_code'],
                order: [['crop_code', 'ASC']],
                raw: true
            });
            const cropLiftingQuantityMap = {};

            liftingQuantityData.forEach(item => {
                cropLiftingQuantityMap[item.crop_code] =
                    Number(item.total_lifting_quantity) || 0;
            });

            // ================= BSP ID → TARGET MAP =================
            const bspTargetMap = {};
            targetQtyData.forEach(item => {
                bspTargetMap[item.bspc_proforma_1_id] =
                    parseFloat(item.total_target_quantity) || 0;
            });

            // ================= CROP → TARGET MAP =================
            const cropTargetQtyMap = {};
            Object.keys(cropBspIdMap).forEach(cropCode => {
                cropTargetQtyMap[cropCode] = cropBspIdMap[cropCode]
                    .reduce((sum, bspId) => sum + (bspTargetMap[bspId] || 0), 0);
            });

            // ================= FINAL RESPONSE =================
            const cropsData = crops.map(crop => {
                const varietySet = cropVarietyMap[crop.crop_code] || new Set();

                const variety_detail = [...varietySet].map(code => ({
                    variety_code: code,
                    variety_name: varietyMap[code] || ''
                }));

                return {
                    crop_code: crop.crop_code,
                    crop_name: crop.crop_name,
                    crop_group: crop.crop_group || '',
                    bspc_name: bspcName,
                    total_target_quantity: cropTargetQtyMap[crop.crop_code] || 0,
                    total_entries: 0,
                    total_users: 0,
                    total_processed_quantity: cropProcessedQtyMap[crop.crop_code] || 0,
                    total_lifting_quantity: convertQty(cropLiftingQuantityMap[crop.crop_code] || 0),
                    total_allocated_quantity: cropAllocatedQuantityMap[crop.crop_code] || 0,
                    available_quantity: 0,
                    total_varieties: variety_detail.length,
                    variety_detail,
                    total_bsp_ids: (cropBspIdMap[crop.crop_code] || []).length,
                    bsp_ids: cropBspIdMap[crop.crop_code] || []
                };
            });

            return response(res, status.DATA_AVAILABLE, 200, {
                crops_data: cropsData
            });

        } catch (err) {
            console.error(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                error: err.message
            });
        }
    };

    static getBSPCWiseReportVarietyData11 = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            // ================= VALIDATION =================
            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string',
                user_id: 'required|integer'
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                Object.keys(rules).forEach(key => {
                    const err = validation.errors.get(key);
                    if (err.length) errorResponse[key] = err;
                });
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, cropType, user_id, crop_code } = searchData;
            const isAgriculture = cropType.toLowerCase() === 'agriculture';

            const convertQty = (qty) => {
                const value = Number(qty || 0);
                return isAgriculture ? Number((value / 100).toFixed(3)) : value;
            };
            const yearNumber = parseInt(year.split('-')[0]);

            // ================= CROP TYPE FILTER =================
            let cropLike = '%';
            if (cropType.toLowerCase() === 'horticulture') cropLike = 'H%';
            if (cropType.toLowerCase() === 'agriculture') cropLike = 'A%';

            // ================= BSP WHERE =================
            const bspWhere = {
                year: yearNumber,
                season,
                user_id,
                crop_code: { [Op.like]: cropLike }
            };

            if (crop_code) {
                bspWhere.crop_code = crop_code;
            }

            // ================= BSP DATA =================
            const bspData = await bspProforma1sModel.findAll({
                attributes: ['id', 'user_id', 'crop_code', 'variety_code'],
                where: bspWhere,
                raw: true
            });

            const varietyUniqueCodes = [
                ...new Set(
                    bspData
                        .map(item => item.variety_code)
                        .filter(Boolean)
                )
            ];

            if (!bspData.length) {
                return response(res, status.DATA_NOT_AVAILABLE, 200, {
                    varieties_data: []
                });
            }

            // ================= BASE ARRAYS (DEFINE ONCE) =================
            const bspIds = bspData.map(i => i.id);
            const cropCodes = [...new Set(bspData.map(i => i.crop_code))];
            const varietyCodes = [...new Set(bspData.map(i => i.variety_code))];

            // ================= TARGET QUANTITY =================
            const targetQtyData = await bspProforma1BspcsModel.findAll({
                attributes: [
                    'bspc_proforma_1_id',
                    [sequelize.fn('SUM', sequelize.col('target_qunatity')), 'total_target_quantity']
                ],
                where: {
                    bspc_proforma_1_id: { [Op.in]: bspIds }
                },
                group: ['bspc_proforma_1_id'],
                raw: true
            });

            const bspTargetMap = {};
            targetQtyData.forEach(i => {
                bspTargetMap[i.bspc_proforma_1_id] =
                    Number(i.total_target_quantity) || 0;
            });

            // ================= PROCESSED QUANTITY (VARIETY) =================
            const processedWhere = {
                year: yearNumber,
                season,
                user_id,
                variety_code: {
                    [Op.in]: varietyUniqueCodes
                }
            };

            if (crop_code) processedWhere.crop_code = crop_code;

            const processedQtyData = await availibiltyOfBreederSeed.findAll({
                attributes: [
                    'crop_code',
                    'variety_code',
                    [sequelize.fn('SUM', sequelize.col('allocate_qty')), 'total_processed_quantity']
                ],
                where: processedWhere,
                group: ['crop_code', 'variety_code'],
                raw: true
            });

            const varietyProcessedQtyMap = {};
            processedQtyData.forEach(i => {
                varietyProcessedQtyMap[`${i.crop_code}_${i.variety_code}`] =
                    Number(i.total_processed_quantity) || 0;
            });

            // ================= ALLOCATED QUANTITY (VARIETY) =================
            const allocatedResult = await allocationToIndentorLiftingSeed.findAll({
                attributes: [
                    'crop_code',
                    'variety_code',
                    [sequelize.fn('SUM', sequelize.col('productionCenters.qty')), 'total_allocated_quantity']
                ],
                where: {
                    is_active: 1,
                    is_variety_submitted: 1,
                    year: yearNumber,
                    season,
                    crop_code: crop_code ? crop_code : { [Op.in]: cropCodes },
                    variety_code: {
                        [Op.in]: varietyUniqueCodes
                    }
                },
                include: [
                    {
                        model: allocationToIndentorProductionCenterSeed,
                        as: 'productionCenters',
                        attributes: [],
                        required: true
                    }
                ],
                group: ['crop_code', 'variety_code'],
                raw: true
            });

            const varietyAllocatedQuantityMap = {};
            allocatedResult.forEach(i => {
                varietyAllocatedQuantityMap[`${i.crop_code}_${i.variety_code}`] =
                    Number(i.total_allocated_quantity) || 0;
            });

            // ================= LIFTING QUANTITY =================
            const liftingWhere = {
                year: yearNumber,
                season,
                is_self: 0,
                bag_weight: { [Op.ne]: null },
                no_of_bag: { [Op.ne]: null },
                crop_code: crop_code ? crop_code : { [Op.in]: cropCodes },
                variety_code: {
                    [Op.in]: varietyUniqueCodes
                }
            };

            const liftingQuantityData = await liftingSeedDetailsModel.findAll({
                attributes: [
                    'crop_code',
                    'variety_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                '"lifting_seed_details"."bag_weight" * "lifting_seed_details"."no_of_bag"'
                            )
                        ),
                        'total_lifting_quantity'
                    ]
                ],
                where: liftingWhere,
                group: ['crop_code', 'variety_code'],
                raw: true
            });

            const varietyLiftingQtyMap = {};
            liftingQuantityData.forEach(i => {
                varietyLiftingQtyMap[`${i.crop_code}_${i.variety_code}`] =
                    Number(i.total_lifting_quantity) || 0;
            });

            // ================= VARIETY MASTER =================
            const varieties = await varietyModel.findAll({
                attributes: ['variety_code', 'variety_name'],
                where: {
                    variety_code: { [Op.in]: varietyCodes },
                    is_active: 1
                },
                raw: true
            });

            const varietyMap = {};
            varieties.forEach(v => {
                varietyMap[v.variety_code] = v.variety_name;
            });

            // ================= CROP MASTER =================
            const crops = await cropModel.findAll({
                attributes: ['crop_code', 'crop_name', 'crop_group'],
                where: {
                    crop_code: { [Op.in]: cropCodes },
                    is_active: 1
                },
                raw: true
            });

            const cropMap = {};
            crops.forEach(c => {
                cropMap[c.crop_code] = c;
            });

            // ================= FINAL RESPONSE =================
            const uniqueMap = {};

            bspData.forEach(item => {
                const key = `${item.id}_${item.variety_code}`;
                if (!uniqueMap[key]) {
                    uniqueMap[key] = {
                        bsp_proforma_1_id: item.id,
                        user_id: item.user_id,

                        crop_code: item.crop_code,
                        crop_name: cropMap[item.crop_code]?.crop_name || '',
                        crop_group: cropMap[item.crop_code]?.crop_group || '',

                        variety_code: item.variety_code,
                        variety_name: varietyMap[item.variety_code] || '',

                        total_target_quantity: bspTargetMap[item.id] || 0,
                        total_processed_quantity:
                            varietyProcessedQtyMap[`${item.crop_code}_${item.variety_code}`] || 0,
                        total_allocated_quantity:
                            varietyAllocatedQuantityMap[`${item.crop_code}_${item.variety_code}`] || 0,
                        total_lifting_quantity:
                            convertQty(varietyLiftingQtyMap[`${item.crop_code}_${item.variety_code}`] || 0)
                    };
                }
            });

            return response(res, status.DATA_AVAILABLE, 200, {
                varieties_data: Object.values(uniqueMap)
            });

        } catch (err) {
            console.error(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                error: err.message
            });
        }
    };


    static getCropWiseReportCompleteData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            // ================= NORMALIZE =================
            if (!searchData.cropType && searchData.crop_type) {
                searchData.cropType = searchData.crop_type;
            }

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            // ================= VALIDATION =================
            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string'
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                Object.keys(rules).forEach(key => {
                    const err = validation.errors.get(key);
                    if (err.length) errorResponse[key] = err;
                });
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, cropType } = searchData;
            const yearNumber = parseInt(year.split('-')[0]);

            const isAgriculture = cropType.toLowerCase() === 'agriculture';

            const convertQty = (qty) => {
                const value = Number(qty || 0);
                return isAgriculture ? Number((value / 100).toFixed(3)) : value;
            };

            // ================= CROP TYPE FILTER =================
            let cropFilter = {};
            if (cropType.toLowerCase() === 'agriculture') {
                cropFilter.crop_code = { [Op.like]: 'A%' };
            } else if (cropType.toLowerCase() === 'horticulture') {
                cropFilter.crop_code = { [Op.like]: 'H%' };
            } else {
                cropFilter.crop_code = {
                    [Op.like]: `${cropType.charAt(0).toUpperCase()}%`
                };
            }

            // ================= LOGGED-IN USER FILTER =================
            if (req.body.loginedUserid?.crop_group_code) {
                cropFilter.crop_code = {
                    [Op.like]: `${req.body.loginedUserid.crop_group_code}%`
                };
            }

            // ================= Get Crop Group, Crop , Variety (Count) + Target Quantity =================
            const groupData = await indentOfBreederseedModel.findAll({
                attributes: [
                    [sequelize.col('m_crop->m_crop_group.group_name'), 'group_name'],
                    [sequelize.col('m_crop->m_crop_group.group_code'), 'group_code'],
                    [sequelize.fn('SUM', sequelize.col('indent_of_breederseeds.indent_quantity')), 'total_indent_quantity'],
                    // COUNT(DISTINCT crop_code)
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn(
                                'DISTINCT',
                                sequelize.col('indent_of_breederseeds.crop_code')
                            )
                        ),
                        'total_crop_count'
                    ],

                    // COUNT(DISTINCT variety_code)
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn(
                                'DISTINCT',
                                sequelize.col('indent_of_breederseeds.variety_code')
                            )
                        ),
                        'total_variety_count'
                    ],
                    // ARRAY_AGG(DISTINCT crop_code)
                    [
                        sequelize.fn(
                            'ARRAY_AGG',
                            sequelize.fn(
                                'DISTINCT',
                                sequelize.col('indent_of_breederseeds.crop_code')
                            )
                        ),
                        'crop_codes'
                    ],

                    // ARRAY_AGG(DISTINCT variety_code)
                    [
                        sequelize.fn(
                            'ARRAY_AGG',
                            sequelize.fn(
                                'DISTINCT',
                                sequelize.col('indent_of_breederseeds.variety_code')
                            )
                        ),
                        'variety_codes'
                    ]
                ],

                include: [
                    {
                        model: cropModel, attributes: [], required: false,
                        include: [{ model: cropGroupModel, attributes: [], required: false }]
                    },
                    { model: varietyModel, required: true, attributes: [] },
                ],

                where: {
                    year: yearNumber,
                    season,
                    ...cropFilter,
                },

                group: [
                    'm_crop->m_crop_group.group_name',
                    'm_crop->m_crop_group.group_code'
                ],

                raw: true
            });

            // ================= Get Crop Group, Crop , Variety (Count) + Target Quantity =================
            const targetQuantity = await bspProforma1sModel.findAll({
                attributes: [
                    [sequelize.col('m_crop->m_crop_group.group_name'), 'group_name'],
                    [sequelize.col('m_crop->m_crop_group.group_code'), 'group_code'],
                    [sequelize.fn('COUNT', sequelize.literal('DISTINCT "bsp_proforma_1s"."crop_code"')), 'total_crop_count'],
                    [sequelize.fn('COUNT', sequelize.literal('DISTINCT "bsp_proforma_1s"."variety_code"')), 'total_variety_count'],
                    [sequelize.fn('SUM', sequelize.col('bsp_proforma_1_bspcs.target_qunatity')), 'total_target_quantity'],
                    [
                        sequelize.fn(
                            'ARRAY_AGG',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.crop_code'))
                        ),
                        'crop_codes'
                    ],
                    [
                        sequelize.fn(
                            'ARRAY_AGG',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.variety_code'))
                        ),
                        'variety_codes'
                    ]
                ],
                include: [
                    {
                        model: bspProforma1BspcsModel,
                        attributes: [],
                        required: false
                    },
                    {
                        model: cropModel,
                        attributes: [],
                        required: false,
                        include: [
                            {
                                model: cropGroupModel,
                                attributes: [],
                                required: false
                            }
                        ]
                    }
                ],
                where: {
                    year: yearNumber,
                    season,
                    ...cropFilter,
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'
                            AND b.season = '${season}'
                            AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                            AND b.indent_quantity > 0
                        )`)
                    }
                },
                group: ['m_crop->m_crop_group.group_name', 'm_crop->m_crop_group.group_code'],
                raw: true
            });

            const targetQtyMap = {};
            targetQuantity.forEach(item => {
                const key = item.group_code;
                targetQtyMap[key] = (targetQtyMap[key] || 0) + (Number(item.total_target_quantity) || 0);
            });

            // ================= FINAL Distinct Varieties =================
            const distinctVarieties = await indentOfBreederseedModel.findAll({
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('variety_code')), 'variety_code']
                ],
                where: {
                    year: yearNumber,
                    season,
                    ...cropFilter,
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'
                            AND b.season = '${season}'
                            AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                            AND b.indent_quantity > 0
                        )`)
                    }
                },
                raw: true
            });

            const varietyCodes = distinctVarieties.map(v => v.variety_code);
            const processedQtyData = await availibiltyOfBreederSeed.findAll({
                attributes: [
                    [sequelize.col('m_crop->m_crop_group.group_code'), 'group_code'],
                    [sequelize.col('m_crop->m_crop_group.group_name'), 'group_name'],
                    [
                        sequelize.fn('SUM', sequelize.col('availability_of_breeder_seed.allocate_qty')),
                        'total_produce_quantity'
                    ]
                ],
                include: [
                    {
                        model: cropModel,
                        attributes: [],
                        required: false,
                        include: [
                            {
                                model: cropGroupModel,
                                attributes: [],
                                required: false
                            }
                        ]
                    }
                ],
                where: {
                    year: yearNumber,
                    season,
                    ...cropFilter,
                    // variety_code: { [Op.in]: varietyCodes }
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                                    SELECT variety_code
                                    FROM "indent_of_breederseeds" b
                                    WHERE b.year = '${yearNumber}'
                                    AND b.season = '${season}'
                                    AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                                    AND b.indent_quantity > 0
                                )`)
                    },

                },
                group: ['m_crop->m_crop_group.group_name', 'm_crop->m_crop_group.group_code'],
                raw: true
            });

            const producedQtyMap = {};
            processedQtyData.forEach(item => {
                producedQtyMap[item.group_code] = Number(item.total_produce_quantity);
            });

            const liftingGroupQtyData = await liftingSeedDetailsModel.findAll({
                attributes: [
                    [sequelize.col('m_crop->m_crop_group.group_code'), 'group_code'],
                    [sequelize.col('m_crop->m_crop_group.group_name'), 'group_name'],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal('"lifting_seed_details"."bag_weight" * "lifting_seed_details"."no_of_bag"')
                        ),
                        'total_lifted_quantity'
                    ]
                ],
                include: [
                    {
                        model: cropModel,
                        attributes: [],
                        required: false,
                        include: [
                            {
                                model: cropGroupModel,
                                attributes: [],
                                required: false
                            }
                        ]
                    }
                ],
                where: {
                    year: yearNumber,
                    season,
                    ...cropFilter,
                    // variety_code: { [Op.in]: varietyCodes }
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                                    SELECT variety_code
                                    FROM "indent_of_breederseeds" b
                                    WHERE b.year = '${yearNumber}'
                                    AND b.season = '${season}'
                                    AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                                    AND b.indent_quantity > 0
                                )`)
                    }
                },
                group: ['m_crop->m_crop_group.group_code', 'm_crop->m_crop_group.group_name'],
                raw: true
            });

            const LiftedQtyMap = {};
            liftingGroupQtyData.forEach(item => {
                LiftedQtyMap[item.group_code] = Number(item.total_lifted_quantity);
            });
            const allocatedQtyData = await allocationToIndentorLiftingSeed.findAll({
                attributes: [
                    [sequelize.col('m_crop->m_crop_group.group_code'), 'group_code'],
                    [sequelize.col('m_crop->m_crop_group.group_name'), 'group_name'],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.col('allocation_to_indentor_for_lifting_seed_production_cnter.qty')
                        ),
                        'total_allocated_quantity'
                    ],
                    [
                        sequelize.col('allocation_to_indentor_for_lifting_seeds.id'),
                        'allocation_to_indentor_for_lifting_seeds_id'
                    ]
                ],
                include: [
                    {
                        model: cropModel,
                        attributes: [],
                        required: false,
                        include: [
                            {
                                model: cropGroupModel,
                                attributes: [],
                                required: false
                            }
                        ]
                    },
                    {
                        model: allocationToIndentorProductionCenterSeed,
                        attributes: [],
                        required: false
                    }
                ],
                where: {
                    year: yearNumber,
                    is_variety_submitted: 1,
                    is_active: 1,
                    season,
                    ...cropFilter,
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                                    SELECT variety_code
                                    FROM "indent_of_breederseeds" b
                                    WHERE b.year = '${yearNumber}'
                                    AND b.season = '${season}'
                                    AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                                    AND b.indent_quantity > 0
                                )`)
                    }
                },
                group: [
                    'm_crop->m_crop_group.group_code',
                    'm_crop->m_crop_group.group_name',
                    'allocation_to_indentor_for_lifting_seeds.id'
                ],
                raw: true
            });

            const allocatedQtyMap = {};
            allocatedQtyData.forEach(item => {
                const key = item.group_code;
                allocatedQtyMap[key] = (allocatedQtyMap[key] || 0) + (Number(item.total_allocated_quantity) || 0);
            });

            const complete_crop_group = groupData.length;
            const complete_crop = groupData.reduce(
                (sum, item) => sum + Number(item.total_crop_count || 0),
                0
            );
            const complete_variety = varietyCodes.length;

            const finalGroupData = groupData.map(item => ({
                ...item,
                crop_codes: item.crop_codes || [],
                variety_codes: item.variety_codes || [],
                complete_crop_group: complete_crop_group,
                complete_crop: complete_crop,
                complete_variety: complete_variety,
                total_target_quantity: targetQtyMap[item.group_code] || 0,
                total_produced_quantity: producedQtyMap[item.group_code] || 0,
                total_lifting_quantity: convertQty(LiftedQtyMap[item.group_code] || 0),
                total_allocated_quantity: allocatedQtyMap[item.group_code] || 0
            }));

            // Step 3: Wrap in EncryptedResponse
            return response(res, status.DATA_AVAILABLE, 200, {
                data: finalGroupData
            });

        } catch (err) {
            console.error(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                error: err.message
            });
        }
    };

    static getIndenterWiseReportCompleteData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string'
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                const errorResponse = {};
                for (const key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) errorResponse[key] = error;
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, cropType } = searchData;

            const cropTypeLower = cropType.toLowerCase();
            if (!['agriculture', 'horticulture'].includes(cropTypeLower)) {
                return response(res, status.BAD_REQUEST, 400, {
                    cropType: ['cropType must be either Agriculture or Horticulture']
                });
            }

            const yearNumber = parseInt(year.split('-')[0]);
            const isHorticulture = cropTypeLower === 'horticulture';
            const unitLabel = isHorticulture ? 'kilogram' : 'quintal';
            const crop_type = cropTypeLower === 'agriculture' ? 'A%' : 'H%'; // new change

            const baseWhere = {
                year: yearNumber,
                season: season,
                crop_code: {
                    [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                }
            };

            // =====================================================
            // QUERY 1: DISTINCT INDENTERS (STATES / USERS)
            // =====================================================
            const indenters = await db.indentOfBreederseedModel.findAll({
                attributes: [
                    'user_id',
                    [sequelize.col('user.name'), 'user_name']
                ],
                include: [
                    {
                        model: db.userModel,
                        user_type: 'IN',
                        attributes: [],
                        required: true
                    }
                ],
                where: baseWhere,
                group: ['user_id', 'user.id'],
                order: [[sequelize.col('user.name'), 'ASC']],
                raw: true
            });

            // =====================================================
            // QUERY 2: NO. OF CROPS
            // =====================================================
            const crops = await db.indentOfBreederseedModel.findAll({
                attributes: [
                    'user_id',
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn('DISTINCT', sequelize.col('crop_code'))
                        ),
                        'total_crops'
                    ]
                ],
                include: [
                    {
                        model: db.userModel,
                        user_type: 'IN',
                        attributes: [],
                        required: true
                    }
                ],
                where: baseWhere,
                group: ['user_id'],
                raw: true
            });

            // =====================================================
            // QUERY 3: NO. OF VARIETIES
            // =====================================================
            const varieties = await db.indentOfBreederseedModel.findAll({
                attributes: [
                    'user_id',
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn('DISTINCT', sequelize.col('variety_code'))
                        ),
                        'total_varieties'
                    ]
                ],
                include: [
                    {
                        model: db.userModel,
                        user_type: 'IN',
                        attributes: [],
                        required: true
                    }
                ],
                where: baseWhere,
                group: ['user_id'],
                raw: true
            });

            // =====================================================
            // QUERY 4: TOTAL INDENT QTY
            // =====================================================
            const indentQty = await db.indentOfBreederseedModel.findAll({
                attributes: [
                    'indent_of_breederseeds.user_id', // new change
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(`
                            indent_quantity
                        `)
                        ),
                        'total_indent_quantity'
                    ]
                ],
                include: [
                    {
                        model: db.userModel,
                        user_type: 'IN',
                        attributes: [],
                        required: true
                    },
                    { model: varietyModel, required: true, attributes: [] },
                    { model: cropModel, required: true, attributes: [] }
                ],
                where: baseWhere,
                group: ['indent_of_breederseeds.user_id'], // new change
                raw: true
            });

            // =====================================================
            // QUERY 5: ALLOCATED QTY
            // qty unit is decided by payload cropType
            // =====================================================
            const allocatedQty = await db.allocationToIndentorLiftingSeed.findAll({
                where: {
                    year: yearNumber,
                    season: season,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    },
                    is_active: 1, // new change
                    is_variety_submitted: 1, // new change
                    variety_code: { // new change
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'and 
                            b.season = '${season}'
                            ${crop_type ? `AND b.crop_code LIKE '${crop_type}%'` : ''}
                            AND b.indent_quantity > 0
                        )`)
                    } // new change
                },
                include: [
                    {
                        model: db.allocationToIndentorProductionCenterSeed,
                        attributes: [],
                        required: true,
                        include: [
                            {
                                model: db.userModel,
                                user_type: 'IN',
                                attributes: [],
                                required: true
                            }
                        ],
                    }
                ],
                attributes: [
                    'allocation_to_indentor_for_lifting_seed_production_cnter.indent_of_breeder_id',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.col(
                                'allocation_to_indentor_for_lifting_seed_production_cnter.qty'
                            )
                        ),
                        'total_allocated_quantity'
                    ]
                ],
                group: ['allocation_to_indentor_for_lifting_seed_production_cnter.indent_of_breeder_id'],
                raw: true
            });

            // =====================================================
            // QUERY 6: LIFTED QTY (BAG_WEIGHT ALWAYS KG)
            // =====================================================
            const liftedQty = await db.liftingSeedDetailsModel.findAll({
                attributes: [
                    'indentor_id',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(`no_of_bag * bag_weight`)
                        ),
                        'total_lifting_quantity'
                    ]
                ],
                include: [
                    {
                        model: db.userModel,
                        as: 'usersModelIndenter',
                        user_type: 'IN',
                        attributes: [],
                        required: true
                    }
                ],
                where: {
                    year: yearNumber,
                    season: season,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    },
                    variety_code: { // new change
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'and 
                            b.season = '${season}'
                            ${crop_type ? `AND b.crop_code LIKE '${crop_type}%'` : ''}
                            AND b.indent_quantity > 0
                        )`)
                    } // new change
                },
                group: ['indentor_id'],
                raw: true
            });

            // =====================================================
            // MAP HELPERS
            // =====================================================
            const mapByKey = (arr, key) =>
                Object.fromEntries(arr.map(i => [i[key], i]));

            const cropMap = mapByKey(crops, 'user_id');
            const varietyMap = mapByKey(varieties, 'user_id');
            const indentMap = mapByKey(indentQty, 'user_id');
            const allocMap = mapByKey(allocatedQty, 'indent_of_breeder_id');
            const liftMap = mapByKey(liftedQty, 'indentor_id');

            // =====================================================
            // FINAL MERGE + UNIT CONVERSION
            // =====================================================
            const indenter_wise_report_complete_data = indenters.map(row => {
                let indent = Number(indentMap[row.user_id]?.total_indent_quantity || 0);
                let allocated = Number(allocMap[row.user_id]?.total_allocated_quantity || 0);
                let liftedKg = Number(liftMap[row.user_id]?.total_lifting_quantity || 0);

                // Convert units
                let lifted = isHorticulture ? liftedKg : liftedKg / 100;

                const rawLiftedPercentage =
                    allocated > 0 ? (lifted / allocated) * 100 : 0;
                const liftedPercentage = Math.min(rawLiftedPercentage, 100);

                return {
                    user_id: row.user_id,
                    user_name: row.user_name,
                    total_crops: Number(cropMap[row.user_id]?.total_crops || 0),
                    total_varieties: Number(varietyMap[row.user_id]?.total_varieties || 0),
                    total_indent_quantity: Number(indent.toFixed(2)),
                    total_allocated_quantity: Number(allocated.toFixed(2)),
                    total_lifting_quantity: Number(lifted.toFixed(2)),
                    lifted_percentage: Number(liftedPercentage.toFixed(3)),
                    unit: unitLabel
                };
            });

            // =====================================================
            // GRAND TOTALS
            // =====================================================
            const totals = indenter_wise_report_complete_data.reduce(
                (acc, row) => {
                    acc.total_indent_quantity += row.total_indent_quantity;
                    acc.total_allocated_quantity += row.total_allocated_quantity;
                    acc.total_lifting_quantity += row.total_lifting_quantity;
                    acc.total_raw_records += row.total_varieties;
                    return acc;
                },
                {
                    total_indent_quantity: 0,
                    total_allocated_quantity: 0,
                    total_lifting_quantity: 0,
                    total_raw_records: 0
                }
            );

            return response(res, status.DATA_AVAILABLE, 200, {
                total_distinct_users: indenter_wise_report_complete_data.length,
                total_indent_quantity: Number(totals.total_indent_quantity.toFixed(2)),
                total_allocated_quantity: Number(totals.total_allocated_quantity.toFixed(2)),
                total_lifting_quantity: Number(totals.total_lifting_quantity.toFixed(2)),
                total_raw_records: totals.total_raw_records,
                indenter_wise_report_complete_data,
                applied_filters: searchData
            });

        } catch (error) {
            console.error(error);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message,
                indenter_wise_report_complete_data: [],
                total_distinct_users: 0,
                total_raw_records: 0,
                total_indent_quantity: 0,
                total_allocated_quantity: 0,
                total_lifting_quantity: 0
            });
        }
    };

    static getStateWiseCropData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string',
                user_id: 'required|integer'
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                const errorResponse = {};
                for (const key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) errorResponse[key] = error;
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, cropType, user_id, user_name } = searchData;

            const cropTypeLower = cropType.toLowerCase();
            if (!['agriculture', 'horticulture'].includes(cropTypeLower)) {
                return response(res, status.BAD_REQUEST, 400, {
                    cropType: ['cropType must be either Agriculture or Horticulture']
                });
            }

            const yearNumber = parseInt(year.split('-')[0]);
            const isHorticulture = cropTypeLower === 'horticulture';
            const unit = isHorticulture ? 'kilogram' : 'quintal';
            const crop_type = cropTypeLower === 'agriculture' ? 'A%' : 'H%'; // new change

            const baseWhere = {
                user_id,
                year: yearNumber,
                season,
                crop_code: {
                    [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                }
            };

            // =====================================================
            // Q1: CROP + VARIETY COUNT + INDENT QTY (UNIT SAFE)
            // =====================================================
            const cropRows = await db.indentOfBreederseedModel.findAll({
                where: baseWhere,
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        required: true
                    },
                    {
                        model: db.userModel,
                        user_type: 'IN',
                        attributes: [],
                        required: true
                    },
                    { model: varietyModel, required: true, attributes: [] }, // new change
                    { model: cropModel, required: true, attributes: [] } // new change
                ],
                attributes: [
                    'crop_code',
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn('DISTINCT', sequelize.col('indent_of_breederseeds.variety_code'))
                        ),
                        'no_of_varieties'
                    ],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(`
                            indent_quantity
                        `)
                        ),
                        'indent_qty'
                    ]
                ],
                group: ['indent_of_breederseeds.crop_code', 'm_crop.crop_name'],
                order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
                raw: true
            });

            if (!cropRows.length) {
                return response(res, status.DATA_AVAILABLE, 200, {
                    total_records: 0,
                    crop_wise_data: [],
                    applied_filters: searchData
                });
            }

            // =====================================================
            // Q2: ALLOCATED QTY (CROP-WISE)
            // Allocation joined via indent_of_breederseeds
            // Unit decided later by payload cropType
            // =====================================================
            const allocatedRows = await db.allocationToIndentorLiftingSeed.findAll({
                where: {
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    },
                    is_active: 1, // new change
                    is_variety_submitted: 1, // new change
                    variety_code: { // new change
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'and 
                            b.season = '${season}'
                            ${crop_type ? `AND b.crop_code LIKE '${crop_type}%'` : ''}
                            AND b.indent_quantity > 0
                        )`)
                    } // new change
                },
                include: [
                    {
                        model: db.allocationToIndentorProductionCenterSeed,
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                user_type: 'IN',
                                attributes: [],
                                required: true
                            }
                        ],
                        where: {
                            indent_of_breeder_id: user_id
                        },
                        required: true
                    }
                ],
                attributes: [
                    'crop_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.col(
                                'allocation_to_indentor_for_lifting_seed_production_cnter.qty'
                            )
                        ),
                        'allocated_quantity'
                    ]
                ],
                group: ['allocation_to_indentor_for_lifting_seeds.crop_code'],
                raw: true
            });

            // =====================================================
            // Q3: LIFTED QTY (CROP-WISE, ALWAYS KG)
            // =====================================================
            const liftingRows = await db.liftingSeedDetailsModel.findAll({
                where: {
                    indentor_id: user_id,
                    season: season,
                    year: yearNumber,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    },
                    variety_code: { // new change
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'and 
                            b.season = '${season}'
                            ${crop_type ? `AND b.crop_code LIKE '${crop_type}%'` : ''}
                            AND b.indent_quantity > 0
                        )`)
                    } // new change
                },
                include: [
                    {
                        model: db.userModel,
                        as: 'usersModelIndenter',
                        user_type: 'IN',
                        attributes: [],
                        required: true
                    }
                ],
                attributes: [
                    'crop_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(`no_of_bag * bag_weight`)
                        ),
                        'lifted_qty_kg'
                    ]
                ],
                group: ['crop_code'],
                raw: true
            });

            const allocMap = Object.fromEntries(
                allocatedRows.map(r => [r.crop_code, r])
            );
            const liftMap = Object.fromEntries(
                liftingRows.map(r => [r.crop_code, r])
            );

            // =====================================================
            // FINAL MERGE + UNIT CONVERSION
            // =====================================================
            const crop_wise_data = cropRows.map(row => {
                let indent = Number(row.indent_qty || 0);
                let allocated = Number(allocMap[row.crop_code]?.allocated_quantity || 0);
                let liftedKg = Number(liftMap[row.crop_code]?.lifted_qty_kg || 0);
                let lifted = isHorticulture ? liftedKg : liftedKg / 100;

                const rawLiftedPercentage =
                    allocated > 0 ? (lifted / allocated) * 100 : 0;
                const liftedPercentage = Math.min(rawLiftedPercentage, 100);

                return {
                    user_id: user_id,
                    user_name: user_name,
                    crop_code: row.crop_code,
                    crop_name: row.crop_name,
                    no_of_varieties: Number(row.no_of_varieties),
                    indent_quantity: Number(indent.toFixed(2)),
                    allocated_quantity: Number(allocated.toFixed(2)),
                    lifted_quantity: Number(lifted.toFixed(2)),
                    lifted_percentage: Number(liftedPercentage.toFixed(3)),
                    unit
                };
            });

            // =====================================================
            // TOTALS
            // =====================================================
            const totals = crop_wise_data.reduce(
                (acc, r) => {
                    acc.no_of_varieties += r.no_of_varieties;
                    acc.indent_quantity += r.indent_quantity;
                    acc.allocated_quantity += r.allocated_quantity;
                    acc.lifted_quantity += r.lifted_quantity;
                    return acc;
                },
                {
                    no_of_varieties: 0,
                    indent_quantity: 0,
                    allocated_quantity: 0,
                    lifted_quantity: 0
                }
            );

            return response(res, status.DATA_AVAILABLE, 200, {
                user_name: user_name || null,
                total_records: crop_wise_data.length,
                totals: {
                    no_of_varieties: totals.no_of_varieties,
                    indent_quantity: Number(totals.indent_quantity.toFixed(2)),
                    allocated_quantity: Number(totals.allocated_quantity.toFixed(2)),
                    lifted_quantity: Number(totals.lifted_quantity.toFixed(2)),
                    unit
                },
                crop_wise_data,
                applied_filters: searchData
            });

        } catch (error) {
            console.error(error);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message,
                crop_wise_data: []
            });
        }
    };

    static getSpaWiseCropData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string',
                state_id: 'required|integer'
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                const errorResponse = {};
                for (const key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) errorResponse[key] = error;
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, cropType, state_id } = searchData;

            const cropTypeLower = cropType.toLowerCase();
            if (!['agriculture', 'horticulture'].includes(cropTypeLower)) {
                return response(res, status.BAD_REQUEST, 400, {
                    cropType: ['cropType must be either Agriculture or Horticulture']
                });
            }

            const yearNumber = parseInt(year.split('-')[0]);
            const isHorticulture = cropTypeLower === 'horticulture';
            const unit = isHorticulture ? 'kilogram' : 'quintal';
            const crop_type = cropTypeLower === 'agriculture' ? 'A%' : 'H%'; // new change

            // =====================================================
            // Q1: AUTHORITATIVE SPA LIST (STATE + YEAR + SEASON)
            // =====================================================
            const spaList = await db.indentOfBreederseedModel.findAll({
                where: {
                    user_id: state_id,
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    }
                },
                include: [
                    {
                        model: db.agencyDetailModel,
                        required: true,
                        attributes: [],
                        include: [
                            {
                                model: db.indenterSPAModel,
                                required: true,
                                where: {
                                    year: yearNumber,
                                    season,
                                    crop_code: {
                                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                                    }
                                },
                                attributes: [],
                                include: [
                                    {
                                        model: db.userModel,
                                        attributes: [],
                                        required: true,
                                        where: {
                                            user_type: 'SPA'
                                        }
                                    }
                                ]
                            }
                        ]
                    }
                ],
                attributes: [
                    [sequelize.col('agency_details.indent_of_spas.spa_code'), 'spa_code'],
                    [sequelize.col('agency_details.indent_of_spas.user.name'), 'spa_name'],
                    [sequelize.col('agency_details.indent_of_spas.state_code'), 'state_code']
                ],
                group: [

                    'agency_details.indent_of_spas.state_code',
                    'agency_details.indent_of_spas.spa_code',
                    'agency_details.indent_of_spas.user.name'
                ],
                order: [[sequelize.col('agency_details.indent_of_spas.user.name'), 'ASC']],
                raw: true
            });

            if (!spaList.length) {
                return response(res, status.DATA_AVAILABLE, 200, {
                    total_distinct_spas: 0,
                    spa_wise_crop_data: [],
                    applied_filters: searchData
                });
            }

            const spaCodes = spaList.map(s => s.spa_code);
            const stateCodes = spaList.map(s => s.state_code);

            // =====================================================
            // Q2: CROPS + VARIETY COUNT (SPA-WISE)
            // =====================================================
            const cropRows = await db.indenterSPAModel.findAll({
                where: {
                    spa_code: spaCodes,
                    state_code: stateCodes,
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    }
                },
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        required: true
                    }
                ],
                attributes: [
                    'spa_code', 'state_code',
                    [
                        sequelize.fn(
                            'STRING_AGG',
                            sequelize.fn(
                                'DISTINCT',
                                sequelize.fn(
                                    'CONCAT',
                                    sequelize.col('m_crop.crop_name'),
                                    ' (',
                                    sequelize.col('m_crop.botanic_name'),
                                    ')'
                                )
                            ),
                            ', '
                        ),
                        'crop_names'
                    ],
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn('DISTINCT', sequelize.col('variety_code'))
                        ),
                        'no_of_varieties'
                    ]
                ],
                group: ['indent_of_spas.state_code', 'indent_of_spas.spa_code'],
                raw: true
            });

            // =====================================================
            // Q3: INDENT QTY (SPA-WISE, UNIT SAFE)
            // =====================================================
            const indentRows = await db.indenterSPAModel.findAll({
                where: {
                    spa_code: spaCodes,
                    state_code: stateCodes,
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    }
                },
                attributes: [
                    'state_code',
                    'spa_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(`
                            indent_quantity
                        `)
                        ),
                        'indent_qty'
                    ]
                ],
                include: [
                    { model: varietyModel, required: true, attributes: [] }, // new change
                    { model: cropModel, required: true, attributes: [] } // new change
                ],
                group: ['state_code', 'spa_code'],
                raw: true
            });

            // =====================================================
            // Q4: ALLOCATED QTY (SPA-WISE)
            // =====================================================
            const allocatedRows = await db.allocationToSPASeed.findAll({
                where: {
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    },
                    is_active: 1, // new change
                    is_variety_submitted: 1, // new change
                    variety_code: { // new change
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'and
                            b.season = '${season}'
                            ${crop_type ? `AND b.crop_code LIKE '${crop_type}%'` : ''}
                            AND b.indent_quantity > 0
                        )`)
                    } // new change
                },
                include: [
                    {
                        model: db.allocationSpaForLiftingSeed,
                        attributes: [],
                        required: true,
                        where: {
                            spa_code: spaCodes,
                            state_code: stateCodes
                        }
                    }
                ],
                attributes: [
                    [sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.spa_code'), 'spa_code'],
                    [sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.state_code'), 'state_code'],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.col(
                                'allocation_to_spa_for_lifting_seed_production_cnters.qty'
                            )
                        ),
                        'allocated_quantity'
                    ]
                ],
                group: [
                    'allocation_to_spa_for_lifting_seed_production_cnters.state_code',
                    'allocation_to_spa_for_lifting_seed_production_cnters.spa_code'
                ],
                raw: true
            });

            // =====================================================
            // Q5: LIFTED QTY (SPA-WISE, ALWAYS KG)
            // =====================================================
            const liftingRows = await db.liftingSeedDetailsModel.findAll({
                where: {
                    spa_code: spaCodes,
                    spa_state_code: stateCodes,
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    },
                    variety_code: { // new change
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'and 
                            b.season = '${season}'
                            ${crop_type ? `AND b.crop_code LIKE '${crop_type}%'` : ''}
                            AND b.indent_quantity > 0
                        )`)
                    } // new change
                },
                attributes: [
                    'spa_code',
                    ['spa_state_code', 'state_code'],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(`no_of_bag * bag_weight`)
                        ),
                        'lifted_qty_kg'
                    ]
                ],
                group: ['state_code', 'spa_code'],
                raw: true
            });


            // DEAR CHATGPT please do below code based on combination of spa_code and state_code. Previously it was done based on user_id. But I have done changes in above queries.

            const makeKey = (spa_code, state_code) => `${spa_code}__${state_code}`;


            const cropMap = Object.fromEntries(
                cropRows.map(r => [
                    makeKey(r.spa_code, r.state_code),
                    r
                ])
            );

            const indentMap = Object.fromEntries(
                indentRows.map(r => [
                    makeKey(r.spa_code, r.state_code),
                    r
                ])
            );

            const allocMap = Object.fromEntries(
                allocatedRows.map(r => [
                    makeKey(r.spa_code, r.state_code),
                    r
                ])
            );


            const liftMap = Object.fromEntries(
                liftingRows.map(r => [
                    makeKey(r.spa_code, r.state_code),
                    r
                ])
            );

            // =====================================================
            // FINAL MERGE + UNIT CONVERSION
            // =====================================================
            const spa_wise_crop_data = spaList.map(spa => {
                const key = makeKey(spa.spa_code, spa.state_code);

                const indent = Number(indentMap[key]?.indent_qty || 0);
                const allocated = Number(allocMap[key]?.allocated_quantity || 0);
                const liftedKg = Number(liftMap[key]?.lifted_qty_kg || 0);

                // Unit conversion
                const lifted = isHorticulture ? liftedKg : liftedKg / 100;

                const rawLiftedPercentage =
                    allocated > 0 ? (lifted / allocated) * 100 : 0;
                const liftedPercentage = Math.min(rawLiftedPercentage, 100);

                return {
                    spa_code: spa.spa_code,
                    state_code: spa.state_code,
                    spa_name: spa.spa_name,
                    crop_names: cropMap[key]?.crop_names || '',
                    no_of_varieties: Number(cropMap[key]?.no_of_varieties || 0),
                    total_indent_quantity: Number(indent.toFixed(2)),
                    total_allocated_quantity: Number(allocated.toFixed(2)),
                    total_lifting_quantity: Number(lifted.toFixed(2)),
                    lifted_percentage: Number(liftedPercentage.toFixed(3)),
                    unit
                };
            });

            return response(res, status.DATA_AVAILABLE, 200, {
                total_distinct_spas: spa_wise_crop_data.length,
                spa_wise_crop_data,
                applied_filters: searchData
            });

        } catch (error) {
            console.error(error);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message,
                spa_wise_crop_data: [],
                total_distinct_spas: 0
            });
        }
    };

    static getIndenterWiseVarietyData = async (req, res) => {
        try {
            // -------------------------------------------------
            // Extract payload
            // -------------------------------------------------
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            // -------------------------------------------------
            // Validation
            // -------------------------------------------------
            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string',
                user_id: 'required_without:spa_code|integer',
                spa_code: 'required_without:user_id|string',
                state_code: 'required_with:spa_code|integer',
                crop_code: 'sometimes|string'
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                const errorResponse = {};
                for (const key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) errorResponse[key] = error;
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            // -------------------------------------------------
            // Extract inputs
            // -------------------------------------------------
            const {
                year,
                season,
                cropType,
                user_id,
                user_name,
                crop_code,
                spa_code,
                state_code
            } = searchData;

            const yearNumber = parseInt(year.split('-')[0]);

            // -------------------------------------------------
            // Resolve context
            // -------------------------------------------------
            let context; // STATE | STATE_CROP | SPA

            if (spa_code && state_code) {
                context = 'SPA';
            } else if (crop_code) {
                context = 'STATE_CROP';
            } else {
                context = 'STATE';
            }

            // -------------------------------------------------
            // Unit logic
            // -------------------------------------------------
            const cropTypeLower = cropType.toLowerCase();
            if (!['agriculture', 'horticulture'].includes(cropTypeLower)) {
                return response(res, status.BAD_REQUEST, 400, {
                    cropType: ['cropType must be either Agriculture or Horticulture']
                });
            }

            const isHorticulture = cropTypeLower === 'horticulture';
            const unit = isHorticulture ? 'kilogram' : 'quintal';
            const crop_type = cropTypeLower === 'agriculture' ? 'A%' : 'H%'; // new change

            // =================================================
            // Q1: VARIETY MASTER
            // =================================================
            let varietyRows = [];

            if (context === 'SPA') {
                varietyRows = await db.indenterSPAModel.findAll({
                    where: {
                        spa_code,
                        state_code,
                        year: yearNumber,
                        season,
                        crop_code: {
                            [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                        }
                    },
                    include: [
                        {
                            model: db.userModel,
                            attributes: [],
                            required: true
                        },
                        {
                            model: db.cropModel,
                            attributes: [],
                            required: true
                        },
                        {
                            model: db.varietyModel,
                            attributes: [],
                            required: true
                        }
                    ],
                    attributes: [
                        'spa_code',
                        'state_code',
                        'crop_code',
                        'variety_code',
                        [sequelize.col('user.name'), 'spa_name'],
                        [sequelize.col('m_crop.crop_name'), 'crop_name'],
                        [sequelize.col('m_crop_variety.variety_name'), 'variety_name']
                    ],
                    raw: true
                });
            } else {
                const whereBase = {
                    user_id,
                    year: yearNumber,
                    season,
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    }
                };
                if (context === 'STATE_CROP') whereBase.crop_code = crop_code;

                varietyRows = await db.indentOfBreederseedModel.findAll({
                    where: whereBase,
                    include: [
                        {
                            model: db.cropModel,
                            attributes: [],
                            required: true
                        },
                        {
                            model: db.varietyModel,
                            attributes: [],
                            required: true
                        },
                        {
                            model: db.userModel,
                            user_type: 'IN',
                            attributes: [],
                            required: true
                        }
                    ],
                    attributes: [
                        'crop_code',
                        'variety_code',
                        [sequelize.col('m_crop.crop_name'), 'crop_name'],
                        [sequelize.col('m_crop_variety.variety_name'), 'variety_name']
                    ],
                    group: [
                        'indent_of_breederseeds.crop_code',
                        'indent_of_breederseeds.variety_code',
                        'm_crop.crop_name',
                        'm_crop_variety.variety_name'
                    ],
                    raw: true
                });
            }

            if (!varietyRows.length) {
                return response(res, status.DATA_AVAILABLE, 200, {
                    total_records: 0,
                    variety_data: [],
                    applied_filters: searchData
                });
            }

            // =================================================
            // Q2: INDENT QTY
            // =================================================
            let indentRows = [];

            if (context === 'SPA') {
                indentRows = await db.indenterSPAModel.findAll({
                    where: {
                        spa_code,
                        state_code,
                        year: yearNumber,
                        season,
                        crop_code: {
                            [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                        }
                    },
                    attributes: [
                        'spa_code',
                        'state_code',
                        [sequelize.col('indent_of_spas.crop_code'), 'crop_code'],
                        [sequelize.col('indent_of_spas.variety_code'), 'variety_code'],
                        [
                            sequelize.fn(
                                'SUM',
                                sequelize.literal(`
                            indent_quantity
                            `)
                            ),
                            'indent_qty'
                        ]
                    ],
                    include: [
                        { model: varietyModel, required: true, attributes: [] }, // new change
                        { model: cropModel, required: true, attributes: [] } // new change
                    ],
                    group: ['spa_code', 'state_code', 'indent_of_spas.crop_code', 'indent_of_spas.variety_code'],
                    raw: true
                });
            } else {
                indentRows = await db.indentOfBreederseedModel.findAll({
                    where: {
                        user_id,
                        year: yearNumber,
                        season,
                        ...(context === 'STATE_CROP' ? { crop_code } : {}),
                        crop_code: {
                            [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                        }
                    },
                    include: [
                        {
                            model: db.userModel,
                            user_type: 'IN',
                            attributes: [],
                            required: true
                        },
                        { model: varietyModel, required: true, attributes: [] }, // new change
                        { model: cropModel, required: true, attributes: [] } // new change
                    ],
                    attributes: [
                        [sequelize.col('indent_of_breederseeds.crop_code'), 'crop_code'],
                        [sequelize.col('indent_of_breederseeds.variety_code'), 'variety_code'],
                        [
                            sequelize.fn(
                                'SUM',
                                sequelize.literal(`
                            indent_quantity
                `           )
                            ),
                            'indent_qty'
                        ]
                    ],
                    group: ['indent_of_breederseeds.crop_code', 'indent_of_breederseeds.variety_code'],
                    raw: true
                });
            }

            // =================================================
            // Q3: ALLOCATED QTY
            // =================================================
            let allocatedRows = [];

            if (context === 'SPA') {
                allocatedRows = await db.allocationToSPASeed.findAll({
                    where: {
                        year: yearNumber,
                        season,
                        crop_code: {
                            [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                        },
                        is_active: 1, // new change
                        is_variety_submitted: 1, // new change
                        variety_code: { // new change
                            [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'and 
                            b.season = '${season}'
                            ${crop_type ? `AND b.crop_code LIKE '${crop_type}%'` : ''}
                            AND b.indent_quantity > 0
                        )`)
                        } // new change
                    },
                    include: [
                        {
                            model: db.allocationSpaForLiftingSeed,
                            attributes: [],
                            required: true,
                            where: { spa_code, state_code }
                        },
                        {
                            model: db.varietyModel,
                            attributes: [],
                            required: true
                        }
                    ],
                    attributes: [
                        [sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.spa_code'), 'spa_code'],
                        [sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.state_code'), 'state_code'],
                        [sequelize.col('allocation_to_spa_for_lifting_seeds.crop_code'), 'crop_code'],
                        [sequelize.col('m_crop_variety.variety_code'), 'variety_code'],
                        [
                            sequelize.fn(
                                'SUM',
                                sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.qty')
                            ),
                            'allocated_quantity'
                        ]
                    ],
                    group: [
                        'allocation_to_spa_for_lifting_seed_production_cnters.spa_code',
                        'allocation_to_spa_for_lifting_seed_production_cnters.state_code',
                        'allocation_to_spa_for_lifting_seeds.crop_code',
                        'm_crop_variety.variety_code'
                    ],
                    raw: true
                });
            } else {
                allocatedRows = await db.allocationToIndentorLiftingSeed.findAll({
                    where: {
                        year: yearNumber,
                        season,
                        ...(context === 'STATE_CROP' ? { crop_code } : {}),
                        crop_code: {
                            [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                        },
                        is_active: 1, // new change
                        is_variety_submitted: 1, // new change
                        variety_code: { // new change
                            [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'and 
                            b.season = '${season}'
                            ${crop_type ? `AND b.crop_code LIKE '${crop_type}%'` : ''}
                            and b.indent_quantity > 0
                        )`)
                        } // new change
                    },
                    include: [
                        {
                            model: db.allocationToIndentorProductionCenterSeed,
                            include: [
                                {
                                    model: db.userModel,
                                    user_type: 'IN',
                                    attributes: [],
                                    required: true
                                }
                            ],
                            attributes: [],
                            where: { indent_of_breeder_id: user_id },
                            required: true
                        }
                    ],
                    attributes: [
                        'crop_code',
                        'variety_code',
                        [
                            sequelize.fn(
                                'SUM',
                                sequelize.col(
                                    'allocation_to_indentor_for_lifting_seed_production_cnter.qty'
                                )
                            ),
                            'allocated_quantity'
                        ]
                    ],
                    group: [
                        'allocation_to_indentor_for_lifting_seeds.crop_code',
                        'allocation_to_indentor_for_lifting_seeds.variety_code'
                    ],
                    raw: true
                });
            }

            // =================================================
            // Q4: LIFTED QTY
            // =================================================
            const queryOptions = {
                where: {
                    ...(context === 'SPA'
                        ? { spa_code, spa_state_code: state_code }
                        : { indentor_id: user_id }),
                    year: yearNumber,
                    season,
                    ...(context === 'STATE_CROP' ? { crop_code } : {}),
                    crop_code: {
                        [Op.iLike]: cropTypeLower === 'agriculture' ? 'A%' : 'H%'
                    },
                    variety_code: { // new change
                        [Op.in]: sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${yearNumber}'and 
                            b.season = '${season}'
                            ${crop_type ? `AND b.crop_code LIKE '${crop_type}%'` : ''}
                            AND b.indent_quantity > 0
                        )`)
                    } // new change
                },
                attributes: [
                    ...(context === 'SPA'
                        ? ['spa_code', ['spa_state_code', 'state_code']]
                        : []),
                    'crop_code',
                    'variety_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(`no_of_bag * bag_weight`)
                        ),
                        'lifted_qty_kg'
                    ]
                ],
                group: [
                    ...(context === 'SPA' ? ['spa_code', 'state_code'] : []),
                    'crop_code',
                    'variety_code'
                ],
                raw: true
            };

            // 👇 Add include ONLY if context is NOT SPA
            if (context !== 'SPA') {
                queryOptions.include = [
                    {
                        model: db.userModel,
                        as: 'usersModelIndenter',
                        where: { user_type: 'IN' },
                        attributes: [],
                        required: true
                    }
                ];
            }

            const liftingRows = await db.liftingSeedDetailsModel.findAll(queryOptions);

            // =================================================
            // MAPS
            // =================================================
            const makeKey = (row) =>
                context === 'SPA'
                    ? `${row.spa_code}__${row.state_code}__${row.crop_code}__${row.variety_code}`
                    : `${row.crop_code}_${row.variety_code}`;

            const indentMap = Object.fromEntries(indentRows.map(r => [makeKey(r), r]));
            const allocMap = Object.fromEntries(allocatedRows.map(r => [makeKey(r), r]));
            const liftMap = Object.fromEntries(liftingRows.map(r => [makeKey(r), r]));

            // =================================================
            // FINAL MERGE
            // =================================================
            const variety_data = varietyRows.map(row => {
                const key = makeKey({
                    spa_code: row.spa_code,
                    state_code: row.state_code,
                    crop_code: row.crop_code,
                    variety_code: row.variety_code
                });

                const indent = Number(indentMap[key]?.indent_qty || 0);
                const allocated = Number(allocMap[key]?.allocated_quantity || 0);
                const liftedKg = Number(liftMap[key]?.lifted_qty_kg || 0);
                const lifted = isHorticulture ? liftedKg : liftedKg / 100;

                const rawLiftedPercentage =
                    allocated > 0 ? (lifted / allocated) * 100 : 0;
                const liftedPercentage = Math.min(rawLiftedPercentage, 100);

                return {
                    ...(context === 'SPA' && {
                        spa_code: row.spa_code,
                        state_code: row.state_code,
                        spa_name: row.spa_name
                    }),
                    ...(context !== 'SPA' && {
                        user_id,
                        user_name
                    }),
                    crop_code: row.crop_code,
                    crop_name: row.crop_name,
                    variety_code: row.variety_code,
                    variety_name: row.variety_name,
                    indent_quantity: Number(indent.toFixed(2)),
                    allocated_quantity: Number(allocated.toFixed(2)),
                    lifted_quantity: Number(lifted.toFixed(2)),
                    lifted_percentage: Number(liftedPercentage.toFixed(3)),
                    unit
                };
            });

            return response(res, status.DATA_AVAILABLE, 200, {
                total_records: variety_data.length,
                variety_data,
                applied_filters: searchData
            });

        } catch (error) {
            console.error(error);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message
            });
        }
    };

    static getBSPCWiseReportCompleteData = async (req, res) => {
        try {
            /* Note: This report data will not match with other reports because, 
               in other reports, we use indent_of_breederseeds as the base table, 
               whereas for the BSPC-wise report we use bsp_proforma_1 as the base table. 
               Therefore, the data may differ from other reports.*/
            const searchData = req.body.search || req.body;

            // ================= BASIC CHECK =================
            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            // ================= VALIDATION =================
            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string'
            };

            const validation = new Validator(searchData, rules);

            if (!validation.passes()) {
                let errorResponse = {};
                Object.keys(rules).forEach(key => {
                    const err = validation.errors.get(key);
                    if (err.length) errorResponse[key] = err;
                });

                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, cropType } = searchData;
            const yearNumber = parseInt(year.split('-')[0]);

            // ================= UNIT CONDITION =================
            const isAgriculture = cropType.toLowerCase() === 'agriculture';

            const convertQty = (qty) => {
                const value = Number(qty || 0);
                return isAgriculture ? Number((value / 100).toFixed(3)) : value;
            };

            // ================= FILTERS =================
            let cropFilter = {};
            let cropFilterSub = {};
            if (req.body.loginedUserid?.crop_group_code) {
                const code = req.body.loginedUserid.crop_group_code;
                cropFilter = { crop_code: { [Op.like]: `${code}%` } };
                cropFilterSub = { crop_code: { [Op.like]: `${code}%` } };
            }
            else if (cropType.toLowerCase() === 'agriculture') {
                cropFilter = { crop_code: { [Op.like]: 'A%' } };
                cropFilterSub = { crop_code: { [Op.like]: 'A%' } };
            } else if (cropType.toLowerCase() === 'horticulture') {
                cropFilter = { crop_code: { [Op.like]: 'H%' } };
                cropFilterSub = { crop_code: { [Op.like]: 'H%' } };
            } else {
                const letter = cropType.charAt(0).toUpperCase();
                cropFilter = { crop_code: { [Op.like]: `${letter}%` } };
                cropFilterSub = { crop_code: { [Op.like]: `${letter}%` } };
            }


            // ================= BSP DATA =================
            const bspRows = await bspProforma1sModel.findAll({
                attributes: [
                    // user_id
                    [sequelize.col('bsp_proforma_1_bspcs.bspc_id'), 'user_id'],

                    // user_name
                    [sequelize.col('bsp_proforma_1_bspcs->user.name'), 'user_name'],

                    // user_type
                    [sequelize.col('bsp_proforma_1_bspcs->user.user_type'), 'user_type'],

                    // ARRAY_AGG(DISTINCT crop_code)
                    [
                        sequelize.fn(
                            'ARRAY_AGG',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.crop_code'))
                        ),
                        'crop_codes'
                    ],

                    // COUNT(DISTINCT crop_code)
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.crop_code'))
                        ),
                        'bsp_total_crops'
                    ],

                    // COUNT(DISTINCT variety_code)
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.variety_code'))
                        ),
                        'bsp_total_varieties'
                    ],

                    // SUM(target_quantity)
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("bsp_proforma_1_bspcs"."target_qunatity" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_target_quantity'
                    ],

                    // ARRAY_AGG(DISTINCT variety_code)
                    [
                        sequelize.fn(
                            'ARRAY_AGG',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.variety_code'))
                        ),
                        'variety_codes'
                    ]
                ],

                include: [
                    {
                        model: bspProforma1BspcsModel,
                        attributes: [],
                        required: true, // INNER JOIN BSP IDs
                        include: [
                            {
                                model: userModel,
                                attributes: [],
                                required: true, // INNER JOIN users
                                where: {
                                    user_type: 'BPC' // ✅ FILTER user_type = BPC
                                }
                            }
                        ]
                    }
                ],

                where: {
                    year: yearNumber,
                    season: season,
                    ...cropFilter,
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                                AND b.indent_quantity > 0
                            )`)
                    }
                },

                group: [
                    sequelize.col('bsp_proforma_1_bspcs.bspc_id'),
                    sequelize.col('bsp_proforma_1_bspcs->user.name'),
                    sequelize.col('bsp_proforma_1_bspcs->user.user_type')
                ],

                raw: true
            });

            // ================= UNIQUE VARIETY & BSPC IDS =================
            const uniqueVarietyCode = [
                ...new Set(
                    bspRows
                        .flatMap(row => row.variety_codes || [])
                        .filter(Boolean)
                )
            ];

            const varietyCodeArray = uniqueVarietyCode[0].split(',');

            const uniqueBspcIds = [
                ...new Set(
                    bspRows
                        .map(row => row.user_id)
                        .filter(Boolean)
                )
            ];
            // ================= PROCESSED QUANTITY =================
            const processedRows = await availibiltyOfBreederSeed.findAll({
                attributes: [
                    'user_id',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("availability_of_breeder_seed"."allocate_qty" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_processed_quantity'
                    ]
                ],

                where: {
                    year: yearNumber,
                    season: season,
                    ...cropFilter,
                    // variety_code: {
                    //     [Op.in]: uniqueVarietyCode
                    // },
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                                AND b.indent_quantity > 0
                            )`)
                    },
                    //  [Op.and]: [
                    // {
                    //     variety_code: {
                    //         [Op.in]: uniqueVarietyCode
                    //     }
                    // },
                    // {
                    //     variety_code: {
                    //         [Op.in]: sequelize.literal(`(
                    //             SELECT variety_code
                    //             FROM "indent_of_breederseeds" b
                    //             WHERE b.year = '${yearNumber}'
                    //             AND b.season = '${season}'
                    //             AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                    //         )`)
                    //     }
                    // }
                    // ],
                    user_id: {
                        [Op.in]: uniqueBspcIds
                    }
                },

                group: [
                    sequelize.col('availability_of_breeder_seed.user_id')
                ],

                raw: true
            });

            const processedMap = {};
            processedRows.forEach(row => {
                processedMap[row.user_id] = Number(row.total_processed_quantity || 0);
            });

            // ================= LIFTING QUANTITY =================
            const liftingRows = await liftingSeedDetailsModel.findAll({
                attributes: [
                    'user_id',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("lifting_seed_details"."bag_weight" AS DECIMAL(10,2)) *
                                 CAST("lifting_seed_details"."no_of_bag" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_lifting_quantity'
                    ]
                ],

                where: {
                    year: yearNumber,
                    season: season,
                    ...cropFilter,
                    is_self: 0,
                    // variety_code: {
                    //     [Op.in]: uniqueVarietyCode
                    // },
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                                AND b.indent_quantity > 0
                            )`)
                    },
                    //  [Op.and]: [
                    //     {
                    //         variety_code: {
                    //             [Op.in]: uniqueVarietyCode
                    //         }
                    //     },
                    //     {
                    //         variety_code: {
                    //             [Op.in]: sequelize.literal(`(
                    //                 SELECT variety_code
                    //                 FROM "indent_of_breederseeds" b
                    //                 WHERE b.year = '${yearNumber}'
                    //                 AND b.season = '${season}'
                    //                 AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                    //             )`)
                    //         }
                    //     }
                    // ],
                    user_id: {
                        [Op.in]: uniqueBspcIds
                    }
                },

                group: ['user_id'],
                raw: true
            });

            const LiftingMap = {};
            liftingRows.forEach(row => {
                LiftingMap[row.user_id] = Number(row.total_lifting_quantity || 0);
            });

            // ================= ALLOCATION DATA =================
            const allocatedRows = await allocationToIndentorLiftingSeed.findAll({
                attributes: [
                    [
                        sequelize.col(
                            'allocation_to_indentor_for_lifting_seed_production_cnter.production_center_id'
                        ),
                        'user_id'
                    ],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("allocation_to_indentor_for_lifting_seed_production_cnter"."qty" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_allocated_quantity'
                    ]
                ],

                include: [
                    {
                        model: allocationToIndentorProductionCenterSeed,
                        attributes: [],
                        required: true,
                        where: {
                            production_center_id: {
                                [Op.in]: uniqueBspcIds
                            }
                        }
                    }
                ],

                where: {
                    year: yearNumber,
                    season: season,
                    ...cropFilter,
                    is_active: 1,
                    is_variety_submitted: 1,
                    // variety_code: {
                    //     [Op.in]: uniqueVarietyCode
                    // }
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                                AND b.indent_quantity > 0
                            )`)
                    },
                    //  [Op.and]: [
                    //     {
                    //         variety_code: {
                    //             [Op.in]: uniqueVarietyCode
                    //         }
                    //     },
                    //     {
                    //         variety_code: {
                    //             [Op.in]: sequelize.literal(`(
                    //                 SELECT variety_code
                    //                 FROM "indent_of_breederseeds" b
                    //                 WHERE b.year = '${yearNumber}'
                    //                 AND b.season = '${season}'
                    //                 AND b.crop_code LIKE '${cropFilter.crop_code[Op.like]}'
                    //             )`)
                    //         }
                    //     }
                    // ],
                },

                group: [
                    sequelize.col(
                        'allocation_to_indentor_for_lifting_seed_production_cnter.production_center_id'
                    )
                ],

                raw: true
            });

            const allocatedMap = {};
            allocatedRows.forEach(row => {
                allocatedMap[row.user_id] = Number(row.total_allocated_quantity || 0);
            });

            // ================= FINAL USER RESPONSE =================
            const users = bspRows.map(row => ({
                user_id: row.user_id,
                user_name: row.user_name,
                user_type: row.user_type,

                crop_codes: row.crop_codes || [],

                bsp_total_crops: Number(row.bsp_total_crops),
                bsp_total_varieties: Number(row.bsp_total_varieties),

                total_target_quantity: Number(row.total_target_quantity || 0),
                total_processed_quantity: processedMap[row.user_id] || 0,
                total_lifting_quantity: convertQty(LiftingMap[row.user_id] || 0),
                total_allocated_quantity: allocatedMap[row.user_id] || 0
            }));

            return response(res, status.DATA_AVAILABLE, 200, {
                total_users: users.length,
                users
            });

        } catch (err) {
            console.error(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, { error: err.message });
        }
    };

    static getBSPCWiseReportCropCodeData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            // ================= BASIC CHECK =================
            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            // ================= VALIDATION =================
            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string',
                user_id: 'required|integer'
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                Object.keys(rules).forEach(key => {
                    const err = validation.errors.get(key);
                    if (err.length) errorResponse[key] = err;
                });
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, cropType, user_id } = searchData;
            const yearNumber = parseInt(year.split('-')[0]);

            // ================= CROP FILTER =================
            // let cropLike = '%';
            // if (cropType.toLowerCase() === 'horticulture') cropLike = 'H%';
            // if (cropType.toLowerCase() === 'agriculture') cropLike = 'A%';
            let cropLike = '%';

            if (req.body.loginedUserid?.crop_group_code) {
                cropLike = `${req.body.loginedUserid.crop_group_code}%`;
            }
            else if (cropType?.toLowerCase() === 'agriculture') {
                cropLike = 'A%';
            }
            else if (cropType?.toLowerCase() === 'horticulture') {
                cropLike = 'H%';
            }
            else if (cropType) {
                cropLike = `${cropType.charAt(0).toUpperCase()}%`;
            }

            // ================= UNIT CONDITION =================
            const isAgriculture = cropType.toLowerCase() === 'agriculture';

            const convertQty = (qty) => {
                const value = Number(qty || 0);
                return isAgriculture ? Number((value / 100).toFixed(3)) : value;
            };

            // ================= MAIN QUERY =================
            const cropsRow = await bspProforma1sModel.findAll({
                attributes: [
                    'crop_code',               // ✅ REQUIRED
                    // 'variety_code',            // 👈 ADD THIS

                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('bsp_proforma_1_bspcs.bspc_id'), 'user_id'],
                    [sequelize.col('bsp_proforma_1_bspcs->user.name'), 'user_name'],
                    // ✅ UNIQUE variety codes (NO group by variety_code)
                    [
                        sequelize.fn(
                            'ARRAY_AGG',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.variety_code'))
                        ),
                        'variety_codes'
                    ],
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.variety_code'))
                        ),
                        'total_varieties'
                    ],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("bsp_proforma_1_bspcs"."target_qunatity" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_target_quantity'
                    ]
                ],

                include: [
                    {
                        model: cropModel,
                        as: 'm_crop',
                        attributes: [],
                        required: true
                    },
                    {
                        model: bspProforma1BspcsModel,
                        attributes: [],
                        required: true,
                        where: { bspc_id: user_id },
                        include: [
                            {
                                model: userModel,
                                attributes: [],
                                required: true,
                                where: {
                                    user_type: 'BPC' // ✅ FILTER user_type = BPC
                                }
                            }
                        ]
                    }
                ],

                where: {
                    year: yearNumber,
                    season,
                    crop_code: { [Op.like]: cropLike },
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropLike}'
                                AND b.indent_quantity > 0
                            )`)
                    }

                    //     [Op.and]: [
                    //     {
                    //         crop_code: {
                    //             [Op.in]: crop_code     // ✅ selected crop list
                    //         }
                    //     },
                    //     {
                    //         crop_code: {
                    //             [Op.like]: cropLike   // ✅ crop type / user group filter
                    //         }
                    //     }
                    // ]
                },

                group: [
                    'bsp_proforma_1s.crop_code',
                    'm_crop.crop_name',
                    'bsp_proforma_1_bspcs.bspc_id',
                    'bsp_proforma_1_bspcs->user.name',
                    // 'bsp_proforma_1s.variety_code' // 👈 REQUIRED
                ],

                raw: true
            });

            // ================= UNIQUE VARIETY CODES =================
            // const uniqueVarietyCodes = new Set();

            // cropsRow.forEach(row => {
            //     if (row.variety_code) {
            //         uniqueVarietyCodes.add(row.variety_code);
            //     }
            // });

            const uniqueVarietyCodes = [
                ...new Set(
                    cropsRow.flatMap(row => row.variety_codes || [])
                )
            ];

            const varietyCodesArray = [...uniqueVarietyCodes];

            // ================= PROCESSED QTY =================
            const processedQtyData = await availibiltyOfBreederSeed.findAll({
                attributes: [
                    'crop_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(sequelize.col('allocate_qty'), 'DECIMAL(10,2)')
                        ),
                        'total_processed_quantity'
                    ]
                ],

                where: {
                    year: yearNumber,
                    season,
                    crop_code: { [Op.like]: cropLike },
                    // variety_code: { [Op.in]: varietyCodesArray },
                    [Op.and]: [
                        {
                            variety_code: {
                                [Op.in]: varietyCodesArray
                            }
                        },
                        {
                            variety_code: {
                                [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropLike}'
                                AND b.indent_quantity > 0
                            )`)
                            }
                        }
                    ],

                    user_id: user_id
                },

                group: ['crop_code'],
                raw: true
            });

            const processedQtyMap = {};
            processedQtyData.forEach(row => {
                processedQtyMap[row.crop_code] = Number(row.total_processed_quantity || 0);
            });

            // ================= LIFTED QTY =================
            const liftingQtyData = await liftingSeedDetailsModel.findAll({
                attributes: [
                    'crop_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("lifting_seed_details"."bag_weight" AS DECIMAL(10,2)) *
                                 CAST("lifting_seed_details"."no_of_bag" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_lifting_quantity'
                    ]
                ],

                where: {
                    year: yearNumber,
                    season,
                    crop_code: { [Op.like]: cropLike },
                    // variety_code: { [Op.in]: varietyCodesArray },
                    [Op.and]: [
                        {
                            variety_code: {
                                [Op.in]: varietyCodesArray
                            }
                        },
                        {
                            variety_code: {
                                [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropLike}'
                                AND b.indent_quantity > 0
                            )`)
                            }
                        }
                    ],
                    user_id: user_id
                },

                group: ['crop_code'],
                raw: true
            });

            const liftingQtyMap = {};
            liftingQtyData.forEach(row => {
                liftingQtyMap[row.crop_code] = Number(row.total_lifting_quantity || 0);
            });

            // ================= ALLOCATION DATA =================
            const allocatedRows = await allocationToIndentorLiftingSeed.findAll({
                attributes: [
                    'crop_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("allocation_to_indentor_for_lifting_seed_production_cnter"."qty" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_allocated_quantity'
                    ]
                ],

                include: [
                    {
                        model: allocationToIndentorProductionCenterSeed,
                        attributes: [],
                        required: true,
                        where: {
                            production_center_id: user_id
                        }
                    }
                ],

                where: {
                    year: yearNumber,
                    season,
                    crop_code: { [Op.like]: cropLike },
                    is_variety_submitted: 1,
                    // variety_code: { [Op.in]: varietyCodesArray }
                    [Op.and]: [
                        {
                            variety_code: {
                                [Op.in]: varietyCodesArray
                            }
                        },
                        {
                            variety_code: {
                                [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropLike}'
                                AND b.indent_quantity > 0
                            )`)
                            }
                        }
                    ],
                },

                group: ['crop_code'],
                raw: true
            });

            const allocatedMap = {};
            allocatedRows.forEach(row => {
                allocatedMap[row.crop_code] = Number(row.total_allocated_quantity || 0);
            });

            // ================= MAP RESPONSE =================
            const cropMap = {};

            cropsRow.forEach(row => {
                if (!cropMap[row.crop_code]) {
                    cropMap[row.crop_code] = {
                        crop_code: row.crop_code,
                        crop_name: row.crop_name || '',
                        crop_group: '',
                        bspc_name: row.user_name || '',
                        total_varieties: row.total_varieties || '',
                        total_target_quantity: Number(row.total_target_quantity || 0),
                        total_processed_quantity: processedQtyMap[row.crop_code] || 0,
                        total_lifting_quantity: convertQty(liftingQtyMap[row.crop_code] || 0),
                        total_allocated_quantity: allocatedMap[row.crop_code] || 0,
                        variety_detail: [],
                        bsp_ids: [row.user_id]
                    };
                }
            });

            return response(res, status.DATA_AVAILABLE, 200, {
                crops_data: Object.values(cropMap)
            });

        } catch (err) {
            console.error(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                error: err.message
            });
        }
    };

    static getBSPCWiseReportVarietyData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            // ================= BASIC CHECK =================
            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }

            // ================= VALIDATION =================
            const rules = {
                year: 'required|string',
                season: 'required|string',
                cropType: 'required|string',
                user_id: 'required|integer',
                crop_code: 'required'
            };

            const validation = new Validator(searchData, rules);

            if (!validation.passes()) {
                let errorResponse = {};

                Object.keys(rules).forEach(key => {
                    const err = validation.errors.get(key);
                    if (err.length) errorResponse[key] = err;
                });

                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            // ================= INPUT EXTRACTION =================
            const { year, season, cropType, user_id, crop_code } = searchData;
            const yearNumber = parseInt(year.split('-')[0]);

            // ================= CROP FILTER =================
            // let cropLike = '%';

            // if (cropType.toLowerCase() === 'horticulture') cropLike = 'H%';
            // if (cropType.toLowerCase() === 'agriculture') cropLike = 'A%';


            // ================= CROP FILTER =================
            let cropLike = '%';

            if (req.body.loginedUserid?.crop_group_code) {
                cropLike = `${req.body.loginedUserid.crop_group_code}%`;
            }
            else if (cropType?.toLowerCase() === 'agriculture') {
                cropLike = 'A%';
            }
            else if (cropType?.toLowerCase() === 'horticulture') {
                cropLike = 'H%';
            }
            else if (cropType) {
                cropLike = `${cropType.charAt(0).toUpperCase()}%`;
            }
            // ================= UNIT CONDITION =================
            const isAgriculture = cropType.toLowerCase() === 'agriculture';

            const convertQty = (qty) => {
                const value = Number(qty || 0);
                return isAgriculture ? Number((value / 100).toFixed(3)) : value;
            };

            // ================= MAIN VARIETY QUERY =================
            const varietiesRow = await bspProforma1sModel.findAll({
                attributes: [
                    'crop_code',
                    'variety_code',

                    [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('bsp_proforma_1_bspcs.bspc_id'), 'user_id'],
                    [sequelize.col('bsp_proforma_1_bspcs->user.name'), 'user_name'],

                    [
                        sequelize.fn(
                            'ARRAY_AGG',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.variety_code'))
                        ),
                        'variety_codes'
                    ],
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn('DISTINCT', sequelize.col('bsp_proforma_1s.variety_code'))
                        ),
                        'total_varieties'
                    ],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("bsp_proforma_1_bspcs"."target_qunatity" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_target_quantity'
                    ]
                ],

                include: [
                    {
                        model: cropModel,
                        as: 'm_crop',
                        attributes: [],
                        required: true
                    },
                    {
                        model: bspProforma1BspcsModel,
                        attributes: [],
                        required: true,
                        where: { bspc_id: user_id },
                        include: [
                            {
                                model: userModel,
                                attributes: [],
                                required: true,
                                where: {
                                    user_type: 'BPC' // ✅ FILTER user_type = BPC
                                }
                            }
                        ]
                    },
                    {
                        model: varietyModel,
                        attributes: [],
                        required: true
                    }
                ],

                where: {
                    year: yearNumber,
                    season,
                    variety_code: {
                        [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropLike}'
                                AND b.indent_quantity > 0
                            )`)
                    },
                    // crop_code: {
                    //     [Op.in]: crop_code
                    // }
                    [Op.and]: [
                        {
                            crop_code: {
                                [Op.in]: crop_code
                            }
                        },
                        {
                            crop_code: {
                                [Op.like]: cropLike
                            }
                        }
                    ]
                },

                group: [
                    'bsp_proforma_1s.crop_code',
                    'bsp_proforma_1s.variety_code',
                    'm_crop.crop_name',
                    'bsp_proforma_1_bspcs.bspc_id',
                    'bsp_proforma_1_bspcs->user.name',
                    'm_crop_variety.variety_name'
                ],

                raw: true
            });

            // ================= UNIQUE VARIETY CODES =================
            const uniqueVarietyCodes = [
                ...new Set(
                    varietiesRow.flatMap(row => row.variety_codes || [])
                )
            ];

            const varietyCodesArray = [...uniqueVarietyCodes];

            // ================= PROCESSED QTY =================
            const processedQtyData = await availibiltyOfBreederSeed.findAll({
                attributes: [
                    'variety_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(sequelize.col('allocate_qty'), 'DECIMAL(10,2)')
                        ),
                        'total_processed_quantity'
                    ]
                ],
                where: {
                    year: yearNumber,
                    season,
                    // variety_code: { [Op.in]: varietyCodesArray },
                    [Op.and]: [
                        {
                            variety_code: {
                                [Op.in]: varietyCodesArray
                            }
                        },
                        {
                            variety_code: {
                                [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropLike}'
                                AND b.indent_quantity > 0
                            )`)
                            }
                        }
                    ],
                    user_id
                },
                group: ['variety_code'],
                raw: true
            });

            const processedQtyMap = {};
            processedQtyData.forEach(r => {
                processedQtyMap[r.variety_code] = Number(r.total_processed_quantity || 0);
            });

            // ================= LIFTED QTY =================
            const liftingQtyData = await liftingSeedDetailsModel.findAll({
                attributes: [
                    'variety_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("lifting_seed_details"."bag_weight" AS DECIMAL(10,2)) *
                                 CAST("lifting_seed_details"."no_of_bag" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_lifting_quantity'
                    ]
                ],
                where: {
                    year: yearNumber,
                    season,
                    // variety_code: { [Op.in]: varietyCodesArray },
                    [Op.and]: [
                        {
                            variety_code: {
                                [Op.in]: varietyCodesArray
                            }
                        },
                        {
                            variety_code: {
                                [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropLike}'
                                AND b.indent_quantity > 0
                            )`)
                            }
                        }
                    ],
                    user_id
                },
                group: ['variety_code'],
                raw: true
            });

            const liftingQtyMap = {};
            liftingQtyData.forEach(r => {
                liftingQtyMap[r.variety_code] = (r.total_lifting_quantity || 0);
            });

            // ================= ALLOCATION DATA =================
            const allocatedRows = await allocationToIndentorLiftingSeed.findAll({
                attributes: [
                    'variety_code',
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.literal(
                                `CAST("allocation_to_indentor_for_lifting_seed_production_cnter"."qty" AS DECIMAL(10,2))`
                            )
                        ),
                        'total_allocated_quantity'
                    ]
                ],
                include: [
                    {
                        model: allocationToIndentorProductionCenterSeed,
                        attributes: [],
                        required: true,
                        where: {
                            production_center_id: user_id
                        }
                    }
                ],
                where: {
                    year: yearNumber,
                    season,
                    is_variety_submitted: 1,
                    // variety_code: { [Op.in]: varietyCodesArray }
                    [Op.and]: [
                        {
                            variety_code: {
                                [Op.in]: varietyCodesArray
                            }
                        },
                        {
                            variety_code: {
                                [Op.in]: sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${yearNumber}'
                                AND b.season = '${season}'
                                AND b.crop_code LIKE '${cropLike}'
                                AND b.indent_quantity > 0
                            )`)
                            }
                        }
                    ],
                },
                group: ['variety_code'],
                raw: true
            });

            const allocatedMap = {};
            allocatedRows.forEach(r => {
                allocatedMap[r.variety_code] = Number(r.total_allocated_quantity || 0);
            });

            // ================= FINAL RESPONSE MAP =================
            const varieties_data = varietiesRow.map(row => ({
                bsp_proforma_1_id: row.id,
                user_id: row.user_id,
                crop_code: row.crop_code,
                crop_name: row.crop_name,
                crop_group: row.crop_group,
                variety_code: row.variety_code,
                variety_name: row.variety_name,
                total_target_quantity: Number(row.total_target_quantity || 0),
                total_processed_quantity: processedQtyMap[row.variety_code] || 0,
                total_allocated_quantity: allocatedMap[row.variety_code] || 0,
                total_lifting_quantity: convertQty(liftingQtyMap[row.variety_code] || 0)
            }));

            // ================= SEND RESPONSE =================
            return response(res, status.DATA_AVAILABLE, 200, {
                varieties_data
            });

        } catch (err) {
            console.error(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                error: err.message
            });
        }
    };


    static CropVarietyStatusReportOld = async (req, res) => {
        try {

            let rules = {
                "year": 'required',
                "season": 'required|string',
            };

            let validation = new Validator(req.body.search, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) errorResponse[key] = error;
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season } = req.body.search;

            // 🔥 PRELOAD ALL DATA
            const [
                indentStatusData,
                bsp1Data,
                bsp2Data,
                stlData,
                bsp4Data,
                varietyData
            ] = await Promise.all([

                db.indentOfBreederseedModel.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'variety_code', 'crop_code', 'icar_freeze'],
                    raw: true
                }),

                db.bspPerformaBspOne.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'is_final_submit'],
                    raw: true
                }),

                db.bspPerformaBspTwo.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'user_id', 'is_freezed', 'is_inspected'],
                    raw: true
                }),

                db.stlReportStatusModel.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'status'],
                    raw: true
                }),

                db.availibiltyOfBreederSeed.findAll({
                    where: { year, season },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'is_final_submit', 'save_as_draft'],
                    raw: true
                }),

                db.varietyModel.findAll({
                    attributes: ['variety_code', 'variety_name'],
                    raw: true
                })
            ]);

            // 🔥 MAPS
            const indentMap = new Map();
            indentStatusData.forEach(r => {
                indentMap.set(`${r.year}_${r.season}_${r.crop_code}`, r);
            });

            const bsp1Map = new Map();
            bsp1Data.forEach(r => {
                bsp1Map.set(`${r.year}_${r.season}_${r.crop_code}_${r.user_id}`, r);
            });

            const bsp2GroupedMap = new Map();
            bsp2Data.forEach(r => {
                const key = `${r.year}_${r.season}_${r.crop_code}_${r.user_id}`;
                if (!bsp2GroupedMap.has(key)) bsp2GroupedMap.set(key, []);
                bsp2GroupedMap.get(key).push(r);
            });

            const stlMap = new Map();
            stlData.forEach(r => {
                const key = `${r.year}_${r.season}_${r.crop_code}_${r.variety_code}_${r.user_id}`;
                stlMap.set(key, r);
            });

            const bsp4Map = new Map();
            bsp4Data.forEach(r => {
                const key = `${r.year}_${r.season}_${r.crop_code}_${r.variety_code}_${r.user_id}`;
                bsp4Map.set(key, r);
            });

            const varietyMap = new Map();
            varietyData.forEach(r => {
                varietyMap.set(r.variety_code, r.variety_name);
            });

            // 🔥 MAIN QUERY
            let condition = {
                where: { year, season },
                attributes: [
                    'crop_code',
                    'variety_code',
                    'indent_quantity',
                    'year',
                    'season',
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('m_crop.breeder_id'), 'pdpc_id'],
                    [sequelize.col('bsp_proforma_1.user_id'), 'user_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc.bspc_id'), 'bspc_id'],
                    [sequelize.col('bsp_proforma_1->user->agency_detail.agency_name'), 'pdpc_name'],
                    [sequelize.col('bsp_proforma_1->user.username'), 'user_name'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc->user->agency_detail.agency_name'), 'bspc_name']
                ],
                include: [
                    { model: db.cropModel, as: 'm_crop', attributes: [], required: true },
                    {
                        model: db.bspPerformaBspOne,
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                include: [
                                    {
                                        model: db.agencyDetailModel,
                                        attributes: []
                                    }
                                ]
                            },
                            {
                                model: db.bspProformaOneBspc,
                                attributes: [],
                                include: [
                                    {
                                        model: db.userModel,
                                        attributes: [],
                                        include: [
                                            {
                                                model: db.agencyDetailModel,
                                                attributes: []
                                            }
                                        ]
                                    }
                                ]

                            }
                        ]
                    }
                ],
                raw: true
            };

            // crop_code filter
            if (req.body.search.crop_code) {
                condition.where.crop_code = req.body.search.crop_code;
            }

            const data = await db.indentOfBreederseedModel.findAll(condition);

            let final_map = {};

            for (let key of data) {

                if (!key.user_id) continue;

                const cropType = key.crop_code.startsWith('A') ? 'agriculture' : 'horticulture';
                const unitKgQ = key.crop_code.startsWith('A') ? 'Qt' : 'kg';

                // ✅ crop_type multiple filter
                let cropTypes = req.body.search.crop_type;
                if (cropTypes) {
                    const types = Array.isArray(cropTypes) ? cropTypes : [cropTypes];
                    if (!types.includes(cropType)) continue;
                }

                const mapKey = `${key.crop_code}_${key.variety_code}_${key.user_id}`;

                const varietyName = varietyMap.get(key.variety_code) || key.variety_code;

                let request = {
                    crop_code: key.crop_code,
                    season: key.season,
                    year: key.year,
                    user_id: key.user_id,
                    report: 2,
                };

                let bsp1 = this.bspOneStatusReportCheckStatuscheckv(request, indentMap, bsp1Map);

                request.user_id = key.bspc_id;
                let bsp2 = this.bspTwoStatusReportCheckStatuscheck(request, bsp2GroupedMap);

                request.report = 3;
                let bsp3 = this.bspTwoStatusReportCheckStatuscheck(request, bsp2GroupedMap);

                let testingLab = this.testingLabStatusVarietyCheck({
                    year: key.year,
                    season: key.season,
                    crop_code: key.crop_code,
                    variety_code: key.variety_code,
                    user_id: key.bspc_id
                }, stlMap);

                let bsp4 = this.bspFourStatusVarietyCheck({
                    year: key.year,
                    season: key.season,
                    crop_code: key.crop_code,
                    variety_code: key.variety_code,
                    user_id: key.bspc_id
                }, bsp4Map);

                if (!final_map[mapKey]) {
                    final_map[mapKey] = {
                        crop_code: key.crop_code,
                        crop_name: key.crop_name,
                        variety_code: key.variety_code,
                        variety_name: varietyName,
                        indent_quantity: key.indent_quantity,
                        crop_type: cropType,
                        Unit: unitKgQ,
                        bsp_1_status: bsp1.status,
                        assigned_to_pdpc_crop_status: key.pdpc_id ? "Yes" : "No",
                        bspc_status: [],
                        user_name: key.user_name,
                        pdpc_name: key.pdpc_name,
                    };
                }

                const exists = final_map[mapKey].bspc_status
                    .some(b => b.bspc_id === key.bspc_id);

                if (!exists && key.bspc_id !== null) {
                    final_map[mapKey].bspc_status.push({
                        bspc_id: key.bspc_id,
                        bspc_name: key.bspc_name,
                        bsp_2_status: bsp2.status,
                        bsp_3_status: bsp3.status,
                        testing_lab_status: testingLab?.status || "Pending",
                        bsp_4_status: bsp4?.status || "Pending"
                    });
                }
            }
            Object.keys(final_map).forEach(key => {
                if (!final_map[key].bspc_status || final_map[key].bspc_status.length === 0) {
                    final_map[key].bspc_status.push({
                        bspc_id: null,
                        bspc_name: "NA",
                        bsp_2_status: "Pending",
                        bsp_3_status: "Pending",
                        testing_lab_status: "Pending",
                        bsp_4_status: "Pending"
                    });
                }
            });
            return response(res, status.DATA_AVAILABLE, 200, Object.values(final_map));

        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    };

    static CropVarietyStatusReport = async (req, res) => {
        try {

            let rules = {
                "year": 'required',
                "season": 'required|string',
            };

            let validation = new Validator(req.body.search, rules);
            if (!validation.passes()) {
                let errorResponse = {};
                for (let key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) errorResponse[key] = error;
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }

            const { year, season, crop_code } = req.body.search;
            console.log('crop_code',crop_code);
            //  PRELOAD
            const [
                indentStatusData,
                bsp1Data,
                bsp2Data,
                stlData,
                bsp4Data,
                varietyData
            ] = await Promise.all([

                db.indentOfBreederseedModel.findAll({
                    where: { year, season,crop_code },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'icar_freeze'],
                    raw: true
                }),

                db.bspPerformaBspOne.findAll({
                    where: { year, season,crop_code },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'is_final_submit', 'updated_at'],
                    raw: true
                }),

                db.bspPerformaBspTwo.findAll({
                    where: { year, season,crop_code },
                    attributes: ['year', 'season', 'crop_code', 'user_id', 'is_freezed', 'is_inspected', 'updated_at'],
                    raw: true
                }),

                db.stlReportStatusModel.findAll({
                    where: { year, season ,crop_code},
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'status'],
                    raw: true
                }),

                db.availibiltyOfBreederSeed.findAll({
                    where: { year, season,crop_code },
                    attributes: ['year', 'season', 'crop_code', 'variety_code', 'user_id', 'is_final_submit', 'save_as_draft'],
                    raw: true
                }),

                db.varietyModel.findAll({
                    attributes: ['variety_code', 'variety_name'],
                    raw: true
                })
            ]);

            // 🔥 MAPS (FIXED)
            const indentMap = new Map();
            indentStatusData.forEach(r => {
                indentMap.set(`${r.year}_${r.season}_${r.crop_code}_${r.variety_code}`, r);
            });

            const bsp1Map = new Map();
            bsp1Data.forEach(r => {
                bsp1Map.set(`${r.year}_${r.season}_${r.crop_code}_${r.variety_code}_${r.user_id}`, r);
            });

            const bsp2GroupedMap = new Map();
            bsp2Data.forEach(r => {
                const key = `${r.year}_${r.season}_${r.crop_code}_${r.user_id}`;
                if (!bsp2GroupedMap.has(key)) bsp2GroupedMap.set(key, []);
                bsp2GroupedMap.get(key).push(r);
            });

            const stlMap = new Map();
            stlData.forEach(r => {
                stlMap.set(`${r.year}_${r.season}_${r.crop_code}_${r.variety_code}_${r.user_id}`, r);
            });

            const bsp4Map = new Map();
            bsp4Data.forEach(r => {
                bsp4Map.set(`${r.year}_${r.season}_${r.crop_code}_${r.variety_code}_${r.user_id}`, r);
            });

            const varietyMap = new Map();
            varietyData.forEach(r => {
                varietyMap.set(r.variety_code, r.variety_name);
            });

            // QUERY
            const data = await db.indentOfBreederseedModel.findAll({
                where: { year, season,crop_code },
                attributes: [
                    'crop_code', 'variety_code', 'indent_quantity', 'year', 'season',
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    [sequelize.col('m_crop.breeder_id'), 'pdpc_id'],
                    [sequelize.col('bsp_proforma_1.user_id'), 'user_id'],
                    [sequelize.col('bsp_proforma_1->user->agency_detail.agency_name'), 'pdpc_name'],
                    [sequelize.col('bsp_proforma_1->user.username'), 'user_name'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc.bspc_id'), 'bspc_id'],
                    [sequelize.col('bsp_proforma_1->bsp_proforma_1_bspc->user->agency_detail.agency_name'), 'bspc_name']
                ],
                include: [
                    { model: db.cropModel, as: 'm_crop', attributes: [], required: true },
                    {
                        model: db.bspPerformaBspOne,
                        attributes: [],
                        include: [
                            {
                                model: db.userModel,
                                attributes: [],
                                include: [{ model: db.agencyDetailModel, attributes: [] }]
                            },
                            {
                                model: db.bspProformaOneBspc,
                                attributes: [],
                                include: [
                                    {
                                        model: db.userModel,
                                        attributes: [],
                                        include: [{ model: db.agencyDetailModel, attributes: [] }]
                                    }
                                ]
                            }
                        ]
                    }
                ],
                raw: true
            });

            let final_map = {};

            for (let key of data) {

                if (!key.user_id) continue;

                const cropType = key.crop_code.startsWith('A') ? 'agriculture' : 'horticulture';
                const unitKgQ = key.crop_code.startsWith('A') ? 'Qt' : 'kg';

                const mapKey = `${key.crop_code}_${key.variety_code}_${key.user_id}`;

                const varietyName = varietyMap.get(key.variety_code) || key.variety_code;

                let request = {
                    crop_code: key.crop_code,
                    variety_code: key.variety_code,
                    season: key.season,
                    year: key.year,
                    user_id: key.user_id,
                    report: 2
                };

                let bsp1 = this.bspOneStatusReportCheckStatuscheckVariety(request, indentMap, bsp1Map);

                request.user_id = key.bspc_id;
                let bsp2 = this.bspTwoStatusReportCheckStatuscheckVariety(request, bsp2GroupedMap);

                request.report = 3;
                let bsp3 = this.bspTwoStatusReportCheckStatuscheckVariety(request, bsp2GroupedMap);

                let testingLab = this.testingLabStatusVarietyCheck(request, stlMap);
                let bsp4 = this.bspFourStatusVarietyCheck(request, bsp4Map);

                if (!final_map[mapKey]) {
                    final_map[mapKey] = {
                        crop_code: key.crop_code,
                        crop_name: key.crop_name,
                        variety_code: key.variety_code,
                        variety_name: varietyName,
                        indent_quantity: key.indent_quantity,
                        crop_type: cropType,
                        Unit: unitKgQ,
                        pdpc_name: key.pdpc_name,
                        user_name: key.user_name,
                        assigned_to_pdpc_crop_status: key.pdpc_id ? "Yes" : "No",
                        bsp_1_status: bsp1.status,
                        bspc_status: []
                    };
                }

                const exists = final_map[mapKey].bspc_status
                    .some(b => b.bspc_id === key.bspc_id);

                if (!exists && key.bspc_id !== null) {
                    final_map[mapKey].bspc_status.push({
                        bspc_id: key.bspc_id,
                        bspc_name: key.bspc_name,
                        bsp_2_status: bsp2.status,
                        bsp_3_status: bsp3.status,
                        testing_lab_status: testingLab?.status ?? "Pending",
                        bsp_4_status: bsp4?.status ?? "Pending"
                    });
                }
            }

            //  EMPTY BSPC FIX
            Object.keys(final_map).forEach(k => {
                if (!final_map[k].bspc_status.length) {
                    final_map[k].bspc_status.push({
                        bspc_id: null,
                        bspc_name: "NA",
                        bsp_2_status: "Pending",
                        bsp_3_status: "Pending",
                        testing_lab_status: "Pending",
                        bsp_4_status: "Pending"
                    });
                }
            });

            return response(res, status.DATA_AVAILABLE, 200, Object.values(final_map));

        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    };

    static bspOneStatusReportCheckStatuscheckVariety = (req, indentMap, bsp1Map) => {
        const indentKey = `${req.year}_${req.season}_${req.crop_code}_${req.variety_code}`;
        const bspKey = `${req.year}_${req.season}_${req.crop_code}_${req.variety_code}_${req.user_id}`;

        const indentData = indentMap.get(indentKey);
        const bspData = bsp1Map.get(bspKey);

        //  Safety: indent hi nahi hai
        if (!indentData) {
            return { status: "Pending", submit_date: "" };
        }

        //  No BSP1 entry
        if (!bspData) {
            return { status: "Pending", submit_date: "" };
        }

        //  Completed
        if (bspData.is_final_submit == 1) {
            return {
                status: "Completed",
                submit_date: bspData.updated_at || ""
            };
        }

        //  Working
        return {
            status: "Working",
            submit_date: bspData.updated_at || ""
        };
    };

    static bspTwoStatusReportCheckStatuscheckVariety = (req, bsp2GroupedMap) => {

        const key = `${req.year}_${req.season}_${req.crop_code}_${req.user_id}`;
        const data = bsp2GroupedMap.get(key) || [];

        //  No entry
        if (!data.length) {
            return { status: "Pending", submit_date: "" };
        }

        let status = "Working";
        let submit_date = "";

        if (req.report == 2) {
            const allCompleted = data.every(d => d.is_freezed == 1);
            if (allCompleted) {
                status = "Completed";
                submit_date = data[0].updated_at || "";
            }
        }

        if (req.report == 3) {
            const allCompleted = data.every(d => d.is_inspected == true);
            if (allCompleted) {
                status = "Completed";
                submit_date = data[0].updated_at || "";
            }
        }

        return { status, submit_date };
    };

    static testingLabStatusVarietyCheckOld = (req, stlMap) => {
        const key = `${req.year}_${req.season}_${req.crop_code}_${req.variety_code}_${req.user_id}`;
        const data = stlMap.get(key);

        if (!data) return { status: "Pending" };
        if (data.status === "success") return { status: "Completed" };

        return { status: "Working" };
    };

    static testingLabStatusVarietyCheck = (req, stlMap) => {
        const key = `${req.year}_${req.season}_${req.crop_code}_${req.variety_code}_${req.user_id}`;
        const data = stlMap.get(key);

        if (!data) return { status: "Pending" };

        if (data.status === "success") {
            return { status: "Completed" };
        }

        return { status: "Working" };
    };

    static bspFourStatusVarietyCheck = (req, bsp4Map) => {
        const key = `${req.year}_${req.season}_${req.crop_code}_${req.variety_code}_${req.user_id}`;
        const data = bsp4Map.get(key);

        //  No entry
        if (!data) return { status: "Pending" };

        // ✅ Completed
        if (data.is_final_submit == 1) {
            return { status: "Completed" };
        }

        // ⚠ Working (draft)
        if (data.save_as_draft == 1 && data.is_final_submit != 1) {
            return { status: "Working" };
        }

        // ⚠ fallback
        return { status: "Working" };
    };

    static getCropWiseBspcSppDataOld = async (req, res) => {
        try {
            
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }
 
            const rules = {
                year: 'required|string',
                season: 'required|string', 
                crop_type: 'required|string',  
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                const errorResponse = {};
                for (const key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) errorResponse[key] = error;
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }
  
            const {
                year,
                season, 
                crop_type, 
                crop_code, 
                crop_group_code, 
            } = searchData;  
            let cropLike = '%';

            if (req.body.loginedUserid?.crop_group_code) {
                cropLike = `${req.body.loginedUserid.crop_group_code}%`;
            }
            else if (crop_type?.toLowerCase() === 'agriculture') {
                cropLike = 'A%';
            }
            else if (crop_type?.toLowerCase() === 'horticulture') {
                cropLike = 'H%';
            }
            else if (crop_type) {
                cropLike = `${crop_type.charAt(0).toUpperCase()}%`;
            }
             let group_code = crop_group_code ? crop_group_code : ''
             let   data = await db.assignCropNewFlow.findAll({
                    where: {
                        year: year,
                        season:season,
                        crop_code: { [Op.like]: cropLike }, 
                        ...(crop_code && { crop_code }) ,
                        willing_to_praduced: 1 
                    },
                    include: [
                        {
                            model: db.assignBspcCropNewFlow,
                            attributes: [],
                            required: false,
                            include:[
                            {
                               model: db.userModel,
                               attributes: [],
                               required: false,
                               include: [
                                {
                                model: db.agencyDetailModel,
                                attributes: [],
                                required: false, 
                                }
                               ],
                            }, 
                            ]
                        },
                        {
                            model: db.varietyModel,
                            attributes: [],
                            required: false
                        },
                        {
                            model: db.cropModel,
                            attributes: [],
                            required: true,
                            include: [
                              {
                              model: db.cropGroupModel,
                              attributes: [],
                              required: true, 
                              where:{
                                ...(group_code && { group_code }) ,
                              }
                              }
                            ],
                        }, 
                        {
                            model: db.userModel,
                            attributes: [],
                            required: false,
                            include: [
                              {
                              model: db.agencyDetailModel,
                              attributes: [],
                              required: false, 
                              }
                            ],
                        },
                        {
                            model: db.investHarvestingModel,
                            attributes: [],
                            required: false,
                            include:[
                              {
                              model: db.userModel,
                              attributes: [],
                              as: 'investusers', 
                              required: false,
                              include: [
                                {
                                model: db.agencyDetailModel,
                                attributes: [],
                                required: false, 
                                }
                              ],
                              },  
                            ],
                            where: {
                             year: year,
                             season:season,
                             crop_code: { [Op.like]: cropLike }, 
                             ...(crop_code && { crop_code }) ,
                             [Op.and]: [ sequelize.where(
                                sequelize.col('invest_harvesting.user_id'), '=',
                                sequelize.col('assign_crop_bspc_mapping.bspc_id')
                              )
                             ]
                            },
                        },
                    ],
                    attributes: [
                        [sequelize.col('assign_crops.crop_code'), 'crop_code'],
                        [ sequelize.col('assign_crops.variety_code'),'variety_code'], 
                        // [sequelize.col('m_crop_variety.variety_code'), 'variety_code'],
                        [sequelize.col('m_crop_variety.variety_name'), 'variety_name'], 
                        [sequelize.col('user->agency_detail.agency_name'), 'pdpc_name'], 
                        [sequelize.col('user->agency_detail.user_id'), 'pdpc_id'], 
                        [sequelize.col('m_crop.crop_name'), 'crop_name'],
                        [sequelize.col('m_crop->m_crop_group.group_code'), 'group_code'], 
                        [sequelize.col('m_crop->m_crop_group.group_name'), 'group_name'],
                        [sequelize.col('assign_crop_bspc_mapping->user->agency_detail.agency_name'), 'bspc_name'], 
                        [sequelize.col('assign_crop_bspc_mapping.bspc_id'), 'bspc_id'],
                        [sequelize.col('invest_harvesting.spp_id'), 'spp_id'], 
                        [sequelize.col('invest_harvesting->investusers->agency_detail.agency_name'), 'spp_name'],  
                    ], 
                    group: [
                      'assign_crops.crop_code',
                      'assign_crops.variety_code',
                      // 'm_crop_variety.variety_code',
                      'm_crop_variety.variety_name',
                      'm_crop.crop_name', 
                      'm_crop->m_crop_group.group_code',
                      'm_crop->m_crop_group.group_name',
                      'user->agency_detail.agency_name',
                      'user->agency_detail.user_id',
                      'assign_crop_bspc_mapping.bspc_id',
                      'assign_crop_bspc_mapping->user->agency_detail.agency_name',
                      'invest_harvesting.spp_id',
                      'invest_harvesting->investusers->agency_detail.agency_name'
                    ],
                    raw: true,
                    distinct: true,
                });
                const groupedData = {};
                let srNo = 1;

                data.forEach(item => {

                  const group = item.group_name;
                  const crop = item.crop_name;
                  const variety = item.variety_name;
                  const pdpc = item.pdpc_name;

                  if (!groupedData[group]) {
                    groupedData[group] = {
                    "S. No.": String(srNo++),
                    "Crop Group": group,
                    crop_Data: []
                    };
                 }

                let groupObj = groupedData[group];

                let cropObj = groupObj.crop_Data.find(c => c.crop_name === crop);
                if (!cropObj) {
                  cropObj = {
                    crop_name: crop,
                    variety_data: []
                  };
                  groupObj.crop_Data.push(cropObj);
                }

                let varietyObj = cropObj.variety_data.find(v => v.variety_name === variety);
                if (!varietyObj) {
                  varietyObj = {
                  variety_name: variety,
                  pdpc_data: {
                    pdpc_name: pdpc,
                    bspc_spp_data: []
                  }
                  };
                  cropObj.variety_data.push(varietyObj);
                }

                // 🔹 push bspc + spp with id
                varietyObj.pdpc_data.bspc_spp_data.push({
                   bspc_name: item.bspc_name,
                   bspc_id: item.bspc_id,
                   spp_name: item.spp_name,
                   spp_id: item.spp_id
                });

                });

                const result = Object.values(groupedData);
                result.forEach(group => {

                let groupSpan = 0;

                group.crop_Data.forEach(crop => {

                let cropSpan = 0;

                crop.variety_data.forEach(variety => {

                const count = variety.pdpc_data.bspc_spp_data.length;

                variety.row_span = count;
                variety.pdpc_data.row_span = count;

                cropSpan += count;
                });

                crop.row_span = cropSpan;
                groupSpan += cropSpan;
                });

                group.row_span = groupSpan;
                });
                const groupCount = new Set(data.map(item => item.group_code)).size;

          return response(res, status.DATA_AVAILABLE, 200, {
            count: groupCount,
            rows: result
          }); 
        } catch (error) {
            console.error(error);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message
            });
        }
    };

     static getCropWiseBspcSppData = async (req, res) => {
        try {
            const searchData = req.body.search || req.body;

            if (!searchData || Object.keys(searchData).length === 0) {
                return response(res, status.BAD_REQUEST, 400, {
                    message: 'Search data is required'
                });
            }
 
            const rules = {
                year: 'required|string',
                season: 'required|string', 
                crop_type: 'required|string',  
            };

            const validation = new Validator(searchData, rules);
            if (!validation.passes()) {
                const errorResponse = {};
                for (const key in rules) {
                    const error = validation.errors.get(key);
                    if (error.length) errorResponse[key] = error;
                }
                return response(res, status.BAD_REQUEST, 400, errorResponse);
            }
  
            const {
                year,
                season, 
                crop_type, 
                crop_code, 
                crop_group_code, 
            } = searchData;  
            let cropLike = '%';

            if (req.body.loginedUserid?.crop_group_code) {
                cropLike = `${req.body.loginedUserid.crop_group_code}%`;
                // group_code = req.body.loginedUserid.crop_group_code;
            }
            else if (crop_type?.toLowerCase() === 'agriculture') {
                cropLike = 'A%';
            }
            else if (crop_type?.toLowerCase() === 'horticulture') {
                cropLike = 'H%';
            }
            else if (crop_type) {
                cropLike = `${crop_type.charAt(0).toUpperCase()}%`;
            }

             let group_code = crop_group_code ? crop_group_code : ''
             let   data = await db.assignCropNewFlow.findAll({
                    where: {
                        year: year,
                        season:season,
                        crop_code: { [Op.like]: cropLike }, 
                        ...(crop_code && { crop_code }) ,
                        willing_to_praduced: 1 
                    },
                    include: [
                        {
                            model: db.assignBspcCropNewFlow,
                            attributes: [],
                            required: false,
                            include:[
                            {
                               model: db.userModel,
                               attributes: [],
                               required: false,
                               include: [
                                {
                                model: db.agencyDetailModel,
                                attributes: [],
                                required: false, 
                                }
                               ],
                            }, 
                            ]
                        },
                        {
                            model: db.varietyModel,
                            attributes: [],
                            required: false
                        },
                        {
                            model: db.cropModel,
                            attributes: [],
                            required: true,
                            include: [
                              {
                              model: db.cropGroupModel,
                              attributes: [],
                              required: true, 
                              where:{
                                ...(group_code && { group_code }) ,
                              }
                              }
                            ],
                        }, 
                        {
                            model: db.userModel,
                            attributes: [],
                            required: false,
                            include: [
                              {
                              model: db.agencyDetailModel,
                              attributes: [],
                              required: false, 
                              }
                            ],
                        },
                        {
                            model: db.seedProcessingRegister,
                            attributes: [],
                            required: false,
                            include:[
                              {
                              model: db.userModel,
                              attributes: [],
                              as: 'seedusers', 
                              required: false,
                              include: [
                                {
                                model: db.agencyDetailModel,
                                attributes: [],
                                required: false, 
                                }
                              ],
                              },  
                            ],
                            where: {
                             year: year,
                             season:season,
                             crop_code: { [Op.like]: cropLike }, 
                             ...(crop_code && { crop_code }) ,
                             [Op.and]: [ sequelize.where(
                                sequelize.col('seed_processing_register.bspc_id'), '=',
                                sequelize.col('assign_crop_bspc_mapping.bspc_id')
                              )
                             ]
                            },
                        },
                    ],
                    attributes: [
                        [sequelize.col('assign_crops.crop_code'), 'crop_code'],
                        [ sequelize.col('assign_crops.variety_code'),'variety_code'], 
                        // [sequelize.col('m_crop_variety.variety_code'), 'variety_code'],
                        [sequelize.col('m_crop_variety.variety_name'), 'variety_name'], 
                        [sequelize.col('user->agency_detail.agency_name'), 'pdpc_name'], 
                        [sequelize.col('user->agency_detail.user_id'), 'pdpc_id'], 
                        [sequelize.col('m_crop.crop_name'), 'crop_name'],
                        [sequelize.col('m_crop->m_crop_group.group_code'), 'group_code'], 
                        [sequelize.col('m_crop->m_crop_group.group_name'), 'group_name'],
                        [sequelize.col('assign_crop_bspc_mapping->user->agency_detail.agency_name'), 'bspc_name'], 
                        [sequelize.col('assign_crop_bspc_mapping.bspc_id'), 'bspc_id'],
                        [sequelize.col('seed_processing_register.user_id'), 'spp_id'], 
                        [sequelize.col('seed_processing_register->seedusers->agency_detail.agency_name'), 'spp_name'],  
                    ], 
                    group: [
                      'assign_crops.crop_code',
                      'assign_crops.variety_code',
                      // 'm_crop_variety.variety_code',
                      'm_crop_variety.variety_name',
                      'm_crop.crop_name', 
                      'm_crop->m_crop_group.group_code',
                      'm_crop->m_crop_group.group_name',
                      'user->agency_detail.agency_name',
                      'user->agency_detail.user_id',
                      'assign_crop_bspc_mapping.bspc_id',
                      'assign_crop_bspc_mapping->user->agency_detail.agency_name',
                      'seed_processing_register.user_id',
                      'seed_processing_register->seedusers->agency_detail.agency_name'
                    ],
                    raw: true,
                    distinct: true,
                    logging: false
                });
                const groupedData = {};
                let srNo = 1;

                data.forEach(item => {

                  const group = item.group_name;
                  const crop = item.crop_name;
                  const variety = item.variety_name;
                  const pdpc = item.pdpc_name;

                  if (!groupedData[group]) {
                    groupedData[group] = {
                    "S. No.": String(srNo++),
                    "Crop Group": group,
                    crop_Data: []
                    };
                 }

                let groupObj = groupedData[group];

                let cropObj = groupObj.crop_Data.find(c => c.crop_name === crop);
                if (!cropObj) {
                  cropObj = {
                    crop_name: crop,
                    variety_data: []
                  };
                  groupObj.crop_Data.push(cropObj);
                }

                let varietyObj = cropObj.variety_data.find(v => v.variety_name === variety);
                if (!varietyObj) {
                  varietyObj = {
                  variety_name: variety,
                  pdpc_data: {
                    pdpc_name: pdpc,
                    bspc_spp_data: []
                  }
                  };
                  cropObj.variety_data.push(varietyObj);
                }

                // 🔹 push bspc + spp with id
                varietyObj.pdpc_data.bspc_spp_data.push({
                   bspc_name: item.bspc_name,
                   bspc_id: item.bspc_id,
                   spp_name: item.spp_name,
                   spp_id: item.spp_id
                });

                });

                const result = Object.values(groupedData);
                result.forEach(group => {

                let groupSpan = 0;

                group.crop_Data.forEach(crop => {

                let cropSpan = 0;

                crop.variety_data.forEach(variety => {

                const count = variety.pdpc_data.bspc_spp_data.length;

                variety.row_span = count;
                variety.pdpc_data.row_span = count;

                cropSpan += count;
                });

                crop.row_span = cropSpan;
                groupSpan += cropSpan;
                });

                group.row_span = groupSpan;
                });
                const groupCount = new Set(data.map(item => item.group_code)).size;

          return response(res, status.DATA_AVAILABLE, 200, {
            count: groupCount,
            rows: result
          }); 
        } catch (error) {
            console.error(error);
            return response(res, status.UNEXPECTED_ERROR, 501, {
                error: error.message
            });
        }
    };

    static getPdpcBspcSppMappingYear = async (req, res) => {
    try {

        const yearsData = await db.assignCropsNewFlow.findAll({
            where: {
                is_active: 1
            },
            attributes: [
                [
                    sequelize.fn(
                        'DISTINCT',
                        sequelize.col('year')
                    ),
                    'year'
                ]
            ],
            order: [['year', 'DESC']],
            raw: true
        });

        const formattedYears = yearsData
            .filter(item => item.year && !isNaN(item.year))
            .map(item => {
                const year = parseInt(item.year);
                return `${year}-${(year + 1).toString().slice(-2)}`;
            });

        const uniqueYears = [...new Set(formattedYears)];

        if (uniqueYears.length > 0) {
            return response(
                res,
                status.DATA_AVAILABLE,
                200,
                uniqueYears
            );
        }

        return response(
            res,
            status.DATA_NOT_AVAILABLE,
            201,
            []
        );

    } catch (error) {

        return response(
            res,
            status.UNEXPECTED_ERROR,
            501,
            []
        );

    }
    };
    static getPdpcBspcSppMappingSeason = async (req, res) => {
    try {

        let rules = {
            year: 'required|string'
        };

        let validation = new Validator(
            req.body.search,
            rules
        );

        const isValidData = validation.passes();

        if (!isValidData) {

            let errorResponse = {};

            for (let key in rules) {
                const error = validation.errors.get(key);

                if (error.length) {
                    errorResponse[key] = error;
                }
            }

            return response(
                res,
                status.BAD_REQUEST,
                400,
                errorResponse
            );

        }

        const year = req.body.search.year;

        const yearNumber = parseInt(
            year.split('-')[0]
        );

        const seasonsData =
            await db.assignCropsNewFlow.findAll({

                where: {
                    year: yearNumber,
                    is_active: 1
                },

                attributes: [
                    [
                        sequelize.fn(
                            'DISTINCT',
                            sequelize.col('season')
                        ),
                        'season'
                    ]
                ],

                order: [['season', 'ASC']],
                raw: true

            });

        const seasons = seasonsData
            .map(item => item.season)
            .filter(
                season =>
                    season &&
                    season.trim() !== ''
            );

        if (seasons.length > 0) {

            return response(
                res,
                status.DATA_AVAILABLE,
                200,
                seasons
            );

        }

        return response(
            res,
            status.DATA_NOT_AVAILABLE,
            201,
            []
        );

    } catch (error) {

        return response(
            res,
            status.UNEXPECTED_ERROR,
            501,
            []
        );

    }
    };
    static getPdpcBspcSppMappingCrops = async (req, res) => {
        try {

            let rules = {
                year: 'required|string',
                season: 'required|string'
            };

            let validation = new Validator(
                req.body.search,
                rules
            );

            const isValidData = validation.passes();

            if (!isValidData) {

                let errorResponse = {};

                for (let key in rules) {

                    const error =
                        validation.errors.get(key);

                    if (error.length) {
                        errorResponse[key] = error;
                    }

                }

                return response(
                    res,
                    status.BAD_REQUEST,
                    400,
                    errorResponse
                );

            }

            const {
                year,
                season
            } = req.body.search;

            const yearNumber = parseInt(
                year.split('-')[0]
            );

            let seasonCode = season;

            if (season === 'Kharif') {
                seasonCode = 'K';
            } else if (season === 'Rabi') {
                seasonCode = 'R';
            }

            const cropsData =
                await db.assignCropsNewFlow.findAll({

                    where: {
                        year: yearNumber,
                        season: seasonCode,
                        is_active: 1
                    },

                    attributes: [
                        [
                            sequelize.fn(
                                'DISTINCT',
                                sequelize.col('crop_code')
                            ),
                            'crop_code'
                        ]
                    ],

                    raw: true

                });

            let cropTypes = cropsData
                .map(item => {

                    const cropCode =
                        item.crop_code || '';

                    if (
                        cropCode.startsWith('A0')
                    ) {
                        return 'agriculture';
                    }

                    if (
                        cropCode.startsWith('H0')
                    ) {
                        return 'horticulture';
                    }

                    return null;

                })

                .filter(item => item);

            cropTypes = [
                ...new Set(cropTypes)
            ];

            if (cropTypes.length > 0) {

                return response(
                    res,
                    status.DATA_AVAILABLE,
                    200,
                    cropTypes
                );

            }

            return response(
                res,
                status.DATA_NOT_AVAILABLE,
                201,
                []
            );

        } catch (error) {

            return response(
                res,
                status.UNEXPECTED_ERROR,
                501,
                []
            );

        }
    };

    static getPdpcBspcSppMappingCropGroups = async (req, res) => {
    try {

        const cropTypeFromRequest = req.body.crop_code;

        let cropTypeFilter = {};

        if (cropTypeFromRequest === 'Agriculture' || cropTypeFromRequest === 'agriculture') {
        cropTypeFilter.crop_code = { [Op.like]: 'A%' };
        } else if (cropTypeFromRequest === 'Horticulture' || cropTypeFromRequest === 'horticulture') {
        cropTypeFilter.crop_code = { [Op.like]: 'H%' };
        }
        // Get distinct crop codes from assignCropsNewFlow
        const assignCropData = await db.assignCropsNewFlow.findAll({
            attributes: [
                [
                    sequelize.fn(
                        'DISTINCT',
                        sequelize.col('crop_code')
                    ),
                    'crop_code'
                ]
            ],
            where: {
                is_active: 1
            },
            raw: true
        });

        const cropCodes = assignCropData
            .map(item => item.crop_code)
            .filter(item => item);

            let group_code = '';

            if (req.body.loginedUserid?.crop_group_code) {
                group_code = req.body.loginedUserid.crop_group_code;
            }
        // Get group codes from cropModel
        const cropData = await cropModel.findAll({
            attributes: [
                'group_code'
            ],
            // where: {
            //     crop_code: {
            //         [Op.in]: cropCodes
            //     }
            // },
            where: {
                ...(group_code && { group_code }),
                crop_code: {
                    [Op.in]: cropCodes
                },
                ...(cropTypeFilter.crop_code && {
                    crop_code: {
                        [Op.in]: cropCodes,
                        [Op.like]: cropTypeFilter.crop_code[Op.like]
                    }
                })
            },
            raw: true
        });

        const groupCodes = [
            ...new Set(
                cropData.map(
                    item => item.group_code
                )
            )
        ];

        // Get group names
        const data = await cropGroupModel.findAll({
            attributes: [
                'group_name',
                'group_code'
            ],
            where: {
                group_code: {
                    [Op.in]: groupCodes
                }
            },
            order: [
                ['group_name', 'ASC']
            ],
            raw: true
        });

        return response(
            res,
            status.DATA_AVAILABLE,
            200,
            data
        );

    } catch (error) {

        console.log(
            "viewCropGroup Error",
            error
        );

        return response(
            res,
            status.UNEXPECTED_ERROR,
            500,
            []
        );

    }
    };
    static getPdpcBspcSppMappingCropName = async (req, res) => {
        try {

            let rules = {
                group_code: 'required|string'
            };

            let validation = new Validator(
                req.body.search,
                rules
            );

            const isValidData =
                validation.passes();

            if (!isValidData) {

                let errorResponse = {};

                for (let key in rules) {

                    const error =
                        validation.errors.get(key);

                    if (error.length) {

                        errorResponse[key] = error;

                    }

                }

                return response(
                    res,
                    status.BAD_REQUEST,
                    400,
                    errorResponse
                );

            }

            const {
                group_code
            } = req.body.search;

            // Get crops from cropModel
            const cropData =
            await cropModel.findAll({

                attributes: [
                    'crop_code',
                    'crop_name'
                ],

                where: {
                    group_code: group_code
                },

                raw: true

            });

            const cropCodes =
                cropData.map(
                    item => item.crop_code
                );

            // Get existing crop codes from assignCropsNewFlow
            const assignCropData =
            await db.assignCropsNewFlow.findAll({

                attributes: [
                    [
                        sequelize.fn(
                            'DISTINCT',
                            sequelize.col(
                                'crop_code'
                            )
                        ),
                        'crop_code'
                    ]
                ],

                where: {
                    crop_code: {
                        [Op.in]: cropCodes
                    },
                    is_active: 1
                },

                raw: true

            });

            const availableCropCodes =
                assignCropData.map(
                    item => item.crop_code
                );

            // Filter crop names
            const data =
                cropData

                .filter(
                    item =>
                    availableCropCodes.includes(
                        item.crop_code
                    )
                )

                .map(item => ({
                    crop_name:
                        item.crop_name,

                    crop_code:
                        item.crop_code
                }));

            if (
                data &&
                data.length
            ) {

                return response(
                    res,
                    status.DATA_AVAILABLE,
                    200,
                    data
                );

            }

            return response(
                res,
                status.DATA_NOT_AVAILABLE,
                201,
                []
            );

        } catch (error) {

            console.log(
                "getPdpcBspcSppMappingCropName Error",
                error
            );

            return response(
                res,
                status.UNEXPECTED_ERROR,
                500,
                []
            );

        }
    };
}
module.exports = IndentorController
