const { Op, literal, Sequelize, NUMBER, where } = require("sequelize");
const db = require("../models");
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const userModel = db.userModel;
const srpCropWise = db.seedRollingPlanCropWisesModel;
const cropModel = db.cropModel
const agencyDetail = db.agencyDetailModel
const srpVarietyWise = db.srpVarietyModel
class SrpWillingnessController {
    static getSrpWillingnessYearData = async (req, res) => {
        try {
            const userId = req.body?.loginedUserid?.id;
            const years = await db.srpCropModel.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            breeder_id: userId
                        }
                    },

                    {
                        model: db.srpVarietyModel,
                        as: "seed_rolling_plan_variety_wises",
                        attributes: [],
                        where: {
                            is_active: true,
                            is_final_submit: true,
                        }
                    }

                ],
                attributes: [
                    [db.sequelize.fn('DISTINCT', db.sequelize.col('seed_rolling_plan_crop_wises.year')), 'year']],
                where: {
                    is_active: true,
                    is_final_submit: true,
                },
                raw: true
            });
            console.log(years);
            const updatedData = years.map(item => {
                const year = Number(item.year);
                const nextYearShort = String(year + 1).slice(-2);

                return {
                    ...item,
                    year_range: `${year}-${nextYearShort}`
                };
            });

            console.log(updatedData);
            // 👉 year_id + year_range dono nikalo
            if (updatedData.length) {
                return response(res, status.DATA_AVAILABLE, 200, updatedData);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, []);
            }

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error);
        }
    };
    static getSrpWillingnessSeasonData = async (req, res) => {
        try {
            const userId = req.body?.loginedUserid?.id;
            const years = await db.srpCropModel.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            breeder_id: userId
                        }
                    },

                    {
                        model: db.srpVarietyModel,
                        as: "seed_rolling_plan_variety_wises",
                        attributes: [],
                        where: {
                            is_active: true,
                            is_final_submit: true,
                        }
                    },
                    {
                        model: db.seasonModel,
                        attributes: []
                    }

                ],
                attributes: [
                    [db.sequelize.fn('DISTINCT', db.sequelize.col('seed_rolling_plan_crop_wises.season')), 'season_code'],
                    [db.sequelize.col('m_seasons.season'), 'season']],
                where: {
                    is_active: true,
                    is_final_submit: true,
                },
                raw: true
            });
            // console.log(years);
            // const updatedData = years.map(item => {
            //     const year = Number(item.year);
            //     const nextYearShort = String(year + 1).slice(-2);

            //     return {
            //         ...item,
            //         year_range: `${year}-${nextYearShort}`
            //     };
            // });

            console.log(updatedData);
            // 👉 year_id + year_range dono nikalo
            if (years.length) {
                return response(res, status.DATA_AVAILABLE, 200, years);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, []);
            }

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error);
        }
    };

    static getSrpWillingnessSeasonData = async (req, res) => {
        try {
            const userId = req.body?.loginedUserid?.id;
            const { year } = req.query;

            if (!userId) {
                return response(res, status.DATA_NOT_AVAILABLE, 400, "User ID Required");
            }

            // 1️⃣ Get BR user's crop codes
            const user = await userModel.findOne({
                where: { id: userId, user_type: "BR" },
                include: [
                    { model: agencyDetail, as: "agency_detail", attributes: [] }
                ],
                attributes: [
                    "id",
                    [
                        literal(`
                        ARRAY(
                            SELECT cd->>'crop_code'
                            FROM jsonb_array_elements("agency_detail"."crop_data"::jsonb) AS cd
                        )
                    `),
                        "cropCodes"
                    ]
                ],
                raw: true
            });

            if (!user) {
                return response(res, status.DATA_NOT_AVAILABLE, 404, []);
            }

            const cropCodes = user.cropCodes || [];

            // 2️⃣ Get SEASONS for the selected YEAR
            const seasons = await cropModel.findAll({
                where: {
                    breeder_id: userId
                },
                include: [
                    {
                        model: srpCropWise,
                        as: "seed_rolling_plan_crop_wises",
                        required: true,   // INNER JOIN
                        where: {
                            is_active: true,
                            is_final_submit: true,
                            year: year
                        },
                        attributes:
                            ["season"]
                        ,
                        order: [["season", "ASC"]],
                    }
                ],

            });
            const allSeason = seasons.flatMap(item =>
                item.seed_rolling_plan_crop_wises.map(srp => srp.season)
            );

            // Remove duplicates (now works!)
            const uniqueSeason = [...new Set(allSeason)];

            // Format result
            const formattedSeasons = uniqueSeason.map(season => ({ season }));

            console.log(formattedSeasons, "formatted");

            return response(res, status.DATA_AVAILABLE, 200, formattedSeasons);

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)
        }
    };

    static getSrpWillingnessCropData = async (req, res) => {
        try {
            const userId = req.body?.loginedUserid?.id;
            const { year, season } = req.query;

            if (!userId) {
                return response(res, status.DATA_NOT_AVAILABLE, 400, "User ID Required");
            }

            // 1️⃣ Get BR user's crop codes
            const user = await userModel.findOne({
                where: { id: userId, user_type: "BR" },
                include: [
                    { model: agencyDetail, as: "agency_detail", attributes: [] }
                ],
                attributes: [
                    "id",
                    [
                        literal(`
                        ARRAY(
                            SELECT cd->>'crop_code'
                            FROM jsonb_array_elements("agency_detail"."crop_data"::jsonb) AS cd
                        )
                    `),
                        "cropCodes"
                    ]
                ],
                raw: true
            });

            if (!user) {
                return response(res, status.DATA_NOT_AVAILABLE, 404, []);
            }

            const cropCodes = user.cropCodes || [];

            //fetch crop search on year and season
            const crops = await cropModel.findAll({
                where: {
                    crop_code: { [Op.in]: cropCodes }
                },
                include: [
                    {
                        model: srpCropWise,
                        as: "seed_rolling_plan_crop_wises",
                        required: true,   // INNER JOIN
                        where: {
                            is_active: true,
                            is_final_submit: true,
                            year: year,
                            season: season
                        },
                        include: [
                            {
                                model: db.srpVarietyModel,
                                as: "seed_rolling_plan_variety_wises",
                                attributes: [],
                                where: {
                                    is_active: true,
                                    is_final_submit: true,
                                }
                            }
                        ],
                        attributes: [
                            "id",
                            "year",
                            "season",
                            "group_code",
                            "crop_code",
                            "total_required",
                            "user_id"


                        ]
                    }
                ],

                attributes: ["id", "crop_name", "crop_code"]
            });
            const formateData = crops.map((item) => {
                const srp = item.seed_rolling_plan_crop_wises?.[0] || {};
                return {
                    id: item.id,
                    season: srp.season,
                    year: srp.year,
                    crop_code: srp.crop_code,
                    crop_name: item.crop_name,
                    group_code: srp.group_code,
                    user_id: srp.user_id,

                }
            })

            return response(res, status.DATA_AVAILABLE, 200, formateData);


        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)
        }
    };

    static getSrpWillingnessCropDataUpdated = async (req, res) => {
        try {
            const userId = req.body?.loginedUserid?.id;
            const cropData = await db.srpCropModel.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: {
                            breeder_id: userId
                        }
                    },
                    {
                        model: db.srpVarietyModel,
                        as: "seed_rolling_plan_variety_wises",
                        attributes: [],

                        where: {
                            is_active: true,
                            is_final_submit: true,
                        }
                    }
                ],
                attributes: [
                    [db.sequelize.fn('DISTINCT', db.sequelize.col('seed_rolling_plan_crop_wises.crop_code')), 'crop_code'],
                    [db.sequelize.col('m_crop.crop_name'), 'crop_name']
                ],

                where: {
                    is_active: true,
                    is_final_submit: true,
                },
                raw: true
            });

            if (cropData.length) {
                return response(res, status.DATA_AVAILABLE, 200, cropData);
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, []);
            }

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)
        }
    };

    static getSrpWillingnessVarietyData = async (req, res) => {
        try {
            const { year, season, crop_code } = req.query;

            const willingnessData = await db.srpWillingnessModel.findAll({
                where: { year, season, crop_code },
                attributes: [
                    "id",
                    "variety_code",
                    "willingness",
                    "quantity",
                    "is_active",
                    "is_additional",
                    "is_final_submit", "is_draft",
                    "remarks",

                    [db.Sequelize.col("vw->m_crop_variety.variety_name"), "variety_name"]
                ],
                include: [
                    {
                        model: db.srpVarietyModel,
                        as: "vw",             // ✅ FIXED ALIAS
                        required: true,
                        attributes: [],
                        include: [
                            {
                                model: db.varietyModel,
                                as: "m_crop_variety",
                                required: true,
                                attributes: []
                            }
                        ]
                    }
                ],
                group: [
                    "seed_rolling_plan_willingnesses.id",
                    "seed_rolling_plan_willingnesses.variety_code",
                    "vw->m_crop_variety.variety_name",
                    "seed_rolling_plan_willingnesses.willingness",
                    "seed_rolling_plan_willingnesses.quantity",
                    "seed_rolling_plan_willingnesses.is_active",
                    "seed_rolling_plan_willingnesses.is_additional",
                    "seed_rolling_plan_willingnesses.remarks"
                ],
                raw: true
            });

            const breederSeedSum = await db.srpVarietyModel.findAll({

                include: [
                    {
                        model: db.srpCropModel,
                        as: "seed_rolling_plan_crop_wises",
                        where: { year, season, crop_code, is_active: true, is_final_submit: true },
                        required: true,
                        attributes: []
                    },],
                attributes: [
                    "variety_code",
                    [db.Sequelize.fn("SUM", db.Sequelize.col("breeder_seed")), "total_breeder_seed"]
                ],
                group: ["variety_code"],
                raw: true
            });

            const data = willingnessData.map(item => {
                const total = breederSeedSum.find(x => x.variety_code === item.variety_code);
                return { ...item, total_breeder_seed: total ? (total.total_breeder_seed).toFixed(2) : 0 };
            });

            const newVarietyWillingnessData = await db.srpWillingnessModel.findAll({
                where: { year, season, crop_code, is_additional: true, is_active: true },
                attributes: [
                    "id",
                    "variety_code",
                    "willingness",
                    "quantity",
                    "is_active",
                    "is_additional",
                    "remarks", "is_draft", "is_final_submit"
                ],
                include: [
                    {
                        model: db.varietyModel,
                        as: "m_crop_variety",
                        required: true,
                        attributes: ["variety_code", "variety_name"]
                    }
                ],
                raw: true
            });

            const replaceMap = {};
            const replaceVarietyWillingnessData = await db.srpWillingnessReplaceModel.findAll({
                where: { is_active: true },
                attributes: ["id", "srp_willingness_id", "replace_variety_code", "quantity",],
                include: [
                    {
                        model: db.varietyModel,
                        as: "m_crop_variety",
                        required: true,
                        attributes: ["variety_code", "variety_name"]
                    }
                ],
                raw: true
            });

            replaceVarietyWillingnessData.forEach(r => {
                if (!replaceMap[r.srp_willingness_id]) {
                    replaceMap[r.srp_willingness_id] = [];
                }

                replaceMap[r.srp_willingness_id].push({
                    id: r.id,
                    replace_variety_code: r.replace_variety_code,
                    quantity: r.quantity,
                    replace_variety_name: r["m_crop_variety.variety_name"]
                });
            });

            function finalData(wData, newData, replaceMap) {
                const normal = wData.map(item => ({
                    ...item,
                    replace_varieties: replaceMap[item.id] || []
                }));

                const additionals = newData.map(item => ({
                    id: item.id,
                    variety_code: item.variety_code,
                    willingness: item.willingness,
                    quantity: item.quantity,
                    is_active: item.is_active,
                    is_additional: item.is_additional,
                    is_draft: item.is_draft,
                    is_final_submit: item.is_final_submit,
                    remarks: item.remarks ?? null,
                    total_breeder_seed: 0,
                    variety_name: item["m_crop_variety.variety_name"],
                    replace_varieties: []
                }));

                return [...normal, ...additionals];
            }

            if (data.length > 0 || data.length > 0) {
                return response(
                    res,
                    "Data Available willingness",
                    200,
                    finalData(data, newVarietyWillingnessData, replaceMap)
                );
            }

            const varietyData = await db.srpVarietyModel.findAll({
                where: { is_active: true, is_final_submit: true },
                include: [
                    {
                        model: db.srpCropModel,
                        as: "seed_rolling_plan_crop_wises",
                        where: { year, season, crop_code, is_active: true, is_final_submit: true },
                        required: true,
                        attributes: []
                    },
                    {
                        model: db.varietyModel,
                        as: "m_crop_variety",
                        attributes: ["variety_name"],
                        required: true
                    }
                ],
                attributes: [
                    "variety_code",
                    [db.Sequelize.col("m_crop_variety.variety_name"), "variety_name"],
                    [
                        db.Sequelize.fn(
                            "ROUND",
                            db.Sequelize.cast(
                                db.Sequelize.fn("SUM", db.Sequelize.col("breeder_seed")),
                                "numeric"
                            ),
                            2
                        ),
                        "total_breeder_seed"
                    ]
                ],
                group: [
                    "seed_rolling_plan_variety_wises.variety_code",
                    "m_crop_variety.variety_name",
                    "m_crop_variety.id"
                ]
            });

            console.log("hello", varietyData)
            if (varietyData.length > 0) {
                return response(res, "Data Available", 200, varietyData);
            } else {
                return response(res, "Data Not Availabloe", 201, varietyData);
            }

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error);
        }
    };

    static getSrpWillingnessVarietyDataUpdateOld = async (req, res) => {
        try {

            const { year, season, crop_code } = req.query;
            const userId = req.body.loginedUserid.id;

            /* =====================================================
               1GET ROLLING PLAN DATA (BASE DATA)
            ===================================================== */

            // const rollingData = await db.srpCropModel.findAll({
            //     include: [
            //         {
            //             model: db.cropModel,
            //             attributes: [],
            //             where: { breeder_id: userId }
            //         },
            //         {
            //             model: db.srpVarietyModel,
            //             as: "seed_rolling_plan_variety_wises",
            //             attributes: [],
            //             include: [
            //                 {
            //                     model: db.varietyModel,
            //                     as: "m_crop_variety",
            //                     attributes: [],
            //                     required: true
            //                 }
            //             ],
            //             where: {
            //                 is_active: true,
            //                 is_final_submit: true,
            //             }
            //         }
            //     ],
            //     attributes: [
            //         'year',
            //         'season',
            //         // 'group_code',
            //         'crop_code',
            //         // 'user_id',
            //         'total_area',
            //         'seed_rate',
            //         'srr',
            //         'total_required',

            //         [
            //             db.sequelize.col(
            //                 'seed_rolling_plan_variety_wises->m_crop_variety.variety_code'
            //             ),
            //             'variety_code'
            //         ],
            //         [
            //             db.sequelize.col(
            //                 'seed_rolling_plan_variety_wises->m_crop_variety.variety_name'
            //             ),
            //             'variety_name'
            //         ],
            //         [
            //             db.sequelize.fn(
            //                 'SUM',
            //                 db.sequelize.col('seed_rolling_plan_variety_wises.breeder_seed')
            //             ),
            //             'total_breeder_seed'
            //         ]
            //     ],
            //     where: {
            //         is_active: true,
            //         is_final_submit: true,
            //         year: year,
            //         season: season,
            //         crop_code: crop_code
            //     },
            //     group: [
            //         db.sequelize.col('seed_rolling_plan_crop_wises.year'),
            //         db.sequelize.col('seed_rolling_plan_crop_wises.season'),
            //         // db.sequelize.col('seed_rolling_plan_crop_wises.group_code'),
            //         db.sequelize.col('seed_rolling_plan_crop_wises.crop_code'),
            //         // db.sequelize.col('seed_rolling_plan_crop_wises.user_id'),
            //         db.sequelize.col('seed_rolling_plan_crop_wises.total_area'),
            //         db.sequelize.col('seed_rolling_plan_crop_wises.seed_rate'),
            //         db.sequelize.col('seed_rolling_plan_crop_wises.srr'),
            //         db.sequelize.col('seed_rolling_plan_crop_wises.total_required'),
            //         db.sequelize.col('seed_rolling_plan_variety_wises->m_crop_variety.variety_code'),
            //         db.sequelize.col('seed_rolling_plan_variety_wises.variety_code'),
            //         db.sequelize.col('seed_rolling_plan_variety_wises->m_crop_variety.variety_name')
            //     ],
            //     raw: true
            // });
            const rollingData = await db.srpCropModel.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: { breeder_id: userId }
                    },
                    {
                        model: db.srpVarietyModel,
                        as: "seed_rolling_plan_variety_wises",
                        attributes: [],
                        include: [
                            {
                                model: db.varietyModel,
                                as: "m_crop_variety",
                                attributes: [],
                                required: true
                            }
                        ],
                        where: {
                            is_active: true,
                            is_final_submit: true,
                        }
                    }
                ],

                attributes: [
                    'year',
                    'season',
                    'crop_code',
                    [
                        db.sequelize.col(
                            'seed_rolling_plan_variety_wises.variety_code'
                        ),
                        'variety_code'
                    ],
                    [
                        db.sequelize.col(
                            'seed_rolling_plan_variety_wises->m_crop_variety.variety_name'
                        ),
                        'variety_name'
                    ],
                    [
                        db.sequelize.fn(
                            'SUM',
                            db.sequelize.col('seed_rolling_plan_variety_wises.breeder_seed')
                        ),
                        'total_breeder_seed'
                    ],
                ],

                where: {
                    is_active: true,
                    is_final_submit: true,
                    year,
                    season,
                    crop_code
                },

                group: [
                    db.sequelize.col('seed_rolling_plan_crop_wises.year'),
                    db.sequelize.col('seed_rolling_plan_crop_wises.season'),
                    db.sequelize.col('seed_rolling_plan_crop_wises.crop_code'),
                    db.sequelize.col('seed_rolling_plan_variety_wises->m_crop_variety.variety_name'),
                    db.sequelize.col('seed_rolling_plan_variety_wises.variety_code')
                ],
                raw: true
            });
            /* =====================================================
               2 GET ASSIGN TABLE DATA
            ===================================================== */

            const assignData = await db.srpAssignCropsModel.findAll({
                where: {
                    year,
                    season,
                    crop_code,
                    user_id: userId
                },
                raw: true
            });

            /* =====================================================
               3️ GET BSPC MAPPING DATA
            ===================================================== */

            const assignIds = assignData.map(a => a.id);

            let bspcMapping = [];

            if (assignIds.length) {
                bspcMapping = await db.srpAssignCropBspcMappingsModel.findAll({
                    where: {
                        assign_crop_id: assignIds
                    },
                    raw: true
                });
            }

            /* =====================================================
               4️ CREATE MAP FOR FAST MERGE
            ===================================================== */

            const assignMap = {};
            assignData.forEach(a => {
                assignMap[a.variety_code] = a;
            });

            const bspcMap = {};
            bspcMapping.forEach(b => {
                if (!bspcMap[b.assign_crop_id]) {
                    bspcMap[b.assign_crop_id] = [];
                }
                bspcMap[b.assign_crop_id].push(b.bspc_id);
            });

            /* =====================================================
               5️ MERGE DATA (AUTO FILL LOGIC)
            ===================================================== */

            const finalData = rollingData.map(r => {

                const assign = assignMap[r.variety_code];

                return {
                    ...r,

                    assign_crop_id: assign?.id || null,
                    is_final_submit: assign?.is_final_submit || null,
                    is_draft: assign?.is_draft || null,
                    comment_id: assign?.comment_id || null,
                    willing_to_produced:
                        assign?.willing_to_produced ?? 1,

                    tentative_quantity:
                        assign?.tentative_quantity ?? 0,

                    bspc_ids:
                        assign?.id ? (bspcMap[assign.id] || []) : []
                };
            });

            /* =====================================================
               6️ RESPONSE
            ===================================================== */
            return response(res, status.DATA_AVAILABLE, 200, finalData);

        } catch (error) {

            console.error("ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Something went wrong"
            });
        }
    };

    static getSrpWillingnessVarietyDataUpdateOld1 = async (req, res) => {
        try {

            const { year, season, crop_code } = req.query;
            const userId = req.body.loginedUserid.id;

            /* =====================================================
               1 GET ROLLING DATA
            ===================================================== */

            const rollingData = await db.srpCropModel.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: { breeder_id: userId }
                    },
                    {
                        model: db.srpVarietyModel,
                        as: "seed_rolling_plan_variety_wises",
                        attributes: [],
                        include: [
                            {
                                model: db.varietyModel,
                                as: "m_crop_variety",
                                attributes: [],
                                required: true
                            }
                        ],
                        where: {
                            is_active: true,
                            is_final_submit: true,
                        }
                    }
                ],

                attributes: [
                    'year',
                    'season',
                    'crop_code',
                    [
                        db.sequelize.col(
                            'seed_rolling_plan_variety_wises.variety_code'
                        ),
                        'variety_code'
                    ],
                    [
                        db.sequelize.col(
                            'seed_rolling_plan_variety_wises->m_crop_variety.variety_name'
                        ),
                        'variety_name'
                    ],
                    [
                        db.sequelize.fn(
                            'SUM',
                            db.sequelize.col('seed_rolling_plan_variety_wises.breeder_seed')
                        ),
                        'total_breeder_seed'
                    ],
                ],

                where: {
                    is_active: true,
                    is_final_submit: true,
                    year,
                    season,
                    crop_code
                },

                group: [
                    db.sequelize.col('seed_rolling_plan_crop_wises.year'),
                    db.sequelize.col('seed_rolling_plan_crop_wises.season'),
                    db.sequelize.col('seed_rolling_plan_crop_wises.crop_code'),
                    db.sequelize.col('seed_rolling_plan_variety_wises->m_crop_variety.variety_name'),
                    db.sequelize.col('seed_rolling_plan_variety_wises.variety_code')
                ],
                raw: true
            });

            /* =====================================================
               2 GET ASSIGN DATA (CURRENT YEAR)
            ===================================================== */

            let assignData = await db.srpAssignCropsModel.findAll({
                where: {
                    year,
                    season,
                    crop_code,
                    user_id: userId
                },
                raw: true
            });

            let isCarryForward = false;

            /* =====================================================
               3 IF CURRENT YEAR EMPTY → GET ALL PREVIOUS YEARS
            ===================================================== */

            if (!assignData.length) {

                assignData = await db.srpAssignCropsModel.findAll({
                    where: {
                        season,
                        crop_code,
                        user_id: userId
                    },
                    raw: true
                });

                if (assignData.length) {
                    isCarryForward = true;
                }
            }

            /* =====================================================
               4 GET BSPC MAPPING
            ===================================================== */

            const assignIds = assignData.map(a => a.id);

            let bspcMapping = [];

            if (assignIds.length) {
                bspcMapping = await db.srpAssignCropBspcMappingsModel.findAll({
                    where: {
                        assign_crop_id: assignIds
                    },
                    raw: true
                });
            }

            /* =====================================================
               5 CREATE MAPS
            ===================================================== */

            const assignMap = {};

            assignData.forEach(a => {

                if (!assignMap[a.variety_code]) {
                    assignMap[a.variety_code] = [];
                }

                assignMap[a.variety_code].push(a);

            });

            const bspcMap = {};

            bspcMapping.forEach(b => {

                if (!bspcMap[b.assign_crop_id]) {
                    bspcMap[b.assign_crop_id] = [];
                }

                bspcMap[b.assign_crop_id].push(b.bspc_id);

            });

            /* =====================================================
               6 MERGE DATA
            ===================================================== */

            const finalData = rollingData.map(r => {

                const assigns = assignMap[r.variety_code] || [];

                const bspcSet = new Set();

                assigns.forEach(a => {

                    const ids = bspcMap[a.id] || [];

                    ids.forEach(id => bspcSet.add(id));

                });

                return {
                    ...r,

                    assign_crop_id: isCarryForward ? null : (assigns[0]?.id || null),

                    is_final_submit: isCarryForward ? false : (assigns[0]?.is_final_submit || false),

                    is_draft: isCarryForward ? false : (assigns[0]?.is_draft || false),

                    comment_id: assigns[0]?.comment_id || null,

                    willing_to_produced: assigns[0]?.willing_to_produced ?? 1,

                    tentative_quantity: assigns[0]?.tentative_quantity ?? 0,

                    bspc_ids: Array.from(bspcSet)
                };
            });

            /* =====================================================
               7 RESPONSE (UNCHANGED)
            ===================================================== */

            return response(res, status.DATA_AVAILABLE, 200, finalData);

        } catch (error) {

            console.error("ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Something went wrong"
            });
        }
    };
    static getSrpWillingnessVarietyDataUpdate = async (req, res) => {
        try {

            const { year, season, crop_code } = req.query;
            const userId = req.body.loginedUserid.id;

            /* =====================================================
               1 GET ROLLING DATA
            ===================================================== */

            const rollingData = await db.srpCropModel.findAll({
                include: [
                    {
                        model: db.cropModel,
                        attributes: [],
                        where: { breeder_id: userId }
                    },
                    {
                        model: db.srpVarietyModel,
                        as: "seed_rolling_plan_variety_wises",
                        attributes: [],
                        include: [
                            {
                                model: db.varietyModel,
                                as: "m_crop_variety",
                                attributes: [],
                                required: true
                            }
                        ],
                        where: {
                            is_active: true,
                            is_final_submit: true,
                        }
                    }
                ],

                attributes: [
                    'year',
                    'season',
                    'crop_code',
                    [
                        db.sequelize.col('seed_rolling_plan_variety_wises.variety_code'),
                        'variety_code'
                    ],
                    [
                        db.sequelize.col('seed_rolling_plan_variety_wises->m_crop_variety.variety_name'),
                        'variety_name'
                    ],
                    [
                        db.sequelize.fn(
                            'SUM',
                            db.sequelize.col('seed_rolling_plan_variety_wises.breeder_seed')
                        ),
                        'total_breeder_seed'
                    ],
                ],

                where: {
                    is_active: true,
                    is_final_submit: true,
                    year,
                    season,
                    crop_code
                },

                group: [
                    db.sequelize.col('seed_rolling_plan_crop_wises.year'),
                    db.sequelize.col('seed_rolling_plan_crop_wises.season'),
                    db.sequelize.col('seed_rolling_plan_crop_wises.crop_code'),
                    db.sequelize.col('seed_rolling_plan_variety_wises->m_crop_variety.variety_name'),
                    db.sequelize.col('seed_rolling_plan_variety_wises.variety_code')
                ],
                raw: true
            });

            /* =====================================================
               2 GET ASSIGN DATA (CURRENT YEAR)
            ===================================================== */

            let assignData = await db.srpAssignCropsModel.findAll({
                where: {
                    year,
                    season,
                    crop_code,
                    user_id: userId
                },
                raw: true
            });

            let isCarryForward = false;

            /* =====================================================
               3 IF EMPTY → LOAD ALL PREVIOUS YEARS
            ===================================================== */

            if (!assignData.length) {

                assignData = await db.srpAssignCropsModel.findAll({
                    where: {
                        season,
                        crop_code,
                        user_id: userId
                    },
                    raw: true
                });

                if (assignData.length) {
                    isCarryForward = true;
                }
            }

            /* =====================================================
               4 GET BSPC MAPPING
            ===================================================== */

            const assignIds = assignData.map(a => a.id);

            let bspcMapping = [];

            if (assignIds.length) {
                bspcMapping = await db.srpAssignCropBspcMappingsModel.findAll({
                    where: {
                        assign_crop_id: assignIds
                    },
                    raw: true
                });
            }

            /* =====================================================
               5 CREATE MAPS
            ===================================================== */

            const assignMap = {};

            assignData.forEach(a => {

                if (!assignMap[a.variety_code]) {
                    assignMap[a.variety_code] = [];
                }

                assignMap[a.variety_code].push(a);

            });

            const bspcMap = {};

            bspcMapping.forEach(b => {

                if (!bspcMap[b.assign_crop_id]) {
                    bspcMap[b.assign_crop_id] = [];
                }

                bspcMap[b.assign_crop_id].push(b.bspc_id);

            });

            /* =====================================================
               6 MERGE DATA
            ===================================================== */

            const finalData = rollingData.map(r => {

                const assigns = assignMap[r.variety_code] || [];
                const bspcSet = new Set();

                assigns.forEach(a => {
                    const ids = bspcMap[a.id] || [];
                    ids.forEach(id => bspcSet.add(id));
                });

                return {
                    ...r,

                    type: isCarryForward ? "carry_forward" : "new",

                    assign_crop_id: isCarryForward ? null : (assigns[0]?.id || null),

                    is_final_submit: isCarryForward ? false : (assigns[0]?.is_final_submit || false),

                    is_draft: isCarryForward ? false : (assigns[0]?.is_draft || false),

                    comment_id: assigns[0]?.comment_id || null,

                    willing_to_produced: assigns[0]?.willing_to_produced ?? 1,

                    tentative_quantity: assigns[0]?.tentative_quantity ?? 0,

                    bspc_ids: Array.from(bspcSet)
                };
            });

            /* =====================================================
               7 RESPONSE
            ===================================================== */

            return response(res, status.DATA_AVAILABLE, 200, finalData);

        } catch (error) {

            console.error("ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Something went wrong"
            });
        }
    };
    static getSrpWillingnessIndentorName = async (req, res) => {
        try {
            const { year, season, crop_code, variety_code } = req.query;

            const varieties = await db.srpVarietyModel.findAll({
                where: {
                    ...(variety_code && { variety_code }),
                    is_active: true,
                    is_final_submit: true
                },

                include: [
                    {
                        model: db.srpCropModel,
                        as: "seed_rolling_plan_crop_wises",
                        required: true,
                        where: {
                            year, season, crop_code,
                            is_active: true,
                            is_final_submit: true
                        },
                        attributes: [],

                        include: {
                            model: db.userModel,
                            required: true,
                            attributes: ["name", "user_type",]
                        }
                    },
                ],
                attributes: ["breeder_seed"],



                raw: true
            });

            // const formattedData = varieties.map(item => {
            //     return {
            //         breeder_seed: item.breeder_seed,
            //         user_name: item.seed_rolling_plan_crop_wises.user.name
            //     };
            // });
            const formattedData = varieties.map(item => ({
                breeder_seed: item.breeder_seed,
                user_name: item["seed_rolling_plan_crop_wises.user.name"]
            }));
            return response(res, status.DATA_AVAILABLE, 200, formattedData);

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)
        }
    };

    static getVarietyData = async (req, res) => {
        try {
            const { crop_code } = req.query;


            const usedVarieties = await db.srpVarietyModel.findAll({
                attributes: ["variety_code"],
                raw: true
            });

            const usedCodes = usedVarieties.map(v => v.variety_code);


            const varieties = await db.varietyModel.findAll({
                where: {
                    crop_code: crop_code,
                    variety_code: {

                        [db.Sequelize.Op.notIn]: usedCodes
                    }
                },
                order: [["variety_name", "ASC"]],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, varieties);

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)
        }
    };

    static postSrpWillingnessData = async (req, res) => {
        try {
            const { willingnessData, year, season, crop_code, action } = req.body;

            const user_id = req.body?.loginedUserid?.id;
            const userData = await db.userModel.findOne({ where: { id: user_id } });

            if (userData.user_type !== "BR") {
                return response(res, 'Not Access Other User', 403);
            }

            const isDraft = action === "draft" ? 1 : 1;
            const isFinalSubmit = action === "final" ? 1 : 0;
            const savedRecords = [];

            for (const crop of willingnessData) {

                const {
                    variety_code,
                    quantity,
                    is_additional,
                    willingness,
                    replace_varieties
                } = crop;

                const remarks =
                    is_additional ? (crop.remarks ?? null) : null;

                const existing = await db.srpWillingnessModel.findOne({
                    where: { year, season, crop_code, variety_code }
                });

                console.log("step:1........existing..................")
                if (!existing) {


                    if (willingness === true) {
                        console.log(willingness, "step:2")
                        const newCrop = await db.srpWillingnessModel.create({
                            crop_code,
                            variety_code,
                            year,
                            season,
                            is_active: true,
                            quantity,
                            is_additional,
                            remarks,
                            user_id,
                            willingness,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit
                        });

                        savedRecords.push(newCrop);
                    }

                    // CASE NEW NO
                    else {
                        console.log("step:3......................existing")
                        const baseEntry = await db.srpWillingnessModel.create({
                            crop_code,
                            variety_code,
                            year,
                            season,
                            is_active: false,
                            quantity,                // ✔ NO always 0
                            is_additional,
                            remarks,
                            user_id,
                            willingness,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit
                        });

                        savedRecords.push(baseEntry);
                        console.log(replace_varieties, "replace_varities.................")
                        // CREATE MULTIPLE REPLACEMENTS
                        if (Array.isArray(replace_varieties)) {
                            for (const item of replace_varieties) {
                                console.log("step:5......................existing")
                                const rep = await db.srpWillingnessReplaceModel.create({
                                    srp_willingness_id: baseEntry.id,
                                    replace_variety_code: item.replace_variety_code,
                                    quantity: item.quantity,
                                    is_active: true
                                });
                                savedRecords.push(rep);
                            }
                            console.log("step:......................existing")
                        }
                    }

                    continue;
                }

                // -------------------------------------------------------
                // 2️⃣ EXISTING RECORD CASES
                // -------------------------------------------------------
                else {

                    if (willingness === true) {

                        await existing.update({
                            is_active: true,
                            quantity,
                            is_additional: existing.remarks ? true : false, // <-- check remarks
                            remarks: existing.remarks ?? null,        // YES → always null
                            willingness: true,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit
                        });

                        savedRecords.push(existing);

                        // deactivate old replace entries
                        await db.srpWillingnessReplaceModel.update(
                            { is_active: false },
                            { where: { srp_willingness_id: existing.id, is_active: true } }
                        );
                    }

                    // -----------------------------
                    // CASE: YES → NO
                    // -----------------------------
                    else {

                        await existing.update({
                            is_active: false,
                            quantity: 0,            // NO → always 0
                            is_additional,
                            remarks,
                            willingness: false,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit
                        });

                        savedRecords.push(existing);

                        // deactivate all old replace varieties
                        await db.srpWillingnessReplaceModel.update(
                            { is_active: false },
                            { where: { srp_willingness_id: existing.id, is_active: true } }
                        );

                        // Insert new replace varieties (multiple)
                        if (Array.isArray(replace_varieties) && replace_varieties.length > 0) {

                            for (const item of replace_varieties) {

                                // check existing (optional)
                                const existingReplace = await db.srpWillingnessReplaceModel.findOne({
                                    where: {
                                        srp_willingness_id: existing.id,
                                        replace_variety_code: item.replace_variety_code
                                    }
                                });

                                // Update existing replace row
                                if (existingReplace) {
                                    await existingReplace.update({
                                        quantity: item.quantity ?? 0,
                                        is_active: true
                                    });

                                    savedRecords.push(existingReplace);
                                }
                                // Create new replace row
                                else {
                                    const newReplace = await db.srpWillingnessReplaceModel.create({
                                        srp_willingness_id: existing.id,
                                        replace_variety_code: item.replace_variety_code,
                                        quantity: item.quantity ?? 0,
                                        is_active: true
                                    });

                                    savedRecords.push(newReplace);
                                }
                            }
                        }
                    }

                    savedRecords.push(existing);
                }

            }

            const message =
                action === "final"
                    ? "Crop data finalized successfully"
                    : "Crop data saved as draft successfully";

            return response(res, message, 200, savedRecords);

        } catch (error) {
            console.error("Error in postSrpCropWiseData:", error);
            return response(res, status.DATA_NOT_AVAILABLE, 500);
        }
    };

    static getSrpWillingnessDetails = async (req, res) => {
        const { year, season, crop_code } = req.query;
        const varietyData = await db.srpVarietyModel.findAll({
            where: {
                is_active: true,
                is_final_submit: true
            },
            include: [
                {
                    model: db.srpCropModel,
                    as: "seed_rolling_plan_crop_wises",
                    where: { year, season, crop_code, is_active: true, is_final_submit: true },
                    required: true,
                    attributes: []
                },
                {
                    model: db.varietyModel,
                    as: "m_crop_variety",
                    attributes: ["variety_name"],
                    required: true
                }
            ],
            attributes: [
                "variety_code",
                [db.Sequelize.col("m_crop_variety.variety_name"), "variety_name"],
                [db.Sequelize.fn("SUM", db.Sequelize.col("breeder_seed")), "total_breeder_seed"]
            ],
            group: [
                "seed_rolling_plan_variety_wises.variety_code",
                "m_crop_variety.variety_name", "m_crop_variety.id"
            ]
        });
        if (varietyData.length > 0) { return response(res, "Data Available", 200, varietyData); }
    }

    static deleteSrpWillingnessRepalce = async (req, res) => {
        try {
            const { id } = req.query;

            // Check if exists
            const data = await db.srpWillingnessReplaceModel.findOne({
                where: { id }
            });

            if (!data) {
                return response(res, "Not Found", 404, []);
            }

            // Update is_active
            const updateData = await db.srpWillingnessReplaceModel.update(
                { is_active: false },     // values to update
                { where: { id } }         // condition
            );

            return response(res, "Data Deleted Successfully!", 200, updateData);

        } catch (error) {
            console.log(error);
            return response(res, "Something went wrong", 500, []);
        }
    }

    static deleteSrpWillingness = async (req, res) => {
        try {
            const { id } = req.query;

            // Check if exists
            const data = await db.srpWillingnessModel.findOne({
                where: { id }
            });

            if (!data) {
                return response(res, "Not Found", 404, []);
            }

            // Update is_active
            const updateData = await db.srpWillingnessModel.update(
                { is_active: false },     // values to update
                { where: { id, is_additional: true } }         // condition
            );
            if (updateData[0] === 0) {
                return response(res, "Already Inactive or is_additional = false", 400, []);
            }

            return response(res, "Data Deleted Successfully!", 200, updateData);

        } catch (error) {
            console.log(error);
            return response(res, "Something went wrong", 500, []);
        }
    }
    static getVarietyName = async (req, res) => {
        try {
            const { variety_code } = req.query;

            const data = await db.varietyModel.findOne({
                where: {
                    variety_code: variety_code
                }
            })
            if (!data) {
                response(res, "Data Not Found", 404);
            }
            else {
                return response(res, "Data Available", 200, data)
            }


        }
        catch (error) {
            return response(res, "Server Error", 500, error)
        }
    }
    static getBspcAllData = async (req, res) => {
        try {
            console.log('heloow');
            const bspcArray = await db.userModel.findAll({
                include: [
                    {
                        model: db.agencyDetailModel,
                        attributes: [],
                    }
                ],
                attributes: [
                    [db.sequelize.fn('DISTINCT', db.sequelize.col('users.name')), 'name'],
                    [db.sequelize.col('users.id'), 'bspc_id'],
                    [db.sequelize.col('agency_detail.agency_name'), 'bspc_name']
                ],
                where: {
                    user_type: "BPC",
                },
                order: [[db.sequelize.col('agency_detail.agency_name'), 'ASC']],
                raw: true
            });
            if (bspcArray.length) {
                return response(res, status.DATA_AVAILABLE, 200, bspcArray)
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, [])
            }
        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)
        }
    }

    static modifyAssignToBspc = async (req, res) => {

        const t = await db.sequelize.transaction();

        try {
            const user_id = req.body?.loginedUserid?.id;
            const requestData = Array.isArray(req.body) ? req.body : [req.body];
            let isUpdate;
            for (const body of requestData) {

                let assignCropId = body.assign_crop_id;
                isUpdate = body.assign_crop_id

                // ==========================
                // CREATE CASE
                // ==========================
                if (!assignCropId) {

                    const newAssignCrop = await db.srpAssignCropsModel.create({
                        crop_code: body.crop_code,
                        variety_code: body.variety_code,
                        year: body.year,
                        season: body.season,
                        user_id: user_id,
                        willing_to_produced: body.willing_to_produced || 0,
                        // tentative_quantity: body.tentative_quantity || null,
                        is_draft: body.is_draft || false,
                        is_final_submit: body.is_final_submit || false,
                        comment_id: body.comment_id || null,
                        created_at: new Date(),
                        updated_at: new Date()

                    }, { transaction: t });

                    assignCropId = newAssignCrop.id;

                } else {

                    // ==========================
                    // UPDATE CASE
                    // ==========================
                    await db.srpAssignCropsModel.update({
                        crop_code: body.crop_code,
                        variety_code: body.variety_code,
                        year: body.year,
                        season: body.season,
                        user_id: user_id,
                        willing_to_produced: body.willing_to_produced,
                        // tentative_quantity: body.tentative_quantity,
                        is_draft: body.is_draft,
                        is_final_submit: body.is_final_submit,
                        comment_id: body.comment_id,
                        updated_at: new Date()
                    }, {
                        where: { id: assignCropId },
                        transaction: t
                    });

                    // Delete old mappings
                    await db.srpAssignCropBspcMappingsModel.destroy({
                        where: { assign_crop_id: assignCropId },
                        transaction: t
                    });
                }

                // ==========================
                // BSPC MAPPING INSERT
                // ==========================

                if (body.bspc_ids && body.bspc_ids.length) {

                    for (const bspc of body.bspc_ids) {

                        const actualBspcId =
                            bspc?.bspc_id?.bspc_id ||  // nested object case
                            bspc?.bspc_id ||          // direct id case
                            bspc;                     // raw number case

                        await db.srpAssignCropBspcMappingsModel.create({
                            assign_crop_id: assignCropId,
                            bspc_id: actualBspcId,
                            is_active: true,
                            created_at: new Date(),
                            updated_at: new Date()
                        }, { transaction: t });
                    }
                }
            }

            await t.commit();

            response(res, isUpdate ? "Data Update successfully" : "Data saved successfully", 200, []);

        } catch (error) {
            console.log('error', error);
            await t.rollback();

            return response(res, status.UNEXPECTED_ERROR, 500, error);
        }
    };

    static deleteAssignToBspc = async (req, res) => {
        // Update assign crop
        const t = await db.sequelize.transaction();
        try {
            const body = req.body;
            let assignCropId = body.assign_crop_id;

            // ==============================
            //  delete srp model CASE
            // ==============================

            await db.srpAssignCropsModel.destroy({
                where: { id: assignCropId },
                transaction: t
            });
            // Delete old BSPC mappings
            await db.srpAssignCropBspcMappingsModel.destroy({
                where: { assign_crop_id: assignCropId },
                transaction: t
            });
            await t.commit();
            return response(res, assignCropId ? "Data Deleted successfully " : "Data Not Deleted successfully", 200, [])
        } catch (error) {
            console.log('error', error);
            return response(res, status.UNEXPECTED_ERROR, 501, error)
        }
    }

    static submitForAssignVarietyData = async (req, res) => {
        try {
            const { ids } = req.body; // [1,2,3,4]

            if (!Array.isArray(ids) || !ids.length) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid ids array required'
                });
            }

            const updated = await db.srpAssignCropsModel.update(
                {
                    is_final_submit: true,
                    is_draft: true
                },
                {
                    where: {
                        id: ids // Sequelize auto IN clause
                    }
                }
            );
            res.json({
                success: true,
                message: 'Final submit done',
                updatedCount: updated[0]
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    static getReasonData = async (req, res) => {
        try {
            console.log('heloow');
            const commentArray = await db.commentsModel.findAll({
                attributes: ['*'],
                // order: [['comment', 'ASC']],
                raw: true
            });
            if (commentArray.length) {
                return response(res, status.DATA_AVAILABLE, 200, commentArray)
            } else {
                return response(res, status.DATA_NOT_AVAILABLE, 201, [])
            }
        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)
        }
    }

}
module.exports = SrpWillingnessController
