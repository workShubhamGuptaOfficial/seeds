require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const sequelize = require('sequelize');
const { Op } = require('sequelize');
const ConditionCreator = require('../_helpers/condition-creator')
const paginateResponse = require("../_utility/generate-otp");
const { raw } = require('body-parser');
const db = require("../models");
const { cloneDeep } = require('sequelize/lib/utils');

class ZsrmEnforDtlsController {

  // get or filter or check dataexistance 
  static getZsrmEnfornmentDetails = async (req, res) => {
    try {
      const financialYear = req.query.financial_year;
      const user_id = req.body.loginedUserid.id
      console.log('param', financialYear);
      let getZsrmEnfornmentDetails = await db.zsrmSeedEnforDtlsModel.findAll(
        {
          where: { financial_year: financialYear, user_id: user_id },
          raw: true
        }
      );
      if (getZsrmEnfornmentDetails.length < 1) {
        return response(res, status.DATA_NOT_AVAILABLE, 201, []);
      }
      return response(res, status.DATA_AVAILABLE, 200, getZsrmEnfornmentDetails);
    } catch (error) {
      console.error("error:", error);
      return response(res, status.UNEXPECTED_ERROR, 501, [])
    }
  };

  static validateRequiredFields(data) {
    const errors = [];

    const requiredFields = [
      'financial_year',
      // 'user_id',
      'inspectors_seeds_act_1966',
      'inspectors_seeds_control_order_1983',
      'inspectors_total',
      'new_licenses_issued',
      'licenses_cancelled',
      'licenses_suspended',
      'total_licenses_at_year_end',
      'total_licenses',
      'samples_drawn',
      'samples_sub_standard',
      'dealers_sub_standard_seed',
      'warning_issued',
      'stop_sale_orders',
      'cases_filed_in_court',
      'fine',
      'imprisonment',
      'conviction_total',
      'cases_sub_judice',
      'cases_forfeiture'
    ];

    requiredFields.forEach(field => {
      if (data[field] === undefined || data[field] === null || data[field] === '') {
        errors.push(`${field} is required`);
      }
    });

    return errors;
  }

  // add and update 
  static modifyZsrmEnfornmentDetails = async (req, res) => {
    try {
      const body = req.body.enforDetailsData;
      const id = body.id;
      const user_id = req.body.loginedUserid.id
      const num = v => (v === undefined || v === null ? 0 : Number(v));
      const errors = this.validateRequiredFields(req.body.enforDetailsData);

      if (errors.length > 0) {
        return response(res, status.BAD_REQUEST, 400, {
          errors
        });
      }


      // ================= UPDATE =================
      if (body) {
        const data = {
          financial_year: body.financial_year,
          user_id: user_id,
          inspectors_seeds_act_1966: num(body.inspectors_seeds_act_1966),
          inspectors_seeds_control_order_1983: num(body.inspectors_seeds_control_order_1983),
          inspectors_total: Number(body.inspectors_seeds_act_1966 + body.inspectors_seeds_control_order_1983),

          new_licenses_issued: num(body.new_licenses_issued),
          licenses_cancelled: num(body.licenses_cancelled),
          total_licenses_at_year_end: num(body.total_licenses_at_year_end),
          licenses_suspended: num(body.licenses_suspended),
          total_licenses: Number((body.new_licenses_issued + body.licenses_cancelled + body.total_licenses_at_year_end + body.licenses_suspended)),

          samples_drawn: num(body.samples_drawn),
          samples_sub_standard: num(body.samples_sub_standard),
          dealers_sub_standard_seed: num(body.dealers_sub_standard_seed),
          warning_issued: num(body.warning_issued),
          stop_sale_orders: num(body.stop_sale_orders),
          cases_filed_in_court: num(body.cases_filed_in_court),
          fine: num(body.fine),
          imprisonment: num(body.imprisonment),
          conviction_total: Number((body.fine + body.imprisonment).toFixed(2)),
          cases_sub_judice: num(body.cases_sub_judice),
          cases_forfeiture: num(body.cases_forfeiture)
        }

        if (id) {
          const [updatedRows] = await db.zsrmSeedEnforDtlsModel.update(data,
            {
              where: {
                id: id
              }
            }
          )
          if (updatedRows === 0) {
            return response(res, status.DATA_NOT_FOUND, 404, {
              message: 'No record updated, invalid id'
            });
          }
          return response(res, status.DATA_UPDATED, 200, {});
        } else {
          const alreadyExist = await db.zsrmSeedEnforDtlsModel.findOne({
            where: {
              financial_year: body.financial_year,
              user_id: user_id
            }
          });

          if (alreadyExist) {
            return response(res, status.ALREADY_AVAILED, 201, []);
          }
          // ================= INSERT =================
          let enforcementData = await db.zsrmSeedEnforDtlsModel.create(data)
          if (!enforcementData) return response(res, status.DATA_NOT_SAVE, 201, []);
          return response(res, status.DATA_SAVE, 200, []);
        }
      }
    } catch (error) {
      console.error("error:", error);
      return response(res, status.UNEXPECTED_ERROR, 501, [])
    }
  };

  // enforcement report api
  static getEnforcementReport = async (req, res) => {
    try {
      let financial_year = req.body.financial_year;
      const user_id = req.body.loginedUserid.id
      let finacialYear;
      let userId;
      if (req.body && req.body.financial_year.length) {
        finacialYear = { financial_year: { [Op.in]: financial_year } }
      }
      if (req.body && req.body.loginedUserid.user_type == "IN") {
        userId = { user_id: user_id }
      }
      let getZsrmEnfornmentDetails = await db.zsrmSeedEnforDtlsModel.findAll(
        {
          where: { ...finacialYear, ...userId },
          raw: true
        }
      );

      const processedRows = getZsrmEnfornmentDetails.map(row => {

        const year = Number(row.financial_year);
        const nextYearShort = String(year + 1).slice(-2);
        const yearRange = `${year}-${nextYearShort}`;

        return {
          ...row,
          year_range: yearRange
        };
      });

      const grandTotal = {};

      processedRows.forEach(row => {

        Object.keys(row).forEach(key => {

          if ([
            'id',
            'financial_year',
            'year_range',
            'user_id',
            'created_at',
            'updated_at'
          ].includes(key)) return;

          const value = Number(row[key]) || 0;

          grandTotal[key] = (grandTotal[key] || 0) + value;
        });

      });

      // Optional rounding
      Object.keys(grandTotal).forEach(key => {
        grandTotal[key] = +grandTotal[key].toFixed(2);
      });

      const resData = {
        yearWiseData: processedRows,
        grand_total: grandTotal
      };
      if (resData.length < 1) {
        return response(res, status.DATA_NOT_AVAILABLE, 201, []);
      }
      return response(res, status.DATA_AVAILABLE, 200, resData);
    } catch (error) {
      console.error("error:", error);
      return response(res, status.UNEXPECTED_ERROR, 501, [])
    }
  };

  //master enforcement report api
  static getMasterEnforcementReport = async (req, res) => {
    try {

      const { financial_year, loginedUserid } = req.body;
      const user_id = loginedUserid?.id;
      const userType = loginedUserid?.user_type;

      const whereCondition = {};

      // Financial year filter
      if (financial_year && financial_year.length) {
        whereCondition.financial_year = { [Op.in]: financial_year };
      }

      // IN user filter
      if (userType === "IN" && user_id) {
        whereCondition.user_id = user_id;
      }

      // SD case → join agency
      const records = await db.zsrmSeedEnforDtlsModel.findAll(
        {
          include: [
            {
              model: db.agencyDetailModel,
              attributes: [],
              required: false
            }
          ],

          where: whereCondition,
          attributes: ['*',
            [db.sequelize.col('agency_detail.agency_name'), 'agency_name']
          ],
          raw: true,
          nest: true,
        }
      );

      // =========================
      // SD USER (Year → State → Rows)
      // =========================

      const yearMap = {};
      const grandTotal = {};

      records.forEach(row => {

        const year = Number(row.financial_year);
        const nextYearShort = String(year + 1).slice(-2);
        const yearRange = `${year}-${nextYearShort}`;

        if (!yearMap[yearRange]) {
          yearMap[yearRange] = {
            year: yearRange,
            states: {},
            year_total: {}
          };
        }

        const stateId = row?.agency_name || "NA";

        if (!yearMap[yearRange].states[stateId]) {
          yearMap[yearRange].states[stateId] = {
            agency_name: stateId,
            rows: []
          };
        }

        const processedRow = {
          ...row,
          year_range: yearRange,
          agency_name: stateId
        };

        yearMap[yearRange].states[stateId].rows.push(processedRow);

        Object.keys(row).forEach(key => {

          if ([
            'id',
            'financial_year',
            'user_id',
            'created_at',
            'updated_at',
            'agencyModel'
          ].includes(key)) return;

          const value = Number(row[key]) || 0;

          yearMap[yearRange].year_total[key] =
            (yearMap[yearRange].year_total[key] || 0) + value;

          grandTotal[key] =
            (grandTotal[key] || 0) + value;
        });
      });

      const finalYearWiseData = Object.values(yearMap).map(yearItem => ({
        year: yearItem.year,
        states: Object.values(yearItem.states),
        year_total: yearItem.year_total
      }));

      return response(res, status.DATA_AVAILABLE, 200, {
        yearWiseData: finalYearWiseData,
        grand_total: grandTotal
      });

    } catch (error) {
      console.error("Master Enforcement Error:", error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };


  static getEnforcementYearData = async (req, res) => {
    try {

      const user_id = req.body.loginedUserid.id
      let userId;

      if (req.body && req.body.loginedUserid.user_type == "IN") {
        userId = { user_id: user_id }
      }

      let getZsrmEnfornmentDetails = await db.zsrmSeedEnforDtlsModel.findAll(
        {
          attributes: [db.sequelize.fn('DISTINCT', db.sequelize.col('zsrm_seed_enfor_dtls.financial_year')), 'financial_year'],
          where: { ...userId },
          raw: true,
          order: [['financial_year', 'DESC']]
        }
      );

      const processedRows = getZsrmEnfornmentDetails.map(row => {

        const year = Number(row.financial_year);


        const nextYearShort = String(year + 1).slice(-2);
        const yearRange = `${year}-${nextYearShort}`;

        return {
          ...row,
          year_range: yearRange
        };
      });

      const resData = {
        yearWiseData: processedRows,
        // grand_total: grandTotal
      };
      if (resData.length < 1) {
        return response(res, status.DATA_NOT_AVAILABLE, 201, []);
      }
      return response(res, status.DATA_AVAILABLE, 200, resData);
    } catch (error) {
      console.error("error:", error);
      return response(res, status.UNEXPECTED_ERROR, 501, [])
    }
  };
}
module.exports = ZsrmEnforDtlsController