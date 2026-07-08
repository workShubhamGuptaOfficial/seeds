require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const db = require("../models");
let Validator = require('validatorjs');

const { S3Client, GetObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");
const uuid = require("uuid").v4;
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const paginateResponse = require("../_utility/generate-otp");
const { where } = require('sequelize');
const Op = require('sequelize').Op;

class ReportController {
  // ------------------------ code here -----------------------------
  static getBreederSeedAvailabilityReportBackup = async (req, res) => {

    try {

      const { year, season, crop_code } = req.body;

      const user_type =
        req.body.loginedUserid.user_type;

      let cropCondition = {};


      //  CONDITION
      if (user_type === 'OILSEEDADMIN') {

        cropCondition.group_code = {
          [db.Sequelize.Op.like]: 'A04%'
        };

      } else if (user_type === 'PULSESSEEDADMIN') {

        cropCondition.group_code = {
          [db.Sequelize.Op.like]: 'A03%'
        };

      }


      const normalize = (val) =>
        parseFloat(
          (parseFloat(val || 0)).toFixed(2)
        );



      //  1. INDENT DATA
      const indentData =
        await db.indentOfBreederseedModel.findAll({

          attributes: [

            "variety_code",

            "variety_name",

            "user_id",

            [
              db.Sequelize.fn(
                "SUM",
                db.Sequelize.col("indent_quantity")
              ),
              "indent_qty"
            ],

          ],

          include: [
            {
              model: db.userModel,
              attributes: [],
            },
          ],

          where: {
            year,
            season,
            crop_code,
            is_active: 1,
            ...cropCondition
          },

          group: [
            "variety_code",
            "variety_name",
            "user_id"
          ],

          raw: true,
        });



      //  2. AGENCY + STATE DATA
      const agencyData =
        await db.agencyDetailModel.findAll({

          attributes: [
            "id",
            "user_id",
            "agency_name",
            "state_id"
          ],

          raw: true,
        });



      const stateData =
        await db.stateModel.findAll({

          attributes: [
            "state_code",
            "state_short_name",
            "state_name"
          ],

          raw: true,
        });



      //  MAPS
      const agencyMap = {};

      agencyData.forEach(a => {

        agencyMap[a.user_id] = a;

      });



      const stateMap = {};

      stateData.forEach(s => {

        stateMap[s.state_code] =
          s.state_short_name;

        stateMap[s.state_name] =
          s.state_name;

      });




      //  3. BSPC DATA
      const bspcData =
        await db.allocationtoIndentorliftingseeds.findAll({

          attributes: [

            "variety_code",

            [
              db.Sequelize.col(
                "allocation_to_indentor_for_lifting_seed_production_cnter.production_center_id"
              ),
              "production_center_id"
            ],

            [
              db.Sequelize.col(
                "allocation_to_indentor_for_lifting_seed_production_cnter.indent_of_breeder_id"
              ),
              "indent_of_breeder_id"
            ],

            [
              db.Sequelize.fn(
                "SUM",
                db.Sequelize.col(
                  "allocation_to_indentor_for_lifting_seed_production_cnter.qty"
                )
              ),
              "bspc_qty",
            ],

          ],

          include: [
            {
              model:
                db.allocationToIndentorProductionCenterSeed,

              attributes: [],
            },
          ],

          where: {
            year,
            season,
            crop_code
          },

          group: [

            "variety_code",

            "allocation_to_indentor_for_lifting_seed_production_cnter.production_center_id",

            "allocation_to_indentor_for_lifting_seed_production_cnter.indent_of_breeder_id",

          ],

          raw: true,
        });




      // 🔹 BSPC NAME MAP
      const bspcIds =
        [...new Set(
          bspcData.map(
            b => b.production_center_id
          )
        )];



      const bspcAgency =
        await db.agencyDetailModel.findAll({

          attributes: [
            "id",
            "user_id",
            "agency_name"
          ],

          where: {
            user_id: bspcIds
          },

          raw: true,
        });



      const bspcMap = {};

      bspcAgency.forEach(b => {

        bspcMap[b.user_id] =
          b.agency_name;

      });




      // 🔥 FINAL BUILD
      const varietyMap = {};



      indentData.forEach(row => {

        const variety_code =
          row.variety_code;



        if (!varietyMap[variety_code]) {

          varietyMap[variety_code] = {

            variety_name:
              row.variety_name,

            variety_code,

            states_data: [],

          };

        }



        const agency =
          agencyMap[row.user_id] || {};



        const state_short_name =
          agency.state_id &&
            stateMap[agency.state_id]
            ? stateMap[agency.state_id]
            : "NA";



        // ✅ FIXED
        let stateObj = {

          state_short_name,

          indenter_name: agency.agency_name || "NA",

          indenter_user_id: Number(row.user_id),

          indent_qty: normalize(row.indent_qty),

          total_allocated: 0,

          allocated_data: [],

          _running_total: 0,

        };



        varietyMap[variety_code]
          .states_data
          .push(stateObj);

      });




      // 🔥 BSPC ATTACH
      let matchedState2 = [];
      bspcData.forEach(b => {

        const variety =
          varietyMap[b.variety_code];

        if (!variety) return;



        const bspc_name =
          bspcMap[
          b.production_center_id
          ] || "NA";



        const allocated =
          normalize(b.bspc_qty);




        // 🔥 EXACT MATCH
        const matchedState = variety.states_data.find(
          state =>
            state.indenter_user_id === Number(b.indent_of_breeder_id)
        );

        if (!matchedState) {
          return;
        }




        // ✅ FIXED
        matchedState.total_allocated +=
          allocated;

        matchedState._running_total +=
          allocated;




        const remaining =
          matchedState.indent_qty -
          matchedState._running_total;




        matchedState.allocated_data.push({

          bspc_name,

          allocated,

          surplus:
            remaining < 0
              ? Math.abs(remaining)
              : "",

          deficit:
            remaining > 0
              ? remaining
              : "",

        });
        matchedState2 = matchedState
      });

      // 🔹 CLEAN
      Object.values(varietyMap).forEach(v =>

        v.states_data.forEach(s =>

          delete s._running_total

        )

      );

      return response(

        res,

        status.DATA_AVAILABLE,

        200,

        Object.values(varietyMap)

      );

    } catch (error) {

      console.error(error);

      return response(
        res,
        status.UNEXPECTED_ERROR,
        500,
        []
      );

    }

  };


  static getBreederSeedAvailabilityReport = async (req, res) => {

    try {

      const { year, season, crop_code } = req.body;

      const user_type =
        req.body.loginedUserid.user_type;

      let cropCondition = {};


      //  CONDITION
      if (user_type === 'OILSEEDADMIN') {

        cropCondition.group_code = {
          [db.Sequelize.Op.like]: 'A04%'
        };

      } else if (user_type === 'PULSESSEEDADMIN') {

        cropCondition.group_code = {
          [db.Sequelize.Op.like]: 'A03%'
        };

      }


      const normalize = (val) =>
        parseFloat(
          (parseFloat(val || 0)).toFixed(2)
        );



      //  1. INDENT DATA
      const indentData =
        await db.indentOfBreederseedModel.findAll({

          attributes: [

            "variety_code",

            "variety_name",

            "user_id",
            [db.Sequelize.col("indent_of_breederseeds.variety_notification_year"), "year"],
            [
              db.Sequelize.fn(
                "SUM",
                db.Sequelize.col("indent_quantity")
              ),
              "indent_qty"
            ],

          ],

          include: [
            {
              model: db.userModel,
              attributes: [],
            },
          ],

          where: {
            year,
            season,
            crop_code,
            is_active: 1,
            ...cropCondition
          },

          group: [
            "variety_code",
            "variety_name",
            "user_id",
            [db.Sequelize.col("indent_of_breederseeds.variety_notification_year")],
          ],
          order: [
            [db.Sequelize.literal('"indent_of_breederseeds"."variety_notification_year" DESC')],
            ['variety_name', 'ASC']
          ],
          raw: true,
        });



      //  2. AGENCY + STATE DATA
      const agencyData =
        await db.agencyDetailModel.findAll({

          attributes: [
            "id",
            "user_id",
            "agency_name",
            "state_id"
          ],

          raw: true,
        });



      const stateData =
        await db.stateModel.findAll({

          attributes: [
            "state_code",
            "state_short_name",
            "state_name"
          ],

          raw: true,
        });



      //  MAPS
      const agencyMap = {};

      agencyData.forEach(a => {

        agencyMap[a.user_id] = a;

      });



      const stateMap = {};

      stateData.forEach(s => {

        stateMap[s.state_code] =
          s.state_short_name;

        stateMap[s.state_name] =
          s.state_name;

      });




      //  3. BSPC DATA
      const bspcData =
        await db.allocationtoIndentorliftingseeds.findAll({

          attributes: [

            "variety_code",

            [
              db.Sequelize.col(
                "allocation_to_indentor_for_lifting_seed_production_cnter.production_center_id"
              ),
              "production_center_id"
            ],

            [
              db.Sequelize.col(
                "allocation_to_indentor_for_lifting_seed_production_cnter.indent_of_breeder_id"
              ),
              "indent_of_breeder_id"
            ],

            [
              db.Sequelize.fn(
                "SUM",
                db.Sequelize.col(
                  "allocation_to_indentor_for_lifting_seed_production_cnter.qty"
                )
              ),
              "bspc_qty",
            ],

          ],

          include: [
            {
              model:
                db.allocationToIndentorProductionCenterSeed,

              attributes: [],
              where: {
                qty: {
                  [Op.gt]: 0
                }
              }
            },
          ],

          where: {
            year,
            season,
            crop_code
          },

          group: [

            "variety_code",

            "allocation_to_indentor_for_lifting_seed_production_cnter.production_center_id",

            "allocation_to_indentor_for_lifting_seed_production_cnter.indent_of_breeder_id",

          ],

          raw: true,
        });




      // 🔹 BSPC NAME MAP
      const bspcIds =
        [...new Set(
          bspcData.map(
            b => b.production_center_id
          )
        )];



      const bspcAgency =
        await db.agencyDetailModel.findAll({

          attributes: [
            "id",
            "user_id",
            "agency_name"
          ],

          where: {
            user_id: bspcIds
          },

          raw: true,
        });



      const bspcMap = {};

      bspcAgency.forEach(b => {

        bspcMap[b.user_id] =
          b.agency_name;

      });




      //  FINAL BUILD
      const varietyMap = {};



      indentData.forEach(row => {

        const variety_code =
          row.variety_code;



        if (!varietyMap[variety_code]) {

          varietyMap[variety_code] = {

            variety_name: row.variety_name,
            year: row.year,
            variety_code,
            states_data: [],

          };

        }



        const agency =
          agencyMap[row.user_id] || {};



        const state_short_name =
          agency.state_id &&
            stateMap[agency.state_id]
            ? stateMap[agency.state_id]
            : "NA";



        // FIXED
        let stateObj = {

          state_short_name,

          indenter_name: agency.agency_name || "NA",

          indenter_user_id: Number(row.user_id),

          indent_qty: normalize(row.indent_qty),

          total_allocated: 0,

          allocated_data: [],

          _running_total: 0,

        };


        varietyMap[variety_code]
          .states_data
          .push(stateObj);

      });




      //  BSPC ATTACH
      let matchedState2 = [];
      bspcData.forEach(b => {

        const variety =
          varietyMap[b.variety_code];

        if (!variety) return;



        const bspc_name =
          bspcMap[
          b.production_center_id
          ] || "NA";



        const allocated =
          normalize(b.bspc_qty);

        if (allocated <= 0) {
          return;
        }

        //  EXACT MATCH
        const matchedState = variety.states_data.find(
          state =>
            state.indenter_user_id ===
            Number(b.indent_of_breeder_id)
        );

        if (!matchedState) {
          return;
        }

        //  FIXED
        matchedState.total_allocated = normalize(
          matchedState.total_allocated + allocated
        );

        matchedState._running_total = normalize(
          matchedState._running_total + allocated
        );




        const remaining = normalize(
          matchedState.indent_qty -
          matchedState._running_total
        );



        matchedState.allocated_data.push({

          bspc_name,

          allocated,

          surplus:
            remaining < 0
              ? Math.abs(remaining)
              : "",

          deficit:
            remaining > 0
              ? remaining
              : "",

        });
        matchedState2 = matchedState
      });

      //  CLEAN
      Object.values(varietyMap).forEach(v => {
        v.states_data.forEach(s => {
          delete s._running_total;
          delete s.indenter_user_id;
        });
      });

      return response(

        res,

        status.DATA_AVAILABLE,

        200,

        Object.values(varietyMap)

      );

    } catch (error) {

      console.error(error);

      return response(
        res,
        status.UNEXPECTED_ERROR,
        500,
        []
      );

    }

  };

  // ------------ finish --------------------

  static getBreederSeedAvailabilityYearReport = async (req, res) => {
    try {
      const user_type = req.body.loginedUserid.user_type;

      //  USER TYPE FILTER
      let cropCondition = {};

      if (user_type === "OILSEEDADMIN") {
        cropCondition.crop_code = {
          [db.Sequelize.Op.like]: "A04%"
        };
      } else if (user_type === "PULSESSEEDADMIN") {
        cropCondition.crop_code = {
          [db.Sequelize.Op.like]: "A03%"
        };
      } else if (user_type === "SD") {
        // cropCondition.crop_code = {
        //   [db.Sequelize.Op.and]: [
        //     { [db.Sequelize.Op.notILike]: "A03%" },
        //     { [db.Sequelize.Op.notILike]: "A04%" }
        //   ]
        // };
      }

      const data = await db.indentOfBreederseedModel.findAll({
        attributes: [
          [db.Sequelize.fn("DISTINCT", db.Sequelize.col("year")), "year"]
        ],
        where: {
          is_active: 1,
          ...cropCondition   //  APPLY HERE
        },
        raw: true,
        order: [['year', 'DESC']]
      });

      const formatted = data.map(d => {
        const year = Number(d.year);
        const nextYear = year + 1;

        return {
          year,
          year_range: `${year}-${String(nextYear).slice(-2)}`
        };
      });

      return response(res, "Success", 200, formatted);

    } catch (err) {
      console.log(err);
      return response(res, "Error", 500);
    }
  };

  static getBreederSeedAvailabilitySeasonReport = async (req, res) => {
    try {
      const { year } = req.body;
      const user_type = req.body.loginedUserid.user_type;

      //  USER TYPE FILTER
      let cropCondition = {};

      if (user_type === "OILSEEDADMIN") {
        cropCondition.crop_code = {
          [db.Sequelize.Op.like]: "A04%"
        };
      } else if (user_type === "PULSESSEEDADMIN") {
        cropCondition.crop_code = {
          [db.Sequelize.Op.like]: "A03%"
        };

      } else if (user_type === "SD") {
        // cropCondition.crop_code = {
        //   [db.Sequelize.Op.and]: [
        //     { [db.Sequelize.Op.notILike]: "A03%" },
        //     { [db.Sequelize.Op.notILike]: "A04%" }
        //   ]
        // };
      }

      const data = await db.indentOfBreederseedModel.findAll({
        attributes: [
          [db.Sequelize.fn("DISTINCT", db.Sequelize.col("season")), "season"]
        ],
        where: {
          year,
          is_active: 1,
          ...cropCondition   //  APPLY HERE
        },
        raw: true
      });

      const formatted = data.map(d => ({
        season: d.season,
        season_name:
          d.season === "K" ? "Kharif" :
            d.season === "R" ? "Rabi" :
              d.season
      }));

      return response(res, "Success", 200, formatted);

    } catch (err) {
      console.log(err);
      return response(res, "Error", 500);
    }
  };

  static getBreederSeedAvailabilityCropReport = async (req, res) => {
    try {
      const { year, season } = req.body;
      const user_type = req.body.loginedUserid.user_type // ya req.body se le lo

      if (!year || !season) {
        return response(res, "Year and Season are required", 400);
      }

      // 🔥 USER TYPE BASED FILTER
      let cropCondition = {};

      if (user_type === "OILSEEDADMIN") {
        cropCondition.crop_code = {
          [db.Sequelize.Op.like]: "A04%"
        };
      } else if (user_type === "PULSESSEEDADMIN") {
        cropCondition.crop_code = {
          [db.Sequelize.Op.like]: "A03%"
        };
      } else if (user_type === "SD") {
        // cropCondition.crop_code = {
        //   [db.Sequelize.Op.and]: [
        //     { [db.Sequelize.Op.notILike]: "A03%" },
        //     { [db.Sequelize.Op.notILike]: "A04%" }
        //   ]
        // };
      }

      const data = await db.indentOfBreederseedModel.findAll({
        attributes: [
          "crop_code",
          [db.Sequelize.col("m_crop.crop_name"), "crop_name"]
        ],

        include: [
          {
            model: db.cropModel,
            attributes: [],
            required: true
          }
        ],

        where: {
          year,
          season,
          is_active: 1,
          ...cropCondition   // 🔥 APPLY HERE
        },

        group: [
          "indent_of_breederseeds.crop_code",
          "m_crop.crop_name"
        ],

        order: [
          [db.Sequelize.col("m_crop.crop_name"), "ASC"]
        ],

        raw: true
      });

      return response(res, "Crop list fetched successfully", 200, data);

    } catch (error) {
      console.error(error);
      return response(res, "Something went wrong", 500);
    }
  };

  static getRejectedBspcReportOld = async (req, res) => {
    try {
      const { year, season, crop_code } = req.body;
      const whereCondition = {};
      if (year) { whereCondition.year = year; }
      if (season) { whereCondition.season = season; }
      if (crop_code) { whereCondition.crop_code = crop_code; }
      const data = await db.indentOfBreederseedModel.findAll(
        {
          attributes: ['year',
            [db.Sequelize.literal(`CASE WHEN "indent_of_breederseeds"."season" = 'K' THEN 'Kharif' WHEN "indent_of_breederseeds"."season" = 'R' THEN 'Rabi' ELSE "indent_of_breederseeds"."season" END `), 'season'],
            'crop_code', 'variety_name', 'variety_code',
            [db.Sequelize.col('m_crop.crop_name'), 'crop_name'],
            [db.Sequelize.col('agency_detail.m_state.state_name'), 'indenter_name'],
            [db.Sequelize.fn('MAX', db.Sequelize.col('indent_of_breederseeds.indent_quantity')), 'indent_qty'],
            // ASSIGN WILLINGNESS 
            [db.Sequelize.literal(` CASE WHEN COALESCE("assign_crop"."willing_to_praduced", 1) = 1 THEN 'Yes' ELSE 'No' END `), 'assign_willingness'],
            // PRODUCTION WILLINGNESS 
            [db.Sequelize.literal(` CASE WHEN COALESCE("assign_crop"."willing_to_praduced", 1) = 0 THEN 'No' WHEN COALESCE("seed_for_production"."willing_to_produce", 1) = 1 THEN 'Yes' ELSE 'No' END `), 'production_willingness'],
            [db.Sequelize.col('seed_for_production.nucleus_seed_to_use'), 'nucleus_seed_to_use'],
            // REASON 
            [db.Sequelize.literal(` CASE WHEN "assign_crop"."willing_to_praduced" = 0 THEN "assign_crop->assign_crop_comment"."comment" WHEN "seed_for_production"."willing_to_produce" = 0 THEN "seed_for_production->seed_production_comment"."comment" ELSE NULL END `), 'reason'],
            // BSPC NAME 
            [db.Sequelize.col('bsp_proforma_1.bsp_proforma_1_bspc.agency_detail.agency_name'), 'bspc_name'],
            // TARGET QTY 
            [db.Sequelize.fn('SUM', db.Sequelize.fn('DISTINCT', db.Sequelize.col('bsp_proforma_1.bsp_proforma_1_bspc.target_qunatity'))), 'target_qty'],
            // STATUS 
            [db.Sequelize.literal(` CASE WHEN COALESCE("assign_crop"."willing_to_praduced", 1) = 0 THEN 'Rejected by PDPC' WHEN COALESCE("seed_for_production"."willing_to_produce", 1) = 0 THEN 'Rejected by BSPC' WHEN COALESCE("assign_crop"."willing_to_praduced", 1) = 1 AND COALESCE("seed_for_production"."willing_to_produce", 1) = 1 THEN 'Accepted by BSPC' ELSE 'No Data' END `), 'status']],
          include: [
            // CROP 
            { model: db.cropModel, as: 'm_crop', attributes: [] },
            // INDENTOR 
            { model: db.agencyDetailModel, as: 'agency_detail', attributes: [], required: false, include: [{ model: db.stateModel, as: 'm_state', attributes: [], required: false }] },
            // ASSIGN CROP 
            { model: db.assignCropNewFlow, as: 'assign_crop', attributes: [], required: false, include: [{ model: db.commentsModel, as: 'assign_crop_comment', attributes: [], required: false }] },
            // SEED FOR PRODUCTION 
            { model: db.seedForProductionModel, as: 'seed_for_production', attributes: [], required: false, include: [{ model: db.commentsModel, as: 'seed_production_comment', attributes: [], required: false }] },
            // BSP 
            {
              model: db.bspPerformaBspOne, as: 'bsp_proforma_1', attributes: [], required: false, include: [{
                model: db.bspProformaOneBspcModel, as: 'bsp_proforma_1_bspc', attributes: [], required: false,
                include: [{ model: db.agencyDetailModel, as: 'agency_detail', attributes: [], required: false }]
              }]
            }],
          where: whereCondition,
          // having: db.Sequelize.literal(` COALESCE("assign_crop"."willing_to_praduced", 1) = 0 OR COALESCE("seed_for_production"."willing_to_produce", 1) IN (0,1) `), 
          group: ['indent_of_breederseeds.year', 'indent_of_breederseeds.season', 'indent_of_breederseeds.crop_code', 'indent_of_breederseeds.variety_name', 'indent_of_breederseeds.variety_code', 'm_crop.crop_name', 'agency_detail->m_state.state_name', 'assign_crop.willing_to_praduced', 'assign_crop->assign_crop_comment.comment', 'seed_for_production.willing_to_produce', 'seed_for_production.nucleus_seed_to_use', 'seed_for_production->seed_production_comment.comment', 'bsp_proforma_1->bsp_proforma_1_bspc->agency_detail.agency_name'],
          order: [['year', 'DESC'], ['variety_name', 'ASC']], raw: true
        });
      return response(res, 'Rejected BSPC Report fetched successfully', 200, data);
    } catch (error) {
      console.log(error); return response(res, 'Something went wrong', 500);
    }
  };

  static getRejectedBspcReport = async (req, res) => {

    try {

      const { year, season, crop, group_code } = req.body;

      const whereCondition = {
        is_freeze: 1,
        icar_freeze: 1
      };

      if (year?.length) {

        whereCondition.year = {
          [Op.in]: year
        };

      }

      if (season?.length) {

        whereCondition.season = {
          [Op.in]: season
        };

      }

      if (crop?.length) {

        whereCondition.crop_code = {
          [Op.in]: crop
        };

      }

      if (group_code?.length) {

        whereCondition.group_code = {
          [Op.in]: group_code
        };

      }

      const data = await db.indentOfBreederseedModel.findAll({

        attributes: [

          'year',

          [
            db.Sequelize.literal(`
            CASE 
              WHEN "indent_of_breederseeds"."season" = 'K' THEN 'Kharif'
              WHEN "indent_of_breederseeds"."season" = 'R' THEN 'Rabi'
              ELSE "indent_of_breederseeds"."season"
            END
          `),
            'season'
          ],

          'crop_code',
          'variety_name',
          'variety_code',
          'user_id',

          [
            db.Sequelize.col('m_crop.crop_name'),
            'crop_name'
          ],

          [
            db.Sequelize.col('agency_detail->m_state.state_name'),
            'indenter_name'
          ],

          [
            db.Sequelize.fn(
              'SUM',
              db.Sequelize.fn(
                'DISTINCT',
                db.Sequelize.col('indent_of_breederseeds.indent_quantity')
              )
            ),
            'indent_qty'
          ],

          // ================= ASSIGN WILLINGNESS =================

          [
            db.Sequelize.literal(`
            CASE 
              WHEN COALESCE("assign_crop"."willing_to_praduced", 1) = 1
              THEN 'Yes'
              ELSE 'No'
            END
          `),
            'assign_willingness'
          ],

          // ================= PRODUCTION WILLINGNESS =================

          [
            db.Sequelize.literal(`
            CASE 

              WHEN COALESCE("assign_crop"."willing_to_praduced", 1) = 0
              THEN 'No'

              WHEN "seed_for_production"."willing_to_produce" = 1
               AND "bsp_proforma_1->bsp_proforma_1_bspc"."bspc_id" IS NOT NULL
              THEN 'Yes'

              ELSE 'No'

            END
          `),
            'production_willingness'
          ],

          [
            db.Sequelize.col('seed_for_production.nucleus_seed_to_use'),
            'nucleus_seed_to_use'
          ],

          [
            db.Sequelize.col('seed_for_production.breeder_seed_to_use'),
            'breeder_seed_to_use'
          ],

          // ================= REASON =================

          [
            db.Sequelize.literal(`
            CASE 

              WHEN "assign_crop"."willing_to_praduced" = 0
              THEN "assign_crop->assign_crop_comment"."comment"

              WHEN "seed_for_production"."willing_to_produce" = 0
              THEN "seed_for_production->seed_production_comment"."comment"

              ELSE NULL

            END
          `),
            'reason'
          ],

          // ================= BSPC NAME =================

          [
            db.Sequelize.literal(`
            CASE 

              WHEN "seed_for_production"."willing_to_produce" = 1
               AND "bsp_proforma_1->bsp_proforma_1_bspc"."bspc_id" IS NOT NULL
              THEN "bsp_proforma_1->bsp_proforma_1_bspc->agency_detail"."agency_name"

              ELSE NULL

            END
          `),
            'bspc_name'
          ],

          // ================= TARGET QTY =================

          [
            db.Sequelize.fn(
              'SUM',
              db.Sequelize.fn(
                'DISTINCT',
                db.Sequelize.col(
                  'bsp_proforma_1->bsp_proforma_1_bspc.target_qunatity'
                )
              )
            ),
            'target_qty'
          ],

          // ================= STATUS =================

          [
            db.Sequelize.literal(`
            CASE 

              WHEN COALESCE("assign_crop"."willing_to_praduced", 1) = 0
              THEN 'Not Assigned by PD/PC'

              WHEN "seed_for_production"."willing_to_produce" = 0
              THEN 'Rejected by BSPC'

              WHEN "seed_for_production"."willing_to_produce" = 1
               AND "bsp_proforma_1->bsp_proforma_1_bspc"."bspc_id" IS NOT NULL
              THEN 'Accepted by BSPC'

              ELSE 'Willingness No by BSPC '

            END
          `),
            'status'
          ],

          // ================= REASON FOR DELAY =================

          [
            db.Sequelize.col('seed_for_production.reason_for_delay'),
            'reason_for_delay'
          ]

        ],

        include: [

          // ================= CROP =================

          {
            model: db.cropModel,
            as: 'm_crop',
            attributes: []
          },

          // ================= INDENTOR =================

          {
            model: db.agencyDetailModel,
            as: 'agency_detail',
            attributes: [],
            required: false,

            on: db.Sequelize.literal(`
            "indent_of_breederseeds"."user_id" =
            "agency_detail"."user_id"
          `),

            include: [
              {
                model: db.stateModel,
                as: 'm_state',
                attributes: [],
                required: false
              }
            ]
          },

          // ================= ASSIGN CROP =================

          {
            model: db.assignCropNewFlow,
            as: 'assign_crop',
            attributes: [],
            required: false,

            on: db.Sequelize.literal(`

            "indent_of_breederseeds"."year" =
            "assign_crop"."year"

            AND

            "indent_of_breederseeds"."season" =
            "assign_crop"."season"

            AND

            "indent_of_breederseeds"."crop_code" =
            "assign_crop"."crop_code"

            AND

            "indent_of_breederseeds"."variety_code" =
            "assign_crop"."variety_code"

          `),

            include: [
              {
                model: db.commentsModel,
                as: 'assign_crop_comment',
                attributes: [],
                required: false
              }
            ]
          },

          // ================= SEED FOR PRODUCTION =================

          {
            model: db.seedForProductionModel,
            as: 'seed_for_production',
            attributes: [],
            required: false,

            on: db.Sequelize.literal(`

            "indent_of_breederseeds"."year" =
            "seed_for_production"."year"

            AND

            "indent_of_breederseeds"."season" =
            "seed_for_production"."season"

            AND

            "indent_of_breederseeds"."crop_code" =
            "seed_for_production"."crop_code"

            AND

            "indent_of_breederseeds"."variety_code" =
            "seed_for_production"."variety_code"

          `),

            include: [
              {
                model: db.commentsModel,
                as: 'seed_production_comment',
                attributes: [],
                required: false
              }
            ]
          },

          // ================= BSP1 =================

          {
            model: db.bspPerformaBspOne,
            as: 'bsp_proforma_1',
            attributes: [],
            required: false,

            on: db.Sequelize.literal(`

            "indent_of_breederseeds"."year" =
            "bsp_proforma_1"."year"

            AND

            "indent_of_breederseeds"."season" =
            "bsp_proforma_1"."season"

            AND

            "indent_of_breederseeds"."crop_code" =
            "bsp_proforma_1"."crop_code"

            AND

            "indent_of_breederseeds"."variety_code" =
            "bsp_proforma_1"."variety_code"

            AND

            "bsp_proforma_1"."is_final_submit" = 1

          `),

            include: [
              {
                model: db.bspProformaOneBspcModel,
                as: 'bsp_proforma_1_bspc',
                attributes: [],
                required: false,

                on: db.Sequelize.literal(`

                "bsp_proforma_1"."id" =
                "bsp_proforma_1->bsp_proforma_1_bspc"."bspc_proforma_1_id"

                AND

                "seed_for_production"."user_id" =
                "bsp_proforma_1->bsp_proforma_1_bspc"."bspc_id"

              `),

                include: [
                  {
                    model: db.agencyDetailModel,
                    as: 'agency_detail',
                    attributes: [],
                    required: false
                  }
                ]
              }
            ]
          }

        ],

        where: whereCondition,

        group: [

          'indent_of_breederseeds.year',
          'indent_of_breederseeds.season',
          'indent_of_breederseeds.crop_code',
          'indent_of_breederseeds.variety_name',
          'indent_of_breederseeds.variety_code',
          'indent_of_breederseeds.user_id',

          'm_crop.crop_name',

          'agency_detail->m_state.state_name',

          'assign_crop.willing_to_praduced',
          'assign_crop.comment_id',
          'assign_crop->assign_crop_comment.comment',

          'seed_for_production.willing_to_produce',
          'seed_for_production.nucleus_seed_to_use',
          'seed_for_production.breeder_seed_to_use',
          'seed_for_production.reason_for_delay',
          'seed_for_production.comment_id',
          'seed_for_production.user_id',

          'seed_for_production->seed_production_comment.comment',

          'bsp_proforma_1->bsp_proforma_1_bspc.bspc_id',

          'bsp_proforma_1->bsp_proforma_1_bspc->agency_detail.agency_name'

        ],

        order: [
          ['year', 'DESC'],
          ['variety_name', 'ASC']
        ],

        raw: true

      });

      // ================= FINAL RESPONSE FORMAT =================

      const formattedData = [];

      data.forEach(item => {

        // ================= YEAR =================

        let yearObj = formattedData.find(
          y => y.year == item.year
        );

        if (!yearObj) {

          yearObj = {
            year: item.year,
            year_range: `${item.year}-${String(Number(item.year) + 1).slice(-2)}`,
            season: []
          };

          formattedData.push(yearObj);

        }

        // ================= SEASON =================

        let seasonObj = yearObj.season.find(
          s => s.season == (
            item.season === 'Kharif' ? 'K' :
              item.season === 'Rabi' ? 'R' :
                item.season
          )
        );

        if (!seasonObj) {

          seasonObj = {
            season:
              item.season === 'Kharif'
                ? 'K'
                : item.season === 'Rabi'
                  ? 'R'
                  : item.season,

            season_name: item.season,

            crop_data: []
          };

          yearObj.season.push(seasonObj);

        }

        // ================= CROP =================

        let cropObj = seasonObj.crop_data.find(
          c => c.crop_code == item.crop_code
        );

        if (!cropObj) {

          cropObj = {
            crop_code: item.crop_code,
            crop_name: item.crop_name,
            variety_data: []
          };

          seasonObj.crop_data.push(cropObj);

        }

        // ================= VARIETY =================

        let varietyObj = cropObj.variety_data.find(
          v => v.variety_code == item.variety_code
        );

        if (!varietyObj) {

          varietyObj = {
            variety_name: item.variety_name,
            variety_code: item.variety_code,
            bspc_data: []
          };

          cropObj.variety_data.push(varietyObj);

        }

        // ================= BSPC DATA =================

        varietyObj.bspc_data.push({

          user_id: item.user_id,

          indenter_name: item.indenter_name,

          indent_qty: item.indent_qty,

          assign_willingness: item.assign_willingness,

          production_willingness: item.production_willingness,

          nucleus_seed_to_use: item.nucleus_seed_to_use,

          breeder_seed_to_use: item.breeder_seed_to_use,

          reason: item.reason,

          bspc_name: item.bspc_name,

          target_qty: item.target_qty,

          status: item.status,

          reason_for_delay: item.reason_for_delay

        });

      });

      // ================= FINAL RESPONSE =================

      return response(
        res,
        'Rejected BSPC Report fetched successfully',
        200,
        formattedData
      );

      // return response(
      //   res,
      //   'Rejected BSPC Report fetched successfully',
      //   200,
      //   data
      // );

    } catch (error) {

      console.log(error);

      return response(
        res,
        'Something went wrong',
        500
      );

    }

  };

}

module.exports = ReportController



