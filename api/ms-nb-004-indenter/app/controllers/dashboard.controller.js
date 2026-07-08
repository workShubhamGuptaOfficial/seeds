require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const { Sequelize,Op } = require("sequelize");
const db = require("../models");


class DashboarController{
    findLatestYearAndSeasons = async (req, res) => {
        try {
            const targetSeasons = ['Kharif', 'Rabi'];
            const currentYear = new Date().getFullYear();
            const lastTwoYears = [
                `${currentYear}-${(currentYear + 1).toString().slice(-2)}`,
                `${currentYear - 1}-${currentYear.toString().slice(-2)}`
            ];
            const seasonYears = lastTwoYears.flatMap(year => {
              return targetSeasons.map(season => `${season} ${year}`);
            });
            return response(res, status.DATA_AVAILABLE, 200, seasonYears);
        } catch (error) {
            console.error('Error:', error);
            return response(res, status.DATA_NOT_AVAILABLE, 500, { error: error.message });
        }
    }
    getCropGroup = async (req, res) => {
        try {
            const whereCondition = {
                user_id:req.body.loginedUserid.id,
                season:req.body.season,
                year:req.body.year
            };

            if (req.body?.group_code && req.body?.group_code !== 'all') {
                whereCondition.group_code = req.body.group_code;
            }
            const data = await db.indenterModel.findAll({
                where: whereCondition,
                attributes: [
                    'group_code',
                    [Sequelize.col('cropGroup.group_name'), 'group_name']
                ],
                include: [{
                    model: db.cropGroupModel,
                    as: "cropGroup",
                    attributes: []
                }],
                group: [
                    'indent_of_breederseeds.group_code',
                    'cropGroup.group_name'
                ],
                order: [
                    ['group_code', 'ASC'],
                    [{ model: db.cropGroupModel, as: 'cropGroup' }, 'group_name', 'ASC']
                ],
                raw: true
            });
            response(res, status.DATA_AVAILABLE, 200, data);

        } catch (err) {
            console.log(err);
            response(res, status.DATA_NOT_AVAILABLE, 500);
        }
    }

    getDashboarItemCout=async(req,res)=>{
        try {
            const { loginedUserid, search } = req.body;
            const whereClause = {};
            const indentorBreederSeedFilter = {};
            const allocationToIndentorSeedFilter = {};
            const seedProcessingRegisterFilter = {};
            const liftingSeedDetailsFilter = {
                production_type: { [Op.like]: '%ational' }
            };
            if (search?.crop_group) {
                indentorBreederSeedFilter.group_code = search.crop_group;
                allocationToIndentorSeedFilter.crop_group_code = search.crop_group;
                seedProcessingRegisterFilter.crop_code = { [Op.like]: `${search.crop_group}%` };
                liftingSeedDetailsFilter.crop_code = { [Op.like]: `${search.crop_group}%` };
            }


            if (loginedUserid && loginedUserid.user_type == 'IN') {
                indentorBreederSeedFilter.user_id = loginedUserid.id;
                liftingSeedDetailsFilter.indentor_id= loginedUserid.id;
                // allocationToIndentorSeedFilter.user_id=loginedUserid.id;//new implementation:-
            }
            const groupCode = loginedUserid?.crop_group_code;
            if (groupCode){
                indentorBreederSeedFilter.group_code = search.crop_group;
                allocationToIndentorSeedFilter.crop_group_code = search.crop_group;
                seedProcessingRegisterFilter.crop_code = { [Op.like]:`${groupCode}%` };
                liftingSeedDetailsFilter.crop_code = { [Op.like]: `${groupCode}%` }; 
            }
    
            if (search) {
                if (Array.isArray(search.crop_code) && search.crop_code.length > 0) {
                    whereClause.crop_code = { [Op.in]: search.crop_code };
                }

                if (search?.season) {
                 whereClause.season = search.season;
                }

                if (search?.year) {
                    whereClause.year = search.year;
                }
            }

            const allocationToIndentorProductionCenterSeedWhere = {};
            if (['indenter'].includes(search?.graphType)) {
                allocationToIndentorProductionCenterSeedWhere.indent_of_breeder_id = loginedUserid.id;
            }

            const spaCondition={
                state_code: loginedUserid.state_id,
                year: search.year,
                season: search.season,
                is_active:1
            };
            if(search.crop_code){
                spaCondition['crop_code']=search.crop_code;
            }
            const spaIndenterList=await db.indentOfSpa.findAll({
                where: spaCondition,
                attributes: [
                    'user_id',
                    // 'crop_code',
                    // 'year',
                    // 'season',
                    [
                        Sequelize.fn(
                            'SUM',
                            Sequelize.col('indent_of_spas.indent_quantity')
                        ),
                        'total_indent_quantity'
                    ]
                ],
                group: [
                    'indent_of_spas.user_id',
                    // 'indent_of_spas.crop_code',
                    // 'indent_of_spas.year',
                    // 'indent_of_spas.season',
                    // 'user.name'
                ],
                raw: true
            });
        

            const sumQuantities = (rows, qtyKey, conversionFn = (c, q) => q) => {
                return rows.reduce((map, row) => {
                const quantity = conversionFn(row.crop_code, Number(row[qtyKey]) || 0);
                map[row.crop_code] = (map[row.crop_code] || 0) + quantity;
                return map;
                }, {});
            };

            const maybeConvert = (code, qty) => code?.startsWith('H') ? qty / 100 : qty;
            const indentRows = await db.indenterModel.findAll({
                attributes: [
                    [Sequelize.col('indent_of_breederseeds.crop_code'), 'crop_code'],
                    [Sequelize.fn('SUM', Sequelize.col('indent_quantity')), 'indent_quantity']],
                    include: [
                    { model: db.varietyModel, required: true, attributes: [] },
                    { model: db.cropModel, required: true, attributes: [] }
                ],
                where: { 
                     is_active:1,
                    ...whereClause, 
                    ...indentorBreederSeedFilter
                },
                group: [
                    Sequelize.col('indent_of_breederseeds.crop_code'),
                ],
                raw: true,
            });

            const indentData = sumQuantities(indentRows, 'indent_quantity', maybeConvert);
            const allocatedRows = await db.allocationToIndentorSeed.findAll({
                attributes: ['crop_code', [Sequelize.fn('SUM', Sequelize.col('allocation_to_indentor_for_lifting_seed_production_cnters.qty')), 'allocated_quantity']],
                where: {
                    is_active:1,
                    ...whereClause,
                    ...allocationToIndentorSeedFilter,
                    is_active: 1,
                    is_variety_submitted: 1,
                    variety_code: {
                            [Op.in]: Sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${whereClause.year}'and 
                            b.season = '${whereClause.season}'
                            ${whereClause.crop_group ? `AND b.crop_code LIKE '${whereClause.crop_group}%'` : ''}
                            and b.indent_quantity > 0
                        )`)
                    }
                },
                include: [
                    {
                        model: db.allocationToIndentorProductionCenterSeed,
                        attributes: [],
                        ...(Object.keys(allocationToIndentorProductionCenterSeedWhere).length > 0
                        ? { where: allocationToIndentorProductionCenterSeedWhere }
                        : {})
                 
                    }
                ],
                group: ['crop_code'],
                raw: true,
            });



            const allocatedData = sumQuantities(allocatedRows, 'allocated_quantity', maybeConvert);
            const producedRows = await db.availabilityOfBreederSeedModel.findAll({
                attributes: ['crop_code', [Sequelize.fn('SUM', Sequelize.col('allocate_qty')), 'produced_quantity']],
                where: {
                    ...whereClause,
                    ...seedProcessingRegisterFilter,
                    variety_code: {
                        [Op.in]: Sequelize.literal(`(
                        SELECT variety_code
                        FROM "indent_of_breederseeds" b
                        WHERE b.year = '${whereClause.year}'and 
                        b.season = '${whereClause.season}'
                        ${whereClause.crop_group ? `AND b.crop_code LIKE '${whereClause.crop_group}%'` : ''}
                        and b.indent_quantity > 0
                        )`)
                    }
                },
                group: ['crop_code'],
                raw: true,
            });

            const producedData = sumQuantities(producedRows, 'produced_quantity', maybeConvert);

            const liftedRows = await db.liftingSeedDetailsModel.findAll({
                attributes: ['crop_code', 'no_of_bag', 'bag_weight'],
                where: {
                ...whereClause ,
                ...liftingSeedDetailsFilter,
                    variety_code: {
                        [Op.in]: Sequelize.literal(`(
                        SELECT variety_code
                        FROM "indent_of_breederseeds" b
                        WHERE b.year = '${whereClause.year}'and 
                        b.season = '${whereClause.season}'
                        ${whereClause.crop_group ? `AND b.crop_code LIKE '${whereClause.crop_group}%'` : ''}
                        and b.indent_quantity > 0
                        )`)
                    }
                },

                raw: true,
            });

            const liftedData = liftedRows.reduce((map, row) => {
                const total = Number(row.no_of_bag) * Number(row.bag_weight)/ 100;
                map[row.crop_code] = (map[row.crop_code] || 0) + total;
                return map;
            }, {});

            // Combine all crop codes
            const allCropCodes = new Set([
                ...Object.keys(indentData),
                ...Object.keys(allocatedData),
                ...Object.keys(producedData),
                ...Object.keys(liftedData)
            ]);
            // Grand totals
            const grandTotal = {
                indented_quantity: 0,
                allocated_quantity: 0,
                produced_quantity: 0,
                lifted_quantity: 0
            };
            for (const code of allCropCodes) {
                grandTotal.indented_quantity += indentData[code] || 0;
                grandTotal.allocated_quantity += allocatedData[code] || 0;
                grandTotal.produced_quantity += producedData[code] || 0;
                grandTotal.lifted_quantity += liftedData[code] || 0;
            }
            const query={ ...whereClause, ...indentorBreederSeedFilter };

            const TotalIndentCrop = await db.indenterModel.count({
                    distinct: true,
                    col: 'crop_code',
                    include: [
                        {
                            model: db.varietyModel,
                            required: true
                        }
                    ],
                    where: {
                        is_active: 1,
                        ...whereClause,
                        ...indentorBreederSeedFilter
                    }
                });

                const TotalIndentVariety = await db.indenterModel.count({
                    distinct: true,
                    col: 'variety_id',
                    include: [
                        {
                            model: db.varietyModel,
                            required: true
                        }
                    ],
                    where: {
                        is_active: 1,
                        ...whereClause,
                        ...indentorBreederSeedFilter
                    }
                });
                    


            const finalData = {
                indented_quantity: grandTotal.indented_quantity,
                indented_crop: TotalIndentCrop,
                spa_indenter:spaIndenterList.length,
                indented_variety: TotalIndentVariety,
                allocated_quantity: grandTotal.allocated_quantity,
                produced_quantity: grandTotal.produced_quantity,
                lifted_quantity: grandTotal.lifted_quantity, 
            };

            return response(res, status.DATA_AVAILABLE, 200, finalData);

        } catch (error) {
            console.log(error);
            return res.send({
                status:false,
                message:"Something went's wrong"
            })
            
        }

    }
    getIndenterChartCropWise=async(req,res)=>{
        try{
            const { search, loginedUserid } = req.body;
            const dummyData = {
                crop_code: null,
                crop_name: null,
                total_indent_quantity: 0,
                total_produced_quantity: 0,
                total_allocate_quantity: 0,
                total_lifted_quantity: 0,
            };

            const [indentOfBreederseedFilter, seedProcessingRegisterFilter, allocationToIndentorSeedFilter, liftingSeedDetailsFilter] =
                await Promise.all([
                    this.indentOfBreederseedFilters(req.body),
                    this.seedProcessingRegisterFilters(req.body),
                    this.allocationToIndentorSeedFilters(req.body),
                    this.liftingSeedDetailsFilters(req.body),
                ]);

            if (!indentOfBreederseedFilter || !seedProcessingRegisterFilter || !allocationToIndentorSeedFilter || !liftingSeedDetailsFilter) {
                return response(res, status.DATA_AVAILABLE, 200, dummyData);
            }

            const allocationToIndentorProductionCenterSeedWhere = {};
            if (['indenter'].includes(search?.graphType)) {
                allocationToIndentorProductionCenterSeedWhere.indent_of_breeder_id = loginedUserid.id;
            }

                const spaCondition={
                    indenter_id: loginedUserid.id,
                    year: search.year,
                    season: search.season
                };
                if(search.crop_code){
                    spaCondition['crop_code']=search.crop_code;
                }
               
                const spaDataList=await db.indentOfSpa.findAll({
                    where: spaCondition,
                    attributes: [
                        'user_id',
                        // 'crop_code',
                        // 'year',
                        // 'season',
                        [
                            Sequelize.fn(
                                'SUM',
                                Sequelize.col('indent_of_spas.indent_quantity')
                            ),
                            'total_indent_quantity'
                        ]
                    ],
                    group: [
                        'indent_of_spas.user_id',
                        // 'indent_of_spas.crop_code',
                        // 'indent_of_spas.year',
                        // 'indent_of_spas.season',
                        // 'user.name'
                    ],
                    raw: true
                })



                const [indentDataRaw, 
                    // produceDataRaw,
                allocatedDataRaw, liftingDataRaw] = await Promise.all([
                    db.indenterModel.findAll({
                    attributes: ['crop_code', 'indent_quantity','user_id'],
                    where: indentOfBreederseedFilter,
                    raw: true
                }),
            
                db.allocationToIndentorSeed.findAll({
                    attributes: ['crop_code', [Sequelize.col('allocation_to_indentor_for_lifting_seed_production_cnters.qty'), 'total_allocate_quantity',]],
                    where: {
                        ...allocationToIndentorSeedFilter,
                        is_active: 1,
                        is_variety_submitted: 1,
                        variety_code: {
                        [Op.in]: Sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${allocationToIndentorSeedFilter.year}'and 
                            b.season = '${allocationToIndentorSeedFilter.season}'  
                            ${allocationToIndentorSeedFilter.crop_group ? `AND b.crop_code LIKE '${allocationToIndentorSeedFilter.crop_group}%'` : ''}
                            and b.indent_quantity > 0
                        )`)
                        }
                    },
                    include: [
                        {
                            model: db.allocationToIndentorProductionCenterSeed,
                            attributes: [], ...(Object.keys(allocationToIndentorProductionCenterSeedWhere).length ? { where: allocationToIndentorProductionCenterSeedWhere } : {})
                        }
                    ],
                    raw: true,
                }),
                db.liftingSeedDetailsModel.findAll({
                    attributes: ['crop_code', 'no_of_bag', 'bag_weight'],
                    where: {
                            ...liftingSeedDetailsFilter,
                            // spa_id:{
                            //     [Op.in]:spaDataList.map((item)=>item.user_id)
                            // },
                            variety_code: {
                            [Op.in]: Sequelize.literal(`(
                                SELECT variety_code
                                FROM "indent_of_breederseeds" b
                                WHERE b.year = '${liftingSeedDetailsFilter.year}'and 
                                b.season = '${liftingSeedDetailsFilter.season}'
                                ${liftingSeedDetailsFilter.crop_group ? `AND b.crop_code LIKE '${liftingSeedDetailsFilter.crop_group}%'` : ''}
                                and b.indent_quantity > 0
                            )`)
                        }
                    },
                    raw: true
                }),
            ]);
            

            const sumQuantities = (rows, qtyKey, conversionFn = (c, q) => q) => {
                    return rows.reduce((map, row) => {
                        const quantity = conversionFn(row.crop_code, Number(row[qtyKey]) || 0);
                        map[row.crop_code] = (map[row.crop_code] || 0) + quantity;
                    return map;
                }, {});
            };
            const maybeConvert = (code, qty) => code.startsWith('H') ? qty / 100 : qty;
            const indentData = sumQuantities(indentDataRaw, 'indent_quantity', maybeConvert);
            // const produceData = sumQuantities(produceDataRaw, 'allocate_qty', maybeConvert);
            const allocatedData = sumQuantities(allocatedDataRaw, 'total_allocate_quantity', maybeConvert);
            const liftingData = liftingDataRaw.reduce((map, row) => {
                let total = Number(row.no_of_bag) * Number(row.bag_weight);
                total = total / 100;
                map[row.crop_code] = (map[row.crop_code] || 0) + total;
                return map;
            }, {});

            const allCropCodes = new Set([...Object.keys(indentData),
                // ...Object.keys(produceData),
                 ...Object.keys(allocatedData), ...Object.keys(liftingData)]);
            if (!allCropCodes.size) return response(res, status.DATA_AVAILABLE, 200, dummyData);

            const crops = await db.cropModel.findAll({ attributes: ['crop_code', 'crop_name'], where: { crop_code: Array.from(allCropCodes) }, raw: true });
            const cropNameMap = crops.reduce((map, c) => { map[c.crop_code] = c.crop_name; return map; }, {});

            const finalDataWithNames = Array.from(allCropCodes).map((code) => ({
                crop_code: code,
                crop_name: cropNameMap[code] || null,
                total_indent_quantity: indentData[code] || 0,
                total_produced_quantity:0,// produceData[code] || 0,
                total_allocate_quantity: allocatedData[code] || 0,
                total_lifted_quantity: liftingData[code] || 0,
            }));

            finalDataWithNames.sort((a, b) => b.total_indent_quantity - a.total_indent_quantity);
            return response(res, status.DATA_AVAILABLE, 200, finalDataWithNames.length ? finalDataWithNames : dummyData);

        }catch(err){
            console.error('Error in getChartIndentData:', err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, { err: err.message });
        }
    }

    getIndenterChartCropToVarietyWise=async(req,res)=>{
        try{
            const { search, loginedUserid } = req.body;
            const dummyData = {
                variety_code: null,
                variety_name: null,
                total_indent_quantity: 0,
                total_produced_quantity: 0,
                total_allocate_quantity: 0,
                total_lifted_quantity: 0,
            };
            if (!search?.crop_code) {
                    return response(res, 'Crop code is required', 400, null);
            }
            const [indentOfBreederseedFilter, seedProcessingRegisterFilter, allocationToIndentorSeedFilter, liftingSeedDetailsFilter] =
            await Promise.all([
                this.indentOfBreederseedFilters(req.body),
                this.seedProcessingRegisterFilters(req.body),
                this.allocationToIndentorSeedFilters(req.body),
                this.liftingSeedDetailsFilters(req.body),
            ]);
    
            if (!indentOfBreederseedFilter || !seedProcessingRegisterFilter || 
                !liftingSeedDetailsFilter) {
                    //  !allocationToIndentorSeedFilter ||
                    return response(res, status.DATA_AVAILABLE, 200, dummyData);
            }
    
            const allocationToIndentorProductionCenterSeedWhere = {};
            if (['indenter'].includes(search?.graphType)) {
                    allocationToIndentorProductionCenterSeedWhere.indent_of_breeder_id = loginedUserid.id;
            }

              const spaCondition={
                    indenter_id: loginedUserid.id,
                    year: search.year,
                    season: search.season
                };
                if(search.crop_code){
                    spaCondition['crop_code']=search.crop_code;
                }
               
                 const spaDataList=await db.indentOfSpa.findAll({
                    where: spaCondition,
                    attributes: [
                        'user_id',
                        // 'crop_code',
                        // 'year',
                        // 'season',
                        [
                            Sequelize.fn(
                                'SUM',
                                Sequelize.col('indent_of_spas.indent_quantity')
                            ),
                            'total_indent_quantity'
                        ]
                    ],
                    // include: [
                    //     {
                    //         model: db.indenterModel,
                    //         attributes: [],
                    //             ...(search.group_code && {
                    //             where: { group_code: search.group_code },
                    //             required: true
                    //         })
                    //     }
                    // ],
                    group: [
                        'indent_of_spas.user_id',
                        // 'indent_of_spas.crop_code',
                        // 'indent_of_spas.year',
                        // 'indent_of_spas.season',
                        // 'user.name'
                    ],
                    raw: true
                })

    
            const [indentDataRaw,allocatedDataRaw,liftingDataRaw] = await Promise.all([
                    //  produceDataRaw, 
                db.indenterModel.findAll({
                    attributes: ['indent_quantity', [Sequelize.col('m_crop_variety.variety_code'), 'variety_code']],
                    where: indentOfBreederseedFilter,
                    include: [
                    {
                        model: db.varietyModel,
                        attributes: []
                    }
                    ],
                    raw: true
                }),
                 db.allocationToIndentorSeed.findAll({
                    attributes: ['variety_code','crop_code', [Sequelize.col('allocation_to_indentor_for_lifting_seed_production_cnters.qty'), 'total_allocate_quantity']],
                    where: {
                        ...allocationToIndentorSeedFilter,
                        is_active: 1,
                        is_variety_submitted: 1,
                        variety_code: {
                        [Op.in]: Sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${allocationToIndentorSeedFilter.year}'and 
                            b.season = '${allocationToIndentorSeedFilter.season}'  
                            ${allocationToIndentorSeedFilter.crop_group ? `AND b.crop_code LIKE '${allocationToIndentorSeedFilter.crop_group}%'` : ''}
                            and b.indent_quantity > 0
                        )`)
                        }
                    },
                    include: [
                        {
                            model: db.allocationToIndentorProductionCenterSeed,
                            attributes: [], ...(Object.keys(allocationToIndentorProductionCenterSeedWhere).length ? { where: allocationToIndentorProductionCenterSeedWhere } : {})
                        }
                    ],
                    raw: true,
                }),
          
                
                db.liftingSeedDetailsModel.findAll({
                    attributes: ['variety_code', 'no_of_bag', 'bag_weight'],
                    where: {
                    ...liftingSeedDetailsFilter,
                    // spa_id:{
                    //     [Op.in]:spaDataList.map((item)=>item.user_id)
                    // },
                    variety_code: {
                        [Op.in]: Sequelize.literal(`(
                            SELECT variety_code
                            FROM "indent_of_breederseeds" b
                            WHERE b.year = '${liftingSeedDetailsFilter.year}'and 
                            b.season = '${liftingSeedDetailsFilter.season}'
                            ${liftingSeedDetailsFilter.crop_group ? `AND b.crop_code LIKE '${liftingSeedDetailsFilter.crop_group}%'` : ''}
                            and b.indent_quantity > 0
                        )`)
                    }
                    },
                    raw: true
                }),
            ]);
    
            const sumQuantities = (rows, qtyKey, conversionFn = (c, q) => q) => {
            return rows.reduce((map, row) => {
                const quantity = conversionFn(row.variety_code, Number(row[qtyKey]) || 0);
                map[row.variety_code] = (map[row.variety_code] || 0) + quantity;
                return map;
            }, {});
            };
    
            const indentData = sumQuantities(indentDataRaw, 'indent_quantity');
            // const produceData = sumQuantities(produceDataRaw, 'allocate_qty');
            const allocatedData = sumQuantities(allocatedDataRaw, 'total_allocate_quantity');
            const liftingData = liftingDataRaw.reduce((map, row) => {
                let total = Number(row.no_of_bag) * Number(row.bag_weight);
                map[row.variety_code] = (map[row.variety_code] || 0) + total;
                return map;
            }, {});
    
            const allVarietyCodes = new Set([...Object.keys(indentData),...Object.keys(allocatedData),
                // ...Object.keys(produceData), 
                    ...Object.keys(liftingData)]);
            if (!allVarietyCodes.size) return response(res, status.DATA_AVAILABLE, 200, dummyData);
    
            const varietys = await db.varietyModel.findAll({ attributes: ['variety_code', 'variety_name'], where: { variety_code: Array.from(allVarietyCodes) }, raw: true });
            const varietyNameMap = varietys.reduce((map, c) => { map[c.variety_code] = c.variety_name; return map; }, {});
    


            let finalDataWithNames = Array.from(allVarietyCodes).map((code) => {
            const convert = (val) => search.crop_code.startsWith('H') ? val / 100 : val;
            return {
                variety_code: code,
                variety_name: varietyNameMap[code] || null,
                total_indent_quantity: convert(indentData[code] || 0),
                // total_produced_quantity: convert(produceData[code] || 0),
                total_allocate_quantity:convert(allocatedData[code] || 0),
                total_lifted_quantity: liftingData[code] / 100 || 0,
            };
            });
    
            finalDataWithNames.sort((a, b) => b.total_indent_quantity - a.total_indent_quantity);
            return response(res, status.DATA_AVAILABLE, 200, finalDataWithNames.length ? finalDataWithNames : dummyData);

        }catch(err){
            console.log(err)
            return response(res, status.DATA_NOT_AVAILABLE, 500, { error: err.message });   
        }
    }

    getChartIndentCropWiseCropList = async (req, res) => {
        try {
          const { search, loginedUserid } = req.body;
          const dummyData = {
            crop_code: null,
            crop_name: null,
          };

          const [indentOfBreederseedFilter, seedProcessingRegisterFilter, allocationToIndentorSeedFilter, liftingSeedDetailsFilter] =
            await Promise.all([
              this.indentOfBreederseedFilters(req.body),
              this.seedProcessingRegisterFilters(req.body),
              this.allocationToIndentorSeedFilters(req.body),
              this.liftingSeedDetailsFilters(req.body),
            ]);
    
          if (!indentOfBreederseedFilter || !seedProcessingRegisterFilter || !allocationToIndentorSeedFilter || !liftingSeedDetailsFilter) {
            return response(res, status.DATA_AVAILABLE, 200, dummyData);
          }
    
          const allocationToIndentorProductionCenterSeedWhere = {};
          if (['indenter'].includes(search?.graphType)) {
            allocationToIndentorProductionCenterSeedWhere.indent_of_breeder_id = loginedUserid.id;
          }
    
          const [indentData, produceData, allocatedData, liftingData] = await Promise.all([
            db.indenterModel.findAll({
              attributes: ['crop_code'],
              where: indentOfBreederseedFilter,
              raw: true
            }),
            db.availabilityOfBreederSeedModel.findAll({
              attributes: ['crop_code'],
              where: {
                ...seedProcessingRegisterFilter,
                variety_code: {
                  [Op.in]: Sequelize.literal(`(
                      SELECT variety_code
                      FROM "indent_of_breederseeds" b
                      WHERE b.year = '${seedProcessingRegisterFilter.year}'and 
                      b.season = '${seedProcessingRegisterFilter.season}'
                      ${seedProcessingRegisterFilter.crop_group ? `AND b.crop_code LIKE '${seedProcessingRegisterFilter.crop_group}%'` : ''}
                      and b.indent_quantity > 0
                    )`)
                }
              },
              raw: true
            }),
            db.allocationToIndentorSeed.findAll({
              attributes: ['crop_code'],
              where: {
                ...allocationToIndentorSeedFilter,
                is_active: 1,
                is_variety_submitted: 1,
                variety_code: {
                  [Op.in]: Sequelize.literal(`(
                      SELECT variety_code
                      FROM "indent_of_breederseeds" b
                      WHERE b.year = '${allocationToIndentorSeedFilter.year}'and 
                      b.season = '${allocationToIndentorSeedFilter.season}'
                      ${allocationToIndentorSeedFilter.crop_group ? `AND b.crop_code LIKE '${allocationToIndentorSeedFilter.crop_group}%'` : ''}
                      and b.indent_quantity > 0
                  )`)
                }
              },
              include: [
                {
                  model: db.allocationToIndentorProductionCenterSeed,
                  attributes: [], ...(Object.keys(allocationToIndentorProductionCenterSeedWhere).length ? { where: allocationToIndentorProductionCenterSeedWhere } : {})
                }
              ],
              raw: true,
            }),
            db.liftingSeedDetailsModel.findAll({
              attributes: ['crop_code'],
              where: {
                ...liftingSeedDetailsFilter,
                variety_code: {
                  [Op.in]: Sequelize.literal(`(
                      SELECT variety_code
                      FROM "indent_of_breederseeds" b
                      WHERE b.year = '${liftingSeedDetailsFilter.year}'and 
                      b.season = '${liftingSeedDetailsFilter.season}'
                      ${liftingSeedDetailsFilter.crop_group ? `AND b.crop_code LIKE '${liftingSeedDetailsFilter.crop_group}%'` : ''}
                      and b.indent_quantity > 0
                  )`)
                }
              },
              raw: true
            }),
          ]);
    
          const allCropCodes = Array.from(new Set([
            ...indentData.map(item => item.crop_code),
            ...produceData.map(item => item.crop_code),
            ...allocatedData.map(item => item.crop_code),
            ...liftingData.map(item => item.crop_code),
          ]));
    
          if (!allCropCodes.length) return response(res, status.DATA_AVAILABLE, 200, dummyData);
    
          const crops = await db.cropModel.findAll({
            attributes: ['crop_code', 'crop_name'],
            where: { crop_code: allCropCodes },
            raw: true,
          });
    
          return response(res, status.DATA_AVAILABLE, 200, crops.length ? crops : dummyData);
        } catch (error) {
          console.error('Error in getChartIndentData:', error);
          return response(res, status.DATA_NOT_AVAILABLE, 500, { error: error.message });
        }
    }
    getChartDataIndenterWise=async(req,res)=>{
        try{
            const { search, loginedUserid } = req.body;
            const dummyData = {
                user_id: null,
                crop_code: null,
                indenter_name: null,
                total_indent_quantity: 0,
                total_allocate_quantity: 0,
                total_lifted_quantity: 0,
            };
    
            const indentOfBreederseedFilter = await this.indentOfBreederseedFilters(req.body);
            const allocationToIndentorSeedFilter = await this.allocationToIndentorSeedFilters(req.body);
            const liftingSeedDetailsFilter = await this.liftingSeedDetailsFilters(req.body);
    
            if (!indentOfBreederseedFilter || !allocationToIndentorSeedFilter || !liftingSeedDetailsFilter) {
             return response(res, status.DATA_AVAILABLE, 200, dummyData);
            }
            const allocationToIndentorProductionCenterSeedWhere = {};
            if (['indenter'].includes(search?.graphType)) {
                // allocationToIndentorProductionCenterSeedWhere.id = 
                allocationToIndentorSeedFilter.user_id=loginedUserid.id;
            }
    
            const maybeConvert = (code, qty) => code?.startsWith('H') ? qty / 100 : qty;
             const groupCondition={};
             if(search?.group_code){
                groupCondition['group_code']=search.group_code;
             }
            //  search.group_code;
             const spaCondition={
                 indenter_id: loginedUserid.id,
                 year: search.year,
                 season: search.season
             };
             if(search.crop_code){
                spaCondition['crop_code']=search.crop_code;
             }


              const indentData=await db.indentOfSpa.findAll({
                    where: spaCondition,
                    attributes: [
                        'user_id',
                        'crop_code',
                        // 'year',
                        // 'season',
                        [
                            Sequelize.fn(
                                'SUM',
                                Sequelize.col('indent_of_spas.indent_quantity')
                            ),
                            'total_indent_quantity'
                        ]
                    ],
                    // include: [
                    //     {
                    //         model: db.indenterModel,
                    //         attributes: [],
                    //             ...(search.group_code && {
                    //             where: { group_code: search.group_code },
                    //             required: true
                    //         })
                    //     }
                    // ],
                    group: [
                        'indent_of_spas.user_id',
                        'indent_of_spas.crop_code',
                        // 'indent_of_spas.year',
                        // 'indent_of_spas.season',
                        // 'user.name'
                    ],
                    raw: true
                })

            const [allocatedData, rawLiftingData] = await Promise.all([
               db.allocationToSPASeed.findAll({
                    attributes: [
                        'crop_code',
                        [
                            Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters->user->agency_detail.user_id'),
                            'user_id'
                        ],
                        [
                            Sequelize.fn(
                                'SUM',
                                Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.qty')
                            ),
                            'total_allocate_quantity'
                        ],
                    ],

                    where: { 
                        ...allocationToIndentorSeedFilter,
                        is_active: 1,
                        // is_variety_submitted: 1,
                        // variety_code: {
                        // [Op.in]: Sequelize.literal(`(
                        //     SELECT variety_code
                        //     FROM "indent_of_breederseeds" b
                        //     WHERE b.year = '${allocationToIndentorSeedFilter.year}'
                        //     AND b.season = '${allocationToIndentorSeedFilter.season}'
                        //     ${allocationToIndentorSeedFilter?.crop_group ? `AND b.crop_code LIKE '${allocationToIndentorSeedFilter.crop_group}%'` : ''}
                        //     AND b.indent_quantity > 0
                        // )`)
                        // }
                    },

                    include: [
                        {
                        model: db.allocationToSPAProductionCenterSeed,
                        required: true,
                        attributes: [],
                        include: [
                            { 
                            model: db.userModel,
                            required: true,
                            attributes: [],
                            include: [
                                {
                                    model: db.agencyDetailModel,
                                    required: true,
                                    attributes: [],
                                    where: Sequelize.where(
                                      Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters->user->agency_detail.state_id'),
                                        '=',
                                        Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.state_code')
                                    )
                                }
                            ]
                            }
                        ]
                        }
                    ],

                    group: [
                        'crop_code',
                        'allocation_to_spa_for_lifting_seed_production_cnters->user->agency_detail.id'
                    ],

                    raw: true,
                }),
               db.liftingSeedDetailsModel.findAll({
                    attributes: [
                        [Sequelize.col('userDetails.id'), 'user_id'],
                    'spa_id','crop_code', 'no_of_bag', 'bag_weight'],
                    where: {
                    ...liftingSeedDetailsFilter,
                    //    spa_id:{
                    //     [Op.in]:indentData.map((item)=>item.user_id)
                    //    },
                        // variety_code: {
                        //     [Op.in]: Sequelize.literal(`(
                        //         SELECT variety_code
                        //         FROM "indent_of_breederseeds" b
                        //         WHERE b.year = '${liftingSeedDetailsFilter.year}'and 
                        //         b.season = '${liftingSeedDetailsFilter.season}'
                        //         ${liftingSeedDetailsFilter.crop_group ? `AND b.crop_code LIKE '${liftingSeedDetailsFilter.crop_group}%'` : ''}
                        //         and b.indent_quantity > 0
                        //     )`)
                        // }
                    },
                    include:[
                        {
                            model:db.userModel,
                            as:"userDetails",
                            required:true,
                            attributes:['id']
                        },
                        // {
                        //     model:db.indentOfSpa,
                        //     as:"indentOfSpa",
                        //     required:true,
                        //     // attributes:['id']
                        // }
                    ],
                    raw: true,
                }),
            ]);





            const liftedMap = {};
            rawLiftingData?.forEach(row => {
            const key = `${row.user_id}-${row.crop_code}`;
            const qty = Number(row.no_of_bag) * Number(row.bag_weight);
            liftedMap[key] = (liftedMap[key] || 0) + qty;
            });

            
    
            const liftingArray = Object.entries(liftedMap).map(([key, qty]) => {
            const [user_id, crop_code] = key.split('-');
            return {
                user_id,
                crop_code,
                total_lifted_quantity: qty,
            };
            });

    
            const makeMap = (arr, qtyKey) =>
            arr.reduce((map, row) => {
                const key = `${row.user_id}-${row.crop_code}`;
                const value = maybeConvert(row.crop_code, Number(row[qtyKey]) || 0);
                    map[key] = {
                    user_id: row.user_id,
                    crop_code: row.crop_code,
                    [qtyKey]: value,
                };
                return map;
            }, {});
    
            const makeMapLifting = (arr, qtyKey) =>
            arr.reduce((map, row) => {
                const key = `${row.user_id}-${row.crop_code}`;
                const value = Number(row[qtyKey]) / 100 || 0;
                map[key] = {
                user_id: row.user_id,
                crop_code: row.crop_code,
                [qtyKey]: value,
                };
                return map;
            }, {});

    
            const indentMap = makeMap(indentData, 'total_indent_quantity');
            const allocateMap = makeMap(allocatedData, 'total_allocate_quantity');
            const liftingMap = makeMapLifting(liftingArray, 'total_lifted_quantity');
            
            // Combine all entries
            const combined = {};
            for (const key of new Set([
            ...Object.keys(indentMap),
            ...Object.keys(allocateMap),
            ...Object.keys(liftingMap),
            ])) {
                const [user_id] = key.split('-');
                if (!combined[user_id]) {
                    combined[user_id] = {
                    user_id,
                    total_indent_quantity: 0,
                    total_allocate_quantity: 0,
                    total_lifted_quantity: 0,
                    };
                }
                combined[user_id].total_indent_quantity += indentMap[key]?.total_indent_quantity || 0;
                combined[user_id].total_allocate_quantity += allocateMap[key]?.total_allocate_quantity || 0;
                combined[user_id].total_lifted_quantity += liftingMap[key]?.total_lifted_quantity || 0;
            }
            

    
            // Convert to array
            const finalData = Object.values(combined);
            const userIds = finalData.map(row => row.user_id).filter(id => id != null && id != undefined &&  id != 'null');
            const userRecords = await db.userModel.findAll({
                attributes: ['id', 'name'],
                where: { id: userIds },
                raw: true,
            });
    
            const userNameMap = userRecords.reduce((map, user) => {
            map[user.id] = user.name;
            return map;
            }, {});
    
            let finalDataWithNames = finalData.map((row) => ({
            ...row,
            indenter_name: userNameMap[row.user_id] || null,
            }));

    
            // Sort by total_indent_quantity in descending order
            finalDataWithNames.sort((a, b) => b.total_indent_quantity - a.total_indent_quantity);
            return response(res, status.DATA_AVAILABLE, 200, finalDataWithNames.length ? finalDataWithNames : [dummyData]);
            
        }catch(err){
            console.log(err);
            return res.send({
                status:false,
                message:"Something went's wrong"
            })
        }
    }
    getChartDataIndenterWiseIndenterList=async(req,res)=>{
        try{
            const { search, loginedUserid } = req.body;
            const dummyData = {
                user_id: null,
                crop_code: null,
                crop_name: null,
                indenter_name: null,
                total_indent_quantity: 0,
                total_allocate_quantity: 0,
                total_lifted_quantity: 0,
            };

            if (!search?.indentor_id) {
                return response(res, 'Indentor Id is required', 400, null);
            }

    

            const indentOfBreederseedFilter = await this.indentOfBreederseedFilters(req.body);
            const allocationToIndentorSeedFilter = await this.allocationToIndentorSeedFilters(req.body);
            const liftingSeedDetailsFilter = await this.liftingSeedDetailsFilters(req.body);

            if (!indentOfBreederseedFilter || !allocationToIndentorSeedFilter || !liftingSeedDetailsFilter) {
                return response(res, status.DATA_AVAILABLE, 200, dummyData);
            }

            const allocationToIndentorProductionCenterSeedWhere = {};
            if (['indenter'].includes(search?.graphType)) {
                allocationToIndentorSeedFilter.user_id = loginedUserid.id;
            }

            const spaCondition={
                 indenter_id: loginedUserid.id,
                 user_id:search.indentor_id,
                 year: search.year
                 
             };
             if(search.season){
                spaCondition['season']= search.season
             }
             if(search.crop_code){
                spaCondition['crop_code']=search.crop_code;
             }


             const indentData=await db.indentOfSpa.findAll({
                    where: spaCondition,
                    attributes: [
                        'user_id',
                        'crop_code',
                        // 'season',
                        [
                            Sequelize.fn(
                                'SUM',
                                Sequelize.col('indent_of_spas.indent_quantity')
                            ),
                            'total_indent_quantity'
                        ]
                    ],
                    include: [
                        {
                            model: db.indenterModel,
                            attributes: [],
                                ...(search.group_code && {
                                where: { group_code: search.group_code },
                                required: true
                            })
                        }
                    ],
                    group: [
                        'indent_of_spas.user_id',
                        'indent_of_spas.crop_code',
                        // 'indent_of_spas.season',
                    ],
                    raw: true
                })

            const [allocatedData, rawLiftingData] = await Promise.all([
       
                db.allocationToSPASeed.findAll({
                    attributes: [
                        'crop_code',
                        [
                            Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters->user->agency_detail.user_id'),
                            'user_id'
                        ],
                        [
                        Sequelize.fn(
                            'SUM',
                            Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.qty')
                        ),
                        'total_allocate_quantity'
                        ],
                    ],

                    where: { 
                        ...allocationToIndentorSeedFilter,
                        is_active: 1,
                        // is_variety_submitted: 1,
                        // variety_code: {
                        // [Op.in]: Sequelize.literal(`(
                        //     SELECT variety_code
                        //     FROM "indent_of_breederseeds" b
                        //     WHERE b.year = '${allocationToIndentorSeedFilter.year}'
                        //     AND b.season = '${allocationToIndentorSeedFilter.season}'
                        //     ${allocationToIndentorSeedFilter?.crop_group ? `AND b.crop_code LIKE '${allocationToIndentorSeedFilter.crop_group}%'` : ''}
                        //     AND b.indent_quantity > 0
                        // )`)
                        // }
                    },

                    include: [
                        {
                        model: db.allocationToSPAProductionCenterSeed,
                        required: true,
                        attributes: [],
                        include: [
                            { 
                            model: db.userModel,
                            required: true,
                            attributes: [],
                            include: [
                                {
                                    model: db.agencyDetailModel,
                                    required: true,
                                    attributes: [],
                                   where: {
                                        [Op.and]: [
                                            Sequelize.where(
                                            Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters->user->agency_detail.state_id'),
                                            Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.state_code')
                                            ),
                                            Sequelize.where(
                                            Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters->user->agency_detail.user_id'),
                                            search.indentor_id
                                            )
                                        ]
                                    }
                                }
                            ]
                            }
                        ]
                        }
                    ],

                    group: [
                        'crop_code',
                        'allocation_to_spa_for_lifting_seed_production_cnters->user->agency_detail.user_id'
                    ],

                    raw: true,
                }),
                db.liftingSeedDetailsModel.findAll({
                attributes: [
                  [Sequelize.col('userDetails.id'), 'user_id'],
                'spa_id', 'crop_code', 'no_of_bag', 'bag_weight'],
                where: {
                    spa_id:{
                        [Op.in]:indentData.map((item)=>item.user_id)
                    },
                    ...liftingSeedDetailsFilter,
                    // variety_code: {
                    //     [Op.in]: Sequelize.literal(`(
                    //     SELECT variety_code
                    //     FROM "indent_of_breederseeds" b
                    //     WHERE b.year = '${liftingSeedDetailsFilter.year}'and 
                    //     b.season = '${liftingSeedDetailsFilter.season}'
                    //     ${liftingSeedDetailsFilter.crop_group ? `AND b.crop_code LIKE '${liftingSeedDetailsFilter.crop_group}%'` : ''}
                    //     and b.indent_quantity > 0
                    // )`)
                    // }
                },
                include:[
                    {
                        model:db.userModel,
                        as:"userDetails",
                        required:true,
                        attributes:['id']
                    }
                ],
                raw: true,
                }),
            ]);
            const maybeConvert = (code, qty) => code?.startsWith('H') ? qty / 100 : qty;

            // Convert lifting rows into grouped + converted totals
            const liftedMap = {};
            rawLiftingData.forEach(row => {
                const key = `${row.user_id}-${row.crop_code}`;
                const qty = (Number(row.no_of_bag) * Number(row.bag_weight))/100;
                liftedMap[key] = (liftedMap[key] || 0) + qty;
            });

            const liftingArray = Object.entries(liftedMap).map(([key, qty]) => {
                const [user_id, crop_code] = key.split('-');
                return {
                user_id,
                crop_code,
                total_lifted_quantity: qty,
                };
            });

            const makeMap = (arr, qtyKey) =>
                arr.reduce((map, row) => {
                const key = `${row.user_id}-${row.crop_code}`;
                const value = maybeConvert(row.crop_code, Number(row[qtyKey]) || 0);
                map[key] = {
                    user_id: row.user_id,
                    crop_code: row.crop_code,
                    [qtyKey]: value,
                };
                return map;
                }, {});

            const makeMapLifting = (arr, qtyKey) =>
                arr.reduce((map, row) => {
                const key = `${row.user_id}-${row.crop_code}`;
                const value = Number(row[qtyKey]) || 0;
                map[key] = {
                    user_id: row.user_id,
                    crop_code: row.crop_code,
                    [qtyKey]: value,
                };
                return map;
                }, {});

            const indentMap = makeMap(indentData, 'total_indent_quantity');
            const allocateMap = makeMap(allocatedData, 'total_allocate_quantity');
            const liftingMap = makeMapLifting(liftingArray, 'total_lifted_quantity');

            const allKeys = new Set([
                ...Object.keys(indentMap),
                ...Object.keys(allocateMap),
                ...Object.keys(liftingMap),
            ]);

            const finalData = Array.from(allKeys).map((key) => {
                const [user_id, crop_code] = key.split('-');
                return {
                user_id,
                crop_code,
                total_indent_quantity: indentMap[key]?.total_indent_quantity || 0,
                total_allocate_quantity: allocateMap[key]?.total_allocate_quantity || 0,
                total_lifted_quantity: liftingMap[key]?.total_lifted_quantity || 0,
                };
            });

            const cropCodes = finalData.map((row) => row.crop_code).filter(Boolean);
            const cropRecords = await db.cropModel.findAll({
                attributes: ['crop_code', 'crop_name'],
                where: { crop_code: cropCodes },
                raw: true,
            });

            const cropNameMap = cropRecords.reduce((map, user) => {
                map[user.crop_code] = user.crop_name;
                return map;
            }, {});

            let finalDataWithNames = finalData.map((row) => ({
                ...row,
                crop_name: cropNameMap[row.crop_code] || null,
            }));

            // Sort by total_indent_quantity in descending order
            finalDataWithNames.sort((a, b) => b.total_indent_quantity - a.total_indent_quantity);
            return response(res, status.DATA_AVAILABLE, 200, finalDataWithNames.length ? finalDataWithNames : [dummyData]);
                
        }catch(err){
            console.log(err)
            return res.send({
                status:false,
                message:"Something went's wrong"
            })
        }
    }



    async indentOfBreederseedFilters(body) {
        const { search, loginedUserid } = body;
        const whereCondition = {};
        if (search?.year) whereCondition.year = search.year;
        if (search?.season) whereCondition.season = search.season;
        if (search?.crop_code) whereCondition.crop_code = search.crop_code;
        if (search?.group_code) whereCondition.group_code = search.group_code;
        if (search?.graphType === 'indenter') {
            whereCondition.user_id = loginedUserid.id;
        } else if (loginedUserid?.crop_group_code) {
            whereCondition.group_code = { [Op.like]: `${loginedUserid?.crop_group_code}%` };
        }
        return whereCondition;
    }
    
    async seedProcessingRegisterFilters(body) {
        const { search, loginedUserid } = body;
        const whereCondition = {};
        if (search?.year) whereCondition.year = search.year;
        if (search?.season) whereCondition.season = search.season;
        if (search?.crop_code) whereCondition.crop_code = search.crop_code;
        if (search?.group_code) whereCondition.crop_code = { [Op.like]: `${search.group_code}%` };
        if (search?.graphType === 'indenter') {
          whereCondition.user_id = loginedUserid.id;
        }else if (loginedUserid?.crop_group_code) {
          whereCondition.crop_code = { [Op.like]: `${loginedUserid?.crop_group_code}%` };
        }
        return whereCondition;
    }
    
    async allocationToIndentorSeedFilters(body) {
        const { search, loginedUserid } = body;
        const whereCondition = {};
        if (search?.year) whereCondition.year = search.year;
        if (search?.season) whereCondition.season = search.season;
        if (search?.crop_code) whereCondition.crop_code = search.crop_code;
        if (search?.group_code) whereCondition.crop_group_code = search.group_code;
        if (search?.graphType === 'indenter') {
        //   whereCondition.user_id = loginedUserid.id; // in joining table
        }else
        if (loginedUserid?.crop_group_code) {
          whereCondition.crop_group_code = { [Op.like]: `${loginedUserid?.crop_group_code}%` };
        }
        return whereCondition;
    }
    
    async liftingSeedDetailsFilters(body) {
        const { search, loginedUserid } = body;
        const whereCondition = {
            production_type: { [Op.like]: '%ational' }
        };
        if (search?.year) whereCondition.year = search.year;
        if (search?.season) whereCondition.season = search.season;
        if (search?.crop_code) whereCondition.crop_code = search.crop_code;
        if (search?.group_code) whereCondition.crop_code = { [Op.like]: `${search.group_code}%` };
    
        if (search?.graphType === 'indenter') {
          whereCondition.indentor_id = loginedUserid.id
        }
        //  else if (search?.graphType === 'nodal') {
        //   whereCondition.crop_code = { [Op.like]: `${search.crop_type}%` };
        // }
        // else if (search?.graphType === 'oil-seeds') {
        //   // whereCondition.crop_code = { [Op.like]: `A04%` };
        //   whereCondition.crop_code = { [Op.like]: `${loginedUserid?.crop_group_code}%` };
        // }
        else if (search?.graphType === 'bspc') {
          const bspcPerform1Data = await bspProformaOneModel.findOne({
            attributes: ['year', 'season', 'crop_code'],
            include: [
              {
                model: bspProformaOneBspcModel,
                attributes: [],
                where: { bspc_id: loginedUserid.id }
              }
            ],
            raw: false,
          });
          if (!bspcPerform1Data) return null;
    
          whereCondition.user_id = loginedUserid.id;
          if (bspcPerform1Data?.dataValues?.year) whereCondition.year = bspcPerform1Data?.dataValues.year;
          if (bspcPerform1Data?.dataValues?.season) whereCondition.season = bspcPerform1Data?.dataValues.season;
          if (bspcPerform1Data?.dataValues?.crop_code) whereCondition.crop_code = bspcPerform1Data?.dataValues.crop_code;
        } else if (search?.graphType === 'BR') {
          // PDPc do later
        } else if (loginedUserid?.crop_group_code) {
          whereCondition.crop_code = loginedUserid?.crop_group_code;
          // whereCondition.is_freeze = 1;
          // whereCondition.is_variety_submitted = 1;
        }
        return whereCondition;
    }


    async getSpaList(req,res){
        try{
             const {year, season,group_code,loginedUserid } = req.body || {}

             const spaCondition={
                 year:year,
                 season:season,
                 is_active:1,
                state_code:loginedUserid.state_id,
             };
            const spaDataList = await db.indentOfSpa.findAll({
                where: spaCondition,
                include: [
                    {
                        model:db.userModel,
                      
                        attributes:['name','agency_id'],
                        required:true,
                        include:[
                           {
                               model:db.agencyDetailModel,
                                 where:{
                                        state_id:loginedUserid.state_id,
                                    },
                               attributes:[
                                'agency_name','contact_person_name','contact_person_mobile',
                                'email','block_id','district_id','state_id'
                               ],
                               include:[
                                {
                                    model:db.districtModel,
                                    attributes:['district_name']
                                },
                                {
                                    model:db.stateModel,
                                    attributes:['state_name']
                                },
                                {
                                    model:db.block,
                                    attributes:['block_name']
                                }
                               ]

                           } 
                        ]
                    }
                ],
                // raw: false,
                nest: true
            });

  


            const groupedData = spaDataList.reduce((acc, item) => {
                    const userId = item.user_id;
                    const plainItem = item.toJSON();

                    if (!acc[userId]) {
                        acc[userId] = {
                            ...plainItem,
                            total_indent_quantity: 0
                        };
                    }
                    acc[userId].total_indent_quantity += Number(item.indent_quantity || 0);
                    return acc;
                }, {});
            const result = Object.values(groupedData);

            const data=result.map((item)=>{
                return {
                    spa_name:item?.user?.agency_detail?.agency_name,
                    spa_code:item?.spa_code,
                    state:item.user?.agency_detail?.m_state?.state_name,
                    district:item?.user?.agency_detail?.m_district?.district_name,
                    block_name:item?.user?.agency_detail?.m_block?.block_name,
                    digination_of_contact_person:item?.user?.agency_detail?.contact_person_name,
                    mobile:item.user?.agency_detail?.contact_person_mobile,
                    email:item.user?.agency_detail?.email,
                    status:item.is_active
                }
            })
             return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
            console.log(err);
               return response(res, status.DATA_NOT_AVAILABLE, 200, err.message);
        }
    }

    async getStateListByYearSeason(req,res){
        try{
            const {year,season}=req.body;
             const spaCondition={
                 year:year,
                 season:season,
                 is_active:1
             };
            const spaDataList = await db.indentOfSpa.findAll({
                where: spaCondition,
                attributes:['state_code',[Sequelize.col('m_state.state_name'), 'state_name']],
                include:[
                    {
                        model:db.stateModel

                    }
                ],
                group:[
                    'm_state.state_name',
                    'm_state.state_code'
                ]
            });

             return response(res, status.DATA_AVAILABLE, 200, data);


        }catch(err){
            console.log(err)
             return res.send({
                status:false,
                message:"Something went's wrong"
            })
        }
    }

}

module.exports=new DashboarController()