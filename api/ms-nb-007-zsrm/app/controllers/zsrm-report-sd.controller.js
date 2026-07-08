require('dotenv').config()
const response = require('../_helpers/response')
const sequelize = require('sequelize');
const { Op, col, fn } = require('sequelize');
const db = require("../models");
const { finaliseZsrmCsQsDist } = require('./zsrm.controller');
const zsemreqfsModel = db.zsrmReqFs;
const zsemreqQsModel = db.zsrmReqQs;
const zsrmcsqsdistModel = db.ZsrmCSQsDist;

function getStateNames(stateData) {
  try {
    if (!stateData) return '-';

    // string ho to parse karo
    if (typeof stateData === 'string') {
      stateData = JSON.parse(stateData);
    }

    // array ho to map karo
    if (Array.isArray(stateData)) {
      return stateData
        .map(s => s?.state_name)
        .filter(Boolean)
        .join(', ');
    }

    return '-';
  } catch (err) {
    return '-';
  }
}
async function getCategoryNames(variety_code) {
  try {
    if (!variety_code) return '-';

    const data = await db.varietyCategoryMappingModel.findAll({
      where: { variety_code },
      include: [
        {
          model: db.varietyCategoryModel,
          as: 'm_variety_category',
          attributes: ['category']
        }
      ],
      raw: true
    });

    if (!data || !data.length) return '-';
    return data
      .map(d => d['m_variety_category.category'])
      .filter(Boolean)
      .join(', ');

  } catch (err) {
    console.log('Category Error:', err);
    return '-';
  }
}
async function getMaturityDays(matuarity_type_id) {
  try {
    if (!matuarity_type_id) return '-';

    const data = await db.mMatuarityDaysModel.findOne({
      where: { id: matuarity_type_id },
      attributes: ['days'],
      raw: true
    });

    if (!data) return '-';

    const from = data.days;
    // const to = data.matuarity_day_to;

    if (from) {
      return `${from} days`;
    }
    return '-';

  } catch (err) {
    console.log('Maturity Error:', err);
    return '-';
  }
}
const zsrmReportSeedDivisionController = {
  /**
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */
  getAllYear: async function (req, res) {
    try {
      const data = await zsemreqfsModel.findAll({
        where: {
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

      const data = await zsemreqfsModel.findAll({
        where: {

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
      console.log(error, "error")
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
  getAllStateNameBySeasonAndYear: async function (req, res) {
    try {
      const { year, season } = req.body;

      const data = await db.zsrmReqFs.findAll({
        where: {
          is_active: true,
          year: { [Op.in]: year },
          season: { [Op.in]: season }
        },
        attributes: ['user_id'], // one row per user
        include: [
          {
            model: db.userModel,
            attributes: ['id'],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: ['agency_name', 'user_id', 'id'],
                required: true
              }
            ]
          }
        ],
        group: [
          'zsrm_req_fs.user_id',
          'user.id',
          'user->agency_detail.id'
        ],
        order: [['user_id', 'ASC']]
      });
      let formattedData = data.map(item => ({
        state_name: item.user.agency_detail.agency_name,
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
      console.log(err, "error")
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
  getAllCropBySeasonAndYearAndStateName: async function (req, res) {
    try {
      const { season, year, state_id } = req.body;
      const data = await zsemreqfsModel.findAll({
        where: {
          user_id: { [Op.in]: state_id },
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

  // getFsRequirementByYearSeasonCrop: async function (req, res) {
  //   try {

  //     const { season, year, crop,state_id } = req.body;
  //     const rawData = await zsemreqfsModel.findAll({
  //       where: {

  //         is_active: true,
  //         user_id: { [Op.in]: state_id },
  //         season: { [Op.in]: season },
  //         year: { [Op.in]: year },
  //         crop_code: { [Op.in]: crop }
  //       },
  //       include: [
  //         {
  //           model: db.cropModel,
  //           as: 'm_crop',
  //           attributes: ['crop_code', 'crop_name']
  //         },
  //         {
  //           model: db.varietyModel,
  //           as: 'm_crop_variety',
  //           attributes: ['variety_code', 'variety_name']
  //         }
  //       ],
  //       raw: true
  //     });
  //     const finalResponse = fstransformData(rawData);
  //     res.json(finalResponse);


  //   } catch (err) {
  //     console.error(err);
  //     return res.send({
  //       status: false,
  //       message: "Something went wrong"
  //     });
  //   }
  // },
  getFsRequirementByYearSeasonCrop: async function (req, res) {
    try {

      const { season, year, crop, state } = req.body;
      console.log(season, year, state)
      if (!season || !year || !state) {
        return res.status(400).json({
          status: false,
          message: "year, season and state_id are mandatory"
        });
      }

      let whereCondition = {
        is_active: true,
        user_id: { [Op.in]: state },
        season: { [Op.in]: season },
        year: { [Op.in]: year }
      };


      if (crop && crop.length > 0) {
        whereCondition.crop_code = { [Op.in]: crop };
      }

      const rawData = await zsemreqfsModel.findAll({
        where: whereCondition,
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
          },
          {
            model: db.userModel,
            attributes: ['id'],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: ['agency_name', 'user_id', 'id'],
                required: true
              }
            ]
          }

        ],
        raw: true
      });

      const formattedData = rawData.map(item => ({
        id: item.id,
        year: item.year,
        season: item.season,
        crop_type: item.crop_type,

        crop_code: item['m_crop.crop_code'],
        crop_name: item['m_crop.crop_name'],

        variety_code: item['m_crop_variety.variety_code'],
        variety_name: item['m_crop_variety.variety_name'],

        req: Number(item.req),
        ssc: Number(item.ssc),
        doa: Number(item.doa),
        sau: Number(item.sau),
        nsc: Number(item.nsc),
        pvt: Number(item.pvt),
        others: Number(item.others),
        total: Number(item.total),
        shtorsur: Number(item.shtorsur),
        unit: item.unit,
        state_name: item['user.agency_detail.agency_name'],
        state_user_id: item.user_id
      }));

      const finalResponse = fstransformData(formattedData);

      return res.json({
        status: true,
        data: finalResponse
      });

    } catch (err) {
      console.error(err);
      return res.status(500).json({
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
  getFsSummaryReportByYearSeasonCrop: async function (req, res) {
    try {

      const { season, year, crop, state } = req.body;

      if (!season || !year || !state) {
        return res.status(203).json({
          status: false,
          message: "year, season and state_id are mandatory"
        });
      }

      let whereCondition = {
        is_active: true,
        user_id: { [Op.in]: state },
        season: { [Op.in]: season },
        year: { [Op.in]: year }
      };


      if (crop && crop.length > 0) {
        whereCondition.crop_code = { [Op.in]: crop };
      }



      const rawData = await zsemreqfsModel.findAll({
        where: whereCondition,

        attributes: [
          'year', 'unit', 'season', 'crop_type',
          [col('zsrm_req_fs.user_id'), 'user_id'],
          [col('user.agency_detail.agency_name'), 'agency_name'],
          [col('zsrm_req_fs.crop_code'), 'crop_code'],
          [col('m_crop.crop_name'), 'crop_name'],

          [fn('SUM', col('zsrm_req_fs.req')), 'req'],
          [fn('SUM', col('zsrm_req_fs.total')), 'total'],
          [fn('SUM', col('zsrm_req_fs.shtorsur')), 'shtorsur']
        ],

        include: [
          {
            model: db.cropModel,
            as: 'm_crop',
            attributes: []
          },
          {
            model: db.userModel,
            attributes: [],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: [],
                required: true
              }
            ]
          }
        ],

        group: [
          "zsrm_req_fs.user_id",
          "zsrm_req_fs.id",
          "user->agency_detail.id",
          "user->agency_detail.agency_name",
          "zsrm_req_fs.crop_code",
          "user.id",
          "m_crop.crop_name"
          // 'zsrm_req_fs.user_id',
          // 'user.agency_detail.agency_name',
          // 'zsrm_req_fs.crop_code',
          // 'm_crop.crop_name'
        ],

        raw: true
      });

      const formattedData = rawData.map(item => ({
        year: item.year,
        season: item.season,
        crop_type: item.crop_type,
        crop_code: item.crop_code,
        crop_name: item.crop_name,
        req: Number(item.req),               // ✅ ADD THIS
        total: Number(item.total),
        shtorsur: Number(item.shtorsur),
        unit: item.unit,
        state_name: item.agency_name,
        state_user_id: item.user_id
      }));


      const finalResponse = fsSummarytransformData(formattedData);

      return res.json({
        status: true,
        data: finalResponse
      });

    } catch (err) {
      console.error(err);
      return res.status(500).json({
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
      // const userid = req.body.loginedUserid.id;

      const data = await zsemreqQsModel.findAll({
        where: {
          // user_id: userid,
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

  getAllCsSeasonByYear: async function (req, res) {
    try {
      const { year } = req.body;
      // const userid = req.body.loginedUserid.id;

      const data = await zsemreqQsModel.findAll({
        where: {
          // user_id: userid,
          is_active: true,
          year: { [Op.in]: year }
        },
        attributes: ['season'],
        group: ['season'],
        order: [['season', 'ASC']]
      });
      console.log(data, "data")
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
  getAllCsStateNameBySeasonAndYear: async function (req, res) {
    try {
      const { year, season } = req.body;

      const data = await zsemreqQsModel.findAll({
        where: {
          is_active: true,
          year: { [Op.in]: year },
          season: { [Op.in]: season }
        },
        attributes: ['user_id'],
        include: [
          {
            model: db.userModel,
            attributes: ['id'],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: ['agency_name', 'user_id', 'id'],
                required: true
              }
            ]
          }
        ],
        group: [
          'zsrm_req_qs.user_id',
          'user.id',
          'user->agency_detail.id'
        ],
        order: [['user_id', 'ASC']]
      });

      const formattedData = data.map(item => ({
        state_name: item.user.agency_detail.agency_name,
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
      console.log(err, "error")
      return res.send({
        status: false,
        message: "Something went wrong"
      })
    }
  },

  /**
   * @method getAllCsCropBySeasonStateAndYear
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */
  getAllCsCropBySeasonStateAndYear: async function (req, res) {
    try {
      const { season, year, state } = req.body;
      // const userid = req.body.loginedUserid.id;
      const data = await zsemreqQsModel.findAll({
        where: {
          // user_id: userid,
          is_active: true,
          season: { [Op.in]: season },
          year: { [Op.in]: year },
          user_id: { [Op.in]: state }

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
   * @method getCsRequirementByYearSeasonCrop
   * @param {*} req
   * @param {*} res
   * @returns
   */


  getCsRequirementByYearSeasonStateCropOld: async function (req, res) {
    try {
      // const userid = req.body.loginedUserid.id;
      const { season, year, state, crop } = req.body;
      const whereCondition = {
        is_active: true,
        season: { [Op.in]: season },
        year: { [Op.in]: year },
        user_id: { [Op.in]: state }
      };
      if (crop.length) {
        whereCondition['crop_code'] = { [Op.in]: crop }
      }

      const rawData = await zsemreqQsModel.findAll({
        where: whereCondition,
        include: [
          {
            model: db.cropModel,
            as: 'm_crop',
            attributes: ['crop_code', 'crop_name']
          },
          {
            model: db.varietyModel,
            as: 'm_crop_variety',
            attributes: ['variety_code', 'variety_name', 'notification_year'],
            include: [
              {
                model: db.cropCharactersticsModel,
                as: 'm_variety_characteristic',
                attributes: ['average_yeild_to', 'average_yeild_from', 'matuarity_type_id', 'disease', 'pest', 'eology', 'state_id', 'state_data']
              }
            ]
          },
          {
            model: db.userModel,
            attributes: ['id'],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: ['agency_name', 'user_id', 'id'],
                required: true
              }
            ]
          }
        ],
        raw: true
      });
      const safeValue = (val) => {
        return val !== null && val !== undefined && val !== '' ? val : 'NA';
      };
      // MAIN FIX (Mapping here)
      const formattedData = await Promise.all(
        rawData.map(async (item) => {

          const yield_from = item['m_crop_variety.m_variety_characteristic.average_yeild_from'];
          const yield_to = item['m_crop_variety.m_variety_characteristic.average_yeild_to'];

          return {
            ...item,

            notification_year: safeValue(item?.['m_crop_variety.notification_year']),

            recommended_state: safeValue(
              getStateNames(item?.['m_crop_variety.m_variety_characteristic.state_data'])
            ),

            agro_region: safeValue(
              item?.['m_crop_variety.m_variety_characteristic.eology']
            ),

            category: safeValue(await getCategoryNames(item.variety_code)),

            yield: (yield_from && yield_to)
              ? `${yield_from} - ${yield_to}`
              : 'NA',

            maturity: safeValue(
              await getMaturityDays(
                item?.['m_crop_variety.m_variety_characteristic.matuarity_type_id']
              )
            ),

            insect_pest: safeValue(
              item?.['m_crop_variety.m_variety_characteristic.pest']
            ),

            disease: safeValue(
              item?.['m_crop_variety.m_variety_characteristic.disease']
            )
          };
        })
      );
      const finalResponse = cstransformData(formattedData);
      //  const finalResponse = cstransformData(rawData);

      res.json(finalResponse);

    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: 'Something went wrong'
      })
    }
  },

  getCsRequirementByYearSeasonStateCrop: async function (req, res) {
    try {
      const { season, year, state, crop } = req.body;

      const whereCondition = {
        is_active: true,
        season: { [Op.in]: season },
        year: { [Op.in]: year },
        user_id: { [Op.in]: state }
      };

      if (crop?.length) {
        whereCondition['crop_code'] = { [Op.in]: crop };
      }

      // 🔥 MAIN DATA
      const rawData = await zsemreqQsModel.findAll({
        where: whereCondition,
        include: [
          {
            model: db.cropModel,
            as: 'm_crop',
            attributes: ['crop_code', 'crop_name']
          },
          {
            model: db.varietyModel,
            as: 'm_crop_variety',
            attributes: ['variety_code', 'variety_name', 'notification_year'],
            include: [
              {
                model: db.cropCharactersticsModel,
                as: 'm_variety_characteristic',
                attributes: [
                  'average_yeild_to',
                  'average_yeild_from',
                  'matuarity_type_id',
                  'disease',
                  'pest',
                  'eology',
                  'state_id',
                  'state_data'
                ]
              }
            ]
          },
          {
            model: db.userModel,
            attributes: ['id'],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: ['agency_name', 'user_id', 'id'],
                required: true
              }
            ]
          }
        ],
        raw: true,
        subQuery: false
      });

      if (!rawData.length) {
        return res.json({ years: [], grandTotals: {}, totalRecords: 0 });
      }

      //  SAFE VALUE
      const safeValue = (val) => {
        if (!val || val === 'undefined-undefined') return 'NA';
        return val;
      };

      //  UNIQUE KEYS
      const varietyCodes = [...new Set(rawData.map(r => r.variety_code))];

      const maturityIds = [...new Set(
        rawData.map(r => r['m_crop_variety.m_variety_characteristic.matuarity_type_id'])
      )];

      // BULK CATEGORY FETCH
      const categoryData = await db.varietyCategoryMappingModel.findAll({
        where: { variety_code: varietyCodes },
        include: [{
          model: db.varietyCategoryModel,
          as: 'm_variety_category',
          attributes: ['category']
        }],
        raw: true
      });

      const categoryMap = {};
      categoryData.forEach(d => {
        if (!categoryMap[d.variety_code]) categoryMap[d.variety_code] = [];
        categoryMap[d.variety_code].push(d['m_variety_category.category']);
      });

      //  BULK MATURITY FETCH
      const maturityData = await db.mMatuarityDaysModel.findAll({
        where: { id: maturityIds },
        raw: true
      });
      console.log('maturityData',maturityData)
      //  FIXED maturityMap
      const maturityMap = {};

      maturityData.forEach(m => {
        const from = m.maturity_day_from;
        const to = m.maturity_day_to;

        if (m.days) {
          maturityMap[m.id] = `${m.days}`;
        } else {
          maturityMap[m.id] = null;
        }
      });

      //  FINAL MAPPING (NO AWAIT)
      const formattedData = rawData.map(item => {
        const maturityId = item?.['m_crop_variety.m_variety_characteristic.matuarity_type_id'];
        const yield_from = item['m_crop_variety.m_variety_characteristic.average_yeild_from'];
        const yield_to = item['m_crop_variety.m_variety_characteristic.average_yeild_to'];

        return {
          ...item,
          notification_year: safeValue(item?.['m_crop_variety.notification_year']),
          recommended_state: safeValue(
            getStateNames(item?.['m_crop_variety.m_variety_characteristic.state_data'])
          ),
          agro_region: safeValue(
            item?.['m_crop_variety.m_variety_characteristic.eology']
          ),
          category: safeValue(
            categoryMap[item.variety_code]?.join(', ') || 'NA'
          ),
          yield: (yield_from && yield_to)
            ? `${yield_from} - ${yield_to}`
            : 'NA',
          maturity: safeValue(
            maturityMap[maturityId] || 'NA'
          ),
          insect_pest: safeValue(
            item?.['m_crop_variety.m_variety_characteristic.pest']
          ),

          disease: safeValue(
            item?.['m_crop_variety.m_variety_characteristic.disease']
          )
        };
      });

      // FINAL TRANSFORM
      const finalResponse = cstransformData(formattedData);

      return res.json(finalResponse);

    } catch (err) {
      console.error('API ERROR:', err);
      return res.status(500).send({
        status: false,
        message: 'Something went wrong'
      });
    }
  },

  getCsSummaryReportByYearSeasonStateCrop: async function (req, res) {
    try {
      // const userid = req.body.loginedUserid.id;
      const { season, year, state, crop } = req.body;
      const whereCondition = {
        is_active: true,
        season: { [Op.in]: season },
        year: { [Op.in]: year },
        user_id: { [Op.in]: state }
      };
      if (crop.length) {
        whereCondition['crop_code'] = { [Op.in]: crop }
      }

      const rawData = await zsemreqQsModel.findAll({
        where: whereCondition,
        attributes: [
          'year', 'unit', 'season', 'crop_type',
          [col('zsrm_req_qs.user_id'), 'user_id'],
          [col('user.agency_detail.agency_name'), 'agency_name'],
          [col('zsrm_req_qs.crop_code'), 'crop_code'],
          [col('m_crop.crop_name'), 'crop_name'],

          [fn('SUM', col('zsrm_req_qs.req')), 'req'],
          [fn('SUM', col('zsrm_req_qs.totalavl')), 'total'],
          [fn('SUM', col('zsrm_req_qs.shtorsur')), 'shtorsur']
        ],
        include: [
          {
            model: db.cropModel,
            as: 'm_crop',
            attributes: []
          },

          {
            model: db.userModel,
            attributes: [],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: [],
                required: true
              }
            ]
          }
        ],
        group: [
          "zsrm_req_qs.user_id",
          "zsrm_req_qs.id",
          "user->agency_detail.id",
          "user->agency_detail.agency_name",
          "zsrm_req_qs.crop_code",
          "user.id",
          "m_crop.crop_name"
          // 'zsrm_req_fs.user_id',
          // 'user.agency_detail.agency_name',
          // 'zsrm_req_fs.crop_code',
          // 'm_crop.crop_name'
        ],
        raw: true
      });
      const formattedData = rawData.map(item => ({
        year: item.year,
        season: item.season,
        crop_type: item.crop_type,
        crop_code: item.crop_code,
        crop_name: item.crop_name,
        req: Number(item.req),               // ✅ ADD THIS
        total: Number(item.total),
        shtorsur: Number(item.shtorsur),
        unit: item.unit,
        state_name: item.agency_name,
        state_user_id: item.user_id
      }));
      const finalResponse = fsSummarytransformData(formattedData);
      res.json(finalResponse);

    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: 'Something went wrong'
      })
    }
  },








  /**
    * Cs quality seeds
    * @param {*} req 
    * @param {*} res 
    * @returns 
    */
  getAllCsDistributionYear: async function (req, res) {
    try {
      // const userid = req.body.loginedUserid.id;

      const data = await zsrmcsqsdistModel.findAll({
        where: {
          // user_id: userid,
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

  getAllCsDistributionSeasonByYear: async function (req, res) {
    try {
      const { year } = req.body;
      // const userid = req.body.loginedUserid.id;

      const data = await zsrmcsqsdistModel.findAll({
        where: {
          // user_id: userid,
          is_active: true,
          year: { [Op.in]: year }
        },
        attributes: ['season'],
        group: ['season'],
        order: [['season', 'DESC']]
      });

      const formattedData = data?.map(item => ({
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
  getAllCsDistributionStateNameBySeasonAndYear: async function (req, res) {
    try {
      const { year, season } = req.body;

      const data = await zsrmcsqsdistModel.findAll({
        where: {
          is_active: true,
          year: { [Op.in]: year },
          season: { [Op.in]: season }
        },
        attributes: ['user_id'],
        include: [
          {
            model: db.userModel,
            attributes: ['id'],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: ['agency_name', 'user_id', 'id'],
                required: true
              }
            ]
          }
        ],
        group: [
          'zsrm_req_qs.user_id',
          'user.id',
          'user->agency_detail.id'
        ],
        order: [['user_id', 'ASC']]
      });

      const formattedData = data.map(item => ({
        state_name: item.user.agency_detail.agency_name,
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
      console.log(err, "error")
      return res.send({
        status: false,
        message: "Something went wrong"
      })
    }
  },

  /**
   * @method getAllCsCropBySeasonStateAndYear
   * @param {*} req 
   * @param {*} res 
   * @returns 
   */
  getAllCsDistributionCropBySeasonStateAndYear: async function (req, res) {
    try {
      const { season, year, state } = req.body;
      // const userid = req.body.loginedUserid.id;
      const data = await zsrmcsqsdistModel.findAll({
        where: {
          // user_id: userid,
          is_active: true,
          season: { [Op.in]: season },
          year: { [Op.in]: year },
          user_id: { [Op.in]: state }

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
   * @method getCsRequirementByYearSeasonCrop
   * @param {*} req
   * @param {*} res
   * @returns
   */
  getCsDistributionByYearSeasonStateCrop: async function (req, res) {
    try {
      // const userid = req.body.loginedUserid.id;
      const { season, year, state, crop } = req.body;
      const whereCondition = {
        is_active: true,
        season: { [Op.in]: season },
        year: { [Op.in]: year },
        user_id: { [Op.in]: state }
      };
      if (crop.length) {
        whereCondition['crop_code'] = { [Op.in]: crop }
      }

      const rawData = await zsrmcsqsdistModel.findAll({
        where: whereCondition,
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
          },
          {
            model: db.userModel,
            attributes: ['id'],
            include: [
              {
                model: db.agencyDetailModel,
                attributes: ['agency_name', 'user_id', 'id'],
                required: true
              }
            ]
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
  }

}
/**
 * @param {*} rows 
 * @returns 
 */
function fsSummarytransformData(rows) {
  const FIELDS = ['req', 'shtorsur', 'total'];

  const emptyTotals = () =>
    FIELDS.reduce((a, f) => {
      a[f] = 0;
      return a;
    }, {});

  const convertValue = (val, unit) =>
    unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);

  const tree = {};
  const grandTotals = emptyTotals();

  rows.forEach(row => {
    const { year, season, state_name, crop_code, crop_name, unit } = row;

    tree[year] ??= { year, totals: emptyTotals(), seasons: {} };
    tree[year].seasons[season] ??= {
      season,
      totals: emptyTotals(),
      states: {}
    };

    tree[year].seasons[season].states[state_name] ??= {
      state_name,
      totals: emptyTotals(),
      crops: {}
    };

    tree[year].seasons[season].states[state_name].crops[crop_code] ??= {
      crop_code,
      crop_name,
      totals: emptyTotals()
    };

    const crop =
      tree[year].seasons[season].states[state_name].crops[crop_code];

    FIELDS.forEach(f => {
      const value = convertValue(row[f], unit);

      crop.totals[f] += value;
      tree[year].seasons[season].states[state_name].totals[f] += value;
      tree[year].seasons[season].totals[f] += value;
      tree[year].totals[f] += value;
      grandTotals[f] += value;
    });
  });

  // 🔥 Convert to array + calculate rowSpan
  const years = Object.values(tree).map(year => {
    let yearRowCount = 0;

    const seasons = Object.values(year.seasons).map(season => {
      let seasonRowCount = 0;

      const states = Object.values(season.states).map(state => {
        const crops = Object.values(state.crops);
        const stateRowSpan = crops.length;
        seasonRowCount += stateRowSpan + 1;

        return {
          ...state,
          crops,
          rowSpan: stateRowSpan
        };
      });

      yearRowCount += seasonRowCount + 1;

      return {
        ...season,
        states,
        rowSpan: seasonRowCount
      };
    });

    return {
      ...year,
      seasons,
      rowSpan: yearRowCount
    };
  });

  return {
    years: years.map(year => ({
      ...year,
      totalRecords: year.rowSpan,
      seasons: year.seasons.map(season => ({
        ...season,
        totalRecords: season.rowSpan,
        states: season.states.map(state => ({
          ...state,
          totalRecords: state.rowSpan
        }))
      }))
    })),
    grandTotals
  };

}




/**
 * @param {*} rows 
 * @returns 
 */

function fstransformData(rows) {
  const FIELDS = [
    'req', 'ssc', 'doa', 'sau', 'nsc', 'pvt', 'others', 'shtorsur', 'total'
  ];

  const emptyTotals = () => {
    const obj = {};
    FIELDS.forEach(f => obj[f] = 0);
    return obj;
  };

  const convertValue = (val, unit) =>
    unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);

  const tree = {};

  rows.forEach(row => {
    const { year, season, state_user_id, state_name, crop_code, variety_code, unit } = row;

    // Year
    tree[year] ??= { year, totals: emptyTotals(), seasons: {} };

    // Season
    tree[year].seasons[season] ??= {
      season,
      totals: emptyTotals(),
      states: {}
    };

    // ✅ State Level (FIXED)
    tree[year].seasons[season].states[state_user_id] ??= {
      state_name,
      state_user_id,
      totals: emptyTotals(),
      crops: {}
    };

    const stateObj = tree[year].seasons[season].states[state_user_id];

    // Crop
    stateObj.crops[crop_code] ??= {
      crop_code,
      crop_name: row.crop_name,
      totals: emptyTotals(),
      varieties: {}
    };

    const cropObj = stateObj.crops[crop_code];

    // Variety
    cropObj.varieties[variety_code] ??= {
      variety_code,
      variety_name: row.variety_name,
      totals: emptyTotals(),
      records: []
    };

    const variety = cropObj.varieties[variety_code];

    // Add totals at variety level
    FIELDS.forEach(f => {
      const value = convertValue(row[f], unit);
      variety.totals[f] += value;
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

  // 🔥 Build Final Structure + Calculate Totals
  const grandTotals = emptyTotals();
  let grandRecords = 0;

  const years = Object.values(tree).map(year => {
    let yearRecords = 0;

    const seasons = Object.values(year.seasons).map(season => {
      let seasonRecords = 0;

      const states = Object.values(season.states).map(state => {
        let stateRecords = 0;

        const crops = Object.values(state.crops).map(crop => {
          let cropRecords = 0;

          const varieties = Object.values(crop.varieties).map(v => {
            v.rowspan = v.records.length;
            cropRecords += v.records.length;

            // Add to crop totals
            FIELDS.forEach(f => crop.totals[f] += v.totals[f]);

            return v;
          });

          crop.totalRecords = cropRecords;

          // Add to state totals
          FIELDS.forEach(f => state.totals[f] += crop.totals[f]);

          stateRecords += cropRecords + 1;

          return { ...crop, varieties };
        });

        state.totalRecords = stateRecords;

        // Add to season totals
        FIELDS.forEach(f => season.totals[f] += state.totals[f]);

        seasonRecords += stateRecords + 1;

        return { ...state, crops };
      });

      season.totalRecords = seasonRecords;

      // Add to year totals
      FIELDS.forEach(f => year.totals[f] += season.totals[f]);

      yearRecords += seasonRecords + 1;

      return { ...season, states };
    });

    year.totalRecords = yearRecords;

    // Add to grand totals
    FIELDS.forEach(f => grandTotals[f] += year.totals[f]);
    grandRecords += yearRecords;

    return { ...year, seasons };
  });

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
    'sscCs', 'sscQs',
    'sauCs',
    'sauQs',
    'doaCs', 'doaQs',
    'nscCs', 'nscQs',
    'qsavl', 'csavl',
    'seedhubsQs', 'seedhubsCs',
    'pvtCs', 'pvtQs',
    'othersCs', 'othersQs',
    'shtorsur', 'totalavl'
  ];

  const emptyTotals = () =>
    FIELDS.reduce((a, f) => ({ ...a, [f]: 0 }), { total: 0 });

  const convertValue = (val, unit) =>
    unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);

  const tree = {};

  rows.forEach(row => {

    const {
      year,
      season,
      state_id,
      crop_code,
      variety_code,
      unit
    } = row;

    tree[year] ??= { year, totals: emptyTotals(), seasons: {} };

    tree[year].seasons[season] ??= {
      season,
      totals: emptyTotals(),
      states: {}
    };

    tree[year].seasons[season].states[state_id] ??= {
      state_id,
      state_name: row['user.agency_detail.agency_name'],
      totals: emptyTotals(),
      crops: {}
    };

    tree[year].seasons[season]
      .states[state_id]
      .crops[crop_code] ??= {
      crop_code,
      crop_name: row['m_crop.crop_name'],
      totals: emptyTotals(),
      varieties: {}
    };

    tree[year].seasons[season]
      .states[state_id]
      .crops[crop_code]
      .varieties[variety_code] ??= {
      variety_code,
      variety_name: row['m_crop_variety.variety_name'],
      totals: emptyTotals(),
      records: []
    };

    const variety =
      tree[year].seasons[season]
        .states[state_id]
        .crops[crop_code]
        .varieties[variety_code];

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
      const states = Object.values(season.states).map(state => {

        let stateRecords = 0;

        const crops = Object.values(state.crops).map(crop => {

          let cropRecords = 0;

          const varieties = Object.values(crop.varieties).map(v => {
            v.rowspan = v.records.length;
            cropRecords += v.records.length;
            FIELDS.forEach(f => (crop.totals[f] += v.totals[f]));
            return v;
          });

          crop.totalRecords = cropRecords;

          stateRecords += (cropRecords + 1);

          FIELDS.forEach(f => (state.totals[f] += crop.totals[f]));

          return { ...crop, varieties };
        });

        state.totalRecords = stateRecords;

        seasonRecords += (stateRecords + 1);

        FIELDS.forEach(f => (season.totals[f] += state.totals[f]));

        return { ...state, crops };
      });

      season.totalRecords = seasonRecords;

      yearRecords += (season.totalRecords + 1);

      FIELDS.forEach(f => (year.totals[f] += season.totals[f]));

      return { ...season, states };
    });

    year.totalRecords = yearRecords;

    FIELDS.forEach(f => (grandTotals[f] += year.totals[f]));
    grandRecords += year.totalRecords;

    return { ...year, seasons };
  });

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
    'sscCs', 'sscQs',
    'doaCs', 'doaQs',
    'nscCs', 'nscQs',
    'sauCs',
    'sauQs',
    'seedhubsQs', 'seedhubsCs',
    'pvtCs', 'pvtQs',
    'othersCs', 'totalCs',
    'totalQs', 'othersQs',
    'shtorsur', 'total'
  ];

  const emptyTotals = () =>
    FIELDS.reduce((a, f) => ({ ...a, [f]: 0 }), { total: 0 });

  const convertValue = (val, unit) =>
    unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);

  const tree = {};

  rows.forEach(row => {

    const {
      year,
      season,
      state_id,
      crop_code,
      variety_code,
      unit
    } = row;

    tree[year] ??= { year, totals: emptyTotals(), seasons: {} };

    tree[year].seasons[season] ??= {
      season,
      totals: emptyTotals(),
      states: {}
    };

    tree[year].seasons[season].states[state_id] ??= {
      state_id,
      state_name: row['user.agency_detail.agency_name'],
      totals: emptyTotals(),
      crops: {}
    };

    tree[year].seasons[season]
      .states[state_id]
      .crops[crop_code] ??= {
      crop_code,
      crop_name: row['m_crop.crop_name'],
      totals: emptyTotals(),
      varieties: {}
    };

    tree[year].seasons[season]
      .states[state_id]
      .crops[crop_code]
      .varieties[variety_code] ??= {
      variety_code,
      variety_name: row['m_crop_variety.variety_name'],
      totals: emptyTotals(),
      records: []
    };

    const variety =
      tree[year].seasons[season]
        .states[state_id]
        .crops[crop_code]
        .varieties[variety_code];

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
      const states = Object.values(season.states).map(state => {
        let stateRecords = 0;
        const crops = Object.values(state.crops).map(crop => {
          let cropRecords = 0;
          const varieties = Object.values(crop.varieties).map(v => {
            v.rowspan = v.records.length;
            cropRecords += v.records.length;
            FIELDS.forEach(f => (crop.totals[f] += v.totals[f]));
            return v;
          });
          crop.totalRecords = cropRecords;
          stateRecords += (cropRecords + 1);
          FIELDS.forEach(f => (state.totals[f] += crop.totals[f]));
          return { ...crop, varieties };
        });
        state.totalRecords = stateRecords;
        seasonRecords += (stateRecords + 1);
        FIELDS.forEach(f => (season.totals[f] += state.totals[f]));
        return { ...state, crops };
      });
      season.totalRecords = seasonRecords;
      yearRecords += (season.totalRecords + 1);
      FIELDS.forEach(f => (year.totals[f] += season.totals[f]));
      return { ...season, states };
    });
    year.totalRecords = yearRecords;
    FIELDS.forEach(f => (grandTotals[f] += year.totals[f]));
    grandRecords += year.totalRecords;
    return { ...year, seasons };
  });

  return {
    grandTotals,
    totalRecords: grandRecords,
    years
  };
}



module.exports = zsrmReportSeedDivisionController;