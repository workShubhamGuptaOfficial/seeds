const { Op, fn, literal } = require("sequelize");
const db = require("../models");

async function checkAllBspcFinal({ year, season, crop_code }) {

    const records = await db.srpAssignCropBspcMappingsModel.findAll({

        attributes: [
            "bspc_id",
            [
                fn(
                    "BOOL_AND",
                    literal("COALESCE(seed_rolling_plan_willingnesses.is_final_submit, false)")
                ),
                "all_varieties_submitted"
            ]
        ],

        where: { is_active: true },

        include: [
            {
                model: db.srpAssignCropsModel,
                required: true,
                attributes: [],
                where: { year, season, crop_code }
            },
            {
                model: db.srpWillingnessModel,
                required: true,
                attributes: [],
                where: { year, season, crop_code }
            }
        ],

        group: ["srp_assign_crop_bspc_mappings.bspc_id"],
        raw: true
    });

    if (!records.length) {
        return false;
    }

    return records.every(r => r.all_varieties_submitted === true);
}
module.exports = { checkAllBspcFinal };