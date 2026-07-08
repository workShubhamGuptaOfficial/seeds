require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const db = require("../models");
const axios = require('axios').default;
const sequelize = require('sequelize');
const Sequelize = require('sequelize');
const { Op, literal, Model, NOW } = require("sequelize");
const srpCropModel = db.srpCropModel;
const applyUserTypeFilter = require('../_helpers/userTypeFilter');

class SrpReportController {

    async getYear(req, res) {
        try {
            // helper function call
            const userType = req.body.loginedUserid.user_type;
            const userTypeFilter = applyUserTypeFilter(userType, req);

            const data = await srpCropModel.findAll({
                where: {
                    ...userTypeFilter,
                    is_active: true
                },
                include: [
                    {
                        model: db.mFinYearModel,
                        as: "year_master",
                        attributes: []
                    }
                ],
                attributes: [
                    [Sequelize.col('year_master.year'), 'year'],
                    [Sequelize.col('year_master.fin_year'), 'year_name']
                ],
                group: [
                    'year_master.year',
                    'year_master.fin_year'
                ],
                order: [
                    [Sequelize.col('year_master.year'), 'DESC']
                ],
                raw: true
            });

            const formattedData = data.map(item => ({
                year_name: item.year_name,
                id: item.year
            }));
            formattedData.sort((a, b) => b.year_name - a.year_name);
            return res.send({
                status: true,
                data: formattedData
            });

        } catch (error) {
            console.log(error)
        }
    }

    async getSeasonByYear(req, res) {
        try {
            const { year } = req.body;
            // helper function call
            const userType = req.body.loginedUserid.user_type;
            const userTypeFilter = applyUserTypeFilter(userType, req);

            const data = await srpCropModel.findAll({
                where: {
                    ...userTypeFilter,
                    is_active: true,
                    year: { [Op.in]: year }
                },
                attributes: ['season'],
                group: ['season'],
                order: [['season', 'DESC']]
            });

            const formattedData = data.map(item => ({
                season_name: item.season,
                id: item.season
            }));
            formattedData.sort((a, b) =>
                a.season_name.localeCompare(b.season_name)
            );

            return res.send({
                status: true,
                data: formattedData
            });

        } catch (error) {
            console.log(error)
        }
    }

    async getCropByYearSeason(req, res) {
        try {
            const { season, year } = req.body;
            // helper function call
            const userType = req.body.loginedUserid.user_type;
            const userTypeFilter = applyUserTypeFilter(userType, req);

            const data = await srpCropModel.findAll({
                where: {
                    ...userTypeFilter,
                    is_active: true,
                    season: { [Op.in]: season },
                    year: { [Op.in]: year }
                },
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('m_crop.crop_name')), 'crop_name'],
                    ['crop_code', 'id']
                ],
                include: [
                    {
                        model: db.cropModel,
                        attributes: []
                    }
                ],
                order: [['crop_name', 'ASC']],
                raw: true
            });

            return res.send({
                status: true,
                data
            });

        } catch (error) {
            console.log(error)
        }
    }

    async getDataByCropYearSeason(req, res) {
        try {


            const { season, year, crop } = req.body;
            const userType = req.body.loginedUserid.user_type;
            const userTypeFilter = applyUserTypeFilter(userType, req);
            const rawData = await srpCropModel.findAll({
                where: {
                    ...userTypeFilter,
                    is_active: true,
                    season: { [Op.in]: season },
                    year: { [Op.in]: year },
                    crop_code: { [Op.in]: crop }
                },
                include: [
                    {
                        model: db.mFinYearModel,
                        as: "year_master",
                        attributes: ['fin_year', 'year']
                    },
                    {
                        model: db.cropModel,
                        as: 'm_crop',
                        attributes: ['crop_code', 'crop_name']
                    },
                    {
                        model: db.srpVarietyModel,
                        as: "seed_rolling_plan_variety_wises",
                        attributes: ['breeder_seed', 'foundation_seed']
                    }
                ],
                raw: true
            });

            const finalResponse = fstransformData(rawData);
            res.json(finalResponse);

        } catch (error) {
            console.log(error);
        }
    }

    async getVarietyDataByYearSeasonCrop(req, res) {
        try {
            const { season, year, crop } = req.body;
            const userType = req.body.loginedUserid.user_type;
            const userTypeFilter = applyUserTypeFilter(userType, req);
            const rawData = await srpCropModel.findAll({
                where: {
                    ...userTypeFilter,
                    is_active: true,
                    season: { [Op.in]: season },
                    year: { [Op.in]: year },
                    crop_code: { [Op.in]: crop }
                },
                include: [
                    {
                        model: db.mFinYearModel,
                        as: "year_master",
                        attributes: ['fin_year', 'year']
                    },
                    {
                        model: db.cropModel,
                        as: 'm_crop',
                        attributes: ['crop_code', 'crop_name']
                    },
                    {
                        model: db.srpVarietyModel,
                        as: "seed_rolling_plan_variety_wises",
                        required: false,
                        attributes: ['breeder_seed', 'foundation_seed', 'required_qty_of_certified_seeds'],
                        include: [
                            {
                                model: db.varietyModel,
                                attributes: ['variety_name', 'variety_code']
                            }
                        ]
                    }
                ],
            });

            // console.log("             ")
            // console.log(JSON.stringify(rawData));
            const finalResponse = fstransformVarietyData(rawData);
            res.json(finalResponse);

        } catch (err) {
            console.log(err);
            return res.send({
                status: false,
                message: "Something went wrong"
            })
        }
    }

    // ======================================================
    // MAIN API
    // ======================================================

    async getDataByCropYearSeasonMaster(req, res) {

        try {

            // const userid =
            //     req.body.loginedUserid.id;

            const {
                season,
                year,
                crop,
                group_code,
            } = req.body;
            let cropCode;
            let groupCode;
            if (crop.length) {
                cropCode = {
                    crop_code: {
                        [Op.in]: crop
                    }
                }
            }
            if (group_code.length) {
                groupCode = {
                    group_code: {
                        [Op.in]: group_code
                    }
                }
            }

            const rawData =
                await db.srpCropModel.findAll({

                    where: {

                        // user_id: userid,

                        is_active: true,

                        season: {
                            [Op.in]: season
                        },

                        year: {
                            [Op.in]: year
                        },
                        ...cropCode,
                        ...groupCode
                    },

                    include: [

                        {
                            model: db.mFinYearModel,

                            as: "year_master",

                            attributes: [
                                'fin_year',
                                'year'
                            ]
                        },

                        {
                            model: db.cropModel,

                            as: 'm_crop',

                            attributes: [
                                'crop_code',
                                'crop_name'
                            ]
                        },

                        {
                            model: db.agencyDetailModel,

                            as: 'agency_detail',

                            attributes: [
                                'agency_name',
                                'user_id'
                            ]
                        },

                        {
                            model: db.srpVarietyModel,

                            as: "seed_rolling_plan_variety_wises",

                            attributes: [
                                'breeder_seed',
                                'foundation_seed'
                            ]
                        }

                    ],

                    raw: false

                });

            const finalResponse =
                fstransformDataMaster(rawData);

            return res.status(200).json(finalResponse);

        } catch (error) {

            console.log(error);

            return res.status(500).json({

                success: false,

                message: 'Internal Server Error',

                error: error.message

            });

        }
    }
    async getCropByCropGroup(req, res) {
        try {
            const { season, year } = req.body;
            const whereCondition = {
                is_active: true
            };

            if (season?.length) {
                whereCondition.season = {
                    [Op.in]: Array.isArray(season)
                        ? season
                        : []
                };
            }

            if (year?.length) {
                whereCondition.year = {
                    [Op.in]: Array.isArray(year)
                        ? year
                        : []
                };
            }

            // const userid = req.body.loginedUserid.id;
            const data = await srpCropModel.findAll({
                where: {
                    // user_id: userid,
                    ...whereCondition
                },
                attributes: [
                    [sequelize.fn('DISTINCT', sequelize.col('m_crop_group.group_name')), 'group_name'],
                    'group_code'
                ],
                include: [
                    {
                        model: db.cropGroupModel,
                        attributes: []
                    }
                ],
                order: [['group_name', 'ASC']],
                raw: true
            });

            return res.send({
                status: true,
                data
            });

        } catch (error) {
            console.log(error)
        }
    }
    // =====================================================
    // MAIN FUNCTION
    // =====================================================

    async getSeedRollingPlanningVarietyWiseReport(req, res) {

        try {

            const {
                season,
                year,
                crop,
                group_code,
            } = req.body;

            let cropCode = {};

            let groupCode = {};

            // =====================================================
            // CROP FILTER
            // =====================================================

            if (crop?.length) {

                cropCode = {

                    crop_code: {
                        [Op.in]: crop
                    }

                };

            }

            // =====================================================
            // GROUP FILTER
            // =====================================================

            if (group_code?.length) {

                groupCode = {

                    group_code: {
                        [Op.in]: group_code
                    }

                };

            }

            // =====================================================
            // FETCH DATA
            // =====================================================

            const rawData = await db.srpCropModel.findAll({

                where: {

                    is_active: true,

                    season: {
                        [Op.in]: season
                    },

                    year: {
                        [Op.in]: year
                    },

                    ...cropCode,

                    ...groupCode

                },

                include: [

                    {
                        model: db.mFinYearModel,

                        as: "year_master",

                        attributes: [
                            'fin_year',
                            'year'
                        ]
                    },

                    {
                        model: db.cropModel,

                        as: 'm_crop',

                        attributes: [
                            'crop_code',
                            'crop_name'
                        ]
                    },

                    {
                        model: db.agencyDetailModel,

                        as: 'agency_detail',

                        attributes: [
                            'agency_name',
                            'user_id'
                        ]
                    },

                    {
                        model: db.srpVarietyModel,

                        as: "seed_rolling_plan_variety_wises",

                        attributes: [
                            'breeder_seed',
                            'foundation_seed',
                            'required_qty_of_certified_seeds'
                        ],

                        include: [

                            {
                                model: db.varietyModel,

                                as: 'm_crop_variety',

                                attributes: [
                                    'id',
                                    'variety_name'
                                ]
                            }

                        ]

                    }

                ],

                raw: false

            });

            // =====================================================
            // TRANSFORM DATA
            // =====================================================

            const finalResponse =
                transformSeedRollingPlanningVarietyWiseData(rawData);

            // =====================================================
            // RESPONSE
            // =====================================================

            return res.status(200).json(finalResponse);

        } catch (error) {

            console.log(error);

            return res.status(500).json({

                success: false,

                message: 'Internal Server Error',

                error: error.message

            });

        }


    }

}

module.exports = new SrpReportController();

function fstransformVarietyData(rows) {

    try {

        const FIELDS = [
            'total_area',
            'breeder_seed',
            'foundation_seed',
            'required_qty_of_certified_seeds'
        ];

        const emptyTotals = () =>
            FIELDS.reduce((a, f) => ({ ...a, [f]: 0 }), {});

        const tree = {};

        rows.forEach(row => {

            const { year, season, crop_code } = row;

            tree[year] ??= {
                year: row.year_master.fin_year,
                totals: emptyTotals(),
                seasons: {}
            };

            tree[year].seasons[season] ??= {
                season,
                totals: emptyTotals(),
                crops: {}
            };

            tree[year].seasons[season].crops[crop_code] ??= {
                crop_code,
                crop_name: row.m_crop?.crop_name || row['m_crop.crop_name'],

                total_area: Number(row.total_area || 0),
                seed_rate: Number(row.seed_rate || 0),
                srr: Number(row.srr || 0),
                total_required: Number(row.total_required || 0),

                totals: {
                    breeder_seed: 0,
                    foundation_seed: 0,
                    required_qty_of_certified_seeds: 0
                },

                varieties: [],
                totalRecords: 1
            };

            const crop = tree[year].seasons[season].crops[crop_code];

            const varieties = row['seed_rolling_plan_variety_wises'] || [];

            varieties.forEach(item => {

                const breeder = Number(item.breeder_seed || 0);
                const foundation = Number(item.foundation_seed || 0);
                const certified = Number(item.required_qty_of_certified_seeds || 0);

                crop.varieties.push({
                    variety_name: item.m_crop_variety.variety_name || '-',
                    variety_code: item.m_crop_variety.variety_code,
                    breeder_seed: breeder,
                    foundation_seed: foundation,
                    required_qty_of_certified_seeds: certified
                });

                crop.totals.breeder_seed += breeder;
                crop.totals.foundation_seed += foundation;
                crop.totals.required_qty_of_certified_seeds += certified;

            });

            crop.totalRecords = (crop.varieties.length) ? crop.varieties.length + 1 : 2;

        });


        const grandTotals = emptyTotals();
        let grandRecords = 0;

        const years = Object.values(tree).map(year => {

            let yearRecords = 0;

            const seasons = Object.values(year.seasons).map(season => {

                let seasonRecords = 0;

                const crops = Object.values(season.crops).map(crop => {

                    seasonRecords += (crop.varieties.length) ? crop.varieties.length + 1 : 2;

                    season.totals.total_area += crop.total_area;
                    season.totals.varity_name = '-';
                    season.totals.seed_rate = '-';
                    season.totals.srr = '-';
                    season.totals.total_required += crop.total_required;

                    season.totals.breeder_seed += crop.totals.breeder_seed;
                    season.totals.foundation_seed += crop.totals.foundation_seed;
                    season.totals.required_qty_of_certified_seeds += crop.totals.required_qty_of_certified_seeds;

                    return crop;

                });

                season.totalRecords = seasonRecords;

                yearRecords += seasonRecords + 1;

                FIELDS.forEach(f => {
                    year.totals[f] += season.totals[f];
                    year.totals.seed_rate = '-';
                    year.totals.srr = '-';
                    year.totals.varity_name = '-';
                });

                return { ...season, crops };

            });

            year.totalRecords = yearRecords;

            FIELDS.forEach(f => {
                grandTotals[f] += year.totals[f];
                grandTotals.seed_rate = '-';
                grandTotals.srr = '-';
                grandTotals.varity_name = '-';
            });

            grandRecords += yearRecords;

            return { ...year, seasons };

        });

        return {
            years,
            grandTotals,
            totalRecords: grandRecords
        };

    } catch (err) {
        console.log(err);
    }

}

function fstransformData(rows) {
    try {
        const FIELDS = [
            'total_area',
            'seed_rate',
            'srr',
            'total_required',
            'breeder_seed',
            'foundation_seed'
        ];

        const emptyTotals = () =>
            FIELDS.reduce((a, f) => ({ ...a, [f]: 0 }), {});
        const convertValue = (val, unit) =>
            unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);
        const tree = {};
        rows.forEach(row => {
            const { year, season, crop_code, unit } = row;
            tree[year] ??= {
                year: row['year_master.fin_year'] || row?.year_master?.fin_year || row['year_master']['fin_year'],
                totals: emptyTotals(),
                seasons: {}
            };
            tree[year].seasons[season] ??= {
                season,
                totals: emptyTotals(),
                crops: {}
            };
            tree[year].seasons[season].crops[crop_code] ??= {
                crop_code,
                crop_name: row['m_crop.crop_name'],
                totals: emptyTotals(),
                totalRecords: 0
            };
            const crop = tree[year].seasons[season].crops[crop_code];
            ['total_area', 'seed_rate', 'srr', 'total_required'].forEach(f => {
                crop.totals[f] += convertValue(row[f], unit);
            });
            crop.totals.breeder_seed += Number(row['seed_rolling_plan_variety_wises.breeder_seed'] || 0);
            crop.totals.foundation_seed += Number(row['seed_rolling_plan_variety_wises.foundation_seed'] || 0);
            crop.totalRecords += 1;
        });


        const grandTotals = emptyTotals();
        let grandRecords = 0;
        const years = Object.values(tree).map(year => {
            let yearRecords = 0;
            const seasons = Object.values(year.seasons).map(season => {
                let seasonRecords = 0;
                const crops = Object.values(season.crops).map(crop => {
                    seasonRecords += 1;
                    FIELDS.forEach(f => {
                        season.totals[f] += crop.totals[f];
                    });
                    return crop;
                });
                season.totalRecords = seasonRecords;
                yearRecords += seasonRecords + 1;
                FIELDS.forEach(f => {
                    year.totals[f] += season.totals[f];
                });
                return { ...season, crops };
            });
            year.totalRecords = yearRecords;
            FIELDS.forEach(f => {
                grandTotals[f] += year.totals[f];
            });
            grandRecords += yearRecords;
            return { ...year, seasons };
        });

        return {
            grandTotals,
            totalRecords: grandRecords,
            years
        };

    } catch (err) {
        console.log(err);
    }
};

// ======================================================
// TRANSFORM FUNCTION
// ======================================================

const fstransformDataMaster = (data) => {

    const result = {

        grandTotals: {
            total_area: 0,
            seed_rate: 0,
            srr: 0,
            total_required: 0,
            breeder_seed: 0,
            foundation_seed: 0
        },

        totalRecords: data.length,
        years: []

    };

    const yearMap = new Map();

    data.forEach((item) => {

        // ======================================================
        // BASIC DETAILS
        // ======================================================

        const year =
            item?.year_master?.year ||
            item?.year;

        const season =
            item?.season;

        const cropCode =
            item?.crop_code;

        const cropName =
            item?.m_crop?.crop_name || '';

        const indentorName =
            item?.agency_detail?.agency_name || 'N/A';

        // ======================================================
        // NUMERIC VALUES
        // ======================================================

        const total_area =
            parseFloat(item?.total_area) || 0;

        const seed_rate =
            parseFloat(item?.seed_rate) || 0;

        const srr =
            parseFloat(item?.srr) || 0;

        const total_required =
            parseFloat(item?.total_required) || 0;

        // ======================================================
        // VARIETY DATA TOTAL
        // ======================================================

        let breeder_seed = 0;
        let foundation_seed = 0;

        if (item?.seed_rolling_plan_variety_wises?.length) {

            item.seed_rolling_plan_variety_wises.forEach((variety) => {

                breeder_seed +=
                    parseFloat(variety?.breeder_seed) || 0;

                foundation_seed +=
                    parseFloat(variety?.foundation_seed) || 0;

            });
        }

        // ======================================================
        // GRAND TOTALS
        // ======================================================

        result.grandTotals.total_area += total_area;
        result.grandTotals.seed_rate += seed_rate;
        result.grandTotals.srr += srr;
        result.grandTotals.total_required += total_required;
        result.grandTotals.breeder_seed += breeder_seed;
        result.grandTotals.foundation_seed += foundation_seed;

        // ======================================================
        // KEYS
        // ======================================================

        const yearKey = `${year}`;

        const seasonKey =
            `${year}_${season}`;

        const cropKey =
            `${year}_${season}_${cropCode}`;

        // ======================================================
        // YEAR
        // ======================================================

        if (!yearMap.has(yearKey)) {

            const yearObj = {

                year,

                totals: {
                    total_area: 0,
                    seed_rate: 0,
                    srr: 0,
                    total_required: 0,
                    breeder_seed: 0,
                    foundation_seed: 0
                },

                totalRecords: 0,

                seasons: [],

                seasonMap: new Map()

            };

            yearMap.set(yearKey, yearObj);

            result.years.push(yearObj);
        }

        const yearObj = yearMap.get(yearKey);

        // ======================================================
        // YEAR TOTAL
        // ======================================================

        yearObj.totals.total_area += total_area;
        yearObj.totals.seed_rate += seed_rate;
        yearObj.totals.srr += srr;
        yearObj.totals.total_required += total_required;
        yearObj.totals.breeder_seed += breeder_seed;
        yearObj.totals.foundation_seed += foundation_seed;

        yearObj.totalRecords += 1;

        // ======================================================
        // SEASON
        // ======================================================

        if (!yearObj.seasonMap.has(seasonKey)) {

            const seasonObj = {

                season,

                totals: {
                    total_area: 0,
                    seed_rate: 0,
                    srr: 0,
                    total_required: 0,
                    breeder_seed: 0,
                    foundation_seed: 0
                },

                totalRecords: 0,

                crops: [],

                cropMap: new Map()

            };

            yearObj.seasonMap.set(seasonKey, seasonObj);

            yearObj.seasons.push(seasonObj);
        }

        const seasonObj =
            yearObj.seasonMap.get(seasonKey);

        // ======================================================
        // SEASON TOTAL
        // ======================================================

        seasonObj.totals.total_area += total_area;
        seasonObj.totals.seed_rate += seed_rate;
        seasonObj.totals.srr += srr;
        seasonObj.totals.total_required += total_required;
        seasonObj.totals.breeder_seed += breeder_seed;
        seasonObj.totals.foundation_seed += foundation_seed;

        seasonObj.totalRecords += 1;

        // ======================================================
        // CROP
        // ======================================================

        if (!seasonObj.cropMap.has(cropKey)) {

            const cropObj = {

                crop_code: cropCode,

                crop_name: cropName,

                totals: {
                    total_area: 0,
                    seed_rate: 0,
                    srr: 0,
                    total_required: 0,
                    breeder_seed: 0,
                    foundation_seed: 0
                },

                totalRecords: 0,

                indentors: []

            };

            seasonObj.cropMap.set(cropKey, cropObj);

            seasonObj.crops.push(cropObj);
        }

        const cropObj =
            seasonObj.cropMap.get(cropKey);

        // ======================================================
        // CROP TOTAL
        // ======================================================

        cropObj.totals.total_area += total_area;
        cropObj.totals.seed_rate += seed_rate;
        cropObj.totals.srr += srr;
        cropObj.totals.total_required += total_required;
        cropObj.totals.breeder_seed += breeder_seed;
        cropObj.totals.foundation_seed += foundation_seed;

        cropObj.totalRecords += 1;

        // ======================================================
        // INDENTOR ROW
        // ======================================================

        cropObj.indentors.push({

            indentor_name: indentorName,

            total_area,

            seed_rate,

            srr,

            total_required,

            breeder_seed,

            foundation_seed

        });

    });

    // ======================================================
    // REMOVE MAPS
    // ======================================================

    result.years.forEach((year) => {

        delete year.seasonMap;

        year.seasons.forEach((season) => {

            delete season.cropMap;

        });

    });

    return result;
};

const transformSeedRollingPlanningVarietyWiseData = (data) => {

    const result = {

        grandTotals: {

            total_area: 0,

            seed_rate: 0,

            srr: 0,

            total_required: 0,

            breeder_seed: 0,

            foundation_seed: 0

        },

        totalRecords: data.length,

        years: []

    };

    const yearMap = new Map();

    data.forEach((item) => {

        // =====================================================
        // BASIC DATA
        // =====================================================

        const year =
            item?.year_master?.year || '';

        const season =
            item?.season || '';

        const cropCode =
            item?.crop_code || '';

        const cropName =
            item?.m_crop?.crop_name || '';

        const indentorName =
            item?.agency_detail?.agency_name || '';

        // =====================================================
        // NUMERIC DATA
        // =====================================================

        const total_area =
            parseFloat(item?.total_area) || 0;

        const seed_rate =
            parseFloat(item?.seed_rate) || 0;

        const srr =
            parseFloat(item?.srr) || 0;

        const total_required =
            parseFloat(item?.total_required) || 0;

        // =====================================================
        // VARIETY TOTALS
        // =====================================================

        let breeder_seed = 0;

        let foundation_seed = 0;

        const varieties = [];

        if (item?.seed_rolling_plan_variety_wises?.length) {

            item.seed_rolling_plan_variety_wises.forEach((variety) => {

                const breeder =
                    parseFloat(variety?.breeder_seed) || 0;

                const foundation =
                    parseFloat(variety?.foundation_seed) || 0;

                const certified =
                    parseFloat(
                        variety?.required_qty_of_certified_seeds
                    ) || 0;

                breeder_seed += breeder;

                foundation_seed += foundation;

                varieties.push({

                    variety_name:
                        variety?.m_crop_variety?.variety_name || '',

                    breeder_seed: breeder,

                    foundation_seed: foundation,

                    required_qty_of_certified_seeds:
                        certified

                });

            });

        }

        // =====================================================
        // GRAND TOTALS
        // =====================================================

        result.grandTotals.total_area += total_area;

        result.grandTotals.seed_rate += seed_rate;

        result.grandTotals.srr += srr;

        result.grandTotals.total_required += total_required;

        result.grandTotals.breeder_seed += breeder_seed;

        result.grandTotals.foundation_seed += foundation_seed;

        // =====================================================
        // KEYS
        // =====================================================

        const yearKey =
            `${year}`;

        const seasonKey =
            `${year}_${season}`;

        const cropKey =
            `${year}_${season}_${cropCode}`;

        // =====================================================
        // YEAR
        // =====================================================

        if (!yearMap.has(yearKey)) {

            const yearObj = {

                year,

                totals: {

                    total_area: 0,

                    seed_rate: 0,

                    srr: 0,

                    total_required: 0,

                    breeder_seed: 0,

                    foundation_seed: 0

                },

                seasons: [],

                seasonMap: new Map()

            };

            yearMap.set(yearKey, yearObj);

            result.years.push(yearObj);

        }

        const yearObj =
            yearMap.get(yearKey);

        // =====================================================
        // YEAR TOTALS
        // =====================================================

        yearObj.totals.total_area += total_area;

        yearObj.totals.seed_rate += seed_rate;

        yearObj.totals.srr += srr;

        yearObj.totals.total_required += total_required;

        yearObj.totals.breeder_seed += breeder_seed;

        yearObj.totals.foundation_seed += foundation_seed;

        // =====================================================
        // SEASON
        // =====================================================

        if (!yearObj.seasonMap.has(seasonKey)) {

            const seasonObj = {

                season,

                totals: {

                    total_area: 0,

                    seed_rate: 0,

                    srr: 0,

                    total_required: 0,

                    breeder_seed: 0,

                    foundation_seed: 0

                },

                crops: [],

                cropMap: new Map()

            };

            yearObj.seasonMap.set(
                seasonKey,
                seasonObj
            );

            yearObj.seasons.push(seasonObj);

        }

        const seasonObj =
            yearObj.seasonMap.get(seasonKey);

        // =====================================================
        // SEASON TOTALS
        // =====================================================

        seasonObj.totals.total_area += total_area;

        seasonObj.totals.seed_rate += seed_rate;

        seasonObj.totals.srr += srr;

        seasonObj.totals.total_required += total_required;

        seasonObj.totals.breeder_seed += breeder_seed;

        seasonObj.totals.foundation_seed += foundation_seed;

        // =====================================================
        // CROP
        // =====================================================

        if (!seasonObj.cropMap.has(cropKey)) {

            const cropObj = {

                crop_code: cropCode,

                crop_name: cropName,

                totals: {

                    total_area: 0,

                    seed_rate: 0,

                    srr: 0,

                    total_required: 0,

                    breeder_seed: 0,

                    foundation_seed: 0

                },

                indentors: []

            };

            seasonObj.cropMap.set(
                cropKey,
                cropObj
            );

            seasonObj.crops.push(cropObj);

        }

        const cropObj =
            seasonObj.cropMap.get(cropKey);

        // =====================================================
        // CROP TOTALS
        // =====================================================

        cropObj.totals.total_area += total_area;

        cropObj.totals.seed_rate += seed_rate;

        cropObj.totals.srr += srr;

        cropObj.totals.total_required += total_required;

        cropObj.totals.breeder_seed += breeder_seed;

        cropObj.totals.foundation_seed += foundation_seed;

        // =====================================================
        // INDENTOR
        // =====================================================

        cropObj.indentors.push({

            indentor_name: indentorName,

            total_area,

            seed_rate,

            srr,

            total_required,

            breeder_seed,

            foundation_seed,

            varieties

        });

    });

    // =====================================================
    // REMOVE MAPS
    // =====================================================

    result.years.forEach((year) => {

        delete year.seasonMap;

        year.seasons.forEach((season) => {

            delete season.cropMap;

        });

    });

    return result;

};
