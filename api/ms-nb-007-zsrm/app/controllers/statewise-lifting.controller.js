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

class StateWiseLiftingController {

  static getLiftingYear = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id;

      let data = await db.indentorBreederSeedModel.findAll({
        attributes: ['year'],
        where: { user_id },
        group: ['year'],
        raw: true
      });

      if (!data.length) {
        return response(res, status.DATA_NOT_AVAILABLE, 201, []);
      }

      // 🔥 ADD year_range
      let finalData = data.map(item => {
        const year = Number(item.year);
        const nextYear = (year + 1).toString().slice(-2);

        return {
          year: year,
          year_range: `${year}-${nextYear}`
        };
      });

      // 🔥 OPTIONAL: sort descending
      finalData.sort((a, b) => b.year - a.year);

      return response(res, status.DATA_AVAILABLE, 200, finalData);

    } catch (error) {
      console.error("error:", error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };

  static getLiftingSeason = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id;
      const { year } = req.query;

      let data = await db.indentorBreederSeedModel.findAll({
        attributes: ['season'],
        where: { year, user_id },
        group: ['season'],
        raw: true
      });

      if (!data.length) {
        return response(res, status.DATA_NOT_AVAILABLE, 201, []);
      }

      //  Add season_name
      let finalData = data.map(item => {
        let seasonName = '';

        if (item.season === 'K') seasonName = 'Kharif';
        else if (item.season === 'R') seasonName = 'Rabi';

        return {
          season: item.season,
          season_name: seasonName
        };
      });

      return response(res, status.DATA_AVAILABLE, 200, finalData);

    } catch (error) {
      console.error("error:", error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };

  static getLiftingCrop = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id;
      const { year, season } = req.query;

      let data = await db.indentorBreederSeedModel.findAll({
        attributes: ['crop_code'],
        where: { year, season, user_id },
        include: [
          {
            model: db.cropModel,
            attributes: []
          }
        ],
        attributes: [
          [sequelize.col('indent_of_breederseeds.crop_code'), 'crop_code'],
          [sequelize.col('m_crop.crop_name'), 'crop_name']
        ],
        group: [
          'indent_of_breederseeds.crop_code',
          'm_crop.crop_name'
        ],
        raw: true
      });

      return response(res, status.DATA_AVAILABLE, 200, data);

    } catch (error) {
      console.log('error===', error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };

  static getLiftingVariety = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id;
      const { crop_code, year, season } = req.query;

      let data = await db.indentorBreederSeedModel.findAll({
        attributes: ['variety_code'],
        where: { crop_code, year, season, user_id },
        include: [
          {
            model: db.varietyModel,
            attributes: []
          }
        ],
        attributes: [
          [sequelize.col('indent_of_breederseeds.variety_code'), 'variety_code'],
          [sequelize.col('m_crop_variety.variety_name'), 'variety_name']
        ],
        group: ['indent_of_breederseeds.variety_code', 'm_crop_variety.variety_name'],
        raw: true
      });

      return response(res, status.DATA_AVAILABLE, 200, data);

    } catch (error) {
      console.log('error===', error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };

  static getLiftingParentalLine = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id;
      const { variety_code, crop_code, year, season } = req.query;
      // user_id
      let data = await db.indentorBreederSeedLineModel.findAll({
        attributes: ['variety_code_line'],
        include: [
          {
            model: db.indentorBreederSeedModel,
            where: { variety_code, crop_code, year, season },
            attributes: []
          },
          {
            model: db.varietLineModel,
            attributes: []
          }
        ],
        attributes: [
          [sequelize.col('m_variety_line.line_variety_name'), 'line_variety_name'],
          'variety_code_line'
        ],
        group: ['variety_code_line', 'm_variety_line.line_variety_name'],
        raw: true
      });

      return response(res, status.DATA_AVAILABLE, 200, data);

    } catch (error) {
      console.log('error===', error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };

  static getBspcData = async (req, res) => {
    try {
      let data = await db.userModel.findAll({
        where: {
          user_type: "BPC",
          is_active: 1
        },
        include: [
          {
            model: db.agencyDetailModel,
            attributes: []
          }
        ],
        attributes: ['id',
          [sequelize.col('agency_detail.agency_name'), 'bspc_name'],
          [sequelize.col('users.name'), 'name'],
        ],
        raw: true
      });
      return response(res, status.DATA_AVAILABLE, 200, data);
    } catch (error) {
      console.log('error=====', error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };


  static getBasicData = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id;
      const { year, season, crop_code, variety_code, variety_line_code } = req.body.search;

      let indentSum = 0;
      let allotmentSum = 0;

      // =========================
      // 1. INDENT QUANTITY
      // =========================

      if (variety_line_code) {
        // ✅ WITH PARENT LINE
        let result = await db.indentorBreederSeedLineModel.findAll({
          attributes: [
            [sequelize.fn('SUM', sequelize.col('quantity')), 'total_indent']
          ],
          include: [
            {
              model: db.indentorBreederSeedModel,
              attributes: [],
              where: {
                year,
                season,
                crop_code,
                variety_code,
                user_id
              }
            }
          ],
          where: {
            variety_code_line: variety_line_code
          },
          raw: true
        });

        indentSum = Number(result[0]?.total_indent || 0);

      } else {
        // ✅ WITHOUT PARENT LINE
        let result = await db.indentorBreederSeedModel.findAll({
          attributes: [
            [sequelize.fn('SUM', sequelize.col('indent_quantity')), 'total_indent']
          ],
          where: {
            year,
            season,
            crop_code,
            variety_code,
            user_id
          },
          raw: true
        });

        indentSum = Number(result[0]?.total_indent || 0);
      }

      //  =========================
      // 2. ALLOTTED QUANTITY
      //  =========================

      let allocation = await db.allocationToIndentorSeedsModel.findAll({
        attributes: [],
        where: {
          year,
          season,
          crop_code,
          variety_code
        },
        include: [
          {
            model: db.allocationToIndentorSeedProductionCentersModel,
            attributes: [],
            where: {
              indent_of_breeder_id: user_id
            }
          }
        ],
        attributes: [
          [sequelize.fn('SUM', sequelize.col('allocation_to_indentor_for_lifting_seed_production_cnters.allocated_quantity')), 'total_allotted']
        ],
        raw: true
      });
      allotmentSum = Number(allocation[0]?.total_allotted || 0);
      // =========================
      // RESPONSE
      // =========================

      if (!indentSum && !allotmentSum) {
        return response(res, status.DATA_NOT_AVAILABLE, 404, []);
      }

      return response(res, status.DATA_AVAILABLE, 200, {
        indent_quantity: indentSum,
        allotted_quantity: allotmentSum
      });

    } catch (error) {
      console.error(error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };

  static modifyLiftingDataOld = async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
      const user_id = req.body.loginedUserid.id;
      const payload = req.body;

      const {
        id,
        year,
        season,
        crop_code,
        variety_code,
        variety_line_code,
        allotment,
        percent,
        reason,
        bspcs
      } = payload;

      let liftingId;

      //  UPDATE
      if (id) {
        await db.zsrmLiftingsModel.update(
          {
            year,
            season,
            crop_code,
            variety_code,
            variety_line_code,
            allotment,
            percent,
            reason,
            user_id,
            updated_at: new Date()
          },
          { where: { id }, transaction: t }
        );

        liftingId = id;

        // delete old bspc
        await db.zsrmLiftingBspcsModel.destroy({
          where: { zsrm_lifting_id: id },
          transaction: t
        });

      } else {
        //  INSERT
        let created = await db.zsrmLiftingsModel.create(
          {
            year,
            season,
            crop_code,
            variety_code,
            variety_line_code,
            allotment,
            percent,
            reason,
            user_id
          },
          { transaction: t }
        );

        liftingId = created.id;
      }

      // Insert BSPC (dynamic rows)
      if (bspcs && bspcs.length) {
        let bulkData = bspcs.map(item => ({
          zsrm_lifting_id: liftingId,
          bspc_id: item.bspc_id,
          lifted: item.lifted
        }));

        await db.zsrmLiftingBspcsModel.bulkCreate(bulkData, {
          transaction: t
        });
      }

      await t.commit();

      return response(res, status.DATA_UPDATED, 200, { id: liftingId });

    } catch (error) {
      await t.rollback();
      console.error(error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };
  static modifyLiftingData = async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
      const user_id = req.body.loginedUserid.id;
      const payload = req.body;

      const {
        id,
        year,
        season,
        crop_code,
        variety_code,
        variety_line_code,
        allotment,
        lifting_percent,
        reason,
        bspcs,
        indent_qnt
      } = payload;

      let liftingId;

      //  DUPLICATE CHECK
      let whereCondition = {
        year,
        season,
        crop_code,
        variety_code,
        variety_line_code,
        user_id,
        is_active: 1
      };

      // 👉 UPDATE case me current id exclude karo
      if (id) {
        whereCondition.id = { [Op.ne]: id };
      }

      let existing = await db.zsrmLiftingsModel.findOne({
        where: whereCondition
      });

      if (existing) {
        await t.rollback();
        return response(res, "DUPLICATE_ENTRY", 201, {
          message: "Same data already exists"
        });
      }

      // 🔥 UPDATE
      if (id) {
        await db.zsrmLiftingsModel.update(
          {
            year,
            season,
            crop_code,
            variety_code,
            variety_line_code,
            allotment,
            reason,
            user_id,
            indent_qnt,
            lifting_percent,
            updated_at: new Date()
          },
          { where: { id }, transaction: t }
        );

        liftingId = id;

        await db.zsrmLiftingBspcsModel.destroy({
          where: { zsrm_lifting_id: id },
          transaction: t
        });

      } else {
        // 🔥 INSERT
        let created = await db.zsrmLiftingsModel.create(
          {
            year,
            season,
            crop_code,
            variety_code,
            variety_line_code,
            allotment,
            reason,
            indent_qnt,
            lifting_percent,
            user_id
          },
          { transaction: t }
        );

        liftingId = created.id;
      }

      // 🔥 Insert BSPC
      if (bspcs && bspcs.length) {
        let bulkData = bspcs.map(item => ({
          zsrm_lifting_id: liftingId,
          bspc_id: item.bspc_id[0]?.id,
          lifted: item.lifted
        }));

        await db.zsrmLiftingBspcsModel.bulkCreate(bulkData, {
          transaction: t
        });
      }

      await t.commit();

      return response(res, status.DATA_UPDATED, 200, { id: liftingId });

    } catch (error) {
      await t.rollback();
      console.error(error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };

  static getLiftingDataOld = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id;
      const { year, season, crop_code } = req.body.search;

      let rows = await db.zsrmLiftingsModel.findAll({
        where: { year, season, crop_code, is_active: 1, user_id },
        include: [
          {
            model: db.zsrmLiftingBspcsModel,
            attributes: ['bspc_id', 'lifted'],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: ['agency_name']
              }
            ]
          },
          {
            model: db.cropModel,
            attributes: ['crop_name']
          },
          {
            model: db.varietyModel,
            attributes: ['variety_name']
          },
          {
            model: db.varietLineModel,
            attributes: ['line_variety_name']
          }
        ],
        raw: false,
        nest: true
      });

      // 🔥 GROUPING LOGIC
      let result = [];

      rows.forEach(row => {
        let cropName = row.m_crop?.crop_name || 'Unknown';
        let varietyName = row.m_crop_variety?.variety_name || 'Unknown';
        let lineName = row.m_variety_line?.line_variety_name;

        let cropObj = result.find(c => c.crop === cropName);
        if (!cropObj) {
          cropObj = { crop: cropName, varieties: [] };
          result.push(cropObj);
        }

        let varietyObj = cropObj.varieties.find(v => v.variety === varietyName);
        if (!varietyObj) {
          varietyObj = {
            variety: varietyName,
            variety_code: varietyName,
            parental_lines: [],
            bspcs: []
          };
          cropObj.varieties.push(varietyObj);
        }

        // ✅ CASE 1 (with parent)
        if (lineName) {
          let parentObj = varietyObj.parental_lines.find(p => p.line === lineName);

          if (!parentObj) {
            parentObj = {
              line: lineName,
              line: lineName,
              indent: row.allotment,
              percent: row.percent,
              reason: row.reason,
              bspcs: []
            };
            varietyObj.parental_lines.push(parentObj);
          }

          row.zsrm_lifting_bspcs.forEach(b => {
            parentObj.bspcs.push({
              bspc_id: b.bspc_id,
              lifted: b.lifted
            });
          });

        } else {
          // ✅ CASE 2 (no parent)
          varietyObj.indent = row.allotment;
          varietyObj.percent = row.percent;
          varietyObj.reason = row.reason;

          row.zsrm_lifting_bspcs.forEach(b => {
            varietyObj.bspcs.push({
              bspc_id: b.bspc_id,
              bspc_name: b.agency_detail?.agency_name || '',
              lifted: b.lifted
            });
          });
        }

      });

      return response(res, status.DATA_AVAILABLE, 200, result);

    } catch (error) {
      console.error(error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };

  static getLiftingData = async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id;
      const { year, season, crop_code } = req.body.search;

      let rows = await db.zsrmLiftingsModel.findAll({
        where: { year, season, crop_code, is_active: 1, user_id },
        include: [
          {
            model: db.zsrmLiftingBspcsModel,
            attributes: ['bspc_id', 'lifted'],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: ['agency_name']
              }
            ]
          },
          {
            model: db.cropModel,
            attributes: ['crop_name']
          },
          {
            model: db.varietyModel,
            attributes: ['variety_name']
          },
          {
            model: db.varietLineModel,
            attributes: ['line_variety_name']
          }
        ],
        raw: false,
        nest: true
      });

      //  GROUPING LOGIC
      let result = [];

      rows.forEach(row => {
        let cropName = row.m_crop?.crop_name || 'Unknown';
        let varietyName = row.m_crop_variety?.variety_name || 'Unknown';
        let lineName = row.m_variety_line?.line_variety_name;

        let cropObj = result.find(c => c.crop === cropName);
        if (!cropObj) {
          cropObj = {
            crop: cropName,
            crop_code: row.crop_code,              //  added
            varieties: []
          };
          result.push(cropObj);
        }

        let varietyObj = cropObj.varieties.find(v => v.variety === varietyName);
        if (!varietyObj) {
          varietyObj = {
            variety: varietyName,
            variety_code: row.variety_code,        //  added
            parental_lines: [],
            bspcs: []
          };
          cropObj.varieties.push(varietyObj);
        }

        //  CASE 1 (WITH PARENT)
        if (lineName) {
          let parentObj = varietyObj.parental_lines.find(p => p.line === lineName);

          if (!parentObj) {
            parentObj = {
              line: lineName,
              variety_line_code: row.variety_line_code,  //  added
              indent: row.indent_qnt,
              percent: row.lifting_percent,
              reason: row.reason,
              id: row.id,                                // edit ke liye
              bspcs: []
            };
            varietyObj.parental_lines.push(parentObj);
          }

          row.zsrm_lifting_bspcs.forEach(b => {
            parentObj.bspcs.push({
              bspc_id: b.bspc_id,
              bspc_name: b.agency_detail?.agency_name || '',
              lifted: b.lifted
            });
          });

        } else {
          // ✅ CASE 2 (NO PARENT)
          varietyObj.indent = row.indent_qnt;
          varietyObj.percent = row.lifting_percent;
          varietyObj.reason = row.reason;
          varietyObj.id = row.id;                       // edit ke liye

          row.zsrm_lifting_bspcs.forEach(b => {
            varietyObj.bspcs.push({
              bspc_id: b.bspc_id,
              bspc_name: b.agency_detail?.agency_name || '',
              lifted: b.lifted
            });
          });
        }

      });
      return response(res, status.DATA_AVAILABLE, 200, result);
    } catch (error) {
      console.error(error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };
  // hard delete
  static deleteLiftingDataOld = async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
      const { id } = req.query;

      if (!id) {
        return response(res, "ID_REQUIRED", 400, []);
      }

      // ✅ Step 1: Delete child records
      await db.zsrmLiftingBspcsModel.destroy({
        where: { zsrm_lifting_id: id },
        transaction: t
      });

      // ✅ Step 2: Delete parent record
      let deleted = await db.zsrmLiftingsModel.destroy({
        where: { id },
        transaction: t
      });

      if (!deleted) {
        await t.rollback();
        return response(res, status.DATA_NOT_AVAILABLE, 404, []);
      }

      await t.commit();

      return response(res, status.DATA_DELETED, 200, { id });

    } catch (error) {
      await t.rollback();
      console.error(error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };

  // soft delete
  static deleteLiftingData = async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
      const { id } = req.query;

      if (!id) {
        return response(res, "ID_REQUIRED", 400, []);
      }

      //  Step 1: Soft delete child records
      await db.zsrmLiftingBspcsModel.update(
        { is_active: 0 },
        {
          where: { zsrm_lifting_id: id },
          transaction: t
        }
      );

      // Step 2: Soft delete parent record
      let updated = await db.zsrmLiftingsModel.update(
        { is_active: 0 },
        {
          where: { id },
          transaction: t
        }
      );

      // Sequelize update returns [affectedRows]
      if (!updated[0]) {
        await t.rollback();
        return response(res, status.DATA_NOT_AVAILABLE, 404, []);
      }

      await t.commit();

      return response(res, status.DATA_DELETED, 200, { id });

    } catch (error) {
      await t.rollback();
      console.error(error);
      return response(res, status.UNEXPECTED_ERROR, 501, []);
    }
  };
  //helth check API
  static helthCheck = async (req, res) => {
    try {

      // Example DB check yaha kar sakte ho
      // await db.query('SELECT 1');

      const uptimeSeconds = process.uptime();

      res.status(200).json({
        status: 'UP',
        message: 'Server is running',
        timestamp: new Date().toISOString(),
        uptime: `${Math.floor(uptimeSeconds)} seconds`,
        memoryUsage: process.memoryUsage(),
        environment: process.env.NODE_ENV || 'development'
      });

    } catch (error) {

      res.status(500).json({
        status: 'DOWN',
        error: error.message
      });

    }
  };
}
module.exports = StateWiseLiftingController