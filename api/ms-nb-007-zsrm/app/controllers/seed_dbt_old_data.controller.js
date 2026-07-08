
require('dotenv').config()
const response = require('../_helpers/response')
const sequelize = require('sequelize');
const { Op, col, fn } = require('sequelize');
const db = require("../models");
const status = require('../_helpers/status.conf')

const seedDbtReportOldDataController = {
    /**
  * @param {*} req 
  * @param {*} res 
  * @returns 
  */
    //============================seed dbt benefit old data========================================

    getSeedDBTAllDistrictData: async (req, res) => {
        try {

            const userId = req.body.loginedUserid.id;

            const user = await db.userModel.findOne({
                where: {
                    id: userId, user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ['id', 'user_type']
            });

            if (!user) {
                return res.send({
                    status: true,
                    data: []
                });
            }

            const state = await db.districtModel.findAll({
                where: {
                    state_code: req.body.state_code
                },
                attributes: ['id', 'district_code', 'district_name']
            });

            return res.send({
                status: true,
                data: state
            });
        } catch (error) {
            console.log(error);
            return res.send({
                status: false,
                data: []
            });
        }
    },
    getSeedDbtBenefinicaryDetailData: async function (req, res) {
        try {
            const userId = req.body.loginedUserid.id;
            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", 'user_type']
            });

            if (!user) {
                return res.send({ status: true, data: [] });
            }
            const { statecode, districtcode, villagecode, sub_district_code, blockcode } = req.body;
            const stateCodes = Array.isArray(statecode) ? statecode : [statecode];
            const districtCodes = Array.isArray(districtcode) ? districtcode : [districtcode];
            const villageCodes = Array.isArray(villagecode) ? villagecode : [villagecode];
            const subDistrictCodes = Array.isArray(sub_district_code) ? sub_district_code : [sub_district_code];
            const blockCodes = Array.isArray(blockcode) ? blockcode : [blockcode];
            const cleanStateCodes = stateCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanDistrictCodes = districtCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanVillageCodes = villageCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanSubDistrictCodes = subDistrictCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanBlockCodes = blockCodes.filter(v => v !== null && v !== undefined && v !== '');
            if (!cleanStateCodes.length) {
                return res.status(400).json({ status: false, message: "State code is required" });
            }
            if (!cleanDistrictCodes.length) {
                return res.status(400).json({ status: false, message: "District code is required" });
            }
            const villageRequired = cleanSubDistrictCodes.length > 0 || cleanVillageCodes.length > 0;
            const rawData = await db.seedDBTBeneficiaryDetailsOldDataModel.findAll({
                attributes: ['seedbeneficiaryid', 'unique_benid', 'fd_id', 'fd_idold',
                    'scheme', 'farmer_name', 'farmer_name_local', 'father_name', 'father_husband', 'cast_category', 'homeaddress', 'aadharno', 'aadharflag', 'phone', 'mobileno', 'emailid', 'gender', 'schemespecificuniqueno', 'villagecode', 'panchayatcode', 'blockcode', 'sub_district_code', 'districtcode', 'statecode',
                    'pincode', 'farmer_category',
                    'user_level'],
                include: [
                    {
                        model: db.blockModel,
                        as: "m_block",
                        required: true,
                        where: cleanBlockCodes.length
                            ? { block_code: { [Op.in]: cleanBlockCodes } }
                            : undefined,
                        attributes: ["block_code", "block_name"],
                        include: [
                            {
                                model: db.districtModel,
                                as: "m_district",
                                required: true,
                                attributes: ["district_code", "district_name"],
                                where: { district_code: { [Op.in]: cleanDistrictCodes } },
                                include: [
                                    {
                                        model: db.stateModel,
                                        as: "m_state",
                                        required: true,
                                        attributes: ["state_code", "state_name"],
                                        where: { state_code: { [Op.in]: cleanStateCodes }, is_state: 1 }
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        model: db.villageModel,
                        as: "m_village",
                        required: villageRequired,

                        where: cleanVillageCodes.length
                            ? { village_code: { [Op.in]: cleanVillageCodes } }
                            : undefined,
                        attributes: ["village_code", "village_name"],
                        include: [
                            {
                                model: db.subDistrictModel,
                                as: "m_sub_district",
                                required: cleanSubDistrictCodes.length > 0,
                                attributes: ["sub_district_name", "sub_district_code"],
                                where: cleanSubDistrictCodes.length
                                    ? { is_active: true, sub_district_code: { [Op.in]: cleanSubDistrictCodes } }
                                    : { is_active: true }
                            }
                        ]
                    },
                    {
                        model: db.categoriesModel,
                        attributes: ["id", "category_name"],
                        where: { is_active: true }
                    }
                ],
                raw: true
            });
            if (!rawData || rawData.length === 0) {
                return res.status(200).json({
                    status: true,
                    message: "No data found for selected State and District",
                    data: []
                });
            }
            const result = rawData
                .filter(item => item["m_block.block_code"])
                .map(item => ({
                    name: item.farmer_name,
                    father_name: item.father_name,
                    gender: item.gender,
                    contact_person_mobile: item.mobileno,
                    farmer_type: item.farmer_category,
                    block_name: item["m_block.block_name"] || null,
                    block_code: item["m_block.block_code"] || null,
                    district_name: item["m_block.m_district.district_name"] || null,
                    district_code: item["m_block.m_district.district_code"] || null,
                    state_name: item["m_block.m_district.m_state.state_name"] || null,
                    state_code: item["m_block.m_district.m_state.state_code"] || null,
                    village_name: item["m_village.village_name"] || null,
                    village_code: item["m_village.village_code"] || null,
                    sub_district_name: item["m_village.m_sub_district.sub_district_name"] || null,
                    sub_district_code: item["m_village.m_sub_district.sub_district_code"] || null,
                    cast_id: item["m_category.id"] || null,
                    cast: item["m_category.category_name"] || null
                }));

            return res.json({ status: true, data: result });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ status: false, message: "Something went wrong" });
        }
    },
    getAllYearSeedDBT: async (req, res) => {
        try {
            const userId = req.body.loginedUserid.id;
            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type"],
                include: [
                    {
                        model: db.agencyDetailModel,
                        as: "agency_detail",
                        attributes: ["user_id", "state_id"]
                    }
                ],
                raw: true
            });

            if (!user) {
                return res.send({ status: true, data: [] });
            }

            const formattedUser = {
                user_id: user["agency_detail.user_id"],
                user_type: user.user_type,
                state_id: user["agency_detail.state_id"]
            };

            let year;

            if (formattedUser.user_type === "IN") {
                year = await db.seedDBTBenfitOldDataModel.findAll({
                    include: [
                        {
                            model: db.seedDBTBeneficiaryDetailsOldDataModel,
                            required: true,
                            attributes: [],
                            where: {
                                statecode: formattedUser.state_id
                            }
                        }
                    ],
                    attributes: [
                        [sequelize.fn("DISTINCT", sequelize.col("finyear")), "finyear"]
                    ],
                    order: [["finyear", "DESC"]],
                    raw: true
                });
            } else {
                year = await db.seedDBTBenfitOldDataModel.findAll({
                    attributes: [
                        [sequelize.fn("DISTINCT", sequelize.col("finyear")), "finyear"]
                    ],
                    order: [["finyear", "DESC"]],
                    raw: true
                });
            }

            if (year && year.length > 0) {
                return response(res, status.DATA_AVAILABLE, 200, year);
            }

            return response(res, status.DATA_NOT_AVAILABLE, 204, []);

        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 501);
        }
    },
    getAllSeasonSeedDBT: async (req, res) => {
        try {
            const userId = req.body.loginedUserid.id;
            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type"],
                include: [{
                    model: db.agencyDetailModel,
                    as: "agency_detail",
                    attributes: ["user_id", "state_id"]
                }],
                raw: true
            });

            if (!user) {
                return res.send({ status: true, data: [] });
            }

            const stateId = user["agency_detail.state_id"];
            const userType = user.user_type;

            const query = {
                include: [{
                    model: db.seasonModel,
                    required: true,
                    attributes: ["season_code", "season"]
                }],
                attributes: ["season"],
                group: [
                    "seed_dbt_benefit_old_data.season",
                    "m_season.season",
                    "m_season.id"
                ],
                raw: true

            };

            if (userType === "IN") {
                query.include.push({
                    model: db.seedDBTBeneficiaryDetailsOldDataModel,
                    required: true,
                    attributes: [],
                    where: {
                        statecode: stateId
                    }
                });
            }

            const season = await db.seedDBTBenfitOldDataModel.findAll(query);
            if (season?.length) {
                const seen = new Set();
                const seasonList = season
                    .filter(item => {
                        const key = item.season;
                        if (seen.has(key)) return false;
                        seen.add(key);
                        return true;
                    })
                    .map(item => ({
                        season_name: item['m_season.season'],
                        season_code: item.season
                    }));

                return res.json({
                    status: true, data: seasonList
                });

            }

            return response(res, status.DATA_NOT_AVAILABLE, 204, []);

        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 501);
        }
    },
    getAllCropSeedDBTDetails: async function (req, res) {
        try {
            const userId = req.body.loginedUserid.id;

            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type"],
                include: [{
                    model: db.agencyDetailModel,
                    as: "agency_detail",
                    attributes: ["user_id", "state_id"]
                }],
                raw: true
            });

            if (!user) {
                return res.json({ status: false, data: [] });
            }

            const stateId = user["agency_detail.state_id"];
            const userType = user.user_type;

            const { group_code } = req.body;

            const query = {
                attributes: ['cropcd'],
                include: [
                    {
                        model: db.cropModel,
                        required: true,
                        attributes: ['id', 'crop_code', 'crop_name', 'group_code'],
                        where: {
                            group_code: {
                                [Op.in]: Array.isArray(group_code)
                                    ? group_code
                                    : [group_code]
                            }
                        }
                    }
                ],
                raw: true
            };

            // IN user ke liye state filter
            if (userType === "IN") {
                query.include.push({
                    model: db.seedDBTBeneficiaryDetailsOldDataModel,
                    required: true,
                    attributes: [],
                    where: {
                        statecode: stateId
                    }
                });
            }

            const details = await db.seedDBTBenfitOldDataModel.findAll(query);

            if (!details?.length) {
                return res.json({
                    status: false,
                    data: []
                });
            }

            const seen = new Set();

            const cropList = details
                .filter(item => {
                    const key = item["m_crop.crop_code"];
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                })
                .map(item => ({
                    crop_id: item["m_crop.id"],
                    crop_code: item["m_crop.crop_code"],
                    crop_name: item["m_crop.crop_name"]
                }));

            return res.json({
                status: true,
                data: cropList
            });

        } catch (err) {
            console.error(err);
            return res.status(500).json({
                status: false,
                message: "Something went wrong"
            });
        }
    },
    getAllVarietySeedDBTDetails: async function (req, res) {
        try {
            const userId = req.body.loginedUserid.id;

            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type"],
                include: [{
                    model: db.agencyDetailModel,
                    as: "agency_detail",
                    attributes: ["state_id"]
                }],
                raw: true
            });

            if (!user) {
                return res.json({
                    status: false,
                    data: []
                });
            }

            const stateId = user["agency_detail.state_id"];
            const userType = user.user_type;

            const cropCodes = Array.isArray(req.body.crop_code)
                ? req.body.crop_code
                : [req.body.crop_code];

            const query = {
                attributes: ["cropcd"],
                where: {
                    cropcd: {
                        [Op.in]: cropCodes
                    }
                },
                include: [
                    {
                        model: db.varietyModel,
                        required: true,
                        attributes: [
                            "id",
                            "variety_code",
                            "variety_name",
                            "crop_code"
                        ],

                    }
                ],
                raw: true
            };


            if (userType === "IN") {
                query.include.push({
                    model: db.seedDBTBeneficiaryDetailsOldDataModel,
                    required: true,
                    attributes: [],
                    where: {
                        statecode: stateId
                    }
                });
            }

            const details = await db.seedDBTBenfitOldDataModel.findAll(query);

            if (!details?.length) {
                return res.json({
                    status: false,
                    data: []
                });
            }

            const seen = new Set();

            const varietyList = details
                .filter(item => {
                    const varietyCode =
                        item["m_crop_variety.variety_code"];

                    if (seen.has(varietyCode)) {
                        return false;
                    }

                    seen.add(varietyCode);
                    return true;
                })
                .map(item => ({
                    variety_id: item["m_crop_variety.id"],
                    variety_name: item["m_crop_variety.variety_name"],
                    variety_code: item["m_crop_variety.variety_code"]
                }));

            return res.json({
                status: true,
                data: varietyList
            });

        } catch (err) {
            console.error(err);
            return res.status(500).json({
                status: false,
                message: "Something went wrong"
            });
        }
    },
    getAllCropGroupSeedDBTDetails: async (req, res) => {
        try {
            const user = await db.userModel.findOne({
                where: {
                    id: req.body.loginedUserid.id,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type"],
                include: [{
                    model: db.agencyDetailModel,
                    as: "agency_detail",
                    attributes: ["state_id"]
                }],
                raw: true
            });

            if (!user) {
                return res.status(404).json({
                    status: false,
                    message: "User Not Found"
                });
            }

            const stateId = user["agency_detail.state_id"];
            const userType = user.user_type;

            const finyears = Array.isArray(req.body.finyear)
                ? req.body.finyear
                : [req.body.finyear];

            const seasons = Array.isArray(req.body.season)
                ? req.body.season
                : [req.body.season];

            if (!finyears.length || !seasons.length) {
                return res.status(400).json({
                    status: false,
                    message: "finyear and season are required"
                });
            }

            const query = {
                attributes: ["cropcd"],
                where: {
                    finyear: {
                        [Op.in]: finyears
                    },
                    season: {
                        [Op.in]: seasons
                    }
                },
                include: [
                    {
                        model: db.cropModel,
                        required: true,
                        attributes: [
                            "id",
                            "crop_code",
                            "group_code"
                        ],
                        include: [
                            {
                                model: db.cropGroupModel,
                                required: true,
                                attributes: [
                                    "id",
                                    "group_code",
                                    "group_name"
                                ]
                            }
                        ]
                    }
                ],
                raw: true
            };

            // IN user ke liye state filter
            if (userType === "IN") {
                query.include.push({
                    model: db.seedDBTBeneficiaryDetailsOldDataModel,
                    required: true,
                    attributes: [],
                    where: {
                        statecode: stateId
                    }
                });
            }

            const details = await db.seedDBTBenfitOldDataModel.findAll(query);

            const seen = new Set();

            const groupList = details
                .filter(item => {
                    const groupCode = item["m_crop.group_code"];

                    if (seen.has(groupCode)) {
                        return false;
                    }

                    seen.add(groupCode);
                    return true;
                })
                .map(item => ({
                    group_id: item["m_crop.m_crop_group.id"],
                    group_code: item["m_crop.group_code"],
                    group_name: item["m_crop.m_crop_group.group_name"]
                }));

            return response(
                res,
                status.DATA_AVAILABLE,
                200,
                groupList
            );

        } catch (error) {
            console.log(error);
            return res.status(500).json({
                status: false,
                message: "Something went wrong"
            });
        }
    },
    getAllDetailsSeeedDivisionData: async function (req, res) {
        try {
            const userId = req.body.loginedUserid.id;
            const user = await db.userModel.findOne({
                where: {
                    id: userId, user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type"]
            });

            if (!user) {
                return res.send({ status: true, data: [] });
            }

            const { season, finyear, cropcd, varietycd, groupcd } = req.body;
            const seasonCodes = Array.isArray(season) ? season : [season];
            const yearCodes = Array.isArray(finyear) ? finyear : [finyear];
            const cropCodes = Array.isArray(cropcd) ? cropcd : [cropcd];
            const cropGrpCodes = Array.isArray(groupcd) ? groupcd : [groupcd];
            const varietyCodes = Array.isArray(varietycd) ? varietycd : [varietycd];
            if (!season || !finyear) {
                return res.status(400).json({
                    status: false,
                    message: "year and season are mandatory"
                });
            }
            const cleanYearCodes = yearCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanSeasonCodes = seasonCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanVarietyCodes = varietyCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanCropGrpCodes = cropGrpCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanCropCodes = cropCodes.filter(v => v !== null && v !== undefined && v !== '');
            const rawData = await db.seedDBTBenfitOldDataModel.findAll({
                where: {
                    finyear: { [Op.in]: cleanYearCodes },
                    season: { [Op.in]: cleanSeasonCodes },
                    ...(cleanCropCodes.length > 0 && {
                        cropcd: { [Op.in]: cleanCropCodes }
                    }),
                    ...(cleanVarietyCodes.length > 0 && {
                        varietycd: { [Op.in]: cleanVarietyCodes }
                    })
                },
                include: [
                    {
                        model: db.cropModel,
                        as: 'm_crop',
                        required: true,
                        attributes: ["crop_code", "crop_name", "group_code"],
                        include: [
                            {
                                model: db.cropGroupModel,
                                as: 'm_crop_group',
                                required: cleanCropGrpCodes.length > 0,
                                attributes: ["group_code", "group_name"],
                                // ✅ Fix 3: filter should use cropGrpCodes not cleanCropCodes
                                where: cleanCropGrpCodes.length > 0
                                    ? { group_code: { [Op.in]: cropGrpCodes } }
                                    : undefined,
                            }
                        ]
                    },
                    {
                        model: db.varietyModel,
                        required: true,
                        attributes: ["variety_code", "variety_name"],
                    },
                    {
                        model: db.seasonModel,
                        required: true,
                        attributes: ['season_code', 'season']
                    },
                    {
                        model: db.seedDBTBeneficiaryDetailsOldDataModel,
                        required: true,
                        attributes: ["statecode", 'districtcode', 'farmer_name', 'father_name'],
                        include: [{
                            model: db.blockModel,
                            as: "m_block",
                            required: true,
                            attributes: ["block_code", "block_name"],
                            include: [
                                {
                                    model: db.districtModel,
                                    as: "m_district",
                                    required: true,
                                    attributes: ["district_code", "district_name"],
                                    include: [
                                        {
                                            model: db.stateModel,
                                            as: "m_state",
                                            required: true,
                                            attributes: ["state_code", "state_name"],
                                        }
                                    ]
                                }
                            ]
                        },]
                    }
                ],
                attributes: ['season', 'cropcd', 'finyear', 'varietycd', 'seedbeneficiaryid', 'groupcd', 'type_of_seed_distributed', 'quantityofseed_distributed', 'unit_qnty_of_seed_distributed', 'unit_qnty_of_seed_produced', 'seed_produced_type', 'seedamount', 'statetopup', 'seedsubsidyamount', 'kind_or_cash', 'electronic_or_other', 'fundtransfer', 'seed_benefit_programe', 'totalseedsubsidyamount', 'totalseedamount', 'user_level'],
                raw: true,
            });
            const formattedData = rawData.map(item => ({
                id: item.id,
                year: item.finyear,
                season: item['m_season.season'],
                crop_code: item.cropcd,
                crop_name: item['m_crop.crop_name'],
                group_code: item['m_crop.group_code'],
                group_name: item['m_crop.m_crop_group.group_name'],
                variety_code: item.varietycd,
                variety_name: item['m_crop_variety.variety_name'],
                asst_quantity: item.seedamount,
                quantity_seed_distributed: item.quantityofseed_distributed,
                total_asst_quantity: item.seedsubsidyamount,
                mode: item.kind_or_cash,
                farmer_name: item['seed_dbt_beneficiary_details_old_datum.farmer_name'],
                father_name: item['seed_dbt_beneficiary_details_old_datum.father_name'],
                father_hushand: item['seed_dbt_beneficiary_details_old_datum.father_hushand'],
                state: item['seed_dbt_beneficiary_details_old_datum.m_block.m_district.m_sta'],
                state_code: item['seed_dbt_beneficiary_details_old_datum.statecode'],
                district: item['seed_dbt_beneficiary_details_old_datum.m_block.m_district.distr'],
                district_code: item['seed_dbt_beneficiary_details_old_datum.districtcode']
            }));
            const finalResponse = fstransformData(formattedData);
            return res.json({ status: true, data: finalResponse });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ status: false, message: "Something went wrong" });
        }
    },
}

function fstransformData(rows) {
    const FIELDS = [
        'asst_quantity', 'quantity_seed_distributed', , 'total_asst_quantity'
    ];

    const emptyTotals = () => {
        const obj = {};
        FIELDS.forEach(f => obj[f] = 0);
        return obj;
    };

    const convertValue = (val, unit) =>
        unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);

    const tree = {};

    rows.forEach(row => {
        const {
            year, season,
            group_code, group_name,
            crop_code, crop_name,
            variety_code, variety_name, father_name, farmer_name,
            unit, mode, state, state_code, district, district_code
        } = row;

        tree[year] ??= { year, totals: emptyTotals(), states: {} };
        tree[year].states[state_code] ??= {
            state_code, state,
            totals: emptyTotals(),
            districts: {}
        };
        tree[year].states[state_code].districts[district_code] ??= {
            district_code, district,
            totals: emptyTotals(),
            seasons: {}
        }

        tree[year].states[state_code].districts[district_code].seasons[season] ??= {
            season,
            totals: emptyTotals(),
            groups: {}
        };

        tree[year].states[state_code].districts[district_code].seasons[season].groups[group_code] ??= {
            group_code,
            group_name,
            totals: emptyTotals(),
            crops: {}
        };

        const groupObj = tree[year].states[state_code].districts[district_code].seasons[season].groups[group_code];

        groupObj.crops[crop_code] ??= {
            crop_code,
            crop_name,
            totals: emptyTotals(),
            varieties: {}
        };

        const cropObj = groupObj.crops[crop_code];

        cropObj.varieties[variety_code] ??= {
            variety_code,
            variety_name,
            totals: emptyTotals(),
            records: []
        };

        const variety = cropObj.varieties[variety_code];

        FIELDS.forEach(f => {
            variety.totals[f] += convertValue(row[f], unit);
        });

        variety.records.push({
            ...row,
            ...FIELDS.reduce((a, f) => {
                a[f] = convertValue(row[f], unit);
                return a;
            }, {}),
            unit: 'qt'
        });
    });

    const grandTotals = emptyTotals();
    let grandRecords = 0;

    const years = Object.values(tree).map(yearObj => {

        FIELDS.forEach(f => yearObj.totals[f] = 0);
        let yearRows = 0;

        const states = Object.values(yearObj.states).map(stateObj => {

            FIELDS.forEach(f => stateObj.totals[f] = 0);
            let stateRows = 0;

            const districts = Object.values(stateObj.districts).map(districtObj => {

                FIELDS.forEach(f => districtObj.totals[f] = 0);
                let districtRows = 0;

                const seasons = Object.values(districtObj.seasons).map(seasonObj => {

                    FIELDS.forEach(f => seasonObj.totals[f] = 0);
                    let seasonRows = 0;

                    const groups = Object.values(seasonObj.groups).map(groupObj => {

                        FIELDS.forEach(f => groupObj.totals[f] = 0);
                        let groupRows = 0;

                        const crops = Object.values(groupObj.crops).map(cropObj => {

                            FIELDS.forEach(f => cropObj.totals[f] = 0);
                            let cropRows = 0;

                            const varieties = Object.values(cropObj.varieties).map(varietyObj => {

                                varietyObj.rowspan = varietyObj.records.length;

                                cropRows += varietyObj.records.length;

                                FIELDS.forEach(f => {
                                    cropObj.totals[f] += varietyObj.totals[f];
                                });

                                return varietyObj;
                            });

                            cropObj.totalRecords = cropRows;

                            FIELDS.forEach(f => {
                                groupObj.totals[f] += cropObj.totals[f];
                            });

                            groupRows += cropRows + 1; // crop total row

                            return {
                                ...cropObj,
                                varieties
                            };
                        });

                        groupObj.totalRecords = groupRows;

                        FIELDS.forEach(f => {
                            seasonObj.totals[f] += groupObj.totals[f];
                        });

                        seasonRows += groupRows + 1; // group total row

                        return {
                            ...groupObj,
                            crops
                        };
                    });

                    seasonObj.totalRecords = seasonRows;

                    FIELDS.forEach(f => {
                        districtObj.totals[f] += seasonObj.totals[f];
                    });

                    districtRows += seasonRows + 1; // season total row

                    return {
                        ...seasonObj,
                        groups
                    };
                });

                districtObj.totalRecords = districtRows;

                FIELDS.forEach(f => {
                    stateObj.totals[f] += districtObj.totals[f];
                });

                stateRows += districtRows + 1; // district total row

                return {
                    ...districtObj,
                    seasons
                };
            });

            stateObj.totalRecords = stateRows;

            FIELDS.forEach(f => {
                yearObj.totals[f] += stateObj.totals[f];
            });

            yearRows += stateRows + 1; // state total row

            return {
                ...stateObj,
                districts
            };
        });

        yearObj.totalRecords = yearRows;

        FIELDS.forEach(f => {
            grandTotals[f] += yearObj.totals[f];
        });

        grandRecords += yearRows + 1; // year total row

        return {
            ...yearObj,
            states
        };
    });

    return {
        grandTotals,
        totalRecords: grandRecords, // includes all year-total rows; grand total row is separate
        years
    };
}

module.exports = seedDbtReportOldDataController;