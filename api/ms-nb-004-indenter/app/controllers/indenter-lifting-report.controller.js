require('dotenv').config()
const { promises } = require('nodemailer/lib/xoauth2');
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const db = require("../models");
const { Sequelize,Op } = require("sequelize");


class IndenterLiftingReport{
    /**
     * @method getIndenterLiftingYear
     * @desc Get All Year List of Indenter
     * @param {*} req 
     * @param {*} res 
     * @returns 
     */
    async getIndenterLiftingYear(req,res){
        try{

            const userId=req.body.loginedUserid.id;
            const indenterBreederSeed=await db.indenterModel.findAll({
                where: {
                    user_id: userId,
                    is_active:1
                },
                attributes: ['year'],
                group: ['year'],
                order: [['year', 'DESC']]
            });

            const formattedData = indenterBreederSeed.map(item => ({
                year_name:`${item.year}-${item.year + 1}`,
                year: item.year
            }));

            return response(res, status.DATA_AVAILABLE, 200,formattedData);
        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, []);
        }
    }
    /**
     * @method getIndenterLiftingSeason
     * @desc On the basies of year Get the list of season
     * @param {*} req 
     * @param {*} res 
     * @returns 
     */

    async getIndenterLiftingSeason(req,res){
        try{
              const { year } = req.query;
              const userId = req.body.loginedUserid.id;
              const indenterBreederSeed=await db.indenterModel.findAll({
                 where  : {
                    user_id: userId,
                    is_active:1,
                    year:year 
                },
                include: [
                    {
                        model: db.seasonModel,
                        required: true,
                        attributes: []
                    }
                ],
                attributes: [
                    [Sequelize.col('m_season.season'), 'season_name'],
                    [Sequelize.col('m_season.season_code'), 'season_code']
                ],
                group: ['m_season.season','m_season.season_code'],
                raw:true
            });


             const formattedData = indenterBreederSeed.map(item => ({
                season_name: item.season_name,
                season_code: item.season_code
            }));
            formattedData.sort((a, b) =>
                a.season_name.localeCompare(b.season_name)
            );
            return response(res, status.DATA_AVAILABLE, 200, formattedData);
        }catch(err){
            console.log(err)
            return response(res, status.DATA_NOT_AVAILABLE, 500, err.message);
        }
    }
    /**
     * @method getIndenterLiftingCrop
     * @desc Get All Crop List on the Basies of Year and Season
     * @param {*} req 
     * @param {*} res 
     * @returns 
     */

    async getIndenterLiftingCrop(req,res){
        try{

            const { season, year } = req.query;
            const userId = req.body.loginedUserid.id;
            const data = await db.indenterModel.findAll({
                where: {
                    user_id: userId,
                    is_active: 1,
                    season: season,
                    year: year
                },
                attributes: [
                    [Sequelize.fn('DISTINCT', Sequelize.col('m_crop.crop_name')), 'crop_name'],
                    ['crop_code', 'crop_code']
                ],
                include: [
                    {
                        model: db.cropModel,
                        attributes: []
                    }
                ],
                order: [[Sequelize.col('m_crop.crop_name'), 'ASC']],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200,data);
        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, []);
        }
    }

    /**
     * @method getIndenterLiftingList
     * @desc Get List of Indenter on the basies of Year season and crop(Optional)
     * @param {*} req 
     * @param {*} res 
     * @returns 
     */
    async getIndenterLiftingList(req, res) {
        try {
            const { year, season, crop_code } = req.body;
            const userId = req.body.loginedUserid.id;
            const whereCondition = {
                year,
                season,
            };
            if (crop_code && crop_code.length) {
                whereCondition.crop_code = { [Op.in]: crop_code };
            }
            const [indenterData, allocationData, liftingData] = await Promise.all([

                db.indenterModel.findAll({
                    attributes: [
                        'crop_code',
                        'variety_code',
                        [Sequelize.col('indent_of_brseed_line.variety_code_line'), 'variety_line_code'],
                        [Sequelize.fn('SUM', Sequelize.col('indent_quantity')), 'indenter_quantity']
                    ],
                    where: {
                        ...whereCondition,
                        user_id: userId
                    },
                    include: [
                        {
                            model: db.indentOfBrseedLines,
                            attributes: []
                        }
                    ],
                    group: ['crop_code', 'variety_code', 'indent_of_brseed_line.variety_code_line'],
                    raw: true
                }),

                db.allocationToIndentorSeed.findAll({
                    attributes: [
                        'crop_code',
                        'variety_code',
                        'variety_line_code',
                        [Sequelize.fn('SUM',
                            Sequelize.col('allocation_to_indentor_for_lifting_seed_production_cnters.qty')
                        ), 'allocation_quantity']
                    ],
                    where: {
                        ...whereCondition,
                        is_active: 1,
                        // is_variety_submitted: 1
                    },
                    include: [{
                        model: db.allocationToIndentorProductionCenterSeed,
                        required:true,
                        where:{
                            indent_of_breeder_id:userId
                        },
                        attributes: []
                    }],
                    group: ['crop_code', 'variety_code', 'variety_line_code'],
                    raw: true
                }),

            db.liftingSeedDetailsModel.findAll({
                            attributes: [
                                'variety_code',
                                'variety_line_code',
                                'crop_code',
                                // 'no_of_bag',
                                // 'bag_weight',
                               [
                                    Sequelize.fn(
                                        'SUM',
                                        Sequelize.literal(
                                            'CAST("lifting_tag_number"."no_of_bags" AS NUMERIC) * "lifting_tag_number"."tag_size"'
                                        )
                                    ),
                                    'lifting_quantity'
                                ]
                            ],

                            include: [
                                {
                                    model: db.liftingTagNumberModel,
                                    attributes: [],
                                    required: true
                                }
                            ],

                            where: {
                                ...whereCondition,
                                indentor_id: userId
                            },

                            group: [
                                'lifting_seed_details.variety_code',
                                'lifting_seed_details.variety_line_code',
                                'lifting_seed_details.crop_code'
                            ],

                            raw: true
                        })

            ]);



            const parentMap = {};
            // ===================== 4. Parent Line =====================
            const parentialLine = await db.varietLineModel.findAll({
                attributes: ['line_variety_code', 'line_variety_name'],
                raw: true
            });
            parentialLine.forEach(item => {
                parentMap[item.line_variety_code] = item.line_variety_name;
            });

            const varietyNameMap = {};
            const varietyData = await db.varietyModel.findAll({
                attributes: ['variety_code', 'variety_name'],
                raw: true,
            });

            varietyData.forEach(v => {
                varietyNameMap[v.variety_code] = v.variety_name;
            });

            const cropNameMap={};
            const cropData=await db.cropModel.findAll({
                where:{
                    is_active:1
                },
                attributes:['crop_code','crop_name'],
                raw:true
            });
            cropData.forEach(c => {
                cropNameMap[c.crop_code] = c.crop_name;
            });
            const cropMap = new Map();
            const getCrop = (cropCode) => {
                if (!cropMap.has(cropCode)) {
                    cropMap.set(cropCode, {
                        crop_name: cropNameMap[cropCode] || '',
                        crop_code: cropCode,
                        variety_data: []
                    });
                }
                return cropMap.get(cropCode);
            };

            const getVariety = (cropObj, varietyCode) => {
                let variety = cropObj.variety_data.find(v => v.variety_code === varietyCode);
                if (!variety) {
                    variety = {
                        variety_name: varietyNameMap[varietyCode] || '',
                        variety_code: varietyCode,
                        variety_line_data: []
                    };
                    cropObj.variety_data.push(variety);
                }
                return variety;
            };

            const getLine = (varietyObj, lineCode) => {
                let line = varietyObj.variety_line_data.find(l => l.variety_line_code === lineCode);
                if (!line) {
                    line = {
                        variety_line_name: parentMap[lineCode] || '',
                        variety_line_code:(lineCode)? lineCode:'',
                        indenter_quantity: 0,
                        allocation_quantity: 0,
                        lifting_quantity: 0,
                        lifting_percentage: 0
                    };
                    varietyObj.variety_line_data.push(line);
                }
                return line;
            };

            // ---- INDENTER ----
            indenterData.forEach(item => {
                const crop = getCrop(item.crop_code);
                const variety = getVariety(crop, item.variety_code);
                const line = getLine(variety, item.variety_line_code);
                line.indenter_quantity += Number(item.indenter_quantity || 0);
            });

            // ---- ALLOCATION ----
            allocationData.forEach(item => {
                const crop = getCrop(item.crop_code);
                const variety = getVariety(crop, item.variety_code);
                const line = getLine(variety, item.variety_line_code);
                line.allocation_quantity += Number(item.allocation_quantity || 0);
            });

            liftingData.forEach(item => {
                const crop = getCrop(item.crop_code);
                const variety = getVariety(crop, item.variety_code);
                const line = getLine(variety, item.variety_line_code); 
                // line.lifting_quantity += Number(item.lifting_quantity || 0);
                line.lifting_quantity += ( item.crop_code?.startsWith('A')
                  ? Number(item.lifting_quantity || 0) / 100
                  : Number(item.lifting_quantity || 0) 
                );
            });

            cropMap.forEach(crop => {
                crop.variety_data.forEach(variety => {
                    variety.variety_line_data.forEach(line => {
                        line.lifting_percentage =
                            line.allocation_quantity > 0
                                ? ((line.lifting_quantity / line.allocation_quantity) * 100).toFixed(2)
                                : 0;
                    });
                });
            });

            const finalData = Array.from(cropMap.values());
            return response(res, status.DATA_AVAILABLE, 200, finalData);

        } catch (err) {
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, []);
        }
    }



    async getSpaWiseIndenterLiftingCrop(req,res){
        try{
            const { season, year,spa_id } = req.query;
            const userId = req.body.loginedUserid.id;
              const state_id = req.body.loginedUserid.state_id;
            console.log(userId)
            const data = await db.indentOfSpa.findAll({
                where: {
                    // indenter_id:userId,
                    state_code:state_id,
                    spa_code: spa_id,
                    is_active: 1,
                    season: season,
                    year: year
                },
                attributes: [
                    [Sequelize.fn('DISTINCT', Sequelize.col('m_crop.crop_name')), 'crop_name'],
                    ['crop_code', 'crop_code']
                ],
                include: [
                    {
                        model: db.cropModel,
                        attributes: []
                    }
                ],
                order: [[Sequelize.col('m_crop.crop_name'), 'ASC']],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200,data);
        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, []);
        }
    }

    async getSpaList(req,res){
        try{
            const { season, year } = req.query;
             const state_id = req.body.loginedUserid.state_id;
             const userId=req.body.loginedUserid.id;
            const data = await db.indentOfSpa.findAll({
                    where: {
                        season,
                        year,
                        is_active: 1,
                        indenter_id: userId
                    },
                    include: [
                        {
                            model: db.userModel,
                            attributes: [],
                            required: true,
                            where: {
                                user_type: 'SPA'
                            },
                            include: [
                                {
                                    model: db.agencyDetailModel,
                                    attributes: [],
                                    required: true,
                                    where: {
                                        state_id
                                    }
                                }
                            ]
                        }
                    ],
                    attributes: [
                        [Sequelize.col('user.id'), 'spa_id'],
                        [Sequelize.col('user.name'), 'spa_name'],
                        [Sequelize.col('user.spa_code'), 'spa_code']
                    ],
                    group: [
                        'user.id',
                        'user.name',
                        'user.spa_code'
                    ],
                    raw: true
                });

                return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, []);
        }
    }

    // async getSpaWiseIndenterLifitingReport(req,res){
    //       try {
    //         const { year, season, crop_code } = req.body;
    //         const userId = req.body?.loginedUserid?.id;
    //         const state_id = req.body?.loginedUserid?.state_id;
    //         const whereCondition = {
    //             year,
    //             season,
    //         };
    //         if (crop_code && crop_code?.length) {
    //             whereCondition.crop_code = { [Op.in]: crop_code };
    //         }
    //         const [indenterData, allocationData, liftingData] = await Promise.all([

    //             db.indentOfSpa.findAll({
    //                 attributes: [
    //                     'crop_code',
    //                     'variety_code',
    //                     'spa_code',
    //                     [Sequelize.col('indent_of_spa_line.variety_code_line'), 'variety_line_code'],
    //                     [Sequelize.fn('SUM', Sequelize.col('indent_quantity')), 'indenter_quantity']
    //                 ],
    //                 where: {
    //                     ...whereCondition,
    //                      state_code: state_id
    //                 },
    //                 include: [
    //                     {
    //                         model: db.indentOfSpaLinesModel,
    //                         attributes: []
    //                     }
    //                 ],
    //                 group: [
    //                     'crop_code',
    //                     'variety_code',
    //                     'spa_code',
    //                     'indent_of_spa_line.variety_code_line'
    //                 ],
    //                 raw: true
    //             }),

    //             db.allocationToSPASeed.findAll({
    //                 attributes: [
    //                     'crop_code',
    //                     'variety_code',
    //                     'variety_line_code',
    //                     [
    //                         Sequelize.col(
    //                             'allocation_to_spa_for_lifting_seed_production_cnters.spa_code'
    //                         ),
    //                         'spa_code'
    //                     ],
    //                     [
    //                         Sequelize.fn(
    //                             'SUM',
    //                             Sequelize.col(
    //                                 'allocation_to_spa_for_lifting_seed_production_cnters.qty'
    //                             )
    //                         ),
    //                         'allocation_quantity'
    //                     ]
    //                 ],
    //                 where: {
    //                     ...whereCondition,
    //                     is_active: 1
    //                 },
    //                 include: [
    //                     {
    //                         model: db.allocationToSPAProductionCenterSeed,
    //                         required: true,
    //                         where: {
    //                             state_code: state_id
    //                         },
    //                         attributes: [],
    //                         // include: [
    //                         //     {
    //                         //         model: db.userModel,
    //                         //         required: true,
    //                         //         attributes: []
    //                         //     }
    //                         // ]
    //                     }
    //                 ],
    //                 group: [
    //                     'crop_code',
    //                     'variety_code',
    //                     'variety_line_code',
    //                     'allocation_to_spa_for_lifting_seed_production_cnters.spa_code'
    //                 ],
    //                 raw: true
    //             }),
    //             db.liftingSeedDetailsModel.findAll({
    //                 attributes: [
    //                     'crop_code',
    //                     'variety_code',
    //                     'variety_line_code',
    //                     'spa_code',
    //                     [
    //                         Sequelize.fn(
    //                             'SUM',
    //                             Sequelize.literal('no_of_bag * bag_weight')
    //                         ),
    //                         'lifting_quantity'
    //                     ]
    //                 ],
    //                 where: {
    //                     ...whereCondition,
    //                     indentor_id: userId
    //                 },
    //                 group: [
    //                     'crop_code',
    //                     'variety_code',
    //                     'variety_line_code',
    //                     'spa_code'
    //                 ],
    //                 raw: true
    //             })
    //         ]);

    //         const parentMap = {};
    //         // ===================== 4. Parent Line =====================
    //         const parentialLine = await db.varietLineModel.findAll({
    //             attributes: ['line_variety_code', 'line_variety_name'],
    //             raw: true
    //         });
    //         parentialLine.forEach(item => {
    //             parentMap[item.line_variety_code] = item.line_variety_name;
    //         });

    //         const varietyNameMap = {};
    //         const varietyData = await db.varietyModel.findAll({
    //             attributes: ['variety_code', 'variety_name'],
    //             raw: true,
    //         });

    //         varietyData?.forEach(v => {
    //             varietyNameMap[v.variety_code] = v.variety_name;
    //         });

    //         const spaData=await db.userModel.findAll({
    //             where:{
    //                 is_active:1,
    //                 user_type:"SPA"
    //             },
    //             include:[
    //                 {
    //                     model:db.agencyDetailModel,
    //                     attributes:[
    //                         'agency_name'
    //                     ]
    //                 }
    //             ]
    //         });
    //         const spaNameMap={};
    //         spaData.forEach(spa=>{
    //             spaNameMap[spa.spa_code]=spa?.agency_detail?.agency_name
    //         })


    //         const cropNameMap={};
    //         const cropData=await db.cropModel.findAll({
    //             where:{
    //                 is_active:1
    //             },
    //             attributes:['crop_code','crop_name'],
    //             raw:true
    //         });
    //         cropData.forEach(c => {
    //             cropNameMap[c.crop_code] = c.crop_name;
    //         });
            


    //         const spaMap = new Map();
    //         const getSpa = (spaCode, spaName = '') => {
    //             if (!spaMap.has(spaCode)) {
    //                 spaMap.set(spaCode, {
    //                     spa_code: spaCode,
    //                     spa_name: spaNameMap[spaCode],
    //                     crop_data: []
    //                 });
    //             }
    //             return spaMap.get(spaCode);
    //         };

    //         const getCrop = (spaObj, cropCode) => {
    //             let crop = spaObj.crop_data.find(
    //                 c => c.crop_code === cropCode
    //             );

    //             if (!crop) {
    //                 crop = {
    //                     crop_code: cropCode,
    //                     crop_name: cropNameMap[cropCode] || '',
    //                     variety_data: []
    //                 };

    //                 spaObj.crop_data.push(crop);
    //             }

    //             return crop;
    //         };

    //         const getVariety = (cropObj, varietyCode) => {
    //             let variety = cropObj.variety_data.find(
    //                 v => v.variety_code === varietyCode
    //             );

    //             if (!variety) {
    //                 variety = {
    //                     variety_code: varietyCode,
    //                     variety_name: varietyNameMap[varietyCode] || '',
    //                     parental_line_data: []
    //                 };

    //                 cropObj.variety_data.push(variety);
    //             }

    //             return variety;
    //         };

    //         const getParentalLine = (varietyObj, lineCode) => {
    //             let line = varietyObj.parental_line_data.find(
    //                 p => p.parental_line_code === lineCode
    //             );

    //             if (!line) {
    //                 line = {
    //                     parental_line_code: lineCode || '',
    //                     parental_line_name: parentMap[lineCode] || '',
    //                     indenter_quantity: 0,
    //                     allocation_quantity: 0,
    //                     lifting_quantity: 0,
    //                     lifting_percentage: 0
    //                 };

    //                 varietyObj.parental_line_data.push(line);
    //             } 

    //             return line;
    //         };
    //         // ---- INDENTER ----
    //         // indenterData.forEach(item => {
    //         //     const crop = getCrop(item.crop_code);
    //         //     const variety = getVariety(crop, item.variety_code);
    //         //     const line = getLine(variety, item.variety_line_code);
    //         //     line.indenter_quantity += Number(item.indenter_quantity || 0);
    //         // });
    //         indenterData?.forEach(item => {
    //             const spa = getSpa( 
    //                 item.spa_code,
    //                 item.spa_name || item.agency_name || ''
    //             );

    //             const crop = getCrop(spa, item.crop_code);
    //             const variety = getVariety(crop, item.variety_code);
    //             const line = getParentalLine(
    //                 variety,
    //                 item.variety_line_code
    //             );

    //             line.indenter_quantity += Number(
    //                 item.indenter_quantity || 0
    //             );
    //         });

    //         // ---- ALLOCATION ----
    //         // allocationData.forEach(item => {
    //         //     const crop = getCrop(item.crop_code);
    //         //     const variety = getVariety(crop, item.variety_code);
    //         //     const line = getLine(variety, item.variety_line_code);
    //         //     line.allocation_quantity += Number(item.allocation_quantity || 0);
    //         // });
    //         allocationData?.forEach(item => {
    //             const spa = getSpa(
    //                 item.spa_code,
    //                 item.agency_name || ''
    //             );

    //             const crop = getCrop(spa, item.crop_code);
    //             const variety = getVariety(crop, item.variety_code);
    //             const line = getParentalLine(
    //                 variety,
    //                 item.variety_line_code
    //             );

    //             line.allocation_quantity += Number(
    //                 item.allocation_quantity || 0
    //             );
    //         });

    //         // liftingData.forEach(item => {
    //         //     const crop = getCrop(item.crop_code);
    //         //     const variety = getVariety(crop, item.variety_code);
    //         //     const line = getLine(variety, item.variety_line_code); 
    //         //     // line.lifting_quantity += Number(item.lifting_quantity || 0);
    //         //     line.lifting_quantity += ( item.crop_code?.startsWith('A')
    //         //       ? Number(item.lifting_quantity || 0) / 100
    //         //       : Number(item.lifting_quantity || 0) / 100
    //         //     );
    //         // });
    //        liftingData?.forEach(item => {
    //             const spa = getSpa(
    //                 item.spa_code,
    //                 item.spa_name || ''
    //             );

    //             const crop = getCrop(spa, item.crop_code);
    //             const variety = getVariety(crop, item.variety_code);
    //             const line = getParentalLine(
    //                 variety,
    //                 item.variety_line_code
    //             );

    //             line.lifting_quantity +=
    //                 Number(item.lifting_quantity || 0) / 100;
    //         });

    //        spaMap?.forEach(spa => {
    //         spa?.crop_data?.forEach(crop => {
    //             crop?.variety_data?.forEach(variety => {
    //                 variety?.parental_line_data?.forEach(line => {
    //                     line.lifting_percentage =
    //                         line.allocation_quantity > 0
    //                             ? Number(
    //                                 (
    //                                     (line.lifting_quantity /
    //                                         line.allocation_quantity) *
    //                                     100
    //                                 ).toFixed(2)
    //                             )
    //                             : 0;
    //                 });
    //             });
    //         });
    //     });


    //         const finalData = Array.from(spaMap?.values());
    //         return response(res, status.DATA_AVAILABLE, 200, finalData);

    //     } catch (err) {
    //         console.log(err);
    //         return response(res, status.DATA_NOT_AVAILABLE, 500, []);
    //     }
    // }

    async getSpaWiseIndenterLifitingReport(req, res) {
        try {
            const { year, season, crop_code } = req.body;
            const userId = req.body?.loginedUserid?.id;
            const state_id = req.body?.loginedUserid?.state_id;

            const whereCondition = { year, season, ...(crop_code?.length && { crop_code: { [Op.in]: crop_code } }) };

            const [indenterData, allocationData, liftingData, parentialLine, varietyData, spaData, cropData] = await Promise.all([
                db.indentOfSpa.findAll({
                    attributes: ['crop_code', 'variety_code', 'spa_code',
                    [Sequelize.col('indent_of_spa_line.variety_code_line'), 'variety_line_code'], 
                    [Sequelize.fn('SUM', Sequelize.col('indent_quantity')), 'indenter_quantity']],
                    where: { ...whereCondition, state_code: state_id },
                    include: [{ model: db.indentOfSpaLinesModel, attributes: [] }],
                    group: ['crop_code', 'variety_code', 'spa_code', 'indent_of_spa_line.variety_code_line'],
                    raw: true
                }),
                db.allocationToSPASeed.findAll({
                    attributes: ['crop_code', 'variety_code', 'variety_line_code', [Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.spa_code'), 'spa_code'], [Sequelize.fn('SUM', Sequelize.col('allocation_to_spa_for_lifting_seed_production_cnters.qty')), 'allocation_quantity']],
                    where: { ...whereCondition, is_active: 1 },
                    include: [{ model: db.allocationToSPAProductionCenterSeed, required: true, where: { state_code: state_id }, attributes: [] }],
                    group: ['crop_code', 'variety_code', 'variety_line_code', 'allocation_to_spa_for_lifting_seed_production_cnters.spa_code'],
                    raw: true
                }),

                db.liftingSeedDetailsModel.findAll({
                    attributes: [
                        'variety_code',
                        'variety_line_code',
                        'crop_code',
                        'spa_code',
                        [
                            Sequelize.fn(
                                'SUM',
                                Sequelize.literal(
                                    'CAST("lifting_tag_number"."no_of_bags" AS NUMERIC) * "lifting_tag_number"."tag_size"'
                                )
                            ),
                            'lifting_quantity'
                        ]
                    ],

                    include: [
                        {
                            model: db.liftingTagNumberModel,
                            attributes: [],
                            required: true
                        }
                    ],

                    where: {
                        ...whereCondition,
                        indentor_id: userId
                    },

                    group: [
                        'lifting_seed_details.variety_code',
                        'lifting_seed_details.variety_line_code',
                        'lifting_seed_details.crop_code',
                        'lifting_seed_details.spa_code'
                    ],

                    raw: true
                }),
                db.varietLineModel.findAll({ attributes: ['line_variety_code', 'line_variety_name'], raw: true }),
                db.varietyModel.findAll({ where:{is_active:1}, attributes: ['variety_code', 'variety_name'], raw: true }),
                db.userModel.findAll({ where: { is_active: 1, user_type: "SPA" }, include: [{ model: db.agencyDetailModel, attributes: ['agency_name'] }] }),
                db.cropModel.findAll({ where: { is_active: 1 }, attributes: ['crop_code', 'crop_name'], raw: true })
            ]);

            const maps = {
                parent: Object.fromEntries(parentialLine.map(i => [i.line_variety_code, i.line_variety_name])),
                variety: Object.fromEntries(varietyData.map(i => [i.variety_code, i.variety_name])),
                spa: Object.fromEntries(spaData.map(i => [i.spa_code, i.agency_detail?.agency_name])),
                crop: Object.fromEntries(cropData.map(i => [i.crop_code, i.crop_name]))
            };

            const spaMap = new Map();

            const getOrCreate = (spaCode, cropCode, varCode, lineCode) => {
                if (!spaMap.has(spaCode)) spaMap.set(spaCode, { spa_code: spaCode, spa_name: maps.spa[spaCode], crop_data: [] });
                const spa = spaMap.get(spaCode);
                
                let crop = spa.crop_data.find(c => c.crop_code === cropCode) || spa.crop_data[spa.crop_data.push({ crop_code: cropCode, crop_name: maps.crop[cropCode], variety_data: [] }) - 1];
                let vry = crop.variety_data.find(v => v.variety_code === varCode) || crop.variety_data[crop.variety_data.push({ variety_code: varCode, variety_name: maps.variety[varCode], parental_line_data: [] }) - 1];
                let line = vry.parental_line_data.find(l => l.parental_line_code === lineCode) || vry.parental_line_data[vry.parental_line_data.push({ parental_line_code: lineCode, parental_line_name: maps.parent[lineCode] || '', indenter_quantity: 0, allocation_quantity: 0, lifting_quantity: 0, lifting_percentage: 0 }) - 1];
                
                return line;
            };
            indenterData.forEach(i => getOrCreate(i.spa_code, i.crop_code, i.variety_code, i.variety_line_code).indenter_quantity += Number(i.indenter_quantity || 0));
            allocationData.forEach(i => getOrCreate(i.spa_code, i.crop_code, i.variety_code, i.variety_line_code).allocation_quantity += Number(i.allocation_quantity || 0));
            liftingData.forEach(i => getOrCreate(i.spa_code, i.crop_code, i.variety_code, i.variety_line_code).lifting_quantity += Number(i.lifting_quantity || 0) / 100);
            spaMap.forEach(spa => spa.crop_data.forEach(c => c.variety_data.forEach(v => v.parental_line_data.forEach(l => {
                l.lifting_percentage = l.allocation_quantity > 0 ? Number(((l.lifting_quantity / l.allocation_quantity) * 100).toFixed(2)) : 0;
            }))));

            return response(res, status.DATA_AVAILABLE, 200, Array.from(spaMap.values()));
        } catch (err) {
            console.error(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, []);
        }
    }
}

module.exports=new IndenterLiftingReport();