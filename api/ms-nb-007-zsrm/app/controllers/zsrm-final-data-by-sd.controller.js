require('dotenv').config()
const response = require('../_helpers/response')
const sequelize = require('sequelize');
const { Op, col, fn, } = require('sequelize');
const db = require("../models");
const status = require('../_helpers/status.conf')
const zsrmbstofsModel = db.ZsrmBsToFs; //
const zsrmfstocsModel = db.ZsrmFsToCs;
const zsrmcsqsdistModel = db.ZsrmCSQsDist;
const zsrmcsfsarea = db.zsrmcsfsarea;
const userModel = db.userModel




const zsrmFinalDataController = {

  getAllYear: async function (req, res) {
    try {

      const { model_name } = req.query;
      console.log(model_name, "000")




      const model = db[model_name];


      const data = await model.findAll({
        where: { is_active: true },
        attributes: ['year'],
        group: ['year'],
        order: [['year', 'DESC']]
      });

      return res.send({
        status: true,
        data
      });

    } catch (err) {
      console.error(err);
      return res.send({
        status: false,
        message: "Something went wrong"
      });
    }
  },
  getAllSeason: async function (req, res) {
    try {
      const { model_name, year } = req.query;
      const model = db[model_name];
      console.log(model, "model_name")
      const data = await model.findAll({
        where: {

          is_active: true,
          year: year
        },

      });
      console.log(data, "data")

      const allSeason = data.map(item => item.season);

      // Remove duplicates
      const uniqueSeason = [...new Set(allSeason)];
      const formattedYears = uniqueSeason.map(season => ({ season }));
      return res.send({
        status: true,
        data: formattedYears
      });

    } catch (error) {
      console.log(error, "error")
      return res.send({
        status: false,
        message: "Something went wrong"
      })
    }
  },

  getAllStateName: async function (req, res) {
    try {
      const { model_name, year, season } = req.query;
      const modelName = db[model_name];
      console.log(modelName, "model_name");

      const tableName = modelName.getTableName();

      const data = await modelName.findAll({
        where: {
          is_active: true,
          year: year,
          season: season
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
          `${tableName}.user_id`,     // ✅ FIX (no ambiguity)
          'user.id',                  // ✅ REQUIRED
          'user->agency_detail.id'    // ✅ REQUIRED
        ],
        order: [[sequelize.col(`${tableName}.user_id`), 'ASC']]
      });
      //     const data = await modelName.findAll({
      //       where: {

      //         is_active: true,
      //         year: year,
      //         season: season

      //       },
      //      attributes: [
      //  'user_id'
      // ], // one row per user
      //       include: [
      //         {
      //           model: db.userModel,
      //           attributes: ['id'],
      //           include: [
      //             {
      //               model: db.agencyDetailModel,
      //               attributes: ['agency_name', 'user_id', 'id'],
      //               required: true
      //             }
      //           ]
      //         }
      //       ],
      //       group: [ 'user_id' , // ✅ fix here,

      //         'user->agency_detail.id'
      //       ],
      //       order: [['user_id', 'ASC']]
      //     });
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

    } catch (error) {
      console.log(error, "error")
      return res.send({
        status: false,
        message: "Something went wrong"
      })
    }
  },



  // getAllFinalData: async function (req, res) {
  //   try {

  //     const userid = req.body.loginedUserid.id;
  //     console.log(userid, "userid...................")

  //     //  const  isUserExist=await userModel.findAll({
  //     //   attibutes:['id','user_type']
  //     //  });
  //     //  console.log(isUserExist)


  //     let userExist = await db.userModel.findOne({
  //       where: { id: userid, user_type: 'SD' },
  //       attributes: ['user_type', 'id']
  //     });
  //     console.log(userExist, "user.....................")
  //     if (!userExist) {
  //       return response(res, "User Not Found", 404, {});
  //     }

  //     // dynamic model


  //     const { model_name, year, season, state } = req.body;
  //     console.log(model_name, year, season, state, "state......................")
  //     const model = db[model_name]
  //     let data = await model.findAll(
  //       {
  //         where: {
  //           year: year, season: season, user_id: { [Op.in]: state }

  //         },
  //         include: [
  //           {
  //             model: db.cropModel,
  //             as: 'm_crop',
  //             attributes: ['crop_code', 'crop_name']
  //           },
  //           {
  //             model: db.varietyModel,
  //             as: 'm_crop_variety',
  //             attributes: ['variety_code', 'variety_name']
  //           },
  //           {
  //             model: db.userModel,
  //             attributes: ['id'],
  //             include: [
  //               {
  //                 model: db.agencyDetailModel,
  //                 attributes: ['agency_name', 'user_id', 'id'],
  //                 required: true
  //               }
  //             ]
  //           }
  //         ],
  //       }
  //     );

  //     if (data.length === 0) {
  //       return response(res, status.DATA_NOT_AVAILABLE, 203, data);
  //     }
  //     console.log(data)
  //     const result = data.map((item) => {
  //       console.log(item.user.agency_detail.agency_name, "whbwhuwfuhwfuhwufwuf")
  //       return {
  //         id: item.id,
  //         year: item.year,
  //         season: item.season,
  //         user_id: item.user_id,
  //         crop_code: item.crop_code,
  //         variety_code: item.variety_code,
  //         crop_name: item.m_crop.crop_name,
  //         variety_name: item.m_crop_variety.variety_name,
  //         state_name: item.user?.agency_detail.agency_name,

  //         unit: item.unit,
  //         req: parseFloat(item.req),
  //         ssc: parseFloat(item.ssc),
  //         doa: parseFloat(item.doa),
  //         sau: parseFloat(item.sau),
  //         nsc: parseFloat(item.nsc),
  //         total: parseFloat(item.total),
  //         shtorsur: parseFloat(item.shtorsur),
  //         pvt: parseFloat(item.pvt),
  //         others: parseFloat(item.others),
  //         remarks: item.remarks,
  //         is_finalised: item.is_finalised
  //       };

  //     });

  //     return response(res, status.DATA_AVAILABLE, 200, result);

  //   } catch (error) {
  //     console.log(error);
  //     return response(res, status.UNEXPECTED_ERROR, 501);
  //   }
  // },

  getAllFinalData: async function (req, res) {
    try {
      const userid = req.body.loginedUserid.id;

      let userExist = await db.userModel.findOne({
        where: { id: userid, user_type: 'SD' },
        attributes: ['user_type', 'id']
      });
      console.log(userExist, "user.....................")
      if (!userExist) {
        return response(res, "User Not Found", 404, {});
      }

      // dynamic model


      const { model_name, year, season, state } = req.body;
      const model = db[model_name];
      let data = await model.findAll(
        {
          where: {
            year: year, season: season, user_id: { [Op.in]: state }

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
        }
      );

      if (data.length === 0) {

        return response(res, status.DATA_NOT_AVAILABLE, 203, data);
      }

      // console.log(result)
      //       return res.send( {
      //         status:true,
      //         data:result
      //       })
      console.log(data, "1")
      const finalResponse = csDistributiontransformData(data, model_name);
      console.log(finalResponse, "final....................................")
      return res.json(finalResponse);

    } catch (err) {
      console.log(err);
      return res.send({
        status: false,
        message: 'Something went wrong'
      })
    }
  },

  freezeDataBySeedDivision: async function (req, res) {
    try {
        const userid = req.body.loginedUserid.id;

      let userExist = await db.userModel.findOne({
        where: { id: userid, user_type: 'SD' },
        attributes: ['user_type', 'id']
      });
      console.log(userExist, "user.....................")
      if (!userExist) {
        return response(res, "User Not Found", 203, {});
      }
  const { model_name, year, season, state } = req.body;
    console.log(model_name,year,state,season,"season..............................................")
      const model = db[model_name];
      const recordsExist = await model.findAll({
         where: { year: year, 
          season: season,
         user_id:  {[Op.in]: state},

           is_active: true,  } });
      if (recordsExist.length === 0) {
        return response(res, status.DATA_NOT_AVAILABLE, 203);
      }
      await model.update({
        is_finalised: true,
        finalisedAt: Date.now()
      },
        {
          where: {year: year, 
          season: season,
         user_id:  {[Op.in]: state}}
        },).then(() => response(res, status.DATA_UPDATED, 200, {}))
        .catch(() => response(res, status.DATA_NOT_UPDATED, 500));

    } catch (error) {
      console.log(error);
      return response(res, status.UNEXPECTED_ERROR, 501)
    }


  },
   unFreezeDataBySeedDivision: async function (req, res) {
    try {
        const userid = req.body.loginedUserid.id;

      let userExist = await db.userModel.findOne({
        where: { id: userid, user_type: 'SD' },
        attributes: ['user_type', 'id']
      });
      console.log(userExist, "user.....................")
      if (!userExist) {
        return response(res, "User Not Found", 203, {});
      }
  const { model_name, year, season, state } = req.body;

      const model = db[model_name];
      const recordsExist = await model.findAll({
         where: { year: year, 
          season: season,
         user_id:  {[Op.in]: state},

           is_active: true,  } });
      if (recordsExist.length === 0) {
        return response(res, status.DATA_NOT_AVAILABLE, 203);
      }
      await model.update({
        is_finalised: false,
        finalisedAt: Date.now()
      },
        {
          where: {year: year, 
          season: season,
         user_id:  {[Op.in]: state}}
        },).then(() => response(res, status.DATA_UPDATED, 200, {}))
        .catch(() => response(res, status.DATA_NOT_UPDATED, 500));

    } catch (error) {
      console.log(error);
      return response(res, status.UNEXPECTED_ERROR, 501)
    }


  }

}
function csDistributiontransformData(rows, model_name) {


  const convertValue = (val, unit) =>
    unit === 'kg' ? Number(val || 0) / 100 : Number(val || 0);

  const tree = {};
  if (!rows.length) {
    return {
      status: true,
      data: []
    }
  }
  rows.forEach(row => {

    const { year, season, state_id, crop_code, variety_code, unit } = row;

    // YEAR
    tree[year] ??= { year, is_finalised: row.is_finalised, seasons: {} };

    // SEASON
    tree[year].seasons[season] ??= {
      season,
      states: {}
    };

    // STATE
    tree[year].seasons[season].states[state_id] ??= {
      state_id,
      state_name: row['user.agency_detail.agency_name'] || row.state_name || '',
      crops: {}
    };

    // CROP
    tree[year].seasons[season]
      .states[state_id]
      .crops[crop_code] ??= {
      crop_code,
      crop_name: row['m_crop.crop_name'] || row.crop_name || '',
      varieties: {}
    };

    // VARIETY
    tree[year].seasons[season]
      .states[state_id]
      .crops[crop_code]
      .varieties[variety_code] ??= {
      variety_code,
      variety_name: row['m_crop_variety.variety_name'] || row.variety_name || '',
      records: []
    };

    const variety =
      tree[year].seasons[season]
        .states[state_id]
        .crops[crop_code]
        .varieties[variety_code];

    if (model_name === 'zsrmReqFs') {

      const recordObj = {
        id: row.id,
        year: row.year,
        season: row.season,
        state_name: row['user.agency_detail.agency_name'] || row.state_name,
        crop_name: row['m_crop.crop_name'] || row.crop_name,
        variety_name: row['m_crop_variety.variety_name'] || row.variety_name,
        req: convertValue(row.req, unit),
        ssc: convertValue(row.ssc, unit),
        doa: convertValue(row.doa, unit),
        sau: convertValue(row.sau, unit),
        nsc: convertValue(row.nsc, unit),
        pvt: convertValue(row.pvt, unit),
        others: convertValue(row.others, unit),
        total: convertValue(row.total, unit),
        shtorsur: convertValue(row.shtorsur, unit),
        unit: 'qt'
      };

      console.log("ZSRM DATA 👉", recordObj); // 👈 yaha check karo

      variety.records.push(recordObj);

    } else {

      const recordObj = {
        id: row.id,
        year: row.year,
        season: row.season,
        state_name: row['user.agency_detail.agency_name'] || row.state_name,
        crop_name: row['m_crop.crop_name'] || row.crop_name,
        variety_name: row['m_crop_variety.variety_name'] || row.variety_name,
        req: row.req,
        doaCs: row.doaCs,
        doaQs: row.doaQs,
        sscCs: row.sscCs,
        sscQs: row.sscQs,
        nscCs: row.nscCs,
        nscQs: row.nscQs,
        sauCs: row.sauCs,
        sauQs: row.sauQs,
        seedhubsQs: row.seedhubsQs,
        seedhubsCs: row.seedhubsCs,
        pvtCs: row.pvtCs,
        pvtQs: row.pvtQs,
        othersCs: row.othersCs,
        othersQs: row.othersQs,
        totalQs: row.qsavl,
        totalCs: row.csavl,
        shtorsurCsAndQs: row.shtorsur,
        totalCsAndQs: row.totalavl,
      };



      variety.records.push(recordObj);
      console.log("NORMAL DATA 👉", variety); // 👈 yaha check karo
    }

    // ✅ Convert object → array (IMPORTANT FIX)


  })

  const years = Object.values(tree).map(year => ({
    ...year,
    seasons: Object.values(year.seasons).map(season => ({
      ...season,
      states: Object.values(season.states).map(state => ({
        ...state,
        crops: Object.values(state.crops).map(crop => ({
          ...crop,
          varieties: Object.values(crop.varieties) // ✅ FIX
        }))
      }))
    }))
  }));

  // ✅ ROWSPAN CALCULATION
  years.forEach(year => {
    let yearCount = 0;

    year.seasons.forEach(season => {
      let seasonCount = 0;

      season.states.forEach(state => {
        let stateCount = 0;

        state.crops.forEach(crop => {
          let cropCount = 0;

          crop.varieties.forEach(variety => {
            const count = variety.records.length || 1;
            variety.rowSpan = count;
            cropCount += count;
          });

          crop.rowSpan = cropCount;
          stateCount += cropCount;
        });

        state.rowSpan = stateCount;
        seasonCount += stateCount;
      });

      season.rowSpan = seasonCount;
      yearCount += seasonCount;
    });

    year.rowSpan = yearCount;
  });

  return {
    years
  };

}
module.exports = zsrmFinalDataController;
