require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const sequelize = require('sequelize');
const { Op, literal } = require('sequelize');
const ConditionCreator = require('../_helpers/condition-creator')
const paginateResponse = require("../_utility/generate-otp");
const { raw } = require('body-parser');
const db = require("../models");
const { cloneDeep } = require('sequelize/lib/utils');

class getZsrmTargetAndAchivementReportController {

  getTarGetYearData = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id
      const srrYear = await db.srrModel.findAll({
        where: {},
        attributes: [
          [sequelize.fn('DISTINCT', sequelize.col('seedrepalcementrate.year')), 'year']
        ],
        where: {
          // prevYearId:
          //   { [Op.eq]: null },
          is_active: true, user_id: user_id
        },
        order: [['year', 'DESC']],
        raw: true
      });
      if (srrYear.length) return response(res, status.DATA_AVAILABLE, 200, srrYear)
      else return response(res, status.DATA_NOT_AVAILABLE, 201, [])
    } catch (error) {
      console.log(error);
      return response(res, status.UNEXPECTED_ERROR, 501, [])
    }
  }
  getTarGetCropData = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id
      const { year } = req.body.search
      const srrCrop = await db.srrModel.findAll({
        include: [
          {
            model: db.cropModel,
            attributes: []
          },
        ],
        attributes: [
          [sequelize.fn('DISTINCT', sequelize.col('seedrepalcementrate.crop_code')), 'crop_code'],
          [sequelize.col('m_crop.crop_name'), 'crop_name']
        ],
        where: {
          // prevYearId:
          //   { [Op.eq]: null },
          is_active: true, user_id: user_id,
          year: {
            [Op.in]: year
          }
        },
        order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
        raw: true
      });
      if (srrCrop.length) return response(res, status.DATA_AVAILABLE, 200, srrCrop)
      else return response(res, status.DATA_NOT_AVAILABLE, 201, [])

    } catch (error) {
      console.log(error);
      return response(res, status.UNEXPECTED_ERROR, 501, [])
    }
  }

  getZsrmTargetAndAchivementReport = async (req, res) => {
    try {
      // ---- YEAR WISE GROUPING ----
      const { year, crop } = req.body.search;
      let yearFilter;
      let cropFilter;
      if (year.length < 1 || crop.length < 1) {
        return response(res, status.DATA_NOT_AVAILABLE, 201, []);
      }
      if (Array.isArray(year) && year.length) {
        const finalYears = new Set(year);
        year.forEach(y => {
          const [start] = y.split('-');
          if (!isNaN(start)) {
            const nextYear = `${+start + 1}-${String(+start + 2).slice(-2)}`;
            finalYears.add(nextYear);
          }
        });
        // yearFilter = {
        //   year: { [Op.in]: [...finalYears] }
        // };
      }

      if (crop.length) cropFilter = { crop_code: { [Op.in]: crop } }
      if (year.length) yearFilter = { year: { [Op.in]: year } }

      const user_id = req.body.loginedUserid.id


      const srrRows = await db.srrModel.findAll({
        where: {
          is_active: true,
          user_id: user_id,
          ...yearFilter,
          ...cropFilter
        },

        include: [
          {
            model: db.cropModel,
            attributes: ['crop_name'],
            required: false
          },
          {
            model: db.srrModel,
            as: 'nextYear',
            required: false, // VERY IMPORTANT
            attributes: [
              'plannedAreaUnderCropInHa',
              'seedRateInQtPerHt',
              'plannedSeedQuanDis',
              'plannedSrr'
            ]
          }
        ],

        attributes: [
          'id',
          'year',
          'crop_code',
          'seed_type',

          // achievement (current row)
          'areaSownUnderCropInHa',
          'seedRateAcheived',
          'seedQuanDis',
          'acheivedSrr',

          // planned (approved)
          'plannedAreaUnderCropInHa',
          'seedRateInQtPerHt',
          'plannedSeedQuanDis',
          'plannedSrr'
        ],
        order: [
          [literal(`CAST(SUBSTRING("seedrepalcementrate"."year", 1, 4) AS INTEGER)`), 'DESC']
        ],
        raw: true,
        nest: true   // VERY IMPORTANT
      });
      const yearMap = {};

      srrRows.forEach(r => {

        const yearKey = r.year;

        if (!yearMap[yearKey]) {
          yearMap[yearKey] = {
            year: yearKey,
            finYear: yearKey,
            cropMap: {}
          };
        }

        const cropKey = r.crop_code;

        if (!yearMap[yearKey].cropMap[cropKey]) {
          yearMap[yearKey].cropMap[cropKey] = {
            crop_code: r.crop_code,
            crop_name: r.m_crop?.crop_name || null,
            seed_types: []
          };
        }

        const next = r.nextYear || {};

        yearMap[yearKey].cropMap[cropKey].seed_types.push({

          seed_type: r.seed_type,

          // TARGET (next year row)
          target_next_year: {
            planned_area_hectare: Number(next.plannedAreaUnderCropInHa) || 0,
            seed_rate_q_per_ha: Number(next.seedRateInQtPerHt) || 0,
            planned_seed_qty_q: Number(next.plannedSeedQuanDis) || 0,
            planned_srr_percent: Number(next.plannedSrr) || 0
          },

          // ACHIEVEMENT (selected year)
          achievement_current_year: {
            area_sown_hectare: Number(r.areaSownUnderCropInHa) || 0,
            seed_rate_q_per_ha: Number(r.seedRateAcheived) || 0,
            seed_distributed_qty_q: Number(r.seedQuanDis) || 0,
            achieved_srr_percent: Number(r.acheivedSrr) || 0
          },

          // APPROVED PLAN
          approved_plan: {
            planned_area_hectare: Number(r.plannedAreaUnderCropInHa) || 0,
            seed_rate_q_per_ha: Number(r.seedRateInQtPerHt) || 0,
            planned_seed_qty_q: Number(r.plannedSeedQuanDis) || 0,
            planned_srr_percent: Number(r.plannedSrr) || 0
          }

        });

      });
      const resData = Object.values(yearMap).map(y => ({
        year: y.year,
        finYear: y.finYear,
        data: Object.values(y.cropMap)
      }));
      if (resData.length) return response(res, status.DATA_AVAILABLE, 200, resData)
      else return response(res, status.DATA_NOT_AVAILABLE, 201, [])

    } catch (error) {
      console.error("error:", error);
      return response(res, status.UNEXPECTED_ERROR, 501, [])
    }
  }



  getSeedDivisionTarGetYearData = async (req, res) => {
    try {
      // const user_id = req.body.loginedUserid.id
      const srrYear = await db.srrModel.findAll({
        attributes: [
          [sequelize.fn('DISTINCT', sequelize.col('seedrepalcementrate.year')), 'year']
        ],
        where: {
          // prevYearId:
          //   { [Op.eq]: null },
          is_active: true,
          //  user_id: user_id
        },
        order: [['year', 'DESC']],
        raw: true
      });
      if (srrYear.length) return response(res, status.DATA_AVAILABLE, 200, srrYear)
      else return response(res, status.DATA_NOT_AVAILABLE, 201, [])
    } catch (error) {
      console.log(error);
      return response(res, status.UNEXPECTED_ERROR, 501, [])
    }
  }

  /**
   * 
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */
  getAllStateNameByYear = async function (req, res) {
    try {
      let { year } = req.body;

      if (!Array.isArray(year)) {
        year = [year];
      }

      year = year.filter(y => y);

      const data = await db.srrModel.findAll({
        where: {
          is_active: true,
          year: { [Op.in]: year }
        },
        attributes: ['user_id'],
        include: [
          {
            model: db.userModel,
            as: 'user',
            attributes: ['id'],
            required: true,
            include: [
              {
                model: db.agencyDetailModel,
                as: 'agency_detail',
                attributes: ['agency_name', 'id'],
                required: true
              }
            ]
          }
        ],
        group: [
          'seedrepalcementrate.user_id',
          'user.id',
          'user->agency_detail.id'
        ],
        order: [['user_id', 'ASC']]
      });

      let formattedData = data.map(item => ({
        state_name: item.user?.agency_detail?.agency_name,
        id: item.user_id
      }));
      formattedData.sort((a, b) =>
        a.state_name.localeCompare(b.state_name)
      );
      return res.send({
        status: true,
        data: formattedData
      });

    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  }

  getSeedDivisionTarGetCropData = async (req, res) => {
    try {
      // const user_id = req.body.loginedUserid.id
      const { year, state } = req.body
      const srrCrop = await db.srrModel.findAll({
        include: [
          {
            model: db.cropModel,
            attributes: []
          },
        ],
        attributes: [
          [sequelize.fn('DISTINCT', sequelize.col('seedrepalcementrate.crop_code')), 'crop_code'],
          [sequelize.col('m_crop.crop_name'), 'crop_name']
        ],
        where: {
          is_active: true,
          user_id: {
            [Op.in]: state
          },
          year: {
            [Op.in]: year
          }
        },
        order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
        raw: true
      });
      if (srrCrop.length) return response(res, status.DATA_AVAILABLE, 200, srrCrop)
      else return response(res, status.DATA_NOT_AVAILABLE, 201, [])
    } catch (error) {
      console.log(error);
      return response(res, status.UNEXPECTED_ERROR, 501, [])
    }
  }
  getZsrmSeedDivisionTargetAndAchivementReport = async (req, res) => {
    try {
      const { year = [], state = [], crop = [] } = req.body;

      if (!year.length || !state.length || !crop.length) {
        return response(res, status.DATA_NOT_AVAILABLE, 201, []);
      }

      let yearFilter = {};
      let cropFilter = {};
      let stateFilter = {};

      let finalYears = new Set();

      if (Array.isArray(year) && year.length) {
        year.forEach(y => {
          finalYears.add(y);

          const [start] = y.split('-');
          if (!isNaN(start)) {
            const nextYear = `${+start + 1}-${String(+start + 2).slice(-2)}`;
            finalYears.add(nextYear);
          }
        });

        // yearFilter = { year: { [Op.in]: [...finalYears] } };
      }

      if (crop.length) {
        cropFilter = { crop_code: { [Op.in]: crop } };
      }

      if (state.length) {
        stateFilter = { user_id: { [Op.in]: state } };
      }
      if (year.length) yearFilter = { year: { [Op.in]: year } }


      const srrRows = await db.srrModel.findAll({
        where: {
          is_active: true,
          ...yearFilter,
          ...stateFilter,
          ...cropFilter
        },
        include: [
          {
            model: db.cropModel,
            attributes: ['crop_name'],
            required: false
          },
          {
            model: db.srrModel,
            as: 'nextYear',
            required: false,
            attributes: [
              'plannedAreaUnderCropInHa',
              'seedRateInQtPerHt',
              'plannedSeedQuanDis',
              'plannedSrr'
            ]
          },
          {
            model: db.userModel,
            as: 'user',
            attributes: ['id'],
            required: true,
            include: [
              {
                model: db.agencyDetailModel,
                as: 'agency_detail',
                attributes: ['agency_name', 'id'],
                // where: stateFilter,
                required: true
              }
            ]
          }
        ],
        attributes: [
          'id',
          'year',
          'crop_code',
          'seed_type',

          'areaSownUnderCropInHa',
          'seedRateAcheived',
          'seedQuanDis',
          'acheivedSrr',

          'plannedAreaUnderCropInHa',
          'seedRateInQtPerHt',
          'plannedSeedQuanDis',
          'plannedSrr'
        ],
        order: [
          [literal(`CAST(SUBSTRING("seedrepalcementrate"."year", 1, 4) AS INTEGER)`), 'DESC']
        ],
        raw: true,
        nest: true
      });
      const yearMap = {};
      srrRows.forEach(r => {
        const yearKey = r.year;
        if (!yearMap[yearKey]) {
          yearMap[yearKey] = {
            year: yearKey,
            finYear: yearKey,
            stateMap: {}
          };
        }

        const stateId = r.user?.agency_detail?.id;
        const stateName = r.user?.agency_detail?.agency_name;

        if (!yearMap[yearKey].stateMap[stateId]) {
          yearMap[yearKey].stateMap[stateId] = {
            state_id: stateId,
            state_name: stateName,
            cropMap: {}
          };
        }
        const cropKey = r.crop_code;
        if (!yearMap[yearKey].stateMap[stateId].cropMap[cropKey]) {
          yearMap[yearKey].stateMap[stateId].cropMap[cropKey] = {
            crop_code: r.crop_code,
            crop_name: r.m_crop?.crop_name || null,
            seed_types: []
          };
        }
        const next = r.nextYear || {};
        yearMap[yearKey]
          .stateMap[stateId]
          .cropMap[cropKey]
          .seed_types.push({

            seed_type: r.seed_type,

            target_next_year: {
              planned_area_hectare: Number(next.plannedAreaUnderCropInHa) || 0,
              seed_rate_q_per_ha: Number(next.seedRateInQtPerHt) || 0,
              planned_seed_qty_q: Number(next.plannedSeedQuanDis) || 0,
              planned_srr_percent: Number(next.plannedSrr) || 0
            },

            achievement_current_year: {
              area_sown_hectare: Number(r.areaSownUnderCropInHa) || 0,
              seed_rate_q_per_ha: Number(r.seedRateAcheived) || 0,
              seed_distributed_qty_q: Number(r.seedQuanDis) || 0,
              achieved_srr_percent: Number(r.acheivedSrr) || 0
            },

            approved_plan: {
              planned_area_hectare: Number(r.plannedAreaUnderCropInHa) || 0,
              seed_rate_q_per_ha: Number(r.seedRateInQtPerHt) || 0,
              planned_seed_qty_q: Number(r.plannedSeedQuanDis) || 0,
              planned_srr_percent: Number(r.plannedSrr) || 0
            }

          });

      });
      const resData = Object.values(yearMap).map(year => ({
        year: year.year,
        finYear: year.finYear,
        states: Object.values(year.stateMap).map(state => ({
          state_id: state.state_id,
          state_name: state.state_name,
          crops: Object.values(state.cropMap)
        }))
      }));

      if (resData.length) {
        return response(res, status.DATA_AVAILABLE, 200, resData);
      } else {
        return response(res, status.DATA_NOT_AVAILABLE, 201, []);
      }

    } catch (error) {
      console.error("Error:", error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  }



}
module.exports = new getZsrmTargetAndAchivementReportController();