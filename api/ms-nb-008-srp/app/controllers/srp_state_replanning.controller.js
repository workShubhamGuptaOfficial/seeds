const { Op, literal, Sequelize, Model, NOW } = require("sequelize");
const db = require("../models");
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const userModel = db.userModel;
const srpCropWise = db.seedRollingPlanCropWisesModel;
const cropModel = db.cropModel
const agencyDetail = db.agencyDetailModel
const { checkAllBspcFinal } = require("../services/srp.service");


class SrpWillingnessController {
    
    static srpCheckAllBspcFinalSubmit = async (req, res) => {
        try {

            const { year, season, crop_code } = req.body;
            // STEP 1: Check all BSPC final submit
            const allBspcFinal = await checkAllBspcFinal({
                year,
                season,
                crop_code
            });

            if (!allBspcFinal) {
                return response(
                    res,
                    "All BSPC have not submitted final data",
                    201,[]
                );
            }
            return response(
                    res,
                    "All BSPC have been submitted final data",
                    200,[]
                );
        } catch (error) {
            console.error(error);
            return response(res, "Something went wrong!", 500, []);
        }
    }
    static getSrpStateReplanningYearData = async (req, res) => {
        try {
            const userId = req.body?.loginedUserid?.id;


            const user = await userModel.findOne({
                where: { id: userId, user_type: "IN" },
            });

            if (!user) {
                return response(res, status.DATA_NOT_AVAILABLE, 404, []);
            }

            // 1️⃣ willingness se saare years nikalo
            const data = await db.srpWillingnessModel.findAll({
                attributes: ["year"],
                order: [["year", "ASC"]],
                where: {
                    is_active: true,
                    is_final_submit: true,
                },
                raw: true
            });

            // 👉 array of year ids
            const yearIds = [...new Set(data.map(item => item.year))];

            if (yearIds.length === 0) {
                return response(res, status.DATA_NOT_AVAILABLE, 200, []);
            }


            const years = await db.srpYearModel.findAll({
                where: {
                    year: { [Op.in]: yearIds }
                },
                attributes: ["year", "year_range"],
                order: [["year", "ASC"]],
                raw: true
            });

            // 3️⃣ final format
            const formattedYears = years.map(y => ({
                year: y.year,
                year_range: y.year_range
            }));

            return response(res, status.DATA_AVAILABLE, 200, formattedYears);

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error);
        }
    };


    static getSrpStateReplanningSeasonData = async (req, res) => {
        try {
            const { year } = req.query;
            console.log(req.body?.loginedUserid?.id, "req.body?.loginedUserid?.id;")
            const userId = req.body?.loginedUserid?.id;
            const user = await userModel.findOne({
                where: { id: userId, user_type: "IN" },
            });

            if (!user) {
                return response(res, status.DATA_NOT_AVAILABLE, 404, []);//kgkgkg
            }
            console.log(year)
            const data = await db.srpWillingnessModel.findAll({
                where: {
                    year: year, is_active: true,
                    is_final_submit: true,
                },
                attributes: ["season"],


            });
            const allSeason = data.map(item => item.season);

            // Remove duplicates
            const uniqueSeason = [...new Set(allSeason)];

            // Format required output
            const formattedYears = uniqueSeason.map(season => ({ season }));
            return response(res, status.DATA_AVAILABLE, 200, formattedYears);

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)

        }
    };

    static getSrpStateReplanningCropData = async (req, res) => {
        try {
            const { year, season } = req.query;
            console.log(req.body?.loginedUserid?.id, "req.body?.loginedUserid?.id;")
            const userId = req.body?.loginedUserid?.id;
            const user = await userModel.findOne({
                where: { id: userId, user_type: "IN" },
            });

            if (!user) {
                return response(res, status.DATA_NOT_AVAILABLE, 404, []);//kgkgkg
            }
            const data = await db.srpWillingnessModel.findAll({
                where: {
                    year: year, season: season, is_active: true,
                    is_final_submit: true,
                },

                include: [{
                    model: db.cropModel,
                    attibutes: ["crop_code", "crop_name"]

                }],
                attributes: ["id", "crop_code"],

            });

            // const formattedData = data.map(item => {
            //     return {
            //         id: item.id,
            //         crop_code: item.crop_code,
            //         crop_name: item.m_crop.crop_name
            //     }
            // })
            const allCrop = data.map(item => ({
                crop_code: item.crop_code,
                id: item.id,
                crop_name: item.m_crop?.crop_name
            }));
            // Remove duplicates

            const uniqueMap = new Map();

            allCrop.forEach(item => {
                const key = `${item.crop_code}_${item.crop_name}`;

                if (!uniqueMap.has(key)) {
                    uniqueMap.set(key, {
                        id: item.id, // pehla id rakhenge
                        crop_code: item.crop_code,
                        crop_name: item.crop_name
                    });
                }
            });

            const formattedData = Array.from(uniqueMap.values());
            console.log(formattedData, "formattedData")
            return response(res, status.DATA_AVAILABLE, 200, formattedData);

        } catch (error) {
            console.log(error);
            return response(res, "Server Error", 500, error)

        }
    };

    static postSrpStateReplanningVarietyDataOld = async (req, res) => {
        try {
            const { replanningData, action } = req.body;
            const isDraft = action === "draft" ? 1 : 1;
            const isFinalSubmit = action === "final" ? 1 : 0;

            if (!Array.isArray(replanningData) || replanningData.length === 0) {
                return response(res, "Replanning data is required", 400, []);
            }

            const savedRecords = [];

            for (const replanData of replanningData) {
                const {
                    srp_crop_wise_id,
                    srp_variety_wise_id,
                    is_available,
                    quantity,
                    replace_varieties = [],
                    new_variety_code,
                    quantity_required,
                    quantity_available,
                    is_accept,
                } = replanData;
                console.log(replanData, "replanData")
                // 1️⃣ Validate Crop
                const srpCropData = await db.srpCropModel.findOne({
                    where: { id: srp_crop_wise_id }
                });
                if (!srpCropData) return response(res, "Crop not found", 404, []);

                let replanningEntry;
                console.log(srp_variety_wise_id, "srp_variety_wise_id")
                if (srp_variety_wise_id) {
                    // 2️⃣ Validate Variety
                    const srpVarietyData = await db.srpVarietyModel.findOne({
                        where: { srp_crop_wise_id, id: srp_variety_wise_id }
                    });
                    console.log(srpVarietyData);
                    if (!srpVarietyData) return response(res, "Variety not found", 404, []);

                    // 3️⃣ Create/Update Master Replanning
                    replanningEntry = await db.srpStateReplanningModel.findOne({
                        where: { srp_crop_wise_id, srp_variety_wise_id }
                    });

                    if (replanningEntry) {
                        await replanningEntry.update({
                            quantity,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit,
                            updatedAt: new Date()
                        });
                    } else {
                        replanningEntry = await db.srpStateReplanningModel.create({
                            srp_crop_wise_id,
                            srp_variety_wise_id,
                            is_available,
                            quantity,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit
                        });
                    }

                    savedRecords.push(replanningEntry);

                    // 4️⃣ Handle Replace Varieties
                    if (is_available === false && Array.isArray(replace_varieties)) {
                        for (const item of replace_varieties) {
                            const { replace_variety_code, replace_quantity, is_accept: replace_is_accept } = item;
                            if (!replace_variety_code) continue;

                            const existingReplace = await db.srpStateReplanningReplaceVaritiesModel.findOne({
                                where: { srp_replanning_id: replanningEntry.id, replace_variety_code }
                            });

                            if (existingReplace) {
                                await existingReplace.update({
                                    replace_quantity,
                                    is_accept: replace_is_accept,
                                    is_draft: isDraft,
                                    is_final_submit: isFinalSubmit, updatedAt: new Date()
                                });
                            } else {
                                await db.srpStateReplanningReplaceVaritiesModel.create({
                                    srp_replanning_id: replanningEntry.id,
                                    replace_variety_code,
                                    replace_quantity,
                                    is_accept: replace_is_accept,
                                    is_draft: isDraft,
                                    is_final_submit: isFinalSubmit
                                });
                            }
                        }
                    }
                }

                // 5️⃣ Handle New Variety (Optional)

                if (new_variety_code) {
                    let isCheckExistingNewVariety;

                    isCheckExistingNewVariety = await db.srpStateReplanningNewVarietiesModel.findOne({
                        where: {
                            srp_crop_wise_id,
                            new_variety_code,
                        }
                    })

                    if (!isCheckExistingNewVariety) {
                        isCheckExistingNewVariety = await db.srpStateReplanningNewVarietiesModel.create({
                            srp_crop_wise_id,
                            new_variety_code,
                            quantity_required,
                            quantity_available,   // must match model
                            is_accept,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit
                        });

                    }
                    else {
                        isCheckExistingNewVariety.update({
                            quantity_required,   // must match model
                            is_accept,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit,
                            updatedAt: new Date()
                        });
                    }

                    savedRecords.push(isCheckExistingNewVariety);
                }
            }

            return response(res, "Replanning saved successfully", 200, savedRecords);
        } catch (error) {
            console.error(error);
            return response(res, "Something went wrong!", 500, []);
        }

    };

    static postSrpStateReplanningVarietyData = async (req, res) => {
        const transaction = await db.sequelize.transaction();

        try {
            const { replanningData, action } = req.body;

            const isDraft = action === "draft" ? 1 : 0;
            const isFinalSubmit = action === "final" ? 1 : 0;

            if (!Array.isArray(replanningData) || replanningData.length === 0) {
                return response(res, "Replanning data is required", 400, []);
            }

            const savedRecords = [];

            for (const replanData of replanningData) {

                const {
                    srp_crop_wise_id,
                    srp_variety_wise_id,
                    is_available,
                    quantity,
                    replace_varieties = [],
                    new_variety_code,
                    quantity_required,
                    quantity_available,
                    is_accept
                } = replanData;

                // ✅ Validate Crop
                const srpCropData = await db.srpCropModel.findOne({
                    where: { id: srp_crop_wise_id },
                    transaction
                });

                if (!srpCropData) {
                    await transaction.rollback();
                    return response(res, "Crop not found", 404, []);
                }

                let replanningEntry;

                // =========================
                // 🔹 EXISTING VARIETY FLOW
                // =========================
                if (srp_variety_wise_id) {

                    const srpVarietyData = await db.srpVarietyModel.findOne({
                        where: { id: srp_variety_wise_id, srp_crop_wise_id },
                        transaction
                    });

                    if (!srpVarietyData) {
                        await transaction.rollback();
                        return response(res, "Variety not found", 404, []);
                    }

                    replanningEntry = await db.srpStateReplanningModel.findOne({
                        where: { srp_crop_wise_id, srp_variety_wise_id },
                        transaction
                    });

                    if (replanningEntry) {
                        await replanningEntry.update({
                            quantity: Number(quantity || 0),
                            is_available,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit,
                            updatedAt: new Date()
                        }, { transaction });

                    } else {
                        replanningEntry = await db.srpStateReplanningModel.create({
                            srp_crop_wise_id,
                            srp_variety_wise_id,
                            is_available,
                            quantity: Number(quantity || 0),
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit
                        }, { transaction });
                    }

                    savedRecords.push(replanningEntry);

                    // =========================
                    // 🔹 HANDLE REPLACEMENTS
                    // =========================

                    // 🔥 If variety available → delete old replacements
                    if (is_available === true) {
                        await db.srpStateReplanningReplaceVaritiesModel.destroy({
                            where: { srp_replanning_id: replanningEntry.id },
                            transaction
                        });
                    }

                    if (Array.isArray(replace_varieties) && replace_varieties.length > 0) {

                        for (const item of replace_varieties) {

                            const {
                                replace_variety_code,
                                replace_quantity,
                                is_accept: replace_is_accept
                            } = item;

                            if (!replace_variety_code) continue;

                            const existingReplace =
                                await db.srpStateReplanningReplaceVaritiesModel.findOne({
                                    where: {
                                        srp_replanning_id: replanningEntry.id,
                                        replace_variety_code
                                    },
                                    transaction
                                });

                            if (existingReplace) {

                                await existingReplace.update({
                                    replace_quantity: Number(replace_quantity || 0),
                                    is_accept: replace_is_accept,
                                    is_draft: isDraft,
                                    is_final_submit: isFinalSubmit,
                                    updatedAt: new Date()
                                }, { transaction });

                            } else {

                                await db.srpStateReplanningReplaceVaritiesModel.create({
                                    srp_replanning_id: replanningEntry.id,
                                    replace_variety_code,
                                    replace_quantity: Number(replace_quantity || 0),
                                    is_accept: replace_is_accept,
                                    is_draft: isDraft,
                                    is_final_submit: isFinalSubmit
                                }, { transaction });
                            }
                        }
                    }
                }

                // =========================
                // 🔹 NEW VARIETY FLOW
                // =========================

                if (new_variety_code) {

                    let existingNewVariety =
                        await db.srpStateReplanningNewVarietiesModel.findOne({
                            where: { srp_crop_wise_id, new_variety_code },
                            transaction
                        });

                    if (!existingNewVariety) {

                        existingNewVariety =
                            await db.srpStateReplanningNewVarietiesModel.create({
                                srp_crop_wise_id,
                                new_variety_code,
                                quantity_required: Number(quantity_required || 0),
                                quantity_available: Number(quantity_available || 0),
                                is_accept,
                                is_draft: isDraft,
                                is_final_submit: isFinalSubmit
                            }, { transaction });

                    } else {

                        await existingNewVariety.update({
                            quantity_required: Number(quantity_required || 0),
                            quantity_available: Number(quantity_available || 0),
                            is_accept,
                            is_draft: isDraft,
                            is_final_submit: isFinalSubmit,
                            updatedAt: new Date()
                        }, { transaction });
                    }

                    savedRecords.push(existingNewVariety);
                }
            }

            await transaction.commit();
            return response(res, "Replanning saved successfully", 200, savedRecords);

        } catch (error) {
            console.error(error);
            await transaction.rollback();
            return response(res, "Something went wrong!", 500, []);
        }
    };

    static getSrpStateReplanningVareityData = async (req, res) => {
        try {

            const { year, season, crop_code } = req.query;
            const userId = req.body?.loginedUserid?.id;
            const user = await userModel.findOne({
                where: { id: userId, user_type: "IN" }
            });

            if (!user) {
                return response(res, status.DATA_NOT_AVAILABLE, 404, []);
            }

            //  IMPORTANT: Fetch ALL BSPC crop records
            const cropRecords = await db.srpCropModel.findAll({
                where: { year, season, crop_code }
            });

            if (!cropRecords.length) {
                return response(res, "Crop data not found", 404, []);
            }

            const cropIds = cropRecords.map(c => c.id);

            // Count total varieties across all BSPC
            const totalVarieties = await db.srpVarietyModel.count({
                where: { srp_crop_wise_id: cropIds }
            });

            const replanningCount = await db.srpStateReplanningModel.count({
                where: { srp_crop_wise_id: cropIds }
            });

            let result;
            if (replanningCount) {
                console.log('result===1', result);
                result = await getReplanningData(cropIds);
                return response(res, "Replanning Data Available", 200, result);
            }
            //  No replanning at all
            if (replanningCount === 0) {
                console.log('result===2', result);
                result = await getFreshData(cropIds, year, season, crop_code);
                return response(res, "Fresh Data Available", 200, result);
            }

            //  All replanned


            //  Partial → Merge
            // const freshData = await getFreshData(cropIds, year, season, crop_code);
            // const replanningData = await getReplanningData(cropIds);

            // const merged = freshData.map(f => {
            //     const r = replanningData.find(
            //         x => x.variety_code === f.variety_code
            //     );
            //     return r ? r : f;
            // });

            return response(res, "Partial Replanning Data Available", 200, result);

        } catch (error) {
            console.error(error);
            return response(res, "Something went wrong!", 500, []);
        }
    };

    static getSrpStateReplanningNewVarietyData = async (req, res) => {
        try {
            const { year, season, crop_code } = req.query;

            const crop_data = await db.srpCropModel.findOne({
                where: { year: year, season: season, crop_code: crop_code }
            });
            if (!crop_data) {
                return response(res, "Crop data not found", 404);
            }
            const replanningExists = await db.srpStateReplanningModel.findOne({
                where: { srp_crop_wise_id: crop_data.id }
            })
            if (!replanningExists) {
                const data = await getFreshNewVarietiesData(year, season, crop_code);
                return response(res, "Fresh new Variety successfully", 200, data);
            }
            else {
                const data = await getNewVarietyData(crop_data.id);
                return response(res, "New varieties successfully", 200, data);
            }

        } catch (error) {
            console.error(error);
            return response(res, "Something went wrong!", 500, []);
        }


    }
}

async function getReplanningData(crop_wise_id) {


    const variety_data = await db.srpVarietyModel.findAll({
        where: { srp_crop_wise_id: crop_wise_id },

        include: [
            {
                model: db.varietyModel,
                required: true,
                attributes: ["id", "variety_code", "variety_name"]
            }
        ],
        attributes: ["id", "breeder_seed", "variety_code"],
    });

    const variety_ids = variety_data.map(v => v.id);

    const srp_variety_data = await db.srpStateReplanningModel.findAll({
        where: {
            srp_crop_wise_id: crop_wise_id,
            srp_variety_wise_id: { [Op.in]: variety_ids }
        },
        include: [
            {
                model: db.srpVarietyModel,
                attributes: ["variety_code", "breeder_seed"],
                include: [
                    {
                        model: db.varietyModel,
                        attributes: ["variety_name"]
                    }
                ]
            }
        ],
        attributes: ["id", "srp_crop_wise_id", "srp_variety_wise_id", "is_available", "quantity", "is_draft", "is_final_submit"]
    });

    const replanning_ids = srp_variety_data.map(v => v.id);

    const replace_varieties = await db.srpStateReplanningReplaceVaritiesModel.findAll({
        where: { srp_replanning_id: { [Op.in]: replanning_ids } },
        include: [{
            model: db.varietyModel,
            required: true,
            attributes: ["variety_name", "variety_code"]
        }],
        attributes: ["srp_replanning_id", "replace_variety_code", "replace_quantity", "is_accept", "is_draft", "is_final_submit"]
    });

    const formattedVarieties = srp_variety_data.map(item => {

        const v = item.seed_rolling_plan_variety_wise; // included alias
        const children = replace_varieties.filter(r => r.srp_replanning_id === item.id);
        children.forEach(c => {

        });
        return {
            id: item.id,
            srp_crop_wise_id: item.srp_crop_wise_id,
            srp_variety_wise_id: item.srp_variety_wise_id,
            variety_code: v?.variety_code || null,
            variety_name: v?.m_crop_variety?.variety_name || null,
            willingness: item.is_available,
            target_breeder_seed: v.breeder_seed,
            tentative_quantity: item.quantity,
            is_final_submit: item.is_final_submit,
            is_draft: item.is_draft,
            replace_varieties: children.map(c => ({
                srp_replanning_id: item.id,
                replace_variety_code: c.replace_variety_code,

                // ✅ Correct key
                replace_variety_name: c.m_crop_variety?.variety_name || null,
                is_final_submit: c.is_final_submit,
                is_draft: c.is_draft,
                replace_quantity: c.replace_quantity,
                replace_is_accept: c.is_accept
            }))
        };
    });





    const combinedData = [
        ...formattedVarieties,

    ];
    return combinedData;

}

async function getFreshData(cropIds, year, season, crop_code) {

    const varietyData = await db.srpVarietyModel.findAll({
        where: { srp_crop_wise_id: cropIds },
        include: [
            {
                model: db.varietyModel,
                as: "m_crop_variety",
                required: true,
                attributes: ["variety_name"]
            },
            {
                model: db.srpWillingnessModel,
                as: "vw",
                required: false,
                attributes: ["id", "willingness", "quantity", "is_draft", "is_final_submit"],
                include: [
                    {
                        model: db.srpWillingnessReplaceModel,
                        as: "seed_rolling_plan_willingness_replaces",
                        required: false,
                        attributes: ["id", "replace_variety_code", "quantity", "is_active"],
                        include: [
                            {
                                model: db.varietyModel,
                                as: "m_crop_variety",
                                required: false,
                                attributes: ["variety_name"]
                            }
                        ]
                    }
                ]
            }
        ],
        attributes: ["id", "variety_code", "breeder_seed", "srp_crop_wise_id"],
        raw: true
    });

    const grouped = {};

    for (const row of varietyData) {
        console.log(Object.keys(row));
        const varietyCode = row.variety_code;
        const breederSeed = Number(row.breeder_seed || 0);
        const quantity = Number(row["vw.quantity"] || 0);

        if (!grouped[varietyCode]) {

            grouped[varietyCode] = {

                // ✅ REQUIRED MAIN FIELDS
                id: row["vw.id"] || null,
                srp_crop_wise_id: row.srp_crop_wise_id,
                srp_variety_wise_id: row.id,

                variety_code: varietyCode,
                variety_name: row["m_crop_variety.variety_name"],

                willingness: row["vw.willingness"],

                target_breeder_seed: 0,
                tentative_quantity: 0,
                // row["vw.is_final_submit"] ??
                is_final_submit: false,
                is_draft: row["vw.is_draft"] ?? true,

                replace_varieties: []
            };
        }

        // ✅ Combine breeder seed
        grouped[varietyCode].target_breeder_seed += breederSeed;

        // ✅ Combine quantity
        grouped[varietyCode].tentative_quantity += quantity;

        if (row["vw.willingness"] === false) {
            grouped[varietyCode].willingness = false;
        }

        // ===============================
        // 🔥 HANDLE REPLACE VARIETIES
        // ===============================

        const replaceId =
            row["vw.seed_rolling_plan_willingness_replaces.id"];

        const replaceCode =
            row["vw.seed_rolling_plan_willingness_replaces.replace_variety_code"];

        if (replaceId && replaceCode) {

            const replaceQty = Number(
                row["vw.seed_rolling_plan_willingness_replaces.quantity"] || 0
            );

            const replaceName =
                row["vw.seed_rolling_plan_willingness_replaces.m_crop_variety.variety_name"] ||
                row["vw.seed_rolling_plan_willingness_replaces.m_crop_variety.variet"] || // fallback
                null;

            const existingReplace =
                grouped[varietyCode].replace_varieties.find(
                    r => r.replace_variety_code === replaceCode
                );

            if (!existingReplace) {

                grouped[varietyCode].replace_varieties.push({

                    // ✅ REQUIRED REPLACE FIELDS
                    srp_replanning_id: row["vw.id"] || null,
                    replace_variety_code: replaceCode,
                    replace_variety_name: replaceName,
                    replace_quantity: replaceQty,

                    is_draft: row["vw.is_draft"] ?? true,
                    is_final_submit: row["vw.is_final_submit"] ?? false,
                    replace_is_accept:null
                });

            } else {

                existingReplace.replace_quantity += replaceQty;
            }
        }
    }

    return Object.values(grouped);
}

async function getFreshNewVarietiesData(year, season, crop_code) {

    const data = await db.srpWillingnessModel.findAll({
        where: { is_additional: true, year, season, crop_code },
        include: [{
            model: db.varietyModel,
            as: "m_crop_variety",
            required: true,
            attributes: ["variety_name", "variety_code"]
        }],
        attributes: ["id", "willingness", "quantity", "is_additional", "variety_code", "remarks"]
    });

    // 🔥 Combine same variety_code
    const grouped = {};

    data.forEach(item => {

        const code = item.variety_code;

        if (!grouped[code]) {
            grouped[code] = {
                id: item.id,
                new_variety_code: code,
                new_quantity_available: 0,
                new_variety_name: item.m_crop_variety.variety_name,
                new_remarks: []
            };
        }

        grouped[code].new_quantity_available += Number(item.quantity || 0);

        if (item.remarks) {
            grouped[code].new_remarks.push(item.remarks);
        }
    });

    // Convert object → array
    const finalData = Object.values(grouped).map(item => ({
        ...item,
        new_remarks: item.new_remarks.join(", ")
    }));

    return finalData;
}
async function getNewVarietyData(crop_wise_id) {
    const new_variety_data =
        await db.srpStateReplanningNewVarietiesModel.findAll({
            where: { srp_crop_wise_id: crop_wise_id },
            include: [
                {
                    model: db.varietyModel,
                    required: true,
                    attributes: ["variety_name", "variety_code"]
                }
            ],
            attributes: [
                "id",
                "quantity_available",
                "quantity_required",
                "is_accept",
                "is_final_submit", "is_draft",
                "srp_crop_wise_id"
            ]
        });

    return new_variety_data.map(v => ({
        id: v.id,
        new_variety_code: v.m_crop_variety?.variety_code,
        new_variety_name: v.m_crop_variety?.variety_name,
        new_quantity_available: v.quantity_available,
        new_quantity_required: v.quantity_required,
        new_is_accept: v.is_accept,
        is_final_submit: v.is_final_submit,
        is_draft: v.is_draft,
        srp_crop_wise_id: v.srp_crop_wise_id
    }));
}

module.exports = SrpWillingnessController
