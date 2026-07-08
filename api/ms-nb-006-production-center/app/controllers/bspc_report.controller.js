const db = require("../models");
const sequelize = require('sequelize');
const Op = sequelize.Op;
require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const attributes = require("validatorjs/src/attributes");
const { at } = require("lodash");

class BspcProductionReportController{

    async getBspcReportYear(req, res) {
        try {
            const userId = req.body.loginedUserid.id;
            const [bspcPerformaData, directData] = await Promise.all([
                db.bspPerformaBspOne.findAll({
                    where: { is_active: 1 },
                    include: [
                    {
                        model: db.bspProformaOneBspc,
                        required: true,
                        where: { bspc_id: userId },
                        attributes: []
                    }
                ],
                    attributes: ['year'],
                    group: ['year'],
                    raw: true
                }),

                db.directIndent.findAll({
                    include: [
                        {
                            model: db.indentOfBrseedDirectLineModel,
                            required: true,
                            attributes: []
                        },
                    ],
                    where: { user_id: userId },
                    attributes: ['year'],
                    group: ['year'],
                    raw: true
                })
            ]);

            const uniqueYears = [
                ...new Set([
                    ...bspcPerformaData.map(item => Number(item.year)),
                    ...directData.map(item => Number(item.year))
                ])
            ];
            uniqueYears.sort((a, b) => b - a);
            const data = uniqueYears.map(year => ({
                year,
                year_name: `${year}-${year + 1}`
            }));

           return response(res, status.DATA_AVAILABLE, 200, data)

        } catch (err) {
            console.log(err);
           return response(res, status.DATA_AVAILABLE, 500, err)

        }
    }

    async getBspcReportSeason(req, res) {
        try {
            const userId = req.body.loginedUserid.id;
            const { year } = req.query;
            const [bspcPerformaData, directData] = await Promise.all([
                db.bspPerformaBspOne.findAll({
                    where: { 
                        is_active: 1,
                        ...(year && { year })
                    },
                    include: [
                        {
                            model: db.bspProformaOneBspc,
                            required: true,
                            where: { bspc_id: userId },
                            attributes: []
                        },
                        {
                            model: db.seasonModel,
                            required: true,
                            attributes: []
                        }
                    ],
                    attributes: [
                        [sequelize.col('m_season.season'), 'season_name'],
                        [sequelize.col('m_season.season_code'), 'season_code']
                    ],
                    raw: true
                }),

                db.directIndentModel.findAll({
                    where: {
                        ...(year && { year }),
                       user_id: userId ,
                    },
                    include: [
                        {
                            model: db.indentOfBrseedDirectLineModel,
                            required: true,
                            attributes: []
                        },
                        {
                            model: db.seasonModel,
                            required: true,
                            attributes: []
                        }
                    ],
                    attributes: [
                        [sequelize.col('m_season.season'), 'season_name'],
                        [sequelize.col('m_season.season_code'), 'season_code']
                    ],
                    raw: true
                })
            ]);

            const uniqueSeasonsMap = new Map();

            [...bspcPerformaData, ...directData].forEach(item => {
                uniqueSeasonsMap.set(item.season_code, item);
            });
            const uniqueSeasons = Array.from(uniqueSeasonsMap.values());
            uniqueSeasons.sort((a, b) =>
                a.season_name.localeCompare(b.season_name)
            );
            return response(res, status.DATA_AVAILABLE, 200,uniqueSeasons);
        } catch (err) {
            console.log(err);
            return response(res, status.DATA_AVAILABLE, 500, err);
        }
    }

    async getBspcReportCrop(req, res) {
        try {
              const userId = req.body.loginedUserid.id;
            const { year, season } = req.query;

            const [bspcPerformaData, directData] = await Promise.all([
                db.bspPerformaBspOne.findAll({
                    where: { 
                        is_active: 1,
                        ...(year && { year }),
                        ...(season && { season }),
                        //  user_id: userId
                    },
                    include: [
                        {
                            model: db.bspProformaOneBspc,
                            required: true,
                            where: { bspc_id: userId },
                            attributes: []
                        },
                        {
                            model: db.cropModel,
                            required: true,
                            attributes: []
                        }
                    ],
                    attributes: [
                        [sequelize.col('m_crop.crop_name'), 'crop_name'],
                        [sequelize.col('m_crop.crop_code'), 'crop_code']
                    ],
                    raw: true
                }),

                db.directIndentModel.findAll({
                    where: {
                        ...(year && { year }),
                        ...(season && { season }),
                        user_id: userId
                    },
                    include: [
                        {
                            model: db.indentOfBrseedDirectLineModel,
                            required: true,
                            attributes: []
                        },
                        {
                            model: db.cropModel,
                            required: true,
                            attributes: []
                        }
                    ],
                    attributes: [
                        [sequelize.col('m_crop.crop_name'), 'crop_name'],
                        [sequelize.col('m_crop.crop_code'), 'crop_code']
                    ],
                    raw: true
                })
            ]);

            const cropMap = new Map();
            [...bspcPerformaData, ...directData].forEach(item => {
                cropMap.set(item.crop_code, item);
            });
            const uniqueCrops = Array.from(cropMap.values());
            uniqueCrops.sort((a, b) =>
                a.crop_name.localeCompare(b.crop_name)
            );

            return response(res, status.DATA_AVAILABLE, 200,uniqueCrops);


        } catch (err) {
            console.log(err);
            return response(res, status.DATA_AVAILABLE, 500,err);
        }
    }

    async getBspcReportList(req, res) {
        try {
            const { year, season, crop_code } = req.body;
            if(!year || !season || !crop_code){
                return response(res, status.DATA_AVAILABLE, 200,[]);
            }
            const userId = req.body.loginedUserid.id;


            // ===================== 1. National Target =====================
            const bspcPerForma = await db.bspPerformaBspOne.findAll({
                attributes: [
                    'variety_code',
                    'variety_line_code',
                    [sequelize.fn('SUM', sequelize.col('bsp_proforma_1_bspc.target_qunatity')), 'target_quantity'],
                ],
                include: [{
                    model: db.bspProformaOneBspc,
                    required: true,
                    where: { bspc_id: userId },
                    attributes: []
                }],
                group: ['variety_code', 'variety_line_code'],
                where: { year, season, crop_code },
                raw: true
            });

            // ===================== 2. Direct Indent =====================
            const directIndent = await db.directIndentModel.findAll({
                attributes: [
                    'variety_code',
                    [sequelize.col('indent_of_brseed_direct_lines.variety_code_line'), 'variety_line_code'],
                    [sequelize.fn('SUM', sequelize.col('indent_of_brseed_direct_lines.quantity')), 'quantity']
                ],
                include: [{
                    model: db.indentOfBrseedDirectLineModel,
                    required: true,
                    attributes: []
                }],
                group: ['variety_code', 'indent_of_brseed_direct_lines.variety_code_line'],
                where: { year, season, crop_code, user_id: userId },
                raw: true
            });

            // ===================== 3. Carry Over =====================
            const carryOver = await db.carryOverSeedModel.findAll({
                attributes: [
                    'variety_code',
                    'variety_line_code',
                    [sequelize.fn('SUM', sequelize.col('total_qty')), 'carry_over_qty']
                ],
                group: ['variety_code', 'variety_line_code'],
                where: { year, season, crop_code, user_id: userId },
                raw: true
            });

            // ===================== 4. Parent Line =====================
            const parentialLine = await db.mVarietyLinesModel.findAll({
                attributes: ['line_variety_code', 'line_variety_name'],
                raw: true
            });

            // ===================== 5. Fresh Production =====================
            const breederSeedProduction = await db.seedProcessingRegister.findAll({
                attributes: [
                    'variety_code',
                    'variety_code_line',
                    [sequelize.fn('SUM', sequelize.col('total_processed_qty')), 'total_processed_qty']
                ],
                group: ['variety_code', 'variety_code_line'],
                where: { year:year, season:season,crop_code: crop_code, bspc_id: userId,is_bsp_4_submitted:1 },
                raw: true
            });


            // ===================== 6. Lifting =====================
            const liftingDetail = await db.liftingSeedDetailsModel.findAll({
                attributes: ['variety_code', 'variety_line_code', 'no_of_bag', 'bag_weight'],
                include:[
                    { 
                        model: db.liftingTagNumberModel, 
                        attributes: ['litting_seed_details_id','tag_size','no_of_bags'],
                         required: true
                    },
                ],
                where: {
                     year, season, crop_code
                    ,user_id: userId
                 },
                raw: true
            });
                
            // ===================== 7. Variety Master =====================
            const varietyData = await db.varietyModel.findAll({
                attributes: ['variety_code', 'variety_name'],
                raw: true,
            });

            const mapByLine = (data, key, value) => {
                const map = {};
                data.forEach(item => {
                    const k = item[key];
                    map[k] = (map[k] || 0) + Number(item[value] || 0);
                });
                return map;
            };


            const targetMap = mapByLine(bspcPerForma, 'variety_line_code', 'target_quantity');
            const indentMap = mapByLine(directIndent, 'variety_line_code', 'quantity');
            const carryMap = mapByLine(carryOver, 'variety_line_code', 'carry_over_qty');
            const productionMap = mapByLine(breederSeedProduction, 'variety_code_line', 'total_processed_qty');

            const targetVarietyMap = mapByLine(bspcPerForma, 'variety_code', 'target_quantity');
            const indentVarietyMap = mapByLine(directIndent, 'variety_code', 'quantity');
            const carryVarietyMap = mapByLine(carryOver, 'variety_code', 'carry_over_qty');
            const productionVarietyMap = mapByLine(breederSeedProduction, 'variety_code', 'total_processed_qty');

            // ===================== Lifting Map =====================
            const liftingMap = {};
            const liftingVarietyMap={};
            liftingDetail.forEach(item => {
                const qty =(crop_code.includes('A'))? ((item['lifting_tag_number.no_of_bags']|| 0) * (item['lifting_tag_number.tag_size'] || 0)) / 100: ((item['lifting_tag_number.no_of_bags'] || 0) * (item['lifting_tag_number.tag_size']  || 0));
                const key = item.variety_line_code;
                liftingMap[key] = (liftingMap[key] || 0) + qty;
                liftingVarietyMap[item.variety_code]=(liftingVarietyMap[item.variety_code] || 0)+qty;

            });

            // ===================== Parent Line Map =====================
            const parentMap = {};
            parentialLine.forEach(item => {
                parentMap[item.line_variety_code] = item.line_variety_name;
            });

            // ===================== Variety Name Map =====================
            const varietyNameMap = {};
            varietyData.forEach(v => {
                varietyNameMap[v.variety_code] = v.variety_name;
            });

            
            const getCodes = (data, key) => data.map(i => i[key]);
            const allLineCodes = new Set([
                ...getCodes(bspcPerForma, 'variety_line_code'),
                ...getCodes(directIndent, 'variety_line_code')
            ]);

            
            const allVarietyCodes = new Set([
                ...bspcPerForma.map(i => i.variety_code),
                ...directIndent.map(i => i.variety_code),
                // ...carryOver.map(i => i.variety_code),
                // ...breederSeedProduction.map(i => i.variety_code),
                // ...liftingDetail.map(i => i.variety_code)
            ]);


            const varietyGrouped = {};
            Array.from(allLineCodes).forEach(line_code => {
                if (!line_code) return; 
                const varietyObj =
                    bspcPerForma.find(i => i.variety_line_code === line_code) ||
                    directIndent.find(i => i.variety_line_code === line_code) ||
                    carryOver.find(i => i.variety_line_code === line_code) ||
                    breederSeedProduction.find(i => i.variety_code_line === line_code) ||
                    liftingDetail.find(i => i.variety_line_code === line_code);
                if (!varietyObj) return;
                const variety_code = varietyObj.variety_code;
                const national_target = targetMap[line_code] || 0;
                const direct_indent = indentMap[line_code] || 0;
                const carry_over = carryMap[line_code] || 0;
                const fresh_production = productionMap[line_code] || 0;
                const lifting = liftingMap[line_code] || 0;
                const total_indent = national_target + direct_indent;
                const total_production = carry_over + fresh_production;
                const surplus_difict = total_production - total_indent;
                const lifting_percentage = total_production
                    ? (lifting / total_production) * 100
                    : 0;

                const lineData = {
                    line_code,
                    parental_line: parentMap[line_code] || '',
                    national_target,
                    direct_indent,
                    total_indent,
                    carry_over,
                    fresh_production,
                    total_production,
                    surplus_difict,
                    lifting,
                    lifting_percentage: Number(lifting_percentage.toFixed(2))
                };
                if (!varietyGrouped[variety_code]) {
                    varietyGrouped[variety_code] = {
                        variety_code,
                        variety_name: varietyNameMap[variety_code] || '',
                        lines: []
                    };
                }

                varietyGrouped[variety_code].lines.push(lineData);
            });

            Array.from(allVarietyCodes).forEach(variety_code => {
                if (varietyGrouped[variety_code]) return;
                const national_target = targetVarietyMap[variety_code] || 0;
                const direct_indent = indentVarietyMap[variety_code] || 0;
                const carry_over = carryVarietyMap[variety_code] || 0;
                const fresh_production = productionVarietyMap[variety_code] || 0;
                const lifting = liftingVarietyMap[variety_code] || 0;

                const total_indent = national_target + direct_indent;
                const total_production = carry_over + fresh_production;
                const surplus_difict = total_production - total_indent;

                const lifting_percentage = total_production
                    ? (lifting / total_production) * 100
                    : 0;

                    
                varietyGrouped[variety_code] = {
                    variety_code,
                    variety_name: varietyNameMap[variety_code] || '',
                    lines: [
                        {
                            line_code: null, // no line
                            parental_line: '',

                            national_target,
                            direct_indent,
                            total_indent,

                            carry_over,
                            fresh_production,
                            total_production,

                            surplus_difict,

                            lifting,
                            lifting_percentage: Number(lifting_percentage.toFixed(2))
                        }
                    ]
                };
            });

            // ===================== FINAL RESPONSE =====================
            const finalData = Object.values(varietyGrouped);

            return response(res, status.DATA_AVAILABLE, 200, finalData);
        } catch (err) {
            console.log(err);
            return response(res, status.DATA_AVAILABLE, 500, err);
        }
    }

    async getUnindentedFilterData1(req, res) {

        try {

            if(!req.body.filter_name){

                return response(res, status.FILTER_NAME_MISSING, 200,[]);
            }

            let { filter_name, season, year_of_indent, crop_type } = req.body;

            if (filter_name === 'year_of_indent') {

                let filter_data = [
                    {
                        'filter_key' : '2023',
                        'filter_value' : '2023-24'
                    },
                    {
                        'filter_key' : '2024',
                        'filter_value' : '2024-25'
                    },
                    {
                        'filter_key' : '2025',
                        'filter_value' : '2025-26'
                    },
                    {
                        'filter_key' : '2026',
                        'filter_value' : '2026-27'
                    },
                    {
                        'filter_key' : '2027',
                        'filter_value' : '2027-28'
                    },
                    {
                        'filter_key' : '2028',
                        'filter_value' : '2028-29'
                    }
                ];
                // DESC SORT
                filter_data.sort((a, b) => Number(b.filter_key) - Number(a.filter_key));
                return response(res, status.DATA_AVAILABLE, 200, filter_data);
            } else if (filter_name === 'season') {

                let filter_data = [
                    {
                        'filter_key' : 'Kharif',
                        'filter_value' : 'K'
                    },
                    {
                        'filter_key' : 'Rabi',
                        'filter_value' : 'R'
                    }
                ];

                return response(res, status.DATA_AVAILABLE, 200, filter_data);
            } else if (filter_name === 'crop_type') {

                let filter_data = [
                    {
                        'filter_key' : 'ALL',
                        'filter_value' : 'all'
                    },
                    {
                        'filter_key' : 'Agriculture',
                        'filter_value' : 'agriculture'
                    },
                    {
                        'filter_key' : 'Horticulture',
                        'filter_value' : 'horticulture'
                    }
                ];

                return response(res, status.DATA_AVAILABLE, 200, filter_data);
            } else if (filter_name === 'crop_group') {
                let indentWhere = {
                   year: year_of_indent,
                   season
                };

                // 🔥 APPLY ONLY IF NOT ALL
                if (crop_type !== 'all') {
                    indentWhere.crop_type = crop_type;
                }
                const indentGroups = await db.indentOfBreederseedModel.findAll({
                    // where: {
                    //     year: year_of_indent,
                    //     season,
                    //     crop_type
                    // },
                    where: indentWhere,
                    attributes: ['group_code'],
                    group: ['group_code'],
                    raw: true
                });

                const excludedGroups = indentGroups.map(item => item['group_code']);

                // Dynamic condition for crop type
                let cropTypeCondition = {};

                if (crop_type === 'agriculture') {
                    cropTypeCondition.group_code = {
                        [Op.like]: 'A%'
                    };
                } else if (crop_type === 'horticulture') {
                    cropTypeCondition.group_code = {
                        [Op.like]: 'H%'
                    };
                } 
                

                // Get crop groups excluding already indented groups
                // and avoid duplicate crop groups as well
                const cropGroups = await db.cropGroupModel.findAll({
                    where: {
                        ...cropTypeCondition,
                        group_code: {
                            ...(cropTypeCondition.group_code || {}),
                            [Op.notIn]: excludedGroups
                        }
                    },
                    attributes: [
                        ['group_code', 'filter_key'],
                        ['group_name', 'filter_value']
                    ],
                    group: ['group_code', 'group_name'],
                    order: [['group_name', 'ASC']],
                    raw: true
                });

                return response(res, status.DATA_AVAILABLE, 200, cropGroups);
            }

            return response(res, status.INVALID_FILTER_NAME, 400, {});

        } catch (err) {
            console.log(err);
            return response(res, status.DATA_AVAILABLE, 500, err);
        }
    }
    async getUnindentedFilterData(req, res) {

        try {

            if(!req.body.filter_name){

                return response(res, status.FILTER_NAME_MISSING, 200,[]);
            }

            let { filter_name, season, year_of_indent, crop_type } = req.body;

            if (filter_name === 'year_of_indent') {

                let filter_data = [
                    {
                        'filter_key' : '2023',
                        'filter_value' : '2023-24'
                    },
                    {
                        'filter_key' : '2024',
                        'filter_value' : '2024-25'
                    },
                    {
                        'filter_key' : '2025',
                        'filter_value' : '2025-26'
                    },
                    {
                        'filter_key' : '2026',
                        'filter_value' : '2026-27'
                    },
                    {
                        'filter_key' : '2027',
                        'filter_value' : '2027-28'
                    },
                    {
                        'filter_key' : '2028',
                        'filter_value' : '2028-29'
                    }
                ];
                // DESC SORT
                filter_data.sort((a, b) => Number(b.filter_key) - Number(a.filter_key));
                return response(res, status.DATA_AVAILABLE, 200, filter_data);
            } else if (filter_name === 'season') {

                let filter_data = [
                    {
                        'filter_key' : 'Kharif',
                        'filter_value' : 'K'
                    },
                    {
                        'filter_key' : 'Rabi',
                        'filter_value' : 'R'
                    }
                ];

                return response(res, status.DATA_AVAILABLE, 200, filter_data);
            } else if (filter_name === 'crop_type') {
                
                let filter_data = [
                    {
                        'filter_key' : 'ALL',
                        'filter_value' : 'all'
                    },
                    {
                        'filter_key' : 'Agriculture',
                        'filter_value' : 'agriculture'
                    },
                    {
                        'filter_key' : 'Horticulture',
                        'filter_value' : 'horticulture'
                    }
                ];
                 const group_code1 = req.body.loginedUserid?.crop_group_code;

                if (group_code1?.startsWith('A')) {
                   filter_data = filter_data.filter(
                    item => item.filter_value === 'agriculture'
                    );
                } else if (group_code1?.startsWith('H')) {
                   filter_data = filter_data.filter(
                    item => item.filter_value === 'horticulture'
                   );
                 }
                return response(res, status.DATA_AVAILABLE, 200, filter_data);
            } else if (filter_name === 'crop_group') {
                let indentWhere = {
                   year: year_of_indent,
                   season
                };
                
                //   APPLY ONLY IF NOT ALL
                if (crop_type !== 'all') {
                    indentWhere.crop_type = crop_type;
                }
                                 
                const indentData = await db.indentOfBreederseedModel.findAll({
                  where: indentWhere,
                  attributes: ['group_code', 'variety_code'],
                  raw: true
                });
                // console.log("indentData",indentData);
                // ================= STEP 2: CREATE SET =================
                const indentSet = new Set(
                  indentData.map(i => `${i.group_code}_${i.variety_code}`)
                );

                const groupCodes = [...new Set(indentData.map(i => i.group_code))];
                //  console.log("groupCodes",groupCodes);
                // ================= STEP 3: GET VARIETIES =================
                const varieties = await db.varietyModel.findAll({
                where: groupCodes.length ? sequelize.where(sequelize.fn('SUBSTRING', sequelize.col('crop_code'), 1, 3),
                     { [Op.in]: groupCodes }) : {},

                attributes: [ 'crop_code', 'variety_code',
                  [ sequelize.fn('SUBSTRING', sequelize.col('crop_code'), 1, 3), 'group_code' ]
                ],
                raw: true
                });

                // ================= STEP 4: REMOVE INDENTED =================
                const filteredVarieties = varieties.filter(v => {
                  const key = `${v.group_code}_${v.variety_code}`;
                  return !indentSet.has(key);
                });
                // console.log("filteredVarieties",filteredVarieties);
                 // ================= STEP 5: GROUP BY =================
                const groupedData = {};

                filteredVarieties.forEach(v => {
                if (!groupedData[v.group_code]) {
                  groupedData[v.group_code] = [];
                }
                groupedData[v.group_code].push({
                   variety_code: v.variety_code,
                   crop_code: v.crop_code,
                   group_code: v.group_code
                });
                });
                //   console.log("groupedData",groupedData);
                //   return response(res, status.DATA_AVAILABLE, 200, groupedData);
                // const excludedGroups = groupedData.data.map(item => item['group_code']);
                const excludedGroups = Object.keys( groupedData?.EncryptedResponse?.data || {} );
                // Dynamic condition for crop type
                // console.log("excludedGroups",excludedGroups);
                let cropTypeCondition = {};

                if (crop_type === 'agriculture') {
                    cropTypeCondition.group_code = {
                        [Op.like]: 'A%'
                    };
                } else if (crop_type === 'horticulture') {
                    cropTypeCondition.group_code = {
                        [Op.like]: 'H%'
                    };
                } 
                let whereCondition = {
                   ...cropTypeCondition
                }; 
                let group_code1 = null;

                if (req.body.loginedUserid?.crop_group_code) {
                   group_code1 = req.body.loginedUserid.crop_group_code;
                }

                if (group_code1) {
                   whereCondition.group_code = group_code1;
                } else {
                  whereCondition.group_code = {
                    ...(cropTypeCondition.group_code || {}),
                    [Op.notIn]: excludedGroups
                  };
                }

                // Get crop groups excluding already indented groups
                // and avoid duplicate crop groups as well
                const cropGroups = await db.cropGroupModel.findAll({
                    // where: {
                    //     ...cropTypeCondition,
                    //     group_code: {
                    //         ...(cropTypeCondition.group_code || {}),
                    //         [Op.notIn]: excludedGroups
                    //     }
                    // },
                    where: whereCondition,
                    attributes: [
                        ['group_code', 'filter_key'],
                        ['group_name', 'filter_value']
                    ],
                    group: ['group_code', 'group_name'],
                    order: [['group_name', 'ASC']],
                    raw: true
                });

                return response(res, status.DATA_AVAILABLE, 200, cropGroups);
            }

            return response(res, status.INVALID_FILTER_NAME, 400, {});

        } catch (err) {
            console.log(err);
            return response(res, status.DATA_AVAILABLE, 500, err);
        }
    }
    async getUnindentedReportList1(req, res) {

        try {

            let {
                year_of_indent,
                season,
                crop_type,
                crop_group
            } = req.body;

            // ================= VALIDATION =================

            if (
                !year_of_indent ||
                !season 
                // ||
                // !crop_type ||
                // !crop_group
            ) {

                return response(
                    res,
                    status.DATA_NOT_AVAILABLE,
                    400,
                    []
                );
            }

            // ================= REPORT DATA =================

            const reportData =
                await db.cropModel.findAll({

                    where: {
                       ...(crop_group && { group_code: crop_group })
                    },

                    include: [

                        {
                            model: db.cropGroupModel,
                            attributes: [],
                            required: true
                        },

                        {
                            model: db.varietyModel,
                            attributes: [],
                            required: true
                        }
                    ],

                    attributes: [

                        [
                            sequelize.literal(`'${crop_type}'`),
                            'crop_type'
                        ],

                        [
                            sequelize.col('m_crop_group.group_code'),
                            'group_code'
                        ],

                        [
                            sequelize.col('m_crop_group.group_name'),
                            'group_name'
                        ],

                        'crop_code',

                        'crop_name',

                        [
                            sequelize.col('m_crop_varieties.variety_code'),
                            'variety_code'
                        ],

                        [
                            sequelize.col('m_crop_varieties.variety_name'),
                            'variety_name'
                        ],

                        [
                            sequelize.col('m_crop_varieties.not_date'),
                            'not_date'
                        ]
                    ],

                    order: [
                        ['crop_name', 'ASC']
                    ],

                    raw: true,
                    nest: true
                });

            // ================= REMOVE DUPLICATES =================

            const uniqueData = [];

            const uniqueMap = new Set();

            reportData.forEach((item) => {

                const key = JSON.stringify({

                    group_name:
                    item['group_name'],

                    crop_name:
                    item['crop_name'],

                    variety_name:
                    item['variety_name'],

                    not_date:
                    item['not_date']
                });

                if (!uniqueMap.has(key)) {

                    uniqueMap.add(key);

                    uniqueData.push(item);
                }
            });

            // ================= FINAL RESPONSE =================

            const finalData =
                uniqueData.map((item, index) => {

                    let notificationYear = null;

                    if (item.not_date) {

                        notificationYear = item.not_date.toString().split('-')[0];
                    }

                    return {

                        sno: index + 1,

                        crop_type: item['crop_type'],

                        crop_group: item['group_name'] || 'NA',

                        crop_name: item['crop_name'] || 'NA',

                        variety_name: item['variety_name'] || 'NA',

                        notification_year: notificationYear ? Number(notificationYear) : 'NA'
                    };
                });

            return response(
                res,
                status.DATA_AVAILABLE,
                200,
                finalData,
                {
                    totalUnindentedVarieties:
                    finalData.length
                }
            );

        } catch (err) {

            console.log(err);

            return response(
                res,
                status.DATA_NOT_AVAILABLE,
                500,
                err
            );
        }
    }
    async getUnindentedReportList(req, res) {
        try {
            let {
                year_of_indent,
                season,
                crop_type,
                crop_group
            } = req.body;
            // ================= VALIDATION =================
            if (
                !year_of_indent ||
                !season  
            ) {
                return response(
                    res,
                    status.DATA_NOT_AVAILABLE,
                    400,
                    []
                );
            }
            let indentWhere = {
                   year: year_of_indent,
                   season
                };

                //   APPLY ONLY IF NOT ALL
                if (crop_type !== 'all' && crop_type) {
                    indentWhere.crop_type = crop_type;
                }               
                 
                //  console.log("indentWhere",indentWhere);
                const indentData = await db.indentOfBreederseedModel.findAll({
                  where:{
                    ...indentWhere,
                    ...(crop_group && { group_code: crop_group }),
                  } ,
                  attributes: ['group_code', 'variety_code'],
                  raw: true,
                  logging: false 
                });
                //  console.log("indentData",indentData);
                //  return
                // ================= STEP 2: CREATE SET =================
                // const indentSet = new Set(
                //   indentData.map(i => `${i.group_code}_${i.variety_code}`)
                // );
                const indentSet = new Set(
                   indentData.map(i => `${i.group_code}_${i.variety_code} || ''}`)
                );
                // const groupCodes = [...new Set(indentData.map(i => i.group_code))];
                let groupCodes = [];

                if (indentData.length > 0) {
                   groupCodes = [...new Set(indentData.map(i => i.group_code))];
                } else if (crop_group) {
                  groupCodes = [crop_group]; // fallback
                } 
                // ================= STEP 3: GET VARIETIES =================
                const varieties = await db.varietyModel.findAll({                 
                // where:
                //  groupCodes.length ? { [Op.or]: groupCodes.map(code => ({
                //        crop_code: { [Op.like]: `${code}%` } }))} : {},
                where: {
                  ...(groupCodes.length ? { [Op.or]: groupCodes.map(code => ({ crop_code: {
                        [Op.like]: `${code}%`
                    } })) } : {}),
                  status: { [Op.or]: [
                   {
                    [Op.in]: ['hybrid', 'variety']
                   },
                   {
                    [Op.eq]: null
                   }
                   ]
                  }
                },
                attributes: [ 'crop_code', 'variety_code',
                  [ sequelize.fn('SUBSTRING', sequelize.col('crop_code'), 1, 3), 'group_code' ]
                ],
                raw: true,
                logging: false 
                }); 
                 
                const filteredVarieties = varieties.filter(v => {
                  const key = `${v.group_code}_${v.variety_code} || ''}`;
                  return !indentSet.has(key);
                }); 
                
                 // ================= STEP 5: GROUP BY =================
                const groupedData = {};

                filteredVarieties.forEach(v => {
                if (!groupedData[v.group_code]) {
                  groupedData[v.group_code] = [];
                }
                groupedData[v.group_code].push({
                   variety_code: v.variety_code,
                   crop_code: v.crop_code,
                   group_code: v.group_code
                });
                });
                  
                const grouped = groupedData || {};
                const allItems = Object.values(grouped).flat();

                const cropCodes = [...new Set(allItems.map(i => i.crop_code))];
                const varietyCodes = [...new Set(allItems.map(i => i.variety_code))]; 
                //  console.log("cropCodes",cropCodes);
                //  console.log("varietyCodes",varietyCodes);
                 let whereCondition = {}; 
                let group_code1 = null;

                if (req.body.loginedUserid?.crop_group_code) {
                   group_code1 = req.body.loginedUserid.crop_group_code;
                }

                if (group_code1) {
                   whereCondition.group_code = group_code1;
                } 
                const reportData =   await db.cropModel.findAll({
                    where: { 
                       ...(cropCodes.length && { crop_code: { [Op.in]: cropCodes}})
                    },
                    include: [
                        {
                            model: db.cropGroupModel,
                            attributes: [],
                            required: true,
                            where:whereCondition
                        },
                        {
                            model: db.varietyModel,
                            attributes: [],
                            required: true,
                            where: varietyCodes.length ? {  variety_code: { [Op.in]: varietyCodes}} : {}
                            // where: {
                            //   ...(varietyCodes.length && { variety_code: { [Op.in]: varietyCodes } }),
                            // //   ...(cropCodes.length && { crop_code: { [Op.in]: cropCodes } })
                            // }
                        }
                    ],
                    attributes: [
                        [
                            sequelize.literal(`'${crop_type}'`),
                            'crop_type'
                        ],
                        [
                            sequelize.col('m_crop_group.group_code'),
                            'group_code'
                        ],
                        [
                            sequelize.col('m_crop_group.group_name'),
                            'group_name'
                        ],
                        'crop_code',
                        'crop_name',
                        [
                            sequelize.col('m_crop_varieties.variety_code'),
                            'variety_code'
                        ],
                        [
                            sequelize.col('m_crop_varieties.variety_name'),
                            'variety_name'
                        ],
                        [
                            sequelize.col('m_crop_varieties.not_date'),
                            'not_date'
                        ]
                    ],
                    order: [
                        ['crop_name', 'ASC']
                    ],
                    raw: true,
                    nest: true,
                    logging: false 
                });
            // ================= REMOVE DUPLICATES =================
            const uniqueData = [];
            const uniqueMap = new Set();
            reportData.forEach((item) => {
                const key = JSON.stringify({
                    group_name: item['group_name'],
                    crop_name: item['crop_name'],
                    variety_name:  item['variety_name'],
                    not_date: item['not_date']
                });
                if (!uniqueMap.has(key)) {
                    uniqueMap.add(key);
                    uniqueData.push(item);
                }
            });
            // ================= FINAL RESPONSE =================

            // const finalData =
            //     uniqueData.map((item, index) => {

            //         let notificationYear = null;

            //         if (item.not_date) {

            //             notificationYear = item.not_date.toString().split('-')[0];
            //         }

            //         return {

            //             sno: index + 1,

            //             crop_type: item['crop_type'],

            //             crop_group: item['group_name'] || 'NA',

            //             crop_name: item['crop_name'] || 'NA',

            //             variety_name: item['variety_name'] || 'NA',

            //             notification_year: notificationYear ? Number(notificationYear) : 'NA'
            //         };
            //     });
            const finalData = uniqueData
              .sort((a, b) => {
              if (!a.not_date) return 1;
              if (!b.not_date) return -1;
              return new Date(b.not_date) - new Date(a.not_date);
            })
            .map((item, index) => {
               let notificationYear = null;
               if (item.not_date) {
                 notificationYear = item.not_date.toString().split('-')[0];
                }
            return {
            sno: index + 1,
            crop_type: item['crop_type'],
            crop_group: item['group_name'] || 'NA',
            crop_name: item['crop_name'] || 'NA',
            variety_name: item['variety_name'] || 'NA',
            notification_year: notificationYear ? Number(notificationYear) : 'NA'
            };
          });
            return response( res, status.DATA_AVAILABLE, 200, finalData,
                {
                    totalUnindentedVarieties:
                    finalData.length
                }
            );
        } catch (err) {
            console.log(err);
            return response( res, status.DATA_NOT_AVAILABLE, 500, err );
        }
    }

}


module.exports=new BspcProductionReportController();