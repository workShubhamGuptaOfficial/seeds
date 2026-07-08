require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const db = require("../models");
require('dotenv').config()
const sequelize = require('sequelize');
const { Op, literal, Model, NOW } = require("sequelize");
class SrpProgressReportController {

  // srp- progress report code here
  static getSrpProgressReportWorking = async (req, res) => {
    try {

      const {
        year,
        season,
        crop_group,
        search
      } = req.body;

      let groupCode = {};
      let userId = { user_id: req.body.loginedUserid.id };
      console.log('userId===', userId);
      if (crop_group) {
        groupCode = {
          group_code: crop_group
        };
      }

      const getStatus = async (Model, where) => {

        const totalRecords = await Model.count({
          where
        });

        if (!totalRecords) {
          return "Pending";
        }

        const finalSubmitted = await Model.count({
          where: {
            ...where,
            is_final_submit: true
          }
        });

        return finalSubmitted > 0
          ? "Completed"
          : "Working";
      };

      const crops = await db.cropModel.findAll({
        attributes: [
          "id",
          "crop_code",
          "crop_name"
        ],
        where: {
          ...groupCode,
          ...(search && {
            crop_name: {
              [Op.iLike]: `%${search}%`
            }
          })
        },
        order: [["crop_name", "ASC"]],
        raw: true
      });

      const reportData = [];

      for (const crop of crops) {

        // ==========================
        // 1. Indenter Initial Planning
        // ==========================

        const indenterStatus = await getStatus(
          db.seedRollingPlanCropWisesModel,
          {
            year,
            season,
            ...userId,
            crop_code: crop.crop_code
          }
        );

        // ==========================
        // 2. PDPC Variety Assigning
        // ==========================

        const pdpcStatus = await getStatus(
          db.srpAssignCropsModel,
          {
            year,
            season,
            crop_code: crop.crop_code
          }
        );

        // ==========================
        // 3. BSPC Willingness
        // ==========================

        const bspcStatus = await getStatus(
          db.srpWillingnessModel,
          {
            year,
            season,
            crop_code: crop.crop_code
          }
        );

        // ==========================
        // 4. Indenter Re-Planning
        // ==========================

        let replanningStatus = "Pending";

        const cropWiseRecord =
          await db.seedRollingPlanCropWisesModel.findOne({
            where: {
              year,
              season,
              crop_code: crop.crop_code
            },
            attributes: [
              "id"
            ],
            raw: true
          });

        if (cropWiseRecord) {

          const totalReplanning =
            await db.srpStateReplanningModel.count({
              where: {
                srp_crop_wise_id: cropWiseRecord.id
              }
            });

          const finalReplanning =
            await db.srpStateReplanningModel.count({
              where: {
                srp_crop_wise_id: cropWiseRecord.id,
                is_final_submit: true
              }
            });

          if (totalReplanning > 0) {
            replanningStatus =
              finalReplanning > 0
                ? "Completed"
                : "Working";
          }
        }

        reportData.push({
          crop_code: crop.crop_code,
          crop_name: crop.crop_name,
          indenter_initial_planning_status: indenterStatus,
          pdpc_variety_assigning_status: pdpcStatus,
          bspc_willingness_status: bspcStatus,
          indenter_replanning_status: replanningStatus
        });
      }

      return response(
        res,
        "DATA_AVAILABLE",
        200,
        {
          total_records: reportData.length,
          data: reportData
        }
      );

    } catch (error) {

      console.error(
        "SRP Progress Report Error:",
        error
      );

      return response(
        res,
        "INTERNAL_SERVER_ERROR",
        500,
        {
          message: error.message
        }
      );
    }
  };

  static getSrpProgressReportOld1 = async (req, res) => {
    try {

      const {
        year = [],
        season = [],
        crop_group = [],
        search
      } = req.body;

      const getStatus = async (Model, where) => {

        const totalRecords = await Model.count({
          where
        });

        if (!totalRecords) {
          return "Pending";
        }

        const finalSubmitted = await Model.count({
          where: {
            ...where,
            is_final_submit: true
          }
        });

        return finalSubmitted > 0
          ? "Completed"
          : "Working";
      };

      const cropWhere = {
        ...(crop_group?.length && {
          group_code: {
            [Op.in]: crop_group
          }
        }),
        ...(search && {
          crop_name: {
            [Op.iLike]: `%${search}%`
          }
        })
      };

      const crops = await db.cropModel.findAll({
        attributes: [
          "id",
          "crop_code",
          "crop_name"
        ],
        where: cropWhere,
        order: [["crop_name", "ASC"]],
        raw: true
      });

      const reportData = [];

      for (const crop of crops) {

        const commonWhere = {
          ...(year?.length && {
            year: {
              [Op.in]: year
            }
          }),
          ...(season?.length && {
            season: {
              [Op.in]: season
            }
          }),
          crop_code: crop.crop_code
        };

        // ==========================
        // 1. Indenter Initial Planning
        // ==========================

        const indenterStatus = await getStatus(
          db.seedRollingPlanCropWisesModel,
          commonWhere
        );

        // ==========================
        // 2. PDPC Variety Assigning
        // ==========================

        const pdpcStatus = await getStatus(
          db.srpAssignCropsModel,
          commonWhere
        );

        // ==========================
        // 3. BSPC Willingness
        // ==========================

        const bspcStatus = await getStatus(
          db.srpWillingnessModel,
          commonWhere
        );

        // ==========================
        // 4. Indenter Re-Planning
        // ==========================

        let replanningStatus = "Pending";

        const cropWiseRecord =
          await db.seedRollingPlanCropWisesModel.findOne({
            where: commonWhere,
            attributes: ["id"],
            raw: true
          });

        if (cropWiseRecord) {

          const totalReplanning =
            await db.srpStateReplanningModel.count({
              where: {
                srp_crop_wise_id: cropWiseRecord.id
              }
            });

          const finalReplanning =
            await db.srpStateReplanningModel.count({
              where: {
                srp_crop_wise_id: cropWiseRecord.id,
                is_final_submit: true
              }
            });

          if (totalReplanning > 0) {
            replanningStatus =
              finalReplanning > 0
                ? "Completed"
                : "Working";
          }
        }

        reportData.push({
          crop_code: crop.crop_code,
          crop_name: crop.crop_name,
          indenter_initial_planning_status: indenterStatus,
          pdpc_variety_assigning_status: pdpcStatus,
          bspc_willingness_status: bspcStatus,
          indenter_replanning_status: replanningStatus
        });
      }

      return response(
        res,
        "DATA_AVAILABLE",
        200,
        {
          total_records: reportData.length,
          data: reportData
        }
      );

    } catch (error) {

      console.error(
        "SRP Progress Report Error:",
        error
      );

      return response(
        res,
        "INTERNAL_SERVER_ERROR",
        500,
        {
          message: error.message
        }
      );
    }
  };
  // srp- progress report code here
  static getSrpProgressReport = async (req, res) => {
    try {

      const {
        year,
        season,
        crop_group,
        search,
        indentor_id
      } = req.body;

      const userType =
        req.body.loginedUserid?.user_type;
      console.log("userType===", userType)
      // ==========================
      // User Filter
      // ==========================

      let userFilter = {};

      if (userType === "SD") {

        // Admin selected specific indenter
        if (indentor_id) {
          userFilter = {
            user_id: indentor_id
          };
        }

        // If no indenter selected then all indenters data

      } else {

        // Normal logged-in indenter
        userFilter = {
          user_id: req.body.loginedUserid.id
        };

      }

      // ==========================
      // Crop Filter
      // ==========================

      const cropWhere = {

        ...(crop_group && {
          group_code: crop_group
        }),

        ...(search && {
          crop_name: {
            [Op.iLike]: `%${search}%`
          }
        })

      };

      // ==========================
      // Common Status Function
      // ==========================

      const getStatus = async (
        Model,
        where
      ) => {

        const totalRecords =
          await Model.count({
            where
          });

        if (!totalRecords) {
          return "Pending";
        }

        const finalSubmitted =
          await Model.count({
            where: {
              ...where,
              is_final_submit: true
            }
          });

        return finalSubmitted > 0
          ? "Completed"
          : "Working";
      };

      // ==========================
      // Crop List
      // ==========================

      const crops =
        await db.cropModel.findAll({
          attributes: [
            "id",
            "crop_code",
            "crop_name"
          ],
          where: cropWhere,
          order: [
            ["crop_name", "ASC"]
          ],
          raw: true
        });

      const reportData = [];

      for (const crop of crops) {

        const commonWhere = {

          ...(year && { year }),

          ...(season && { season }),

          ...userFilter,

          crop_code:
            crop.crop_code

        };

        // ==========================
        // 1. Indenter Initial Planning
        // ==========================

        const indenterStatus =
          await getStatus(
            db.seedRollingPlanCropWisesModel,
            commonWhere
          );

        // ==========================
        // 2. PDPC Variety Assigning
        // ==========================

        const pdpcStatus =
          await getStatus(
            db.srpAssignCropsModel,
            {
              ...(year && { year }),
              ...(season && { season }),
              crop_code: crop.crop_code
            }
          );

        // ==========================
        // 3. BSPC Willingness
        // ==========================

        const bspcStatus =
          await getStatus(
            db.srpWillingnessModel,
            {
              ...(year && { year }),
              ...(season && { season }),
              crop_code: crop.crop_code
            }
          );

        // ==========================
        // 4. Indenter Replanning
        // ==========================

        let replanningStatus =
          "Pending";

        const cropWiseRecord =
          await db.seedRollingPlanCropWisesModel.findOne({
            where: commonWhere,
            attributes: [
              "id"
            ],
            raw: true
          });

        if (cropWiseRecord) {

          const totalReplanning =
            await db.srpStateReplanningModel.count({
              where: {
                srp_crop_wise_id:
                  cropWiseRecord.id
              }
            });

          const finalReplanning =
            await db.srpStateReplanningModel.count({
              where: {
                srp_crop_wise_id:
                  cropWiseRecord.id,
                is_final_submit: true
              }
            });

          if (totalReplanning > 0) {

            replanningStatus =
              finalReplanning > 0
                ? "Completed"
                : "Working";

          }

        }

        reportData.push({

          crop_code:
            crop.crop_code,

          crop_name:
            crop.crop_name,

          indenter_initial_planning_status:
            indenterStatus,

          pdpc_variety_assigning_status:
            pdpcStatus,

          bspc_willingness_status:
            bspcStatus,

          indenter_replanning_status:
            replanningStatus

        });

      }

      return response(
        res,
        "DATA_AVAILABLE",
        200,
        {
          total_records:
            reportData.length,
          data:
            reportData
        }
      );

    } catch (error) {

      console.error(
        "SRP Progress Report Error:",
        error
      );

      return response(
        res,
        "INTERNAL_SERVER_ERROR",
        500,
        {
          message:
            error.message
        }
      );

    }
  };

  // srp- progress variety report code here
  static getSrpVarietyProgressReportOld = async (req, res) => {
    try {

      const {
        year,
        season,
        crop_code
      } = req.body;

      const getStatus = async (Model, where) => {

        const totalRecords = await Model.count({
          where
        });

        if (!totalRecords) {
          return "Pending";
        }

        const finalSubmitted = await Model.count({
          where: {
            ...where,
            is_final_submit: true
          }
        });

        return finalSubmitted > 0
          ? "Completed"
          : "Working";
      };

      const varieties = await db.srpVarietyModel.findAll({
        attributes: [
          "id",
          "variety_code",
          "srp_crop_wise_id"
        ],

        include: [
          {
            model: db.srpCropModel,
            required: true,
            attributes: [
              "id",
              "crop_code",
              "year",
              "season"
            ],
            where: {
              year,
              season,
              crop_code
            },
            include: [
              {
                model: db.cropModel,
                attributes: ["crop_name"]
              }
            ]
          },
          {
            model: db.varietyModel,
            attributes: ["variety_name"]
          }
        ],

        order: [["variety_code", "ASC"]]
      });

      const reportData = [];

      for (const variety of varieties) {

        const indenterStatus = await getStatus(
          db.srpVarietyModel,
          {
            id: variety.id
          }
        );

        const pdpcStatus = await getStatus(
          db.srpAssignCropsModel,
          {
            variety_code: variety.variety_code
          }
        );

        const bspcStatus = await getStatus(
          db.srpWillingnessModel,
          {
            variety_code: variety.variety_code
          }
        );

        let replanningStatus = "Pending";

        const totalReplanning =
          await db.srpStateReplanningModel.count({
            where: {
              srp_crop_wise_id: variety.srp_crop_wise_id
            }
          });

        const finalReplanning =
          await db.srpStateReplanningModel.count({
            where: {
              srp_crop_wise_id: variety.srp_crop_wise_id,
              is_final_submit: true
            }
          });

        if (totalReplanning > 0) {
          replanningStatus =
            finalReplanning > 0
              ? "Completed"
              : "Working";
        }

        reportData.push({
          crop_code:
            variety?.srpCropModel?.crop_code || "",

          crop_name:
            variety?.srpCropModel?.cropModel?.crop_name ||
            variety?.srpCropModel?.dataValues?.cropModel?.crop_name ||
            "",

          variety_code:
            variety?.variety_code || "",

          variety_name:
            variety?.varietyModel?.variety_name ||
            variety?.dataValues?.varietyModel?.variety_name ||
            "",

          indenter_initial_planning_status:
            indenterStatus,

          pdpc_variety_assigning_status:
            pdpcStatus,

          bspc_willingness_status:
            bspcStatus,

          indenter_replanning_status:
            replanningStatus
        });
      }

      return response(
        res,
        "DATA_AVAILABLE",
        200,
        {
          total_records: reportData.length,
          data: reportData
        }
      );

    } catch (error) {

      console.error(
        "SRP Variety Progress Report Error:",
        error
      );

      return response(
        res,
        "INTERNAL_SERVER_ERROR",
        500,
        {
          message: error.message
        }
      );
    }
  };
  static getSrpVarietyProgressReport = async (req, res) => {
    try {

      const {
        year,
        season,
        crop_code,
        indentor_id
      } = req.body;
      const userType =
        req.body.loginedUserid?.user_type;
      console.log("userType===", userType)
      // ==========================
      // User Filter
      // ==========================

      let userFilter = {};

      if (userType === "SD") {

        // Admin selected specific indenter
        if (indentor_id) {
          userFilter = {
            user_id: indentor_id
          };
        }

        // If no indenter selected then all indenters data

      } else {

        // Normal logged-in indenter
        userFilter = {
          user_id: req.body.loginedUserid.id
        };

      }
      const getStatus = async (Model, where) => {

        const totalRecords = await Model.count({
          where
        });

        if (!totalRecords) {
          return "Pending";
        }

        const finalSubmitted = await Model.count({
          where: {
            ...where,
            is_final_submit: true
          }
        });

        return finalSubmitted > 0
          ? "Completed"
          : "Working";
      };

      const varieties = await db.srpVarietyModel.findAll({
        attributes: [
          "id",
          "variety_code",
          "srp_crop_wise_id"
        ],
        raw: true,
        order: [["variety_code", "ASC"]]
      });

      const reportData = [];

      for (const variety of varieties) {

        // Crop Wise Record
        const cropWise = await db.srpCropModel.findOne({
          where: {
            id: variety.srp_crop_wise_id,
            year,
            season,
            crop_code,
            ...userFilter
          },
          raw: true
        });

        if (!cropWise) {
          continue;
        }

        // Crop Name
        const cropData = await db.cropModel.findOne({
          where: {
            crop_code: cropWise.crop_code
          },
          attributes: [
            "crop_name"
          ],
          raw: true
        });

        // Variety Name
        const varietyData = await db.varietyModel.findOne({
          where: {
            variety_code: variety.variety_code
          },
          attributes: [
            "variety_name"
          ],
          raw: true
        });

        // ==========================
        // 1. Indenter Status
        // ==========================

        const indenterStatus = await getStatus(
          db.srpVarietyModel,
          {
            id: variety.id
          }
        );

        // ==========================
        // 2. PDPC Status
        // ==========================

        const pdpcStatus = await getStatus(
          db.srpAssignCropsModel,
          {
            variety_code: variety.variety_code
          }
        );

        // ==========================
        // 3. BSPC Status
        // ==========================

        const bspcStatus = await getStatus(
          db.srpWillingnessModel,
          {
            variety_code: variety.variety_code
          }
        );

        // ==========================
        // 4. Replanning Status
        // ==========================

        let replanningStatus = "Pending";

        const totalReplanning =
          await db.srpStateReplanningModel.count({
            where: {
              srp_crop_wise_id: variety.srp_crop_wise_id
            }
          });

        const finalReplanning =
          await db.srpStateReplanningModel.count({
            where: {
              srp_crop_wise_id: variety.srp_crop_wise_id,
              is_final_submit: true
            }
          });

        if (totalReplanning > 0) {
          replanningStatus =
            finalReplanning > 0
              ? "Completed"
              : "Working";
        }

        reportData.push({
          crop_code: cropWise.crop_code || "",
          crop_name: cropData?.crop_name || "",
          variety_code: variety.variety_code || "",
          variety_name: varietyData?.variety_name || "",

          indenter_initial_planning_status:
            indenterStatus,

          pdpc_variety_assigning_status:
            pdpcStatus,

          bspc_willingness_status:
            bspcStatus,

          indenter_replanning_status:
            replanningStatus
        });
      }

      return response(
        res,
        "DATA_AVAILABLE",
        200,
        {
          total_records: reportData.length,
          data: reportData
        }
      );

    } catch (error) {

      console.error(
        "SRP Variety Progress Report Error:",
        error
      );

      return response(
        res,
        "INTERNAL_SERVER_ERROR",
        500,
        {
          message: error.message
        }
      );
    }
  };
}
module.exports = SrpProgressReportController
