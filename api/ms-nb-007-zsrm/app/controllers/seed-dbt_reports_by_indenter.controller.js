
require('dotenv').config()
const response = require('../_helpers/response')
const sequelize = require('sequelize');
const { Op, col, fn } = require('sequelize');
const db = require("../models");


const seedDbtReportIndenterController = {
  /**
* @param {*} req 
* @param {*} res 
* @returns 
*/
  //============================seed dbt benfinicary========================================
  getSeedDBTAllStateName: async (req, res) => {
    try {
      const user_id = req.body.loginedUserid.id;

      const user = await db.userModel.findOne({
        where: { id: user_id, user_type: 'IN' },
        attributes: ['id', 'type'],
        include: [
          {
            model: db.agencyDetailModel,
            as: 'agency_detail',
            attributes: ['user_id', 'state_id']
          }
        ]
      });

      if (!user) {
        return res.send({
          status: false,
          data: []
        });
      }
      const state_id = user.agency_detail?.state_id;
      const userData = user.toJSON();


      if (userData.type === 'state') {
        const state = await db.stateModel.findOne({
          where: { state_code: state_id },
          attributes: ['id', 'state_code', 'state_name']
        });

        return res.send({
          status: true,
          data: state
        });
      }

      if (userData.type === 'central') {
        const state = await db.stateModel.findAll({

          attributes: ['id', 'state_code', 'state_name']
        });
        return res.send({
          status: true,
          data: state
        });
      }

    } catch (error) {
      console.log(error);
      return res.send({
        status: false,
        data: []
      });
    }
  },
  getSeedDBTAllDistrictData: async (req, res) => {
    try {

      const userId = req.body.loginedUserid.id;

      const user = await db.userModel.findOne({
        where: { id: userId, user_type: "IN" },

        attributes: ['id', 'user_type']

      });

      if (!user) {
        return res.send({
          status: false,
          data: []
        });

      }

      const { state_code } = req.body;
      const state = await db.districtModel.findAll({
        where: {
          state_code: { [Op.in]: state_code }
        },
        attributes: ['id', 'district_code', 'district_name']
      });


      return res.send({
        status: true,
        data: state
      });





    } catch (error) {
      console.log(error);
      return res.send({
        status: false,
        data: []
      });

    }

  },

  getSeedDBTAllBlockData: async function (req, res) {
    try {
      const userId = req.body.loginedUserid.id;

      const user = await db.userModel.findOne({
        where: { id: userId, user_type: "IN" },

        attributes: ['id', 'user_type']

      });

      if (!user) {
        return res.send({
          status: true,
          data: []
        });

      }

      const { district_code } = req.body;

      if (!district_code) {
        return res.status(400).json({
          status: false,
          message: "District code are mandatory"
        });
      }

      const state = await db.blockModel.findAll({
        where: {
          district_code: { [Op.in]: district_code }
        },
        attributes: ['id', 'block_code', 'block_name']
      });

      return res.json({
        status: true,
        data: state
      });

    } catch (err) {
      console.error(err);
      return res.status(500).json({
        status: false,
        message: "Something went wrong"
      });
    }
  },
  getSeedDBTAllSubDistrictData: async function (req, res) {
    try {
      const userId = req.body.loginedUserid.id;

      const user = await db.userModel.findOne({
        where: { id: userId, user_type: "IN" },
        attributes: ['id', 'user_type']

      });

      if (!user) {
        return res.send({
          status: true,
          data: []
        });

      }

      const { district_code } = req.body;

      if (!district_code) {
        return res.status(400).json({
          status: false,
          message: "district_code are mandatory"
        });
      }

      const state = await db.subDistrictModel.findAll({
        where: {
          district_code: { [Op.in]: district_code }
        },
        attributes: ['id', 'sub_district_code', 'sub_district_name']
      });

      return res.json({
        status: true,
        data: state
      });

    } catch (err) {
      console.error(err);
      return res.status(500).json({
        status: false,
        message: "Something went wrong"
      });
    }
  },

  getSeedDBTAllVillageData: async function (req, res) {
    try {
      const userId = req.body.loginedUserid.id;
      const user = await db.userModel.findOne({
        where: { id: userId, user_type: "IN" },
        attributes: ['id', 'user_type']
      });

      if (!user) {
        return res.send({
          status: true,
          data: []
        });

      }

      const { sub_district_code } = req.body;

      if (!sub_district_code) {
        return res.status(400).json({
          status: false,
          message: "sub_district_code are mandatory"
        });
      }

      const state = await db.villageModel.findAll({
        where: {
          sub_district_code: { [Op.in]: sub_district_code }
        },
        attributes: ['id', 'village_code', 'village_name']
      });

      return res.json({
        status: true,
        data: state
      });

    } catch (err) {
      console.error(err);
      return res.status(500).json({
        status: false,
        message: "Something went wrong"
      });
    }
  },

  getSeedDbtAllData: async function (req, res) {
    try {
      const userId = req.body.loginedUserid.id;

      const user = await db.userModel.findOne({
        where: { id: userId, user_type: "IN" },
        attributes: ["id", 'user_type']
      });

      if (!user) {
        return res.send({ status: true, data: [] });
      }

      const { state_code, district_code, village_code, sub_district_code, block_code } = req.body;
      const stateCodes = Array.isArray(state_code) ? state_code : [state_code];
      const districtCodes = Array.isArray(district_code) ? district_code : [district_code];
      const villageCodes = Array.isArray(village_code) ? village_code : [village_code];
      const subDistrictCodes = Array.isArray(sub_district_code) ? sub_district_code : [sub_district_code];
      const blockCodes = Array.isArray(block_code) ? block_code : [block_code];
      const cleanStateCodes = stateCodes.filter(v => v !== null && v !== undefined && v !== '');
      const cleanDistrictCodes = districtCodes.filter(v => v !== null && v !== undefined && v !== '');
      const cleanVillageCodes = villageCodes.filter(v => v !== null && v !== undefined && v !== '');
      const cleanSubDistrictCodes = subDistrictCodes.filter(v => v !== null && v !== undefined && v !== '');
      const cleanBlockCodes = blockCodes.filter(v => v !== null && v !== undefined && v !== '');

      if (!cleanStateCodes.length) {
        return res.status(400).json({ status: false, message: "State code is required" });
      }
      if (!cleanDistrictCodes.length) {
        return res.status(400).json({ status: false, message: "District code is required" });
      }

      const villageRequired = cleanSubDistrictCodes.length > 0 || cleanVillageCodes.length > 0;

      const rawData = await db.seedDBTBenfinicaryModel.findAll({
        attributes: ["id", "user_id", "name", "father_name", "gender", "contact_person_mobile"],
        include: [
          {
            model: db.blockModel,
            as: "m_block",
            required: true,
            where: cleanBlockCodes.length
              ? { block_code: { [Op.in]: cleanBlockCodes } }
              : undefined,
            attributes: ["block_code", "block_name"],
            include: [
              {
                model: db.districtModel,
                as: "m_district",
                required: true,
                attributes: ["district_code", "district_name"],
                where: { district_code: { [Op.in]: cleanDistrictCodes } },
                include: [
                  {
                    model: db.stateModel,
                    as: "m_state",
                    required: true,
                    attributes: ["state_code", "state_name"],
                    where: { state_code: { [Op.in]: cleanStateCodes }, is_state: 1 }
                  }
                ]
              }
            ]
          },
          {
            model: db.villageModel,
            as: "m_village",

            // ✅ THE FIX: required:true when any sub_district or village filter is active
            required: villageRequired,

            where: cleanVillageCodes.length
              ? { village_code: { [Op.in]: cleanVillageCodes } }
              : undefined,
            attributes: ["village_code", "village_name"],
            include: [
              {
                model: db.subDistrictModel,
                as: "m_sub_district",

                // ✅ Also required:true when sub_district filter is active
                required: cleanSubDistrictCodes.length > 0,

                attributes: ["sub_district_name", "sub_district_code"],
                where: cleanSubDistrictCodes.length
                  ? { is_active: true, sub_district_code: { [Op.in]: cleanSubDistrictCodes } }
                  : { is_active: true }
              }
            ]
          },
          {
            model: db.categoriesModel,
            attributes: ["id", "category_name"],
            where: { is_active: true }
          }
        ],
        raw: true
      });

      if (!rawData || rawData.length === 0) {
        return res.status(200).json({
          status: true,
          message: "No data found for selected State and District",
          data: []
        });
      }

      const result = rawData
        .filter(item => item["m_block.block_code"])
        .map(item => ({
          id: item.id,
          user_id: item.user_id,
          name: item.name,
          father_name: item.father_name,
          gender: item.gender,
          contact_person_mobile: item.contact_person_mobile,

          block_name: item["m_block.block_name"] || null,
          block_code: item["m_block.block_code"] || null,

          district_name: item["m_block.m_district.district_name"] || null,
          district_code: item["m_block.m_district.district_code"] || null,

          state_name: item["m_block.m_district.m_state.state_name"] || null,
          state_code: item["m_block.m_district.m_state.state_code"] || null,

          village_name: item["m_village.village_name"] || null,
          village_code: item["m_village.village_code"] || null,

          sub_district_name: item["m_village.m_sub_district.sub_district_name"] || null,
          sub_district_code: item["m_village.m_sub_district.sub_district_code"] || null,

          cast_id: item["m_category.id"] || null,
          cast: item["m_category.category_name"] || null
        }));

      return res.json({ status: true, data: result });

    } catch (err) {
      console.error(err);
      return res.status(500).json({ status: false, message: "Something went wrong" });
    }
  },

  //=========================Seed DBT=========================================================
  getAllYearSeedDBTByIndDetails: async (req, res) => {
    try {
      const user = await db.userModel.findOne({
        where: {
          id: req.body.loginedUserid.id,
          user_type: 'IN'
        },
        attributes: ['id', 'user_type']
      });

      if (!user) {
        return res.status(404).json({ status: false, message: "User Not Found" });
      }
      const details = await db.seedDBTDetailsModel.findAll({
        attributes: ['year'],
        where: {
          created_by: req.body.loginedUserid.id
        },
        include: [
          {
            model: db.zsrmMfinYearModel,
            required: true,
            attributes: ['id', 'year', 'fin_year'],

          }
        ],
        raw: true
      });

      if (details && details.length > 0) {
        const seen = new Set();
        const yearList = details
          .filter(item => {
            const key = item['year'];
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .map(item => ({
            year_id: item['m_fin_year.id'],
            year: item['m_fin_year.year'],
            fin_year: item['m_fin_year.fin_year']
          }));

        return res.json({ status: true, data: yearList });

      } else {
        return res.json({ status: false, data: [] });
      }

    } catch (error) {
      console.log(error);
      return res.status(500).json({ status: false, message: "Something went wrong" });
    }
  },
  getAllSeasonSeedDBTDetails: async (req, res) => {
    try {
      const user = await db.userModel.findOne({
        where: {
          id: req.body.loginedUserid.id,
          user_type: 'IN'
        },
        attributes: ['id', 'user_type']
      });

      if (!user) {
        return res.status(404).json({ status: false, message: "User Not Found" });
      }
      const details = await db.seedDBTDetailsModel.findAll({
        attributes: ['season_code'],
        where: {
          
          created_by: req.body.loginedUserid.id,
        },
        include: [
          {
            model: db.seasonModel,
            required: true,
            attributes: ['id', 'season_code', 'season']
          }
        ],
        raw: true
      });

      if (details && details.length > 0) {
        const seen = new Set();
        const yearList = details
          .filter(item => {
            const key = item['season_code'];
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .map(item => ({
            season_id: item['m_season.id'],
            season_name: item['m_season.season'],
            season_code: item['season_code']
          }));

        return res.json({
          status: true, data: yearList
        });

      } else {
        return res.json({ status: false, data: [] });
      }

    } catch (error) {
      console.log(error);
      return res.status(500).json({ status: false, message: "Something went wrong" });
    }
  },
  getAllCropGroupSeedDBTDetails: async (req, res) => {
    try {
      const user = await db.userModel.findOne({
        where: {
          id: req.body.loginedUserid.id,
          user_type: 'IN'
        },
        attributes: ['id', 'user_type']
      });

      if (!user) {
        return res.status(404).json({ status: false, message: "User Not Found" });
      }
      const details = await db.seedDBTDetailsModel.findAll({
        attributes: ['id', 'crop_code'],
        where: {
          created_by: req.body.loginedUserid.id,
        },
        include: [
          {
            model: db.cropModel,
            required: true,
            attributes: ['id', 'crop_code', 'group_code'],
            include: [{
              model: db.cropGroupModel,
              required: true,
              attributes: ['id', 'group_code', 'group_name'],



            }]
          }
        ],
        raw: true
      });

      if (details && details.length > 0) {
        const seen = new Set();
        const yearList = details
          .filter(item => {
            const key = item['m_crop.m_crop_group.group_code'];
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .map(item => ({
            group_id: item['m_crop.m_crop_group.id'],
            group_name: item['m_crop.m_crop_group.group_name'],
            group_code: item['m_crop.group_code'],

          }));

        return res.json({
          status: true, data: yearList
        });

      } else {
        return res.json({ status: false, data: [] });
      }

    } catch (error) {
      console.log(error);
      return res.status(500).json({ status: false, message: "Something went wrong" });
    }
  },
  getAllCropSeedDBTDetails: async function (req, res) {
    try {
      const userId = req.body.loginedUserid.id;

      const user = await db.userModel.findOne({
        where: { id: userId, user_type: "IN" },

        attributes: ['id', 'user_type']

      });

      if (!user) {
        return res.send({
          status: true,
          data: []
        });

      }

      const { group_code } = req.body;


      const details = await db.seedDBTDetailsModel.findAll({
        attributes: ['id', 'crop_code'],

        where: {
          created_by: req.body.loginedUserid.id,
        },
        include: [
          {
            model: db.cropModel,
            required: true,
            attributes: ['id', 'crop_code', 'crop_name', 'group_code'],
            where: {
              group_code: { [Op.in]: group_code }
            },
          }
        ],
        raw: true
      });
      if (details && details.length > 0) {
        const seen = new Set();
        const yearList = details
          .filter(item => {
            const key = item['m_crop.crop_code'];
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .map(item => ({
            crop_id: item['m_crop.id'],
            crop_name: item['m_crop.crop_name'],
            crop_code: item['m_crop.crop_code'],

          }));

        return res.json({
          status: true, data: yearList
        });

      } else {
        return res.json({ status: false, data: [] });
      }



    } catch (err) {
      console.error(err);
      return res.status(500).json({
        status: false,
        message: "Something went wrong"
      });
    }
  },
  getAllVarietySeedDBTDetails: async function (req, res) {
    try {
      const userId = req.body.loginedUserid.id;
      const user = await db.userModel.findOne({
        where: { id: userId, user_type: "IN" },

        attributes: ['id', 'user_type']

      });

      if (!user) {
        return res.send({
          status: true,
          data: []
        });

      }

      const { crop_code } = req.body;

      const details = await db.seedDBTDetailsModel.findAll({
        where: {
          created_by: req.body.loginedUserid.id,
        },
        attributes: ['id', 'crop_code'],
        include: [
          {
            model: db.varietyModel,
            required: true,
            attributes: ['id', 'variety_code', 'variety_name', 'crop_code'],
            where: {
              crop_code: { [Op.in]: crop_code }
            },
          }
        ],
        raw: true
      });
      if (details && details.length > 0) {
        const yearList = details.map(item => ({
          vareity_id: item['m_crop_variety.id'],
          variety_name: item['m_crop_variety.variety_name'],
          variety_code: item['m_crop_variety.variety_code'],

        }));

        return res.json({
          status: true, data: yearList
        });

      } else {
        return res.json({ status: false, data: [] });
      }



    } catch (err) {
      console.error(err);
      return res.status(500).json({
        status: false,
        message: "Something went wrong"
      });
    }
  },

   getAllDetailsData: async function (req, res) {
      try {
        const userId = req.body.loginedUserid.id;
        const user = await db.userModel.findOne({
          where: { id: userId, user_type: "IN" },
          attributes: ["id", "user_type"]
        });
  
        if (!user) {
          return res.send({ status: true, data: [] });
        }
  
        const { season_code, year, crop_code, variety_code, group_code } = req.body;
        const seasonCodes = Array.isArray(season_code) ? season_code : [season_code];
        const yearCodes = Array.isArray(year) ? year : [year];
        const cropCodes = Array.isArray(crop_code) ? crop_code : [crop_code];
        const cropGrpCodes = Array.isArray(group_code) ? group_code : [group_code];
        const varietyCodes = Array.isArray(variety_code) ? variety_code : [variety_code];
        if (!season_code || !year) {
          return res.status(400).json({
            status: false,
            message: "year and season are mandatory"
          });
        }
        const cleanYearCodes = yearCodes.filter(v => v !== null && v !== undefined && v !== '');
        const cleanSeasonCodes = seasonCodes.filter(v => v !== null && v !== undefined && v !== '');
        const cleanVarietyCodes = varietyCodes.filter(v => v !== null && v !== undefined && v !== '');
        const cleanCropGrpCodes = cropGrpCodes.filter(v => v !== null && v !== undefined && v !== '');
        const cleanCropCodes = cropCodes.filter(v => v !== null && v !== undefined && v !== '');
  
        const rawData = await db.seedDBTDetailsModel.findAll({
          where: {
            year: { [Op.in]: cleanYearCodes },
            season_code: { [Op.in]: cleanSeasonCodes },
            // ✅ Fix 1: was wrongly using cleanSeasonCodes instead of cleanCropCodes
            ...(cleanCropCodes.length > 0 && {
              crop_code: { [Op.in]: cleanCropCodes }
            }),
            ...(cleanVarietyCodes.length > 0 && {
              variety_code: { [Op.in]: cleanVarietyCodes }
            }),
            created_by:req.body.loginedUserid.id
          },
  
          include: [
            {
              model: db.cropModel,
              as: 'm_crop',
              required: true,
              attributes: ["crop_code", "crop_name", "group_code"],
              include: [
                {
                  model: db.cropGroupModel,
                  as: 'm_crop_group',
                  required: cleanCropGrpCodes.length > 0,
                  attributes: ["group_code", "group_name"],
                  // ✅ Fix 3: filter should use cropGrpCodes not cleanCropCodes
                  where: cleanCropGrpCodes.length > 0
                    ? { group_code: { [Op.in]: cropGrpCodes } }
                    : undefined,
                }
              ]
            },
            {
              model: db.varietyModel,
  
              required: true,
              attributes: ["variety_code", "variety_name"],
  
            },
            {
              model: db.zsrmMfinYearModel,
              as: 'm_fin_year',
              required: true,
              attributes: ['id', 'year', 'fin_year']
            },
            {
              model: db.seasonModel,
              required: true,
              attributes: ['id', 'season_code', 'season']
            },
  
          ],
          raw: true,
        });
  
        const formattedData = rawData.map(item => ({
          id: item.id,
          year: item["m_fin_year.fin_year"],
          season: item["m_season.season"],
          crop_code: item.crop_code,
          crop_name: item['m_crop.crop_name'],
          group_code: item['m_crop.group_code'],
          group_name: item['m_crop.m_crop_group.group_name'],
          variety_code: item.variety_code,
          variety_name: item['m_crop_variety.variety_name'],
          asst_quantity: item.asst_quantity,
          quantity_seed_distributed: item.quantity_seed_distributed,
          state_contribution: item.state_contribution,
          total_state_contribution: item.total_state_contribution,
          total_asst_quantity: item.total_asst_quantity,
          seed_distribution: item.seed_distribution,
          mode_subsidy: item.mode_subsidy,
          transaction_mode: item.transaction_mode,
          mode: item.mode,
  
        }));
  
  
        const finalResponse = fstransformData(formattedData);
  
        return res.json({ status: true, data: finalResponse });
  
      } catch (err) {
        console.error(err);
        return res.status(500).json({ status: false, message: "Something went wrong" });
      }
    },
    
}
 function fstransformData(rows) {
  const FIELDS = [
    'asst_quantity', 'quantity_seed_distributed', 'state_contribution',
    'total_state_contribution', 'total_asst_quantity'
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
    const {
      year, season,
      group_code, group_name,
      crop_code, crop_name,
      variety_code, variety_name,
      unit
    } = row;

    tree[year] ??= { year, totals: emptyTotals(), seasons: {} };

    tree[year].seasons[season] ??= {
      season,
      totals: emptyTotals(),
      groups: {}
    };

    tree[year].seasons[season].groups[group_code] ??= {
      group_code,
      group_name,
      totals: emptyTotals(),
      crops: {}
    };

    const groupObj = tree[year].seasons[season].groups[group_code];

    groupObj.crops[crop_code] ??= {
      crop_code,
      crop_name,
      totals: emptyTotals(),
      varieties: {}
    };

    const cropObj = groupObj.crops[crop_code];

    cropObj.varieties[variety_code] ??= {
      variety_code,
      variety_name,
      totals: emptyTotals(),
      records: []
    };

    const variety = cropObj.varieties[variety_code];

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

  const years = Object.values(tree).map(yearObj => {
    FIELDS.forEach(f => yearObj.totals[f] = 0);
    let yearRows = 0; // total <tr> rows this year block spans

    const seasons = Object.values(yearObj.seasons).map(seasonObj => {
      FIELDS.forEach(f => seasonObj.totals[f] = 0);
      let seasonRows = 0; // total <tr> rows this season block spans

      const groups = Object.values(seasonObj.groups).map(groupObj => {
        FIELDS.forEach(f => groupObj.totals[f] = 0);
        let groupRows = 0; // total <tr> rows this group block spans

        const crops = Object.values(groupObj.crops).map(cropObj => {
          FIELDS.forEach(f => cropObj.totals[f] = 0);
          let cropRows = 0; // total <tr> rows this crop block spans

          const varieties = Object.values(cropObj.varieties).map(v => {
            v.rowspan = v.records.length; // variety cell spans only its data rows
            cropRows += v.records.length;
            FIELDS.forEach(f => cropObj.totals[f] += v.totals[f]);
            return v;
          });

          // ✅ crop cell rowspan = data rows only (NOT including crop total row,
          //    because the crop total row has no crop-name cell)
          cropObj.totalRecords = cropRows;

          FIELDS.forEach(f => groupObj.totals[f] += cropObj.totals[f]);

          // group accumulates: data rows + 1 crop-total row per crop
          groupRows += cropRows + 1;

          return { ...cropObj, varieties };
        });

        // ✅ group cell rowspan = data rows + crop-total rows
        //    (NOT including group total row itself)
        groupObj.totalRecords = groupRows;

        FIELDS.forEach(f => seasonObj.totals[f] += groupObj.totals[f]);

        // season accumulates: group rows + 1 group-total row per group
        seasonRows += groupRows + 1;

        return { ...groupObj, crops };
      });

      // ✅ season cell rowspan = data rows + crop-total rows + group-total rows
      //    (NOT including season total row itself)
      seasonObj.totalRecords = seasonRows;

      FIELDS.forEach(f => yearObj.totals[f] += seasonObj.totals[f]);

      // year accumulates: season rows + 1 season-total row per season
      yearRows += seasonRows + 1;

      return { ...seasonObj, groups };
    });

    // ✅ year cell rowspan = data rows + crop-total + group-total + season-total rows
    //    (NOT including year total row itself)
    yearObj.totalRecords = yearRows;

    FIELDS.forEach(f => grandTotals[f] += yearObj.totals[f]);

    // grand total accumulates: year rows + 1 year-total row per year
    grandRecords += yearRows + 1;

    return { ...yearObj, seasons };
  });

  return {
    grandTotals,
    totalRecords: grandRecords, // includes all year-total rows; grand total row is separate
    years
  };
}
module.exports = seedDbtReportIndenterController;