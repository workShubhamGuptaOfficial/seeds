require('dotenv').config()
const response = require('../_helpers/response')
const sequelize = require('sequelize');
const { Op } = require('sequelize');
const db = require("../models");
const { finaliseZsrmCsQsDist } = require('./zsrm.controller');
const zsemreqfsModel = db.zsrmReqFs;
const zsemreqQsModel = db.zsrmReqQs;
const zsrmcsqsdistModel = db.ZsrmCSQsDist;
const axios = require('axios');
const { callSeedtraceApi } = require("../services/seedtrace.service");
const { callSeedtraceVarietyApi } = require("../services/seedtracevariety.service");

const zsrmReportController = {
  /**
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */
  getAllYear: async function (req, res) {
    try {
      const userid = req.body.loginedUserid.id;

      const data = await zsemreqfsModel.findAll({
        where: {
          user_id: userid,
          is_active: true
        },
        attributes: ['year'],
        group: ['year'],
        order: [['year', 'DESC']]
      });

      const formattedData = data.map(item => ({
        year_name: item.year,
        id: item.year
      }));

      formattedData.sort((a, b) =>
        b.year_name.localeCompare(a.year_name)
      );

      return res.send({
        status: true,
        data: formattedData
      });

    } catch (err) {
      console.error(err);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  },
  /**
   * 
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */

  getAllSeason: async function (req, res) {
    try {
      const { year } = req.body;
      const userid = req.body.loginedUserid.id;

      const data = await zsemreqfsModel.findAll({
        where: {
          user_id: userid,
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

    } catch (err) {
      return res.send({
        status: false,
        message: "Something went wrong"
      })
    }
  },
  /**
   * 
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */
  getAllCropBySeasonAndYear: async function (req, res) {
    try {
      const { season, year } = req.body;
      const userid = req.body.loginedUserid.id;
      const data = await zsemreqfsModel.findAll({
        where: {
          user_id: userid,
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
        order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
        raw: true
      });

      return res.send({
        status: true,
        data
      });


    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  },
  /**
   * 
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */

  getFsRequirementByYearSeasonCrop: async function (req, res) {
    try {
      const userid = req.body.loginedUserid.id;
      const { season, year, crop } = req.body;
      const rawData = await zsemreqfsModel.findAll({
        where: {
          user_id: userid,
          is_active: true,
          season: { [Op.in]: season },
          year: { [Op.in]: year },
          crop_code: { [Op.in]: crop }
        },
        include: [
          {
            model: db.cropModel,
            as: 'm_crop',
            attributes: ['crop_code', 'crop_name']
          },
          {
            model: db.varietyModel,
            as: 'm_crop_variety',
            attributes: ['variety_code', 'variety_name']
          }
        ],
        raw: true
      });
      const finalResponse = fstransformData(rawData);
      res.json(finalResponse);


    } catch (err) {
      console.error(err);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  },
  /**
   * Cs quality seeds
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */
  getAllCsYear: async function (req, res) {
    try {
      const userid = req.body.loginedUserid.id;

      const data = await zsemreqQsModel.findAll({
        where: {
          user_id: userid,
          is_active: true
        },
        attributes: ['year'],
        group: ['year'],
        order: [['year', 'DESC']]
      });

      const formattedData = data.map(item => ({
        year_name: item.year,
        id: item.year
      }));

      formattedData.sort((a, b) =>
        b.year_name.localeCompare(a.year_name)
      );

      return res.send({
        status: true,
        data: formattedData
      });

    } catch (err) {
      console.error(err);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  },
  /**
   * 
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */

  getAllCsSeason: async function (req, res) {
    try {
      const { year } = req.body;
      const userid = req.body.loginedUserid.id;

      const data = await zsemreqQsModel.findAll({
        where: {
          user_id: userid,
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

    } catch (err) {
      return res.send({
        status: false,
        message: "Something went wrong"
      })
    }
  },
  /**
   * 
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */
  getAllCsCropBySeasonAndYear: async function (req, res) {
    try {
      const { season, year } = req.body;
      const userid = req.body.loginedUserid.id;
      const data = await zsemreqQsModel.findAll({
        where: {
          user_id: userid,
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
        order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
        raw: true
      });

      return res.send({
        status: true,
        data
      });


    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  },

  /**
   * @method getCsReuirementByYearSeasonCrop
   * @param {*} req
   * @param {*} res
   * @returns
   */
  getCsRequirementByYearSeasonCrop: async function (req, res) {
    try {
      const userid = req.body.loginedUserid.id;
      const { season, year, crop } = req.body;
      const rawData = await zsemreqQsModel.findAll({
        where: {
          user_id: userid,
          is_active: true,
          season: { [Op.in]: season },
          year: { [Op.in]: year },
          crop_code: { [Op.in]: crop }
        },
        include: [
          {
            model: db.cropModel,
            as: 'm_crop',
            attributes: ['crop_code', 'crop_name']
          },
          {
            model: db.varietyModel,
            as: 'm_crop_variety',
            attributes: ['variety_code', 'variety_name']
          }
        ],
        raw: true
      });

      const finalResponse = cstransformData(rawData);
      res.json(finalResponse);

    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: 'Something went wrong'
      })
    }
  },





  getAllCsDistributionYear: async function (req, res) {
    try {
      const userid = req.body.loginedUserid.id;

      const data = await zsrmcsqsdistModel.findAll({
        where: {
          user_id: userid,
          is_active: true
        },
        attributes: ['year'],
        group: ['year'],
        order: [['year', 'DESC']]
      });

      const formattedData = data.map(item => ({
        year_name: item.year,
        id: item.year
      }));
      formattedData.sort((a, b) =>
        b.year_name.localeCompare(a.year_name)
      );

      return res.send({
        status: true,
        data: formattedData
      });

    } catch (err) {
      console.error(err);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  },
  getAllCsDistributionSeason: async function (req, res) {
    try {
      const { year } = req.body;
      const userid = req.body.loginedUserid.id;

      const data = await zsrmcsqsdistModel.findAll({
        where: {
          user_id: userid,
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

    } catch (err) {
      return res.send({
        status: false,
        message: "Something went wrong"
      })
    }
  },
  getAllCsDistributionCropBySeasonAndYear: async function (req, res) {
    try {
      const { season, year } = req.body;
      const userid = req.body.loginedUserid.id;
      const data = await zsrmcsqsdistModel.findAll({
        where: {
          user_id: userid,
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
        order: [[sequelize.col('m_crop.crop_name'), 'ASC']],
        raw: true
      });

      return res.send({
        status: true,
        data
      });


    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  },
  getCsDistributionByYearSeasonCrop: async function (req, res) {
    try {
      const userid = req.body.loginedUserid.id;
      const { season, year, crop } = req.body;
      const rawData = await zsrmcsqsdistModel.findAll({
        where: {
          user_id: userid,
          is_active: true,
          season: { [Op.in]: season },
          year: { [Op.in]: year },
          crop_code: { [Op.in]: crop }
        },
        include: [
          {
            model: db.cropModel,
            as: 'm_crop',
            attributes: ['crop_code', 'crop_name']
          },
          {
            model: db.varietyModel,
            as: 'm_crop_variety',
            attributes: ['variety_code', 'variety_name']
          }
        ],
        raw: true
      });

      const finalResponse = csDistributiontransformData(rawData);
      res.json(finalResponse);

    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: 'Something went wrong'
      })
    }
  },

  getYearForBSFs: async function (req, res) {
    try {
      const data = await db.zsrmMfinYearModel.findAll({
        where: {
          year: {
            [Op.between]: ['2023', '2026']
          },
          is_active: 1
        },
        attributes: [
          ['fin_year', 'year'],
          ['fin_year', 'value']
        ],
        order: [
          ['year', 'DESC']
        ]
      });

      return res.send({
        status: true,
        data: data
      });

    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: 'Something went wrong'
      });
    }
  },
  getSeasonForBSFsByYear: async function (req, res) {
    try {

      const year = req.query.year;

      if (!year) {
        return res.send({
          status: false,
          message: "Year is required"
        });
      }

      if (!year.includes('-')) {
        return res.send({
          status: false,
          message: "Invalid year format"
        });
      }

      const [startYear, endYearShort] = year.split('-');
      const endYear = startYear.substring(0, 2) + endYearShort;

      const data = await db.seasonModel.findAll({
        attributes: ['season_code', 'season']
      });

      const formattedData = data.map(item => {

        let seasonYear = '';

        switch (item.season_code) {

          case 'K':
            seasonYear = startYear;
            break;

          case 'R':
            seasonYear = year;
            break;

          case 'Z':
            seasonYear = endYear;
            break;

          default:
            seasonYear = startYear;
        }

        return {
          season_code: item.season_code,
          season: `${item.season.toUpperCase()} (${seasonYear})`,
          value: `${item.season.toUpperCase()} (${seasonYear})`,
        };
      });
      const seasonOrder = { K: 1, R: 2, Z: 3 };
      formattedData.sort((a, b) => seasonOrder[a.season_code] - seasonOrder[b.season_code]);
      return res.send({
        status: true,
        data: formattedData
      });

    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: 'Something went wrong'
      });
    }
  },
  getCropForBSFsByYearSeason: async function (req, res) {
    try {
      const year = req.params.year;
      const season = req.params.season;
      // const data=await db.
      return res.send({
        status: true,
        data: []
      })

    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: 'Something went wrong'
      })
    }
  },
  getDataFromApi: async (req, res) => {
    try {
      const { year, season, cropCode } = req.query;
      const stateCode = req.body.loginedUserid.state_id || 3;

      if (!year || !season) {
        return res.send({
          status: false,
          message: "Year and Season are required"
        });
      }

      const response = await callSeedtraceApi({
        endpoint: "getStateWiseConvOfBrToFdnSeed",
        year,
        season,
        stateCode,
        cropCode
      });
      let cropArray = response?.data?.[0]?.crop_data || [];

      if (!Array.isArray(cropArray)) {
        return res.send({
          status: true,
          data: []
        });
      }

      const tableData = [];
      let cropCounter = 1;

      let grandFsArea = 0;
      let grandFsQty = 0;
      let grandCsArea = 0;
      let grandCsQty = 0;
      let grandSmrAchived=0;
      cropArray = (cropArray || [])?.sort((a, b) =>
        (a.crop_name || '')?.toLowerCase()
          ?.localeCompare((b?.crop_name || '')?.toLowerCase())
      );

      cropArray?.forEach((crop) => {
        let totalFsArea = 0;
        let totalFsQty = 0;
        let totalCsArea = 0;
        let totalCsQty = 0;
        let smrtotalAchived=0;
        let spaList = crop.spa_data || [];
        spaList = (crop.spa_data || [])?.sort((a, b) =>
          (a.spa_name || '')?.toLowerCase()
            ?.localeCompare((b.spa_name || '')?.toLowerCase())
        );
        spaList?.forEach((spa, index) => {
          const fsA = Number(Number(spa.BS_used || 0).toFixed(2));
          const fsQ = Number(Number(spa.FS_prod_from_BS || 0).toFixed(2));
          const csA = Number(Number(spa.FS_to_FS_prod || 0).toFixed(2));
          const csQ = Number(Number(spa.FS_to_FS_prod || 0).toFixed(2)) + Number(Number(spa.FS_prod_from_BS || 0).toFixed(2));
          const smrAchived= (fsA)?Number(Number(fsQ/fsA).toFixed(2)):Number(Number(fsA || 0).toFixed(2));

          totalFsArea += fsA;
          totalFsQty += fsQ;
          totalCsArea += csA;
          totalCsQty += csQ;
          smrtotalAchived=smrAchived;

          tableData.push({
            showCrop: index === 0,
            rowSpan: spaList.length + 1,
            sNo: index === 0 ? cropCounter : '',
            cropName: crop.crop_name,
            crop_code: crop.crop_code,
            spaName: spa.spa_name,
            sector: spa.spa_sector,
            fsArea: fsA,
            fsQuantity: fsQ,
            csArea: csA,
            csQuantity: csQ,
            smrAchived:smrtotalAchived,
            type: 'spa'
          });
        });
  
        tableData.push({
          showCrop: false,
          spaName: 'Total',
          sector: '',
          fsArea: Number(totalFsArea.toFixed(2)),
          fsQuantity: Number(totalFsQty.toFixed(2)),
          smrAchived:(totalFsArea)?(Number(totalFsQty/totalFsArea)?.toFixed(2)):Number(totalFsArea)?.toFixed(2),

          csArea: Number(totalCsArea.toFixed(2)),
          csQuantity: Number(totalCsQty.toFixed(2)),
          type: 'total'
        });
        grandFsArea += totalFsArea;
        grandFsQty += totalFsQty;
        grandSmrAchived=smrtotalAchived;

        grandCsArea += totalCsArea;
        grandCsQty += totalCsQty;
        cropCounter++;
      });
      const grandTotal = {
        showCrop: true,
        rowSpan: 1,
        sNo: '',
        cropName: 'GRAND TOTAL',
        spaName: '',
        sector: '',
        fsArea: Number(grandFsArea.toFixed(2)),
        fsQuantity: Number(grandFsQty.toFixed(2)),
        csArea: Number(grandCsArea.toFixed(2)),
        csQuantity: Number(grandCsQty.toFixed(2)),
        smrAchived:(grandFsArea)?(Number(grandFsQty/grandFsArea)?.toFixed(2)):Number(grandFsArea)?.toFixed(2),
        type: 'grandTotal'
      };

      return res.send({
        status: true,
        data: tableData,
        grandTotal: grandTotal
      });

    } catch (err) {
      console.error(err);
      return res.send({
        status: false,
        message: "Failed to fetch Seedtrace data"
      });
    }
  },

  getStateWiseConvOfFdnToCertSeed: async (req, res) => {
    try {
      const { year, season, cropCode } = req.query;
      console.log(year, season, "year................")
      const stateCode = req.body.loginedUserid.state_id;
      // const stateCode = 3;
      const response = await callSeedtraceApi({
        endpoint: "getStateWiseConvOfFdnToCertSeed",
        year,
        season,
        stateCode,
        cropCode
      });
      let data = response.data;
      console.log(data, "date")
      // Crop Name ASC
      if (data && data[0] && data[0].crop_data && data[0].crop_data.length) {
        data[0].crop_data.sort((a, b) =>
          a.crop_name.localeCompare(b.crop_name)
        );

        // SPA Name ASC inside each crop
        data[0].crop_data.forEach(crop => {
          crop.spa_data.sort((a, b) =>
            a.spa_name.localeCompare(b.spa_name)
          );
        });
        
      }


      return res.send({
        status: true,
        data: data
      });
      // return res.send({
      //   status: true,
      //   data: response.data
      // });

    } catch (err) {
      console.log(err);

      return res.send({
        status: false,
        message: "Failed to fetch Seedtrace data"
      });
    }
  },
  getDataAreaRegisterFromApi: async (req, res) => {
    try {
      const stateCode = req.body.loginedUserid.state_id;
      const { year, season, cropCode } = req.query;

      const response = await callSeedtraceApi({
        endpoint: "getStateWiseRegdAreaForCertification",
        year,
        season,
        stateCode,
        cropCode
      });
      console.log(response, "response")
      const cropArray = response?.data?.[0]?.crop_data || [];

      if (!Array.isArray(cropArray)) {
        return res.send({
          status: true,
          data: []
        });
      }

      const tableData = [];
      let cropCounter = 1;

      let grandFsArea = 0;     // BS_used
      let grandFsQty = 0;      // FS_prod_from_BS
      let grandCsArea = 0;     // FS_to_FS_prod
      let grandCsQty = 0;      // (not available → keep 0)

      cropArray?.forEach((crop) => {

        let totalFsArea = 0;
        let totalFsQty = 0;
        let totalCsArea = 0;
        let totalCsQty = 0;

        const spaList = crop.spa_data || [];

        spaList?.forEach((spa, index) => {

          const fsA = Number(Number(spa.FS_Area || 0).toFixed(2));
          const fsQ = Number(Number(spa.FS_Quantity || 0).toFixed(2));
          const csA = Number(Number(spa.CS_Area || 0).toFixed(2));
          const csQ = Number(Number(spa.CS_Quantity || 0).toFixed(2))

          totalFsArea += fsA;
          totalFsQty += fsQ;
          totalCsArea += csA;
          totalCsQty += csQ;

          tableData.push({
            showCrop: index === 0,
            rowSpan: spaList.length + 1,
            sNo: index === 0 ? cropCounter : '',
            cropName: crop.crop_name,
            crop_code: crop.crop_code,
            spaName: spa.spa_name,
            sector: spa.spa_sector,
            fsArea: fsA,
            fsQuantity: fsQ,
            csArea: csA,
            csQuantity: csQ,
            type: 'spa'
          });
        });

        //     tableData.push({
        //       showCrop: false,
        //       spaName: 'Total',
        //       sector: '',
        //       fsArea: totalFsArea,
        //       fsQuantity: totalFsQty,
        //       csArea: totalCsArea,
        //       csQuantity: totalCsQty,
        //       type: 'total'
        //     });
        tableData.push({
          showCrop: false,
          spaName: 'Total',
          sector: '',
          fsArea: Number(totalFsArea.toFixed(2)),
          fsQuantity: Number(totalFsQty.toFixed(2)),
          csArea: Number(totalCsArea.toFixed(2)),
          csQuantity: Number(totalCsQty.toFixed(2)),
          type: 'total'
        });

        grandFsArea += totalFsArea;
        grandFsQty += totalFsQty;
        grandCsArea += totalCsArea;
        grandCsQty += totalCsQty;

        cropCounter++;
      });

      const grandTotal = {
        showCrop: true,
        rowSpan: 1,
        sNo: '',
        cropName: 'GRAND TOTAL',
        spaName: '',
        sector: '',
        fsArea: Number(grandFsArea.toFixed(2)),
        fsQuantity: Number(grandFsQty.toFixed(2)),
        csArea: Number(grandCsArea.toFixed(2)),
        csQuantity: Number(grandCsQty.toFixed(2)),
        type: 'grandTotal'
      };

      return res.send({
        status: true,
        data: tableData,
        grandTotal: grandTotal
      });


    } catch (err) {
      console.error(err);

      return res.send({
        status: false,
        message: "Failed to fetch Seedtrace data"
      })
    }
  },
  getVarietyData: async (req, res) => {
    try {
      let { endpoint, year, season, cropCode, reportType } = req.body;
      const stateCode = req.body.loginedUserid.state_id || 3;
      let obj = {};
      if (reportType === 'area') {
        obj = {
          CS_Area: 0,
          CS_Quantity: 0,
          FS_Area: 0,
          FS_Quantity: 0,
          total: 0
        };
      } else if (reportType === 'fs') {
        obj = {
          BS_used: 0,
          FS_prod_from_BS: 0,
          FS_to_FS_prod: 0,
          total: 0,
          smrAchived:0
        };
      } else if (reportType === 'fundation') {
        obj = {
          FS_used: 0,
          CS_prod_from_FS: 0,
          CS_to_CS_prod: 0,
          total: 0,
          smrAchived:0
        };
      }

      const response = await callSeedtraceVarietyApi({
        endpoint,
        year,
        season,
        stateCode,
        cropCode
      });

      const rawData = (response?.data || []);
      // ?.sort((a, b) =>
      //   (a.state_code || '')?.localeCompare(b.state_code || '')
      // );
      const formattedData = rawData.map((cropItem) => {
        const grandTotal = { ...obj };
        const sortedVarieties = (cropItem?.variety_data || [])?.sort((a, b) =>
          (a?.variety_name || '')?.localeCompare(b?.variety_name || '')
        );
        const varietyList = sortedVarieties?.map((variety) => {
          const varietyTotal = { ...obj };
          const sortedSpa = (variety?.spa_data || []).sort((a, b) =>
            (a.spa_name || '').localeCompare(b.spa_name || '')
          );
          const spaData = sortedSpa?.map((spa) => {
            let spaRow = {};
            Object.keys(obj).forEach((key) => {
              spaRow[key] = Number(spa[key]?.toFixed(2) || 0);
              if (key !== 'total') {
                varietyTotal[key] += spaRow[key];
                grandTotal[key] += spaRow[key];
              }
            });


            if (reportType === 'area') {
              spaRow.total = spaRow.CS_Area + spaRow.CS_Quantity;
            }
            else if (reportType === 'fs') {
              spaRow.total = spaRow.FS_prod_from_BS + spaRow.FS_to_FS_prod;
              const fsQ = Number(Number(spaRow.FS_prod_from_BS || 0).toFixed(2));
              const fsA = Number(Number(spaRow.BS_used || 0).toFixed(2));
              const smrAchived= (fsA)?Number(Number(fsQ/fsA).toFixed(2)):Number(Number(fsA || 0).toFixed(2));
              spaRow.smrAchived=smrAchived;

            }
            else if (reportType === 'fundation') {
              spaRow.total = spaRow.CS_prod_from_FS + spaRow.CS_to_CS_prod;
               const fsQ = Number(Number(spaRow.CS_prod_from_FS || 0).toFixed(2));
              const fsA = Number(Number(spaRow.FS_used || 0).toFixed(2));
              const smrAchived= (fsA)?Number(Number(fsQ/fsA).toFixed(2)):Number(Number(fsA || 0).toFixed(2));
              spaRow.smrAchived=smrAchived;

            }
            
            varietyTotal.total += spaRow.total;
            grandTotal.total += spaRow.total;
            
            
            return {
              ...spa,
              ...spaRow
            };
          });


        if (reportType === 'fs') {
          const bsUsedVar = Number(varietyTotal?.BS_used) || 0;
          const fsProdVar = Number(varietyTotal?.FS_prod_from_BS) || 0;
          varietyTotal.smrAchived = bsUsedVar ? (fsProdVar / bsUsedVar).toFixed(2) : "0.00";

          const bsUsedGrand = Number(grandTotal?.BS_used) || 0;
          const fsProdGrand = Number(grandTotal?.FS_prod_from_BS) || 0;
          grandTotal.smrAchived  = bsUsedGrand ? (fsProdGrand / bsUsedGrand).toFixed(2) : "0.00";
        }
        else if (reportType === 'fundation') {
          const fsUsedVar = Number(varietyTotal?.FS_used) || 0;
          const csProdVar = Number(varietyTotal?.CS_prod_from_FS) || 0;
          varietyTotal.smrAchived = fsUsedVar ? (csProdVar / fsUsedVar).toFixed(2) : "0.00";

          const fsUsedGrand = Number(grandTotal?.FS_used) || 0;
          const csProdGrand = Number(grandTotal?.CS_prod_from_FS) || 0;
          grandTotal.smrAchived  = fsUsedGrand ? (csProdGrand / fsUsedGrand).toFixed(2) : "0.00";

        }

          return {
            variety_name: variety?.variety_name || '',
            spa_data: spaData,
            total: varietyTotal
          };
        });

          if (reportType === 'fs') {
          const bsUsedGrand = Number(grandTotal?.BS_used) || 0;
          const fsProdGrand = Number(grandTotal?.FS_prod_from_BS) || 0;
          grandTotal.smrAchived  = bsUsedGrand ? (fsProdGrand / bsUsedGrand).toFixed(2) : "0.00";
        }
        else if (reportType === 'fundation') {
          const fsUsedGrand = Number(grandTotal?.FS_used) || 0;
          const csProdGrand = Number(grandTotal?.CS_prod_from_FS) || 0;
          grandTotal.smrAchived  = fsUsedGrand ? (csProdGrand / fsUsedGrand).toFixed(2) : "0.00";

        }



        return {
          state_code: cropItem?.state_code || '',
          varieties: varietyList,
          grand_total: grandTotal 
        };
      });

      return res.send({
        status: true,
        data: formattedData
      });

    } catch (error) {
      console.log(error);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  }
}

/**
 * @param {*} rows 
 * @returns 
 */

function fstransformData(rows) {
  const FIELDS = [
    'req',
    'ssc',
    'doa',
    'sau',
    'nsc',
    'pvt',
    'others',
    'shtorsur',
    'total'
  ];



  const emptyTotals = () =>
    FIELDS.reduce((a, f) => ({ ...a, [f]: 0 }), { total: 0 });

  // const computeTotal = t =>
  //   TOTAL_FIELDS.reduce((s, f) => s + Number(t[f] || 0), 0);

  const convertValue = (val, unit) =>
    unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);

  const tree = {};

  rows.forEach(row => {
    const { year, season, crop_code, variety_code, unit } = row;

    tree[year] ??= { year, totals: emptyTotals(), seasons: {} };

    tree[year].seasons[season] ??= {
      season,
      totals: emptyTotals(),
      crops: {}
    };

    tree[year].seasons[season].crops[crop_code] ??= {
      crop_code,
      crop_name: row['m_crop.crop_name'],
      totals: emptyTotals(),
      varieties: {}
    };

    tree[year].seasons[season].crops[crop_code].varieties[variety_code] ??= {
      variety_code,
      variety_name: row['m_crop_variety.variety_name'],
      totals: emptyTotals(),
      records: []
    };

    const variety =
      tree[year].seasons[season].crops[crop_code].varieties[variety_code];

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

  const years = Object.values(tree).map(year => {
    let yearRecords = 0;

    const seasons = Object.values(year.seasons).map(season => {
      let seasonRecords = 0;

      const crops = Object.values(season.crops).map(crop => {
        let cropRecords = 0;

        const varieties = Object.values(crop.varieties).map(v => {
          v.rowspan = v.records.length;
          cropRecords += v.records.length;

          // v.totals.total = computeTotal(v.totals);
          FIELDS.forEach(f => (crop.totals[f] += v.totals[f]));
          return v;
        });

        // crop.totals.total = computeTotal(crop.totals);
        crop.totalRecords = cropRecords;

        seasonRecords += (cropRecords + 1);
        FIELDS.forEach(f => (season.totals[f] += crop.totals[f]));

        return { ...crop, varieties };
      });

      // season.totals.total = computeTotal(season.totals);

      season.totalRecords = seasonRecords;

      yearRecords += (season.totalRecords + 1);
      FIELDS.forEach(f => (year.totals[f] += season.totals[f]));

      return { ...season, crops };
    });

    // year.totals.total = computeTotal(year.totals);

    year.totalRecords = yearRecords;

    FIELDS.forEach(f => (grandTotals[f] += year.totals[f]));
    grandRecords += year.totalRecords;

    return { ...year, seasons };
  });

  // grandTotals.total = computeTotal(grandTotals);

  return {
    grandTotals,
    totalRecords: grandRecords,
    years
  };
}

/**
 * @param {*} rows 
 * @returns 
 */

function cstransformData(rows) {
  const FIELDS = [
    'req',
    'sscCs',
    'sscQs',
    'sauCs',
    'sauQs',
    'doaCs',
    'doaQs',
    'nscCs',
    'nscQs',
    'qsavl',
    'csavl',
    'seedhubsQs',
    'seedhubsCs',
    'pvtCs',
    'pvtQs',
    'othersCs',
    'othersQs',
    'shtorsur',
    'totalavl'
  ];

  // const TOTAL_FIELDS = [
  //   'req',
  //   'ssc',
  //   'doa',
  //   'sau',
  //   'nsc',
  //   'pvt',
  //   'others',

  // ];

  const emptyTotals = () =>
    FIELDS.reduce((a, f) => ({ ...a, [f]: 0 }), { total: 0 });

  const convertValue = (val, unit) =>
    unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);

  const tree = {};

  rows.forEach(row => {
    const { year, season, crop_code, variety_code, unit } = row;

    tree[year] ??= { year, totals: emptyTotals(), seasons: {} };

    tree[year].seasons[season] ??= {
      season,
      totals: emptyTotals(),
      crops: {}
    };

    tree[year].seasons[season].crops[crop_code] ??= {
      crop_code,
      crop_name: row['m_crop.crop_name'],
      totals: emptyTotals(),
      varieties: {}
    };

    tree[year].seasons[season].crops[crop_code].varieties[variety_code] ??= {
      variety_code,
      variety_name: row['m_crop_variety.variety_name'],
      totals: emptyTotals(),
      records: []
    };

    const variety =
      tree[year].seasons[season].crops[crop_code].varieties[variety_code];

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

  const years = Object.values(tree).map(year => {
    let yearRecords = 0;

    const seasons = Object.values(year.seasons).map(season => {
      let seasonRecords = 0;

      const crops = Object.values(season.crops).map(crop => {
        let cropRecords = 0;

        const varieties = Object.values(crop.varieties).map(v => {
          v.rowspan = v.records.length;
          cropRecords += v.records.length;

          // v.totals.total = computeTotal(v.totals);
          FIELDS.forEach(f => (crop.totals[f] += v.totals[f]));
          return v;
        });

        // crop.totals.total = computeTotal(crop.totals);
        crop.totalRecords = cropRecords;

        seasonRecords += (cropRecords + 1);
        FIELDS.forEach(f => (season.totals[f] += crop.totals[f]));

        return { ...crop, varieties };
      });

      // season.totals.total = computeTotal(season.totals);

      season.totalRecords = seasonRecords;

      yearRecords += (season.totalRecords + 1);
      FIELDS.forEach(f => (year.totals[f] += season.totals[f]));

      return { ...season, crops };
    });

    // year.totals.total = computeTotal(year.totals);

    year.totalRecords = yearRecords;

    FIELDS.forEach(f => (grandTotals[f] += year.totals[f]));
    grandRecords += year.totalRecords;

    return { ...year, seasons };
  });

  // grandTotals.total = computeTotal(grandTotals);

  return {
    grandTotals,
    totalRecords: grandRecords,
    years
  };
}
/**
 * @param {*} rows 
 * @returns 
 */

function csDistributiontransformData(rows) {
  const FIELDS = [
    // 'req',
    'sscCs',
    'sscQs',
    'sauCs',
    'sauQs',
    'doaCs',
    'doaQs',
    'nscCs',
    'nscQs',
    'seedhubsQs',
    'seedhubsCs',
    'pvtCs',
    'pvtQs',
    'othersCs',
    'totalCs',
    'totalQs',
    'othersQs',
    'shtorsur',
    'total'
  ];

  // const TOTAL_FIELDS = [
  //   'req',
  //   'ssc',
  //   'doa',
  //   'sau',
  //   'nsc',
  //   'pvt',
  //   'others',

  // ];

  const emptyTotals = () =>
    FIELDS.reduce((a, f) => ({ ...a, [f]: 0 }), { total: 0 });

  const convertValue = (val, unit) =>
    unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);

  const tree = {};

  rows.forEach(row => {
    const { year, season, crop_code, variety_code, unit } = row;

    tree[year] ??= { year, totals: emptyTotals(), seasons: {} };

    tree[year].seasons[season] ??= {
      season,
      totals: emptyTotals(),
      crops: {}
    };

    tree[year].seasons[season].crops[crop_code] ??= {
      crop_code,
      crop_name: row['m_crop.crop_name'],
      totals: emptyTotals(),
      varieties: {}
    };

    tree[year].seasons[season].crops[crop_code].varieties[variety_code] ??= {
      variety_code,
      variety_name: row['m_crop_variety.variety_name'],
      totals: emptyTotals(),
      records: []
    };

    const variety =
      tree[year].seasons[season].crops[crop_code].varieties[variety_code];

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

  const years = Object.values(tree).map(year => {
    let yearRecords = 0;

    const seasons = Object.values(year.seasons).map(season => {
      let seasonRecords = 0;

      const crops = Object.values(season.crops).map(crop => {
        let cropRecords = 0;

        const varieties = Object.values(crop.varieties).map(v => {
          v.rowspan = v.records.length;
          cropRecords += v.records.length;

          // v.totals.total = computeTotal(v.totals);
          FIELDS.forEach(f => (crop.totals[f] += v.totals[f]));
          return v;
        });

        // crop.totals.total = computeTotal(crop.totals);
        crop.totalRecords = cropRecords;

        seasonRecords += (cropRecords + 1);
        FIELDS.forEach(f => (season.totals[f] += crop.totals[f]));

        return { ...crop, varieties };
      });

      // season.totals.total = computeTotal(season.totals);

      season.totalRecords = seasonRecords;

      yearRecords += (season.totalRecords + 1);
      FIELDS.forEach(f => (year.totals[f] += season.totals[f]));

      return { ...season, crops };
    });

    // year.totals.total = computeTotal(year.totals);

    year.totalRecords = yearRecords;

    FIELDS.forEach(f => (grandTotals[f] += year.totals[f]));
    grandRecords += year.totalRecords;

    return { ...year, seasons };
  });

  // grandTotals.total = computeTotal(grandTotals);

  return {
    grandTotals,
    totalRecords: grandRecords,
    years
  };
}


module.exports = zsrmReportController;