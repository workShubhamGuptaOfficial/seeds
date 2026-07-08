require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const db = require("../models");
const axios = require('axios').default;
const sequelize = require('sequelize');
const Sequelize = require('sequelize');
const { Op, literal, Model, NOW } = require("sequelize");



class SrpReportController {

    async getYear(req, res) {
        try {
            const userId = req.body.loginedUserid.id;
            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type", "type"],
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
            let year = [];
            if (formattedUser.user_type === "IN") {

                year = await db.srpOldDataModel.findAll({
                    where: {
                        statecd: formattedUser.state_id.toString()
                    },
                    attributes: [
                        [sequelize.fn("DISTINCT", sequelize.col("finyr")), "finyr"]
                    ],
                    order: [["finyr", "DESC"]],
                    raw: true
                });
            } else {
                year = await db.srpOldDataModel.findAll({
                    attributes: [
                        [sequelize.fn("DISTINCT", sequelize.col("finyr")), "finyr"]
                    ],
                    order: [["finyr", "DESC"]],
                    raw: true
                });
            }

            const formattedData = year.map(item => ({
                finyear: item.finyr,
                finyr: item.finyr
            }));
            return res.send({
                status: true,
                data: formattedData
            });
        } catch (error) {

            return res.status(500).send({
                status: false,
                message: "Internal Server Error",
                error: error.message
            });
        }
    }

    async getSeasonByYear(req, res) {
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
                return res.send({
                    status: true,
                    data: []
                });
            }

            const formattedUser = {
                user_id: user["agency_detail.user_id"],
                user_type: user.user_type,
                state_id: user["agency_detail.state_id"]
            };

            const { year, statecd } = req.body;
            const years = Array.isArray(year) ? year : [year];

            let data;

            const whereCondition = {
                finyr: {
                    [Op.in]: years
                },
                statecd: statecd
            };

            if (formattedUser.user_type === "IN") {
                whereCondition.statecd = String(formattedUser.state_id);
            }

            data = await db.srpOldDataModel.findAll({
                where: whereCondition,
                attributes: ["season"],
                include: [{
                    model: db.seasonModel,
                    as: "m_season", // use your actual alias
                    attributes: ["season", "season_code"]
                }],
                order: [["season", "ASC"]]
            });

            const seen = new Set();

            const seasonList = data
                .filter(item => {
                    const key = item.season;
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                })
                .map(item => ({
                    season_name: item.m_season?.season || item.season,
                    season_code: item.m_season?.season_code || item.season
                }));

            return res.send({
                status: true,
                data: seasonList
            });

        } catch (error) {
            console.error(error);
            return res.status(500).send({
                status: false,
                message: error.message
            });
        }
    }
    async getStateByYear(req, res) {
        try {
            const userId = req.body.loginedUserid.id;
            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type", "type"],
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
            const state_id = user['agency_detail.state_id']
            // const userData = user.toJSON();
            let year = [];
            let state;
            if (user.user_type === 'IN') {
                if (user.type === "state") {

                    state = await db.srpOldDataModel.findAll({
                        where: {
                            statecd: state_id
                        },
                        include: [{
                            model: db.stateModel,

                            attributes: ['state_name', 'state_code']
                        }],
                        attributes: ['statecd'],
                        group: ["m_state.id", "t_seedrollingplann.statecd", "m_state.state_name", "m_state.state_code"]
                    });


                }

                if (user.type === "central") {

                    state = await db.srpOldDataModel.findAll({
                        include: [{
                            model: db.stateModel,
                            required: true,
                            attributes: ['state_name', 'state_code']
                        }],
                        attribute: ['statecd']
                    });


                }
            }
            else {
                state = await db.srpOldDataModel.findAll({
                    include: [{
                        model: db.stateModel,
                        required: true,
                        attributes: ['state_name', 'state_code']
                    }],

                });


            }
            const seen = new Set();

            const stateList = state
                .filter(item => {
                    const key = item.statecd;
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                })
                .map(item => ({
                    state_name: item.m_state?.state_name,
                    state_code: item.statecd
                }));

            return res.send({
                status: true,
                data: stateList
            });

        } catch (error) {
            console.error(error);
            return res.status(500).send({
                status: false,
                message: error.message
            });
        }
    }

    async getCropByCropGroup(req, res) {
        try {
            const { season, year, statecd } = req.body;

            const userId = req.body.loginedUserid.id;
            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type", "type"],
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


            const whereCondition = {

                statecd: statecd,
                season: { [Op.in]: season },
                finyr: year
            }
            const data = await db.srpOldDataModel.findAll({
                where: whereCondition,
                attributes: [

                    'groupcd'
                ],
                include: [
                    {
                        model: db.cropGroupModel,
                        attributes: ['group_name', 'group_code']
                    }
                ],


                raw: true
            });

            const seen = new Set();

            const cropgroupList = data
                .filter(item => item['m_crop_group.group_name'])
                .filter(item => item.groupcd)
                .filter(item => {
                    const key = item.groupcd?.trim?.() || item.groupcd;

                    if (seen.has(key)) {
                        return false;
                    }

                    seen.add(key);
                    return true;
                })
                .map(item => ({
                    group_name: item['m_crop_group.group_name'],
                    groupcd: item.groupcd
                }));

            return res.send({
                status: true,
                data: cropgroupList
            });
            return res.send({
                status: true,
                data: cropgroupList
            });

        } catch (error) {
            console.log(error)
        }
    }
    async getCropByYearSeason(req, res) {
        try {
            const { season, year, statecd, groupcd } = req.body;
            const userId = req.body.loginedUserid.id;

            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type"]
            });

            if (!user) {
                return res.send({
                    status: true,
                    data: []
                });
            }

            const data = await db.srpOldDataModel.findAll({
                where: {
                    statecd,
                    season: {
                        [Op.in]: Array.isArray(season) ? season : [season]
                    },
                    finyr: year,
                    groupcd: {
                        [Op.in]: Array.isArray(groupcd) ? groupcd : [groupcd]
                    }
                },
                include: [
                    {
                        model: db.cropModel,
                        attributes: [
                            "id",
                            "crop_code",
                            "crop_name"
                        ]
                    }
                ],

                // attributes:[ [sequelize.fn('DISTINCT', sequelize.col('m_crop.crop_name')), 'crop_name'],
                //         'cropcd']
            });
            const seen = new Set();


            const cropList = data
                .filter(item => item.m_crop?.crop_name)
                .filter(item => {
                    const key = item.cropcd?.trim?.() || item.cropcd;

                    if (seen.has(key)) {
                        return false;
                    }

                    seen.add(key);
                    return true;
                })
                .map(item => ({
                    crop_name: item.m_crop.crop_name,
                    crop_code: item.cropcd
                }));

            return res.send({
                status: true,
                data: cropList
            });
        } catch (error) {
            console.error(error);
            return response(res, status.DATA_NOT_AVAILABLE, 500);
        }
    }


    async getVarietyDataByYearSeasonCrop(req, res) {
        try {
            const { season, year, statecd, groupcd, cropcd } = req.body;
            const userId = req.body.loginedUserid.id;

            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: {
                        [Op.in]: ["IN", "SD"]
                    }
                },
                attributes: ["id", "user_type"]
            });

            if (!user) {
                return res.send({
                    status: true,
                    data: []
                });
            }

            const rawData = await db.srpOldDataModel.findAll({
                where: {
                    statecd,
                    season: {
                        [Op.in]: Array.isArray(season) ? season : [season]
                    },
                    finyr: year,
                    groupcd: {
                        [Op.in]: Array.isArray(groupcd) ? groupcd : [groupcd]
                    },
                    cropcd: {
                        [Op.in]: Array.isArray(cropcd) ? cropcd : [cropcd]
                    },
                },
                attributes: ['varietycd'],
                include: [
                    {
                        model: db.varietyModel,
                        required: false,
                        attributes: ['variety_name', 'variety_code']

                    },

                ],
                raw: true
            });

            const seen = new Set();

            const varietyList = rawData
                .filter(item => item['m_crop_variety.variety_name'])
                .filter(item => {
                    const key = item.varietycd?.trim();
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                })
                .map(item => ({
                    variety_name: item['m_crop_variety.variety_name'],
                    variety_code: item.varietycd?.trim()
                }));

            return res.send({
                status: true,
                data: varietyList
            })

        } catch (err) {
            console.log(err);
            return res.send({
                status: false,
                message: "Something went wrong"
            })
        }
    }



    // =====================================================
    // MAIN FUNCTION
    // =====================================================



    async getAllDetailsSeeedDivisionData(req, res) {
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

            const { season, statecd, finyear, cropcd, varietycd, groupcd } = req.body;
            const seasonCodes = Array.isArray(season) ? season : [season];
            const cropCodes = Array.isArray(cropcd) ? cropcd : [cropcd];
            const cropGrpCodes = Array.isArray(groupcd) ? groupcd : [groupcd];

            const varietyCodes = Array.isArray(varietycd) ? varietycd : [varietycd];
            if (!season || !finyear) {
                return res.status(400).json({
                    status: false,
                    message: "year and season are mandatory"
                });
            }

            const cleanSeasonCodes = seasonCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanVarietyCodes = varietyCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanCropGrpCodes = cropGrpCodes.filter(v => v !== null && v !== undefined && v !== '');
            const cleanCropCodes = cropCodes.filter(v => v !== null && v !== undefined && v !== '');
            const rawData = await db.srpOldDataModel.findAll({
                where: {
                    finyr: finyear, statecd: statecd,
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
                        model: db.cropGroupModel,
                        as: 'm_crop_group',
                        required: cleanCropGrpCodes.length > 0,
                        attributes: ["group_code", "group_name"],

                        where: cleanCropGrpCodes.length > 0
                            ? { group_code: { [Op.in]: cropGrpCodes } }
                            : undefined,
                    },
                    {
                        model: db.cropModel,
                        as: 'm_crop',
                        required: true,
                        attributes: ["crop_code", "crop_name", "group_code"],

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
                        model: db.stateModel,
                        required: true,
                        attributes: ['state_name', 'state_code']
                    }

                ],
                raw: true,
            });
            const formattedData = rawData.map(item => ({
                id: item.id,
                year: item.finyr,
                season: item['m_season.season'],
                crop_code: item.cropcd,
                crop_name: item['m_crop.crop_name'],
                coop: item.coop,
                group_code: item['m_crop.group_code'],
                group_name: item['m_crop_group.group_name'],
                variety_code: item.varietycd,
                variety_name: item['m_crop_variety.variety_name'],
                fsrequiredtomeettargetsofcs: item.fsrequiredtomeettargetsofcs,
                doa: item.doa,
                duration: item.duration,
                nsc: item.nsc,
                otheragency: item.otheragency,
                seedrate:item.seedrate,
                seedrequired:item.seedrequired,
                proposerareaundervariety: item.proposerareaundervariety,
                pvt: item.pvt,
                quality: item.quality,
                bsrequiredbsrequiredtomeettargetsoffs: item.bsrequiredbsrequiredtomeettargetsoffs,
                othergovtpsus: item.othergovtpsus,
                srrtargetbystate: item.srrtargetbystate,
                ssc: item.ssc,
                ssfs: item.ssfs,
                total: item.total,
               
                yearofnotification: item.yearofnotification,
                state: item['m_state.state_name'],
                state_code: item.statecd,
                season_code: item['season.season_code'],

            }));
            const finalResponse = fstransformData(formattedData);
            return res.json({ status: true, data: finalResponse });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ status: false, message: "Something went wrong" });
        }
    }

}

module.exports = new SrpReportController();

function fstransformData(rows) {
    const FIELDS = ['proposerareaundervariety',

        'bsrequiredbsrequiredtomeettargetsoffs', 'fsrequiredtomeettargetsofcs', 'smrkeptfstocs', 'smrkeptcstofs', 'quality', 'surplusdeficit', 'total', 'otheragency', 'seedhub', 'pvt', 'coop', 'othergovtpsus', 'nsc', 'saus', 'ssc', 'ssfs', 'doa', 'seedrequired',
        'srrtargetbystate', 'srrtargetbygpi', 'seedrate'];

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
            season_code,
            variety_code, variety_name, yearofnotification, variety_hybrid, certified,
            duration, releasedby, unit, mode, state, state_code
        } = row;

        tree[year] ??= { year, totals: emptyTotals(), states: {} };
        tree[year].states[state_code] ??= {
            state_code, state,
            totals: emptyTotals(),
            seasons: {}
        };

        console.log(season_code)
        tree[year].states[state_code].seasons[
            season_code] ??= {
            season,
            totals: emptyTotals(),
            groups: {}
        };

        tree[year].states[state_code].seasons[season_code].groups[group_code] ??= {
            group_code,
            group_name,
            totals: emptyTotals(),
            crops: {}
        };

        const groupObj = tree[year].states[state_code].seasons[season_code].groups[group_code];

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

            const seasons = Object.values(stateObj.seasons).map(seasonObj => {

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

                seasonObj.totalRecords = seasonRows;

                // Add season totals directly to state totals
                FIELDS.forEach(f => {
                    stateObj.totals[f] += seasonObj.totals[f];
                });

                stateRows += seasonRows + 1; // season total row

                return {
                    ...seasonObj,
                    groups
                };
            });

            stateObj.totalRecords = stateRows;

            // Add state totals to year totals
            FIELDS.forEach(f => {
                yearObj.totals[f] += stateObj.totals[f];
            });

            yearRows += stateRows + 1; // state total row

            return {
                ...stateObj,
                seasons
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
