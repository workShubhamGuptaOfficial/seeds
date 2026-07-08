require('dotenv').config()
const response = require('../_helpers/response')
const sequelize = require('sequelize');
const { Op } = require('sequelize');
const db = require("../models");
const status = require('../_helpers/status.conf');



class nsrReportController{
   async  getCentreTargetYear(req,res){
    try{
            const data = await db.nsrCentralTargetModel.findAll({
                where: {
                    is_active: 1,
                },
                include: [
                    {
                        model: db.zsrmMfinYearModel,
                        attributes: []
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_fin_year.year'), 'id'],
                    [db.Sequelize.col('m_fin_year.fin_year'), 'year_name'],
                ],
                group: [
                    'm_fin_year.year',
                    'm_fin_year.fin_year'
                ],
                order:[
                    [sequelize.col('m_fin_year.year'), 'DESC']
                ],
                raw: true
            });
        return response(res, status.DATA_AVAILABLE, 200, data);
    }catch(err){
        console.log(err);
      return response(res, status.DATA_NOT_AVAILABLE, 500, {
        status: false,
        message: err.message
      });
    }
   }

   async getImplementingAgencyByYear(req,res){
        try{
                const {year}=req.body;
                const data = await db.nsrCentralTargetModel.findAll({
                    where: {
                        is_active: 1,
                        year: { [Op.in]: year }
                    },
                    include: [
                        {
                            model: db.userModel,
                            attributes: []
                        }
                    ],
                    attributes: [
                        [db.Sequelize.col('user.id'), 'id'],
                        [db.Sequelize.col('user.name'), 'name'],
                    ],
                    group: [
                        'user.id',
                        'user.name'
                    ],
                    order:[
                      [sequelize.col('user.id'), 'ASC']
                    ],
                    raw: true
                });

                return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
                console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                status: false,
                message: err.message
            });
        }
   }

   async getCentreTargetSeedClass(req,res){
        try{
                const {year,implementing_agency}=req.body;
                const data = await db.nsrCentralTargetModel.findAll({
                    where: {
                        is_active: 1,
                        implementing_agency:{ [Op.in]: implementing_agency },
                        year: { [Op.in]: year }
                    },
                    attributes: [
                        [db.Sequelize.col('seed_class'), 'id'],
                        [db.Sequelize.col('seed_class'), 'seed_name'],
                    ],
                    group: [
                        'seed_class',
                    ],
                    order:[
                       [sequelize.col('seed_class'), 'ASC']
                    ],
                    raw: true
                });
                return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                status: false,
                message: err.message
            });
        }
   }
   async  getCentreTargetSeason(req,res){
    try{
        const {year,seed_class,implementing_agency}=req.body;
            const data = await db.nsrCentralTargetModel.findAll({
            where: {
                is_active: 1,
                implementing_agency:{ [Op.in]: implementing_agency },
                year: { [Op.in]: year },
                seed_class:{ [Op.in]: seed_class }
            },
            include:[
                {
                    model:db.seasonModel,
                    attributes:[]
                }
            ],
            attributes: [
                [db.Sequelize.col('m_season.season_code'), 'id'],
                [db.Sequelize.col('m_season.season'), 'season_name'],
            ],
                group: [
                'm_season.season_code',
                'm_season.season'
            ],
            order:[
                [sequelize.col('m_season.season'), 'ASC']
            ],
            raw: true
        });
        return response(res, status.DATA_AVAILABLE, 200, data);
    }catch(err){
        console.log(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500, {
            status: false,
            message: err.message
        });
    }
   }

   async getCentreTargetCropGroup(req,res){
     try{
            const {year,seed_class,implementing_agency,season}=req.body;

            const data = await db.nsrCentralTargetModel.findAll({
                where: {
                    is_active: 1,
                    seed_class:{ [Op.in]: seed_class },
                    implementing_agency:{ [Op.in]: implementing_agency },
                    season:{ [Op.in]: season },
                    year: { [Op.in]: year }
                },
                include:[
                    {
                        model:db.cropGroupModel,
                        attributes:[]
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_crop_group.group_code'), 'id'],
                    [db.Sequelize.col('m_crop_group.group_name'), 'group_name'],
                ],
                group: [
                    'm_crop_group.group_name',
                    'm_crop_group.group_code'
                ],
                order:[
                    [sequelize.col('m_crop_group.group_name'), 'ASC']
                ],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);
            
    }catch(err){
        console.log(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500, {
            status: false,
            message: err.message
        });
    }
   }

   async getCenterTargetCrop(req,res){
     try{
            const {year,seed_class,implementing_agency,season}=req.body;
            const data = await db.nsrCentralTargetModel.findAll({
                where: {
                    is_active: 1,
                    year:{ [Op.in]: year },
                    implementing_agency:{ [Op.in]: implementing_agency },
                    seed_class:{ [Op.in]: seed_class },
                    season:{[Op.in]:season}
                },
                include:[
                    {
                        model:db.cropModel,
                        attributes:[
                            // 'crop_code','crop_name'
                        ]
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_crop.crop_code'), 'id'],
                    [db.Sequelize.col('m_crop.crop_name'), 'crop_name'],
                ],
                group: [
                    'm_crop.crop_code',
                    'm_crop.crop_name'
                ],
                order:[
                    [sequelize.col('m_crop.crop_name'), 'ASC']
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
            
        }catch(err){
            console.log(err);
            return res.send({
                status:false,
                message:"Something went's wrong"
            })
        }
   }

   async getCentreTargetVariety(req,res){
      try{
             const {year,seed_class,season,crop_code,implementing_agency}=req.body;
             const data = await db.nsrCentralTargetModel.findAll({
                where: {
                    is_active: 1,
                     implementing_agency:{ [Op.in]: implementing_agency },
                    year:{ [Op.in]: year },
                    seed_class:{ [Op.in]: seed_class },
                    season:{[Op.in]:season},
                    crop_code:{[Op.in]:crop_code},
                },
                include:[
                        {
                            model:db.varietyModel,
                            attributes:[]
                        }
                    ],
                attributes: [
                    [sequelize.col('m_crop_variety.variety_code'), 'id'],
                    [sequelize.col('m_crop_variety.variety_name'), 'variety_name']
                ],
                group: [
                    'm_crop_variety.variety_code',
                    'm_crop_variety.variety_name'
                ],
                order:[
                     [sequelize.col('m_crop_variety.variety_name'), 'ASC']
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
      }catch(err){
        console.log(err);
        return response(res, status.DATA_NOT_AVAILABLE, 500, {
            status: false,
            message: err.message
        });
      }
   }

   async getCentreTargetReport(req,res){
    try{
        const {year,seed_class,season,crop_code,variety_code,crop_group,implementing_agency}=req.body;
        const data=await db.nsrCentralTargetModel.findAll({
            where:{
                year:year,
                implementing_agency:implementing_agency,
                seed_class:seed_class,
                season:season,
                crop_group:crop_group,
                crop_code:crop_code,
                variety_code:variety_code,
            },
            include:
            [
                {
                    model:db.seasonModel,
                    attributes:['season']
                },
                {
                    model:db.userModel,
                    attributes:['name']
                },
                {
                    model:db.zsrmMfinYearModel,
                    attributes:['fin_year']
                },
                {
                    model: db.cropGroupModel,
                    attributes:['group_code','group_name']
                },
                {
                    model: db.cropModel,
                    attributes:['crop_code','crop_name']
                },
                {
                    model: db.varietyModel,
                    attributes:['variety_name','variety_code']
                }
            ],
            raw:true
        });


        const nsrCentreTargetAgencyData=data.map((item)=>{
            return {
                year:item.year,
                year_name:item['m_fin_year.fin_year'],
                implementing_agency:item.implementing_agency,
                implementing_agency_name:item['user.name'],

                seed_class:item.seed_class,
                seed_class_name:item.seed_class,

                season_name:item['m_season.season'],
                season_code:item.season,


                crop_group_code:item['m_crop_group.group_code'],
                crop_group_name:item['m_crop_group.group_name'],

                crop_code:item['m_crop.crop_code'],
                crop_name:item['m_crop.crop_name'],

                variety_code:item.variety_code,
                variety_name:item['m_crop_variety.variety_name'],

                qty_target:item.qty_target
            }

        });
        const FIELDS = [
           'qty_target'
        ];
        const emptyTotals = () =>
        FIELDS.reduce((a, f) => ({ ...a, [f]: 0 }), { total: 0 });
        const tree = {};
        nsrCentreTargetAgencyData.forEach(row => {
            const {
                year,
                implementing_agency,
                seed_class,
                season,
                crop_group_code,
                crop_code,
                variety_code
            } = row;

            tree[year] ??= {
                year: row.year,
                year_name: row.year_name,
                totals: emptyTotals(),
                implementing_agencies: {}
            };

            tree[year]
                .implementing_agencies[implementing_agency] ??= {

                implementing_agency,
                implementing_agency_name: row.implementing_agency_name,
                totals: emptyTotals(),
                seed_classes: {}
            };

            tree[year]
                .implementing_agencies[implementing_agency]
                .seed_classes[seed_class] ??= {

                seed_class,
                seed_class_name: row.seed_class_name,
                totals: emptyTotals(),
                seasons: {}
            };

            tree[year]
                .implementing_agencies[implementing_agency]
                .seed_classes[seed_class]
                .seasons[season] ??= {

                season,
                season_name: row.season_name,
                totals: emptyTotals(),
                crop_groups: {}
            };

            tree[year]
                .implementing_agencies[implementing_agency]
                .seed_classes[seed_class]
                .seasons[season]
                .crop_groups[crop_group_code] ??= {

                crop_group_code,
                crop_group_name: row.crop_group_name,
                totals: emptyTotals(),
                crops: {}
            };

            tree[year]
                .implementing_agencies[implementing_agency]
                .seed_classes[seed_class]
                .seasons[season]
                .crop_groups[crop_group_code]
                .crops[crop_code] ??= {

                crop_code,
                crop_name: row.crop_name,
                totals: emptyTotals(),
                varieties: {}
            };

            tree[year]
                .implementing_agencies[implementing_agency]
                .seed_classes[seed_class]
                .seasons[season]
                .crop_groups[crop_group_code]
                .crops[crop_code]
                .varieties[variety_code] ??= {

                variety_code,
                variety_name: row.variety_name,
                totals: emptyTotals(),
                records: []
            };

            const yearNode =
                tree[year];
            const agencyNode =
                yearNode.implementing_agencies[implementing_agency];
            const seedNode =
                agencyNode.seed_classes[seed_class];
            const seasonNode =
                seedNode.seasons[season];
            const groupNode =
                seasonNode.crop_groups[crop_group_code];
            const cropNode =
                groupNode.crops[crop_code];
            const varietyNode =
                cropNode.varieties[variety_code];
            FIELDS.forEach(f => {
                const val = Number(row[f] || 0);
                varietyNode.totals[f] += val;
                cropNode.totals[f] += val;
                groupNode.totals[f] += val;
                seasonNode.totals[f] += val;
                seedNode.totals[f] += val;
                agencyNode.totals[f] += val;
                yearNode.totals[f] += val;
            });
            varietyNode.records.push(row);
        });
        const grandTotals = emptyTotals();
        let grandRecords = 0;
        const years = Object.values(tree).map(year => {
            let yearRecords = 0;
            const implementing_agencies =
                Object.values(year.implementing_agencies).map(agency => {
                let agencyRecords = 0;
                const seed_classes =
                    Object.values(agency.seed_classes).map(seed => {
                    let seedRecords = 0;
                    const seasons =
                        Object.values(seed.seasons).map(season => {
                        let seasonRecords = 0;
                        const crop_groups =
                            Object.values(season.crop_groups).map(group => {
                            let groupRecords = 0;
                            const crops =
                                Object.values(group.crops).map(crop => {
                                let cropRecords = 0;
                                const varieties =
                                    Object.values(crop.varieties).map(variety => {
                                    const recordCount =
                                        variety.records.length;
                                    variety.totalRecords = recordCount;
                                    cropRecords += recordCount;
                                    return variety;
                                });
                                crop.totalRecords = cropRecords;
                                groupRecords += cropRecords;
                                return {
                                    ...crop,
                                    varieties
                                };
                            });
                            group.totalRecords = groupRecords;
                            seasonRecords += groupRecords;
                            return {
                                ...group,
                                crops
                            };
                        });
                        season.totalRecords = seasonRecords;
                        seedRecords += seasonRecords;
                        return {
                            ...season,
                            crop_groups
                        };
                    });
                    seed.totalRecords = seedRecords;
                    agencyRecords += seedRecords;
                    return {
                        ...seed,
                        seasons
                    };
                });
                agency.totalRecords = agencyRecords;
                yearRecords += agencyRecords;
                return {
                    ...agency,
                    seed_classes
                };
            });
            year.totalRecords = yearRecords;
            FIELDS.forEach(f => {
                grandTotals[f] += year.totals[f];
            });
            grandRecords += yearRecords;
            return {
                ...year,
                implementing_agencies
            };
        });

        const groupBy = {
            grandTotals,
            totalRecords: grandRecords,
            years
        };


        return response(res, status.DATA_AVAILABLE, 200, groupBy);
    }catch(err){
        console.log(err);
         return response(res, status.DATA_NOT_AVAILABLE, 500, {
            status: false,
            message: err.message
        });
    }
   }


    async getAllNsrYear(req, res) {
        try {
              const userType=req.body.loginedUserid.user_type;
              const user_id = req.body.loginedUserid.id;
              const whereCondition={
                 is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }
            const data = await db.nsrAchievementModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.zsrmMfinYearModel,
                        attributes: []
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_fin_year.year'), 'id'],
                    [db.Sequelize.col('m_fin_year.fin_year'), 'year_name'],
                ],
                group: [
                    'm_fin_year.year',
                    'm_fin_year.fin_year'
                ],
                order:[
                   [sequelize.col('m_fin_year.fin_year'), 'DESC']
                ],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);

        } catch (err) {
            console.log(err);
            return res.send({
                status: false,
                message: "Something went wrong"
             });
        }
    }

    async getAchievementImplementingAgency(req,res){
        try{
            const {year}=req.body;
         const data = await db.nsrAchievementModel.findAll({
                where: {
                    is_active: 1,
                    year: { [Op.in]: year }
                },
                attributes: [],
                include: [
                    {
                        model: db.userModel,
                        attributes: ['id', 'name']
                    }
                ],
                attributes: [
                    [db.Sequelize.col('user.id'), 'id'],
                    [db.Sequelize.col('user.name'), 'user_name'],
                ],
                group: [
                    'user.id',
                    'user.name'
                ],
                raw: true
            });
             return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){

            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                status: false,
                message: err.message
            });
        }
    }



    async getAllNsrSeedClass(req,res){
        try{
              const {year,implementing_agency}=req.body;
              const userType=req.body.loginedUserid.user_type;
              const user_id = req.body.loginedUserid.id;
              const whereCondition={
                 is_active: 1,
                 year: { [Op.in]: year }
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                 whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrAchievementModel.findAll({
                where: whereCondition,
                attributes: [
                    [db.Sequelize.col('seed_class'), 'id'],
                    [db.Sequelize.col('seed_class'), 'seed_name'],
                ],
                group: [
                    'seed_class',
                ],
                order:[
                    [sequelize.col('seed_class'), 'ASC']
                ],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);
            
        }catch(err){
            console.log(err);
            return res.send({
                status:false,
                message:"Something went's wrong"
            })
        }
    }

    async postAllNsrSeason(req,res){
        try{
            //  const user_id = req.body.loginedUserid.id;
            const {year,seed_class,implementing_agency}=req.body;


             const userType=req.body.loginedUserid.user_type;
              const user_id = req.body.loginedUserid.id;
              const whereCondition={
                 is_active: 1,
                year: { [Op.in]: year },
                seed_class:{ [Op.in]: seed_class }
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                 whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrAchievementModel.findAll({
                where: whereCondition,
                include:[
                    {
                        model:db.seasonModel,
                        attributes:[]
                        // attributes:['season_code','season']
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_season.season_code'), 'id'],
                    [db.Sequelize.col('m_season.season'), 'season_name'],
                ],
                 group: [
                    'm_season.season_code',
                    'm_season.season'
                ],
                order:[
                    [sequelize.col('m_season.season'), 'ASC']
                ],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);
            
        }catch(err){
            console.log(err);
            return res.send({
                status:false,
                message:"Something went's wrong"
            })
        }
    }

    async getAllNsrCrop(req,res){
        try{
              const {year,seed_class,season,implementing_agency}=req.body;
               const userType=req.body.loginedUserid.user_type;
              const user_id = req.body.loginedUserid.id;
              const whereCondition={
                 is_active: 1,
                 year:{ [Op.in]: year },
                seed_class:{ [Op.in]: seed_class },
                season:{[Op.in]:season}
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                 whereCondition['user_id']={ [Op.in]: implementing_agency }
              }

             const data = await db.nsrAchievementModel.findAll({
                where: whereCondition,
                include:[
                    {
                        model:db.cropModel,
                        attributes:[
                            // 'crop_code','crop_name'
                        ]
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_crop.crop_code'), 'id'],
                    [db.Sequelize.col('m_crop.crop_name'), 'crop_name'],
                ],
                group: [
                    'm_crop.crop_code',
                    'm_crop.crop_name'
                ],
                order:[
                   [sequelize.col('m_crop.crop_name'), 'ASC']
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
            
        }catch(err){
            console.log(err);
            return res.send({
                status:false,
                message:"Something went's wrong"
            })
        }
    }

    async getAllNsrVariety(req,res){
        try{
             const {year,seed_class,season,crop_code,implementing_agency}=req.body;
              const userType=req.body.loginedUserid.user_type;
              const user_id = req.body.loginedUserid.id;
              const whereCondition={
                    is_active: 1,
                    year:{ [Op.in]: year },
                    seed_class:{ [Op.in]: seed_class },
                    season:{[Op.in]:season},
                    crop_code:{[Op.in]:crop_code},
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                 whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrAchievementModel.findAll({
                where: whereCondition,
                include:[
                        {
                            model:db.varietyModel,
                            attributes:[]
                        }
                    ],
                attributes: [
                    [sequelize.col('m_crop_variety.variety_code'), 'id'],
                    [sequelize.col('m_crop_variety.variety_name'), 'variety_name']
                ],
                group: [
                    'm_crop_variety.variety_code',
                    'm_crop_variety.variety_name'
                ],
                order:[
                   [sequelize.col('m_crop_variety.variety_name'), 'ASC']
                   
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
            
        }catch(err){
            console.log(err);
            return res.send({
                status:false,
                message:"Something went's wrong"
            })
        }
    }

    async getNsrAchievementReport(req, res) {
        try {

            const { year, crop_code, season, seed_class, variety_code,implementing_agency } = req.body;

            const userType = req.body.loginedUserid.user_type;
            const user_id = req.body.loginedUserid.id;

            const whereCondition = {
                is_active: 1,
                year: { [Op.in]: year },
                crop_code: { [Op.in]: crop_code },
                season: { [Op.in]: season },
                seed_class: { [Op.in]: seed_class },
                variety_code: { [Op.in]: variety_code }
            };
            if (userType != 'SD') {
                whereCondition['user_id'] = user_id;
            }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }

            const data = await db.nsrAchievementModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.seasonModel,
                        attributes: ['season']
                    },
                    {
                        model: db.zsrmMfinYearModel,
                        attributes: ['fin_year']
                    },
                    {
                        model: db.cropModel,
                        attributes: ['crop_code', 'crop_name']
                    },
                    {
                        model: db.varietyModel,
                        attributes: ['variety_name', 'variety_code']
                    },
                    {
                        model: db.cityModel,
                        attributes: ['city_name']
                    },
                    {
                        model: db.districtModel,
                        attributes: ['district_name', 'district_code']
                    },
                    {
                        model: db.userModel,
                        attributes: ['name']
                    }
                ],
                order: [
                    ['year', 'DESC']
                ],
                raw: true
            });

            const nsrAchievementReportData = data.map((item) => {

                return {
                    id: item.id,
                    year: item.year,
                    user_name: item['user.name'],
                    user_id: item.user_id,
                    seed_class: item.seed_class,
                    year_name: item['m_fin_year.fin_year'],
                    season: item.season,
                    season_name: item['m_season.season'],
                    crop_code: item.crop_code,
                    crop_name: item['m_crop.crop_name'],
                    variety_code: item.variety_code,
                    variety_name: item['m_crop_variety.variety_name'],
                    storage_location: item.storage_location,
                    storage_location_name: item['m_district.district_name'],
                    city_code: item.city_code,
                    city_name: item['m_city.city_name'],
                    qty_seed_storage: item.qty_seed_storage,
                    duration: item.duration,
                    reason: item.reason,
                    qty_reversed_saar: item.qty_reversed_saar
                };
            });

            const FIELDS = [
                'qty_seed_storage',
                'qty_reversed_saar'
            ];

            const emptyTotals = () =>
                FIELDS.reduce((a, f) => ({
                    ...a,
                    [f]: 0
                }), {
                    total: 0
                });

            const tree = {};
            nsrAchievementReportData?.forEach(row => {

                const {
                    year,
                    user_id,
                    seed_class,
                    season,
                    crop_code
                } = row;

                tree[year] ??= {
                    year: row.year,
                    year_name: row.year_name,
                    totals: emptyTotals(),
                    users: {},
                    seed_classes: {}
                };

                const yearNode = tree[year];
                if (userType == 'SD') {

                    yearNode.users[user_id] ??= {
                        user_id,
                        user_name: row.user_name,
                        totals: emptyTotals(),
                        seed_classes: {}
                    };

                    const userNode = yearNode.users[user_id];

                    userNode.seed_classes[seed_class] ??= {
                        seed_class,
                        totals: emptyTotals(),
                        seasons: {}
                    };

                    const seedNode = userNode.seed_classes[seed_class];

                    seedNode.seasons[season] ??= {
                        season,
                        season_name: row.season_name,
                        totals: emptyTotals(),
                        crops: {}
                    };

                    const seasonNode = seedNode.seasons[season];

                    seasonNode.crops[crop_code] ??= {
                        crop_code,
                        crop_name: row.crop_name,
                        totals: emptyTotals(),
                        records: []
                    };

                    const cropNode = seasonNode.crops[crop_code];

                    FIELDS.forEach(f => {

                        const val = Number(row[f] || 0);

                        cropNode.totals[f] += val;
                        seasonNode.totals[f] += val;
                        seedNode.totals[f] += val;
                        userNode.totals[f] += val;
                        yearNode.totals[f] += val;
                    });

                    cropNode.records.push(row);
                }
                else {

                    yearNode.seed_classes[seed_class] ??= {
                        seed_class,
                        totals: emptyTotals(),
                        seasons: {}
                    };

                    const seedNode = yearNode.seed_classes[seed_class];

                    seedNode.seasons[season] ??= {
                        season,
                        season_name: row.season_name,
                        totals: emptyTotals(),
                        crops: {}
                    };

                    const seasonNode = seedNode.seasons[season];

                    seasonNode.crops[crop_code] ??= {
                        crop_code,
                        crop_name: row.crop_name,
                        totals: emptyTotals(),
                        records: []
                    };

                    const cropNode = seasonNode.crops[crop_code];

                    FIELDS.forEach(f => {

                        const val = Number(row[f] || 0);

                        cropNode.totals[f] += val;
                        seasonNode.totals[f] += val;
                        seedNode.totals[f] += val;
                        yearNode.totals[f] += val;
                    });

                    cropNode.records.push(row);
                }
            });

        
            const grandTotals = emptyTotals();
            let grandRecords = 0;

            const years = Object.values(tree).map(year => {
                if (userType == 'SD') {

                    let yearRecords = 0;

                    const users = Object.values(year.users).map(user => {

                        let userRecords = 0;

                        const seed_classes = Object.values(user.seed_classes).map(seed => {

                            let seedRecords = 0;

                            const seasons = Object.values(seed.seasons).map(season => {

                                let seasonRecords = 0;

                                const crops = Object.values(season.crops).map(crop => {

                                    const recordCount = crop.records.length;

                                    crop.totalRecords = recordCount;

                                    seasonRecords += recordCount;

                                    return crop;
                                });

                                season.totalRecords = seasonRecords;

                                seedRecords += seasonRecords;

                                return {
                                    ...season,
                                    crops
                                };
                            });

                            seed.totalRecords = seedRecords;

                            userRecords += seedRecords;

                            return {
                                ...seed,
                                seasons
                            };
                        });

                        user.totalRecords = userRecords;

                        yearRecords += userRecords;

                        return {
                            ...user,
                            seed_classes
                        };
                    });

                    year.totalRecords = yearRecords;

                    FIELDS.forEach(f => {
                        grandTotals[f] += year.totals[f];
                    });

                    grandRecords += yearRecords;

                    return {
                        ...year,
                        users
                    };
                }
                else {

                    let yearRecords = 0;

                    const seed_classes = Object.values(year.seed_classes).map(seed => {

                        let seedRecords = 0;

                        const seasons = Object.values(seed.seasons).map(season => {

                            let seasonRecords = 0;

                            const crops = Object.values(season.crops).map(crop => {

                                const recordCount = crop.records.length;

                                crop.totalRecords = recordCount;

                                seasonRecords += recordCount;

                                return crop;
                            });

                            season.totalRecords = seasonRecords;

                            seedRecords += seasonRecords;

                            return {
                                ...season,
                                crops
                            };
                        });

                        seed.totalRecords = seedRecords;

                        yearRecords += seedRecords;

                        return {
                            ...seed,
                            seasons
                        };
                    });

                    year.totalRecords = yearRecords;

                    FIELDS.forEach(f => {
                        grandTotals[f] += year.totals[f];
                    });

                    grandRecords += yearRecords;

                    return {
                        ...year,
                        seed_classes
                    };
                }
            });

            const groupBy = {
                grandTotals,
                totalRecords: grandRecords,
                years
            };

            return response(res, status.DATA_AVAILABLE, 200, groupBy);

        } catch (err) {

            console.log(err);

            return res.send({
                status: false,
                message: "Something went's wrong"
            });
        }
    }

    async getAllState(req,res){
        try{
            const {year,implementing_agency}=req.body;
              const userType=req.body.loginedUserid.user_type;
              const user_id = req.body.loginedUserid.id;
              const whereCondition={
                 is_active: 1,
                 year:{ [Op.in]: year }
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }


            const data=await db.nsrStorageLocationDetailsModel.findAll({
                where:whereCondition,
                include:[
                    {
                        model:db.stateModel,
                        attributes:[]
                    }
                ],
                 attributes: [
                    [sequelize.col('m_state.state_code'), 'state_code'],
                    [sequelize.col('m_state.state_name'), 'state_name']
                ],
                group:[
                    'm_state.state_code',
                    'm_state.state_name'
                ]
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getAllDistrictList(req,res){
        try{
            const {year,state_code,implementing_agency}=req.body;
             const userType=req.body.loginedUserid.user_type;
              const user_id = req.body.loginedUserid.id;
              const whereCondition={
                 is_active: 1,
                  year:year,
                  state_code:state_code
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }


            const data=await db.nsrStorageLocationDetailsModel.findAll({
                where:whereCondition,
                include:[
                    {
                        model:db.districtModel,
                        attributes:[]
                    }
                ],
                attributes: [
                    [sequelize.col('m_district.district_code'), 'district_code'],
                    [sequelize.col('m_district.district_name'), 'district_name']
                ],
                group:[
                    'm_district.district_code',
                    'm_district.district_name'
                ],
                raw:true
            })

             return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
             console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getCityList(req,res){
        try{
            const {year,state_code,district_code,implementing_agency}=req.body;
            const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                 is_active: 1,
                year:year,
                state_code:state_code,
                district_code:district_code
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }

            const data=await db.nsrStorageLocationDetailsModel.findAll({
                where:whereCondition,
                include:[
                    {
                        model:db.cityModel,
                        attributes:[]
                    }
                ],
                attributes: [
                    [sequelize.col('m_city.city_code'), 'city_code'],
                    [sequelize.col('m_city.city_name'), 'city_name']
                ],
                group:[
                    'm_city.city_code',
                    'm_city.city_name'
                ]
            });
               return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
             console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getNsrStorageReport(req,res){
        try{
            const {year,state_code,district_code,city_code,implementing_agency}=req.body;
             const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1,
                     year:year,
                    state_code:state_code,
                    district_code:district_code,
                    city_code:city_code
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }

            const data=await db.nsrStorageLocationDetailsModel.findAll({
                where:whereCondition,
                include:[
                    {
                        model:db.zsrmMfinYearModel,
                        attributes:['fin_year']
                    },
                    {
                        model:db.stateModel,
                        attributes:['state_code','state_name']
                    },
                    {
                        model:db.districtModel,
                        attributes:['district_code','district_name']
                    },
                    {
                        model:db.cityModel,
                        attributes:['city_code','city_name']
                    },
                    {
                        model:db.userModel,
                        attributes:['id','name']
                    }
                ],
                raw:true
            });
            const nsrStorageReportData=data.map((item)=>{
                const data={
                    id:item.id,
                    year:item.year,
                    year_name:item['m_fin_year.fin_year'],
                    user_name:item['user.name'],
                    user_id:item.user_id,
                    state_code:item.state_code,
                    state_name:item['m_state.state_name'],
                    district_code:item.district_code,
                    district_name:item['m_district.district_name'],
                    city_code:item.city_code,
                    city_name:item['m_city.city_name'],
                    address:item.address,
                    owner:item.owner,
                    storage_capacity:item.storage_capacity,
                    maintenance_status:item.maintenance_status,
                    cut_off_date_adherence:item.cut_off_date_adherence,
                    incharge_office_name:item.incharge_office_name,
                    incharge_office_designation:item.incharge_office_designation,
                    incharge_office_contact:item.incharge_office_contact
                }
                return data;
            });
           
            return response(res, status.DATA_AVAILABLE, 200, buildStorageReport(nsrStorageReportData,userType));
        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getStorageDetailYear(req,res){
        try{
               const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1,
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }
              const data = await db.nsrStorageLocationDetailsModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.zsrmMfinYearModel,
                        attributes: []
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_fin_year.year'), 'id'],
                    [db.Sequelize.col('m_fin_year.fin_year'), 'year_name'],
                ],
                group: [
                    'm_fin_year.year',
                    'm_fin_year.fin_year'
                ],
                order:[
                    [sequelize.col('m_fin_year.fin_year'), 'DESC']
                ],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getStorageImplementingAgencyByYear(req,res){
        try{
            const {year}=req.body;
            const data = await db.nsrStorageLocationDetailsModel.findAll({
                   where: {
                       is_active: 1,
                       year: { [Op.in]: year }
                   },
                   attributes: [],
                   include: [
                       {
                           model: db.userModel,
                           attributes: ['id', 'name']
                       }
                   ],
                   attributes: [
                       [db.Sequelize.col('user.id'), 'id'],
                       [db.Sequelize.col('user.name'), 'user_name'],
                   ],
                   group: [
                       'user.id',
                       'user.name'
                   ],
                   raw: true
               });
            return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
            console.log(err);
            return  response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }


    async getMaintenanceClaimedYear(req,res){
        try{
            const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1,
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }
            const data=await db.nsrMaintenanceClaimModel.findAll({
                where:whereCondition,
                include: [
                    {
                        model: db.zsrmMfinYearModel,
                        attributes: []
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_fin_year.year'), 'id'],
                    [db.Sequelize.col('m_fin_year.fin_year'), 'year_name'],
                ],
                group: [
                    'm_fin_year.year',
                    'm_fin_year.fin_year'
                ],
                order:[
                   [sequelize.col('m_fin_year.fin_year'), 'DESC']
                ],
                raw: true
            });
             return response(res, status.DATA_AVAILABLE, 200, data);


        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getMaintenanceImplementingAgency(req,res){
        try{
            const {year}=req.body;
            const data = await db.nsrMaintenanceClaimModel.findAll({
                   where: {
                       is_active: 1,
                       year: { [Op.in]: year }
                   },
                   attributes: [],
                   include: [
                       {
                           model: db.userModel,
                           attributes: ['id', 'name']
                       }
                   ],
                   attributes: [
                       [db.Sequelize.col('user.id'), 'id'],
                       [db.Sequelize.col('user.name'), 'user_name'],
                   ],
                   group: [
                       'user.id',
                       'user.name'
                   ],
                   raw: true
               });
            return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
            console.log(err);  
            return  response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getMaintenanceClaimedseedclass(req,res){
        try{
             const {year,implementing_agency}=req.body;
              const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1,
                     year: { [Op.in]: year }
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrMaintenanceClaimModel.findAll({
                where: whereCondition,
                attributes: [
                    [db.Sequelize.col('seed_class'), 'id'],
                    [db.Sequelize.col('seed_class'), 'seed_name'],
                ],
                group: [
                    'seed_class',
                ],
                order:[
                    [sequelize.col('seed_class'), 'ASC']
                ],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }
    async getMaintenanceClaimedseason(req,res){
        try{
            const {year,seed_class,implementing_agency}=req.body;
              const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1,
                    year: { [Op.in]: year },
                    seed_class:{ [Op.in]: seed_class }
              } 
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrMaintenanceClaimModel.findAll({
                where: whereCondition,
                include:[
                    {
                        model:db.seasonModel,
                        attributes:[]
                        // attributes:['season_code','season']
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_season.season_code'), 'id'],
                    [db.Sequelize.col('m_season.season'), 'season_name'],
                ],
                 group: [
                    'm_season.season_code',
                    'm_season.season'
                ],
                order:[
                   [sequelize.col('m_season.season'), 'ASC']
                ],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
             console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getMaintenanceClaimedCrop(req,res){
        try{
            const {year,seed_class,season,implementing_agency}=req.body;

             const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1,
                    year:{ [Op.in]: year },
                    seed_class:{ [Op.in]: seed_class },
                    season:{[Op.in]:season}
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
            const data = await db.nsrMaintenanceClaimModel.findAll({
                where: whereCondition,
                include:[
                    {
                        model:db.cropModel,
                        attributes:[
                            // 'crop_code','crop_name'
                        ]
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_crop.crop_code'), 'id'],
                    [db.Sequelize.col('m_crop.crop_name'), 'crop_name'],
                ],
                group: [
                    'm_crop.crop_code',
                    'm_crop.crop_name'
                ],
                order:[
                   [sequelize.col('m_crop.crop_name'), 'ASC']
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getMaintenanceClaimedVariety(req,res){
        try{
              const {year,seed_class,season,crop_code,implementing_agency}=req.body;

              const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1,
                     year:{ [Op.in]: year },
                    seed_class:{ [Op.in]: seed_class },
                    season:{[Op.in]:season},
                    crop_code:{[Op.in]:crop_code},
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrMaintenanceClaimModel.findAll({
                where:whereCondition,
                include:[
                        {
                            model:db.varietyModel,
                            attributes:[]
                        }
                    ],
                attributes: [
                    [sequelize.col('m_crop_variety.variety_code'), 'id'],
                    [sequelize.col('m_crop_variety.variety_name'), 'variety_name']
                ],
                group: [
                    'm_crop_variety.variety_code',
                    'm_crop_variety.variety_name'
                ],
                order:[
                   [sequelize.col('m_crop_variety.variety_name'), 'ASC']
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
              console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getNsrMaintenenceClaimedReport(req,res){
         try{
        const {year,crop_code,season,seed_class,variety_code,implementing_agency}=req.body;
         const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1,
                     year:{ [Op.in]: year },
                    seed_class:{ [Op.in]: seed_class },
                    season:{[Op.in]:season},
                    crop_code:{[Op.in]:crop_code},
                    variety_code:{[Op.in]:variety_code}
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }


        const data=await db.nsrMaintenanceClaimModel.findAll({
            where:whereCondition,
            include: [
                {
                    model:db.seasonModel,
                    attributes:['season']
                },
                {
                    model:db.zsrmMfinYearModel,
                    attributes:['fin_year']
                },
                {
                    model: db.cropModel,
                    attributes:['crop_code','crop_name']
                },
                {
                    model: db.varietyModel,
                    attributes:['variety_name','variety_code']
                },
                {
                    model:db.userModel,
                    attributes:['name']
                }
            ],
            order:[
                ['year','DESC']
            ],
            raw:true
        });
        const nsrMaintenenceClaimedReportData = data.map((item) => {

            return {
                id: item.id,
                year: item.year,
                year_name: item['m_fin_year.fin_year'],
                user_name: item['user.name'],
                user_id: item.user_id,
                seed_class: item.seed_class,
                season: item.season,
                season_name: item['m_season.season'],
                crop_code: item.crop_code,
                crop_name: item['m_crop.crop_name'],
                variety_code: item.variety_code,
                variety_name: item['m_crop_variety.variety_name'],
                period_of_storage: item.period_of_storage,
                sale_price: item.sale_price,
                maintenance_cost_claim: item.maintenance_cost_claim,
                transportation_processing_charges:
                    item.transportation_processing_charges,
                storage_losses: item.storage_losses,
                insurance_of_seed_storage:
                    item.insurance_of_seed_storage,
                packing_charges: item.packing_charges
            };

        });

        const FIELDS = [
            'packing_charges',
            'maintenance_cost_claim',
            'period_of_storage',
            'sale_price',
            'insurance_of_seed_storage',
            'transportation_processing_charges',
            'storage_losses',
            'insurance_of_seed_storage'
        ];

        const emptyTotals = () =>
            FIELDS.reduce((a, f) => ({
                ...a,
                [f]: 0
            }), {
                total: 0
            });

            const tree = {};
            nsrMaintenenceClaimedReportData.forEach(row => {

                const {
                    year,
                    user_id,
                    seed_class,
                    season,
                    crop_code
                } = row;

                tree[year] ??= {
                    year: row.year,
                    year_name: row.year_name,
                    totals: emptyTotals(),
                    users: {},
                    seed_classes: {}
                };

                const yearNode = tree[year];
                if (userType == 'SD') {

                    yearNode.users[user_id] ??= {
                        user_id,
                        user_name: row.user_name,
                        totals: emptyTotals(),
                        seed_classes: {}
                    };

                    const userNode = yearNode.users[user_id];

                    userNode.seed_classes[seed_class] ??= {
                        seed_class,
                        totals: emptyTotals(),
                        seasons: {}
                    };

                    const seedNode = userNode.seed_classes[seed_class];

                    seedNode.seasons[season] ??= {
                        season,
                        season_name: row.season_name,
                        totals: emptyTotals(),
                        crops: {}
                    };

                    const seasonNode = seedNode.seasons[season];

                    seasonNode.crops[crop_code] ??= {
                        crop_code,
                        crop_name: row.crop_name,
                        totals: emptyTotals(),
                        records: []
                    };

                    const cropNode = seasonNode.crops[crop_code];

                    FIELDS.forEach(f => {

                        const val = Number(row[f] || 0);

                        cropNode.totals[f] += val;
                        seasonNode.totals[f] += val;
                        seedNode.totals[f] += val;
                        userNode.totals[f] += val;
                        yearNode.totals[f] += val;

                    });

                    cropNode.records.push(row);

                }

                else {

                    yearNode.seed_classes[seed_class] ??= {
                        seed_class,
                        totals: emptyTotals(),
                        seasons: {}
                    };

                    const seedNode = yearNode.seed_classes[seed_class];

                    seedNode.seasons[season] ??= {
                        season,
                        season_name: row.season_name,
                        totals: emptyTotals(),
                        crops: {}
                    };

                    const seasonNode = seedNode.seasons[season];

                    seasonNode.crops[crop_code] ??= {
                        crop_code,
                        crop_name: row.crop_name,
                        totals: emptyTotals(),
                        records: []
                    };

                    const cropNode = seasonNode.crops[crop_code];

                    FIELDS.forEach(f => {

                        const val = Number(row[f] || 0);

                        cropNode.totals[f] += val;
                        seasonNode.totals[f] += val;
                        seedNode.totals[f] += val;
                        yearNode.totals[f] += val;

                    });

                    cropNode.records.push(row);

                }

            });
            const grandTotals = emptyTotals();

            let grandRecords = 0;

            const years = Object.values(tree).map(year => {

                // =====================================================
                // SD USER
                // =====================================================

                if (userType == 'SD') {

                    let yearRecords = 0;

                    const users = Object.values(year.users).map(user => {

                        let userRecords = 0;

                        const seed_classes =
                            Object.values(user.seed_classes).map(seed => {

                                let seedRecords = 0;

                                const seasons =
                                    Object.values(seed.seasons).map(season => {

                                        let seasonRecords = 0;

                                        const crops =
                                            Object.values(season.crops).map(crop => {

                                                const recordCount =
                                                    crop.records.length;

                                                crop.totalRecords = recordCount;

                                                seasonRecords += recordCount;

                                                return crop;

                                            });

                                        season.totalRecords = seasonRecords;

                                        seedRecords += seasonRecords;

                                        return {
                                            ...season,
                                            crops
                                        };

                                    });

                                seed.totalRecords = seedRecords;

                                userRecords += seedRecords;

                                return {
                                    ...seed,
                                    seasons
                                };

                            });

                        user.totalRecords = userRecords;

                        yearRecords += userRecords;

                        return {
                            ...user,
                            seed_classes
                        };

                    });

                    year.totalRecords = yearRecords;

                    FIELDS.forEach(f => {

                        grandTotals[f] += year.totals[f];

                    });

                    grandRecords += yearRecords;

                    return {
                        ...year,
                        users
                    };

                }

                // =====================================================
                // NORMAL USER
                // =====================================================

                else {

                    let yearRecords = 0;

                    const seed_classes =
                        Object.values(year.seed_classes).map(seed => {

                            let seedRecords = 0;

                            const seasons =
                                Object.values(seed.seasons).map(season => {

                                    let seasonRecords = 0;

                                    const crops =
                                        Object.values(season.crops).map(crop => {

                                            const recordCount =
                                                crop.records.length;

                                            crop.totalRecords = recordCount;

                                            seasonRecords += recordCount;

                                            return crop;

                                        });

                                    season.totalRecords = seasonRecords;

                                    seedRecords += seasonRecords;

                                    return {
                                        ...season,
                                        crops
                                    };

                                });

                            seed.totalRecords = seedRecords;

                            yearRecords += seedRecords;

                            return {
                                ...seed,
                                seasons
                            };

                        });

                    year.totalRecords = yearRecords;

                    FIELDS.forEach(f => {

                        grandTotals[f] += year.totals[f];

                    });

                    grandRecords += yearRecords;

                    return {
                        ...year,
                        seed_classes
                    };

                }

            });
            const groupBy = {
                grandTotals,
                totalRecords: grandRecords,
                years
            };

            return response(
                res,
                status.DATA_AVAILABLE,
                200,
                groupBy
            );

        }catch(err){
             console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        } 
    }

    async getDetailsOfDisposalYear(req,res){
        try{
            const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }
            const data=await db.nsrDisposalSeedDetailsModel.findAll({
                where:whereCondition,
                include: [
                    {
                        model: db.nsrAchievementModel,
                        attributes: [],
                        include:[
                            {
                                model:db.zsrmMfinYearModel,
                                attributes:[]
                            }
                        ]
                    }
                ],
                attributes: [
                    [db.Sequelize.col('nsr_achievement_ssc.m_fin_year.year'), 'id'],
                    [db.Sequelize.col('nsr_achievement_ssc.m_fin_year.fin_year'), 'year_name'],
                ],
                group: [
                    'nsr_achievement_ssc.m_fin_year.year',
                    'nsr_achievement_ssc.m_fin_year.fin_year'
                ],
                order:[
                   [sequelize.col('nsr_achievement_ssc.m_fin_year.year'), 'DESC']
                ],
                raw: true
            });
             return response(res, status.DATA_AVAILABLE, 200, data);


        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getDisposalImplementingAgencyByYear(req,res){
        try{
            const {year}=req.body;
            const data = await db.nsrDisposalSeedDetailsModel.findAll({
                   where: {
                       is_active: 1
                   },
                     include: [
                            {
                                model: db.userModel,
                                as: 'users',
                                attributes: ['id', 'name']
                            },
                            {
                                model: db.nsrAchievementModel,
                                where:{
                                      year: { [Op.in]: year }
                                },
                                attributes: []
                            },
                    ],
                   attributes: [
                       [db.Sequelize.col('users.id'), 'id'],
                       [db.Sequelize.col('users.name'), 'user_name'],
                   ],
                   group: [
                       'users.id',
                       'users.name'
                   ],
                   raw: true
               });

            return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
            console.log(err);  
            return  response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getDeltOfDisposalSeedClass(req,res){
        try{
            const {year,implementing_agency}=req.body;
            const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrDisposalSeedDetailsModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.nsrAchievementModel,
                         attributes: [],
                        where:{
                            year: { [Op.in]: year }
                        }
                    }
                ],
                attributes: [
                    [db.Sequelize.col('nsr_achievement_ssc.seed_class'), 'id'],
                    [db.Sequelize.col('nsr_achievement_ssc.seed_class'), 'seed_name'],
                ],
                group: [
                    'nsr_achievement_ssc.seed_class',
                ],
                order:[
                   [  db.Sequelize.col('nsr_achievement_ssc.seed_class'),'ASC']
                ],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getDeltOfDisposalSeason(req,res){
          try{
              const {year,seed_class,implementing_agency}=req.body;
             const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrDisposalSeedDetailsModel.findAll({
                where:whereCondition,
                include: [
                    {
                        model: db.nsrAchievementModel,
                        attributes: [],
                        where:{
                            year: { [Op.in]: year },
                            seed_class:{ [Op.in]: seed_class }
                        },
                        include:[
                            {
                                model:db.seasonModel,
                                attributes:[]
                                // attributes:['season_code','season']
                            }
                        ],
                    }
                ],
            
                attributes: [
                    [db.Sequelize.col('nsr_achievement_ssc.m_season.season_code'), 'id'],
                    [db.Sequelize.col('nsr_achievement_ssc.m_season.season'), 'season_name'],
                ],
                 group: [
                    'nsr_achievement_ssc.m_season.season_code',
                    'nsr_achievement_ssc.m_season.season'
                ],
                order:[
                   [sequelize.col('nsr_achievement_ssc.m_season.season'), 'ASC']
                ],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
             console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getDeltOfDisposalCrop(req,res){
        try{
            const {year,seed_class,season,implementing_agency}=req.body;
              const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrDisposalSeedDetailsModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.nsrAchievementModel,
                        attributes: [],
                        where:{
                            year:{ [Op.in]: year },
                            seed_class:{ [Op.in]: seed_class },
                            season:{[Op.in]:season}
                        },
                        include:[
                            {
                                model:db.cropModel,
                                attributes:[]
                            }
                        ],
                    }
                ],
                attributes: [
                    [db.Sequelize.col('nsr_achievement_ssc.m_crop.crop_code'), 'id'],
                    [db.Sequelize.col('nsr_achievement_ssc.m_crop.crop_name'), 'crop_name'],
                ],
                group: [
                    'nsr_achievement_ssc.m_crop.crop_code',
                    'nsr_achievement_ssc.m_crop.crop_name'
                ],
                order:[
                   [sequelize.col('nsr_achievement_ssc.m_crop.crop_name'), 'ASC']
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);

        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getDeltOfDisposalVariety(req,res){
        try{
            const {year,seed_class,season,crop_code,implementing_agency}=req.body;
             const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrDisposalSeedDetailsModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.nsrAchievementModel,
                        attributes: [],
                        where:{
                           year:{ [Op.in]: year },
                            seed_class:{ [Op.in]: seed_class },
                            season:{[Op.in]:season},
                            crop_code:{[Op.in]:crop_code}
                        },
                        include:[
                            {
                                model:db.varietyModel,
                                attributes:[]
                            }
                        ],
                    }
                ],
                attributes: [
                    [sequelize.col('nsr_achievement_ssc.m_crop_variety.variety_code'), 'id'],
                    [sequelize.col('nsr_achievement_ssc.m_crop_variety.variety_name'), 'variety_name']
                ],
                group: [
                    'nsr_achievement_ssc.m_crop_variety.variety_code',
                    'nsr_achievement_ssc.m_crop_variety.variety_name'
                ],
                order:[
                   [sequelize.col('nsr_achievement_ssc.m_crop_variety.variety_name'), 'ASC']
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
              console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getDeltOfDisposalDistrict(req,res){
        try{
            const {year,seed_class,season,crop_code,variety_code,implementing_agency}=req.body;
            const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrDisposalSeedDetailsModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.nsrAchievementModel,
                        attributes: [],
                        where:{
                           year:{ [Op.in]: year },
                            seed_class:{ [Op.in]: seed_class },
                            season:{[Op.in]:season},
                            crop_code:{[Op.in]:crop_code},
                            variety_code:{[Op.in]:variety_code}
                        },
                        include:[
                            {
                                model:db.districtModel,
                                attributes:[]
                            }
                        ],
                    }
                ],
                attributes: [
                    [sequelize.col('nsr_achievement_ssc.m_district.district_code'), 'id'],
                    [sequelize.col('nsr_achievement_ssc.m_district.district_name'), 'district_name']
                ],
                group: [
                    'nsr_achievement_ssc.m_district.district_code',
                    'nsr_achievement_ssc.m_district.district_name'
                ],
                order:[
                   [sequelize.col('nsr_achievement_ssc.m_district.district_name'), 'ASC']
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
              console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message 
            });
        }
    }

    async getDeltOfDisposalCity(req,res){
         try{
             const {year,seed_class,season,crop_code,variety_code,district_code,implementing_agency}=req.body;
            const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }
             const data = await db.nsrDisposalSeedDetailsModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.nsrAchievementModel,
                        attributes: [],
                        where:{
                            year:{ [Op.in]: year },
                            seed_class:{ [Op.in]: seed_class },
                            season:{[Op.in]:season},
                            crop_code:{[Op.in]:crop_code},
                            variety_code:{[Op.in]:variety_code},
                            storage_location:{[Op.in]:district_code}
                        },
                        include:[
                            {
                                model:db.cityModel,
                                attributes:[]
                            }
                        ],
                    }
                ],
                attributes: [
                    [sequelize.col('nsr_achievement_ssc.m_city.city_code'), 'id'],
                    [sequelize.col('nsr_achievement_ssc.m_city.city_name'), 'city_name']
                ],
                group: [
                    'nsr_achievement_ssc.m_city.city_code',
                    'nsr_achievement_ssc.m_city.city_name'
                ],
                order:[
                   [sequelize.col('nsr_achievement_ssc.m_city.city_name'), 'ASC']
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
              console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getDeltOfDisposalReport(req,res){
        try{
            const {year,crop_code,season,seed_class,variety_code,district_code,city_code,implementing_agency}=req.body;
              const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereConditionDisposal={
                     is_active: 1
              }
              if(userType!='SD'){
                whereConditionDisposal['user_id']=user_id
              }else if(implementing_agency?.length){
                whereConditionDisposal['user_id']={ [Op.in]: implementing_agency }
              }
            const whereCondition={
                year:{[Op.in]:year},
                seed_class:{[Op.in]:seed_class},
                season:{[Op.in]:season},
                crop_code:{[Op.in]:crop_code},
                variety_code:{[Op.in]:variety_code},
                storage_location:{[Op.in]:district_code},
                city_code:{[Op.in]:city_code}
            };
            const data=await db.nsrDisposalSeedDetailsModel.findAll({
                where:whereConditionDisposal,
                include: [
                    {
                        model: db.nsrAchievementModel,
                        where:{
                            is_active:1,
                            ...whereCondition
                        },
                        include: [
                            {
                                model: db.seasonModel,
                                attributes: ['season','season_code']
                            },
                            {
                                model: db.zsrmMfinYearModel,
                                attributes: ['fin_year'],
                            },
                            {
                                model: db.cropModel,
                                attributes: ['crop_code', 'crop_name']
                            },
                            {
                                model: db.varietyModel,
                                attributes: ['variety_name', 'variety_code']
                            },
                            {
                                model: db.districtModel,
                                attributes: ['district_name', 'district_code']
                            },
                            {
                                model: db.cityModel,
                                attributes: ['city_name', 'city_code']
                            },
                            {
                                model:db.userModel,
                                attributes:['name']
                            }
                        ]
                    },
                    {
                        model: db.userModel,
                        as:"users",
                        attributes: ['name','id']
                    },
                ],
                raw:true
            });
            const nsrDisposalRepordData=data.map((item)=>{
                const data={
                    id:item.id,
                    year:item['nsr_achievement_ssc.year'],
                    year_name:item['nsr_achievement_ssc.m_fin_year.fin_year'],
                    user_name:item['users.name'],
                    user_id:item.user_id,
                    seed_class:item['nsr_achievement_ssc.seed_class'],
                    season:item['"nsr_achievement_ssc.season'],
                    season_name:item['nsr_achievement_ssc.m_season.season'],
                    crop_code:item['nsr_achievement_ssc.m_crop.crop_code'],
                    crop_name:item['nsr_achievement_ssc.m_crop.crop_name'],
                    variety_code:item['nsr_achievement_ssc.m_crop_variety.variety_code'],
                    variety_name:item['nsr_achievement_ssc.m_crop_variety.variety_name'],
                    district_code:item['nsr_achievement_ssc.m_district.district_code'],
                    district_name:item['nsr_achievement_ssc.m_district.district_name'],
                    city_code:item['nsr_achievement_ssc.m_city.city_code'],
                    city_name:item['nsr_achievement_ssc.m_city.city_name'],
                    balance_qty_seed:item['nsr_achievement_ssc.qty_of_balanced_seed'],
                    indenting_agency:item?.indenting_agency,
                    indenting_agency_name:item['user.name'],
                    qty_seed_indented:item?.qty_seed_indented,
                    qty_aprroved_dac_supply:item?.qty_aprroved_dac_supply,
                    actual_qty_seed_supplied:item?.actual_qty_seed_supplied,
                    disposal_mode_sold:item?.disposal_mode_sold,
                    disposal_mode_condemned:item?.disposal_mode_condemned,
                    sscid:item.sscid,
                    reason:item.reason,
                }
                return data;

            });
            const disposalData=buildDisposalReport(nsrDisposalRepordData,userType);
            return response(res, status.DATA_AVAILABLE, 200, disposalData);
        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getTransportProcessingYear(req,res){
         try{
            const user_id = req.body.loginedUserid.id;
             const userType=req.body.loginedUserid.user_type;
              const whereCondition={
                     is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }
            const data=await db.nsrTransportAndPackingChargeModel.findAll({
                where:whereCondition,
                 include:[
                    {
                        model:db.zsrmMfinYearModel,
                        attributes:[]
                    }
                ],
                attributes: [
                    [db.Sequelize.col('m_fin_year.year'), 'id'],
                    [db.Sequelize.col('m_fin_year.fin_year'), 'year_name'],
                ],
                group: [
                    'm_fin_year.year',
                    'm_fin_year.fin_year'
                ],
                order:[
                    [sequelize.col('m_fin_year.fin_year'), 'DESC']
                ],
                raw: true
            });
             return response(res, status.DATA_AVAILABLE, 200, data);


        }catch(err){
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }

    async getTransportProcessingImplementingAgencyByYear(req,res){ 
         try{
            const {year}=req.body;
            const data = await db.nsrTransportAndPackingChargeModel.findAll({
                   where: {
                       is_active: 1,
                       year: { [Op.in]: year }
                   },
                    include: [
                        {
                            model: db.userModel,
                            attributes: ['id', 'name']
                        }
                    ],
                   attributes: [
                       [db.Sequelize.col('user.id'), 'id'],
                       [db.Sequelize.col('user.name'), 'user_name'],
                   ],
                   group: [
                       'user.id',
                       'user.name'
                   ],
                   raw: true
               });
               

            return response(res, status.DATA_AVAILABLE, 200, data);
        }catch(err){
            console.log(err);  
            return  response(res, status.DATA_NOT_AVAILABLE,500, {
                status:false,
                message:err.message
            });
        }
    }
    async getTransportProcessingAndPackingReport(req, res) {
        try {
            const {implementing_agency,year}=req.body;
            const userType =req.body.loginedUserid.user_type;
            const user_id = req.body.loginedUserid.id;
              const whereCondition={
                     is_active: 1
              }
              if(userType!='SD'){
                whereCondition['user_id']=user_id
              }else if(implementing_agency?.length){
                whereCondition['user_id']={ [Op.in]: implementing_agency }
              }




            const data =
                await db.nsrTransportAndPackingChargeModel.findAll({

                    where: {
                        is_active: 1,
                        year:year
                    },
                    include: [
                        {
                            model: db.zsrmMfinYearModel,
                            attributes: ['fin_year']
                        },
                        {
                            model: db.userModel,
                            attributes: ['name']
                        }
                    ],
                    raw: true
                });

            const transportPackingAndCharge =
                data.map((item) => {
                    return {
                        year: item.year,
                        year_name:
                            item['m_fin_year.fin_year'],
                        user_id:
                            item.user_id,
                        user_name:
                            item['user.name'],
                        packing_charges:
                            Number(
                                item.packing_charges || 0
                            ),
                        transportation_charges:
                            Number(
                                item.transportation_charges || 0
                            )
                    };

                });
            const FIELDS = [
                'packing_charges',
                'transportation_charges'
            ];
            const emptyTotals = () =>
                FIELDS.reduce(
                    (a, f) => ({
                        ...a,
                        [f]: 0
                    }),
                    {}
                );
            const tree = {};
            transportPackingAndCharge.forEach(row => {
                const {
                    year,
                    user_id
                } = row;
                tree[year] ??= {
                    year: row.year,
                    year_name: row.year_name,
                    totals: emptyTotals(),
                    users: {},
                    records: []
                };
                const yearNode = tree[year];
                if (userType == 'SD') {
                    yearNode.users[user_id] ??= {
                        user_id,
                        user_name: row.user_name,
                        totals: emptyTotals(),
                        records: []
                    };
                    const userNode =
                        yearNode.users[user_id];
                    userNode.records.push(row);
                    FIELDS.forEach(f => {
                        const val =
                            Number(row[f] || 0);
                        userNode.totals[f] += val;
                        yearNode.totals[f] += val;

                    });

                }
                else {
                    yearNode.records.push(row);
                    FIELDS.forEach(f => {
                        const val =
                            Number(row[f] || 0);
                        yearNode.totals[f] += val;
                    });
                }

            });
            const grandTotals =
                emptyTotals();
            let grandRecords = 0;
            const years =
                Object.values(tree).map(year => {
                    let yearRecords = 0;
                    if (userType == 'SD') {
                        const users =
                            Object.values(year.users).map(user => {
                                const count =
                                    user.records.length;
                                user.totalRecords = count;
                                yearRecords += count;
                                return user;
                            });
                        year.totalRecords =
                            yearRecords;
                        FIELDS.forEach(f => {
                            grandTotals[f] +=
                                year.totals[f];
                        });
                        grandRecords += yearRecords;
                        return {
                            ...year,
                            users
                        };
                    }
                    else {
                        const count =
                            year.records.length;
                        year.totalRecords = count;
                        yearRecords += count;
                        FIELDS.forEach(f => {
                            grandTotals[f] +=
                                year.totals[f];
                        });
                        grandRecords += yearRecords;
                        return {
                            ...year
                        };
                    }
                });
            const groupBy = {
                grandTotals,
                totalRecords: grandRecords,
                years
            };
            return response(
                res,
                status.DATA_AVAILABLE,
                200,
                groupBy
            );

        } catch (err) {

            console.log(err);

            return response(
                res,
                status.DATA_NOT_AVAILABLE,
                500,
                {
                    status: false,
                    message: err.message
                }
            );

        }

    }

  
}

const buildDisposalReport = (data, userType) => {

    try {
        const FIELDS = [
            'qty_seed_indented',
            'qty_aprroved_dac_supply',
            'balance_qty_seed',
            'disposal_mode_sold',
            'disposal_mode_condemned'
        ];
        const emptyTotals = () =>
            FIELDS.reduce((a, f) => ({
                ...a,
                [f]: 0
            }), {});
        const addTotals = (target, row) => {
            FIELDS.forEach(f => {

                target[f] += Number(row[f] || 0);

            });
        };
        const tree = {};
        data.forEach(row => {

            const {
                year,
                user_id,
                seed_class,
                season,
                crop_code,
                variety_code,
                district_code,
                city_code
            } = row;
            tree[year] ??= {
                year,
                year_name: row.year_name,
                totals: emptyTotals(),
                users: {},
                seed_classes: {}
            };
            const yearNode = tree[year];
            if (userType == 'SD') {


                yearNode.users[user_id] ??= {
                    user_id,
                    user_name: row.user_name,
                    totals: emptyTotals(),
                    seed_classes: {}
                };

                const userNode =
                    yearNode.users[user_id];


                userNode.seed_classes[seed_class] ??= {
                    seed_class: row.seed_class,
                    seed_class_name: row.seed_class_name,
                    totals: emptyTotals(),
                    seasons: {}
                };

                const seedNode =
                    userNode.seed_classes[seed_class];


                seedNode.seasons[season] ??= {
                    season,
                    season_name: row.season_name,
                    totals: emptyTotals(),
                    crops: {}
                };

                const seasonNode =
                    seedNode.seasons[season];


                seasonNode.crops[crop_code] ??= {
                    crop_code,
                    crop_name: row.crop_name,
                    totals: emptyTotals(),
                    varieties: {}
                };

                const cropNode =
                    seasonNode.crops[crop_code];


                cropNode.varieties[variety_code] ??= {
                    variety_code,
                    variety_name: row.variety_name,
                    totals: emptyTotals(),
                    districts: {}
                };

                const varietyNode =
                    cropNode.varieties[variety_code];


                varietyNode.districts[district_code] ??= {
                    district_code,
                    district_name: row.district_name,
                    totals: emptyTotals(),
                    cities: {}
                };

                const districtNode =
                    varietyNode.districts[district_code];


                districtNode.cities[city_code] ??= {
                    city_code,
                    city_name: row.city_name,
                    totals: emptyTotals(),
                    records: []
                };

                const cityNode =
                    districtNode.cities[city_code];


                cityNode.records.push(row);
                addTotals(cityNode.totals, row);
                addTotals(districtNode.totals, row);
                addTotals(varietyNode.totals, row);
                addTotals(cropNode.totals, row);
                addTotals(seasonNode.totals, row);
                addTotals(seedNode.totals, row);
                addTotals(userNode.totals, row);
                addTotals(yearNode.totals, row);

            }
            else {


                yearNode.seed_classes[seed_class] ??= {
                    seed_class: row.seed_class,
                    seed_class_name: row.seed_class_name,
                    totals: emptyTotals(),
                    seasons: {}
                };

                const seedNode =
                    yearNode.seed_classes[seed_class];


                seedNode.seasons[season] ??= {
                    season,
                    season_name: row.season_name,
                    totals: emptyTotals(),
                    crops: {}
                };

                const seasonNode =
                    seedNode.seasons[season];


                seasonNode.crops[crop_code] ??= {
                    crop_code,
                    crop_name: row.crop_name,
                    totals: emptyTotals(),
                    varieties: {}
                };

                const cropNode =
                    seasonNode.crops[crop_code];


                cropNode.varieties[variety_code] ??= {
                    variety_code,
                    variety_name: row.variety_name,
                    totals: emptyTotals(),
                    districts: {}
                };

                const varietyNode =
                    cropNode.varieties[variety_code];


                varietyNode.districts[district_code] ??= {
                    district_code,
                    district_name: row.district_name,
                    totals: emptyTotals(),
                    cities: {}
                };

                const districtNode =
                    varietyNode.districts[district_code];


                districtNode.cities[city_code] ??= {
                    city_code,
                    city_name: row.city_name,
                    totals: emptyTotals(),
                    records: []
                };

                const cityNode =
                    districtNode.cities[city_code];
                cityNode.records.push(row);
                addTotals(cityNode.totals, row);

                addTotals(districtNode.totals, row);

                addTotals(varietyNode.totals, row);

                addTotals(cropNode.totals, row);

                addTotals(seasonNode.totals, row);

                addTotals(seedNode.totals, row);

                addTotals(yearNode.totals, row);

            }

        });
        const grandTotals = emptyTotals();
        let grandRecords = 0;
        const years = Object.values(tree).map(year => {
            if (userType == 'SD') {

                let yearRecords = 0;

                const users =
                    Object.values(year.users).map(user => {

                        let userRecords = 0;

                        const seed_classes =
                            Object.values(user.seed_classes).map(sc => {

                                let scRecords = 0;

                                const seasons =
                                    Object.values(sc.seasons).map(season => {

                                        let seasonRecords = 0;

                                        const crops =
                                            Object.values(season.crops).map(crop => {

                                                let cropRecords = 0;

                                                const varieties =
                                                    Object.values(crop.varieties).map(variety => {

                                                        let varietyRecords = 0;

                                                        const districts =
                                                            Object.values(variety.districts).map(district => {

                                                                let districtRecords = 0;

                                                                const cities =
                                                                    Object.values(district.cities).map(city => {

                                                                        const count =
                                                                            city.records?.length || 0;

                                                                        city.totalRecords = count;

                                                                        districtRecords += count;

                                                                        return {
                                                                            ...city
                                                                        };

                                                                    });

                                                                district.totalRecords =
                                                                    districtRecords;

                                                                varietyRecords +=
                                                                    districtRecords;

                                                                return {
                                                                    ...district,
                                                                    cities
                                                                };

                                                            });

                                                        variety.totalRecords =
                                                            varietyRecords;

                                                        cropRecords +=
                                                            varietyRecords;

                                                        return {
                                                            ...variety,
                                                            districts
                                                        };

                                                    });

                                                crop.totalRecords =
                                                    cropRecords;

                                                seasonRecords +=
                                                    cropRecords;

                                                return {
                                                    ...crop,
                                                    varieties
                                                };

                                            });

                                        season.totalRecords =
                                            seasonRecords;

                                        scRecords += seasonRecords;

                                        return {
                                            ...season,
                                            crops
                                        };

                                    });

                                sc.totalRecords = scRecords;

                                userRecords += scRecords;

                                return {
                                    ...sc,
                                    seasons
                                };

                            });

                        user.totalRecords = userRecords;

                        yearRecords += userRecords;

                        return {
                            ...user,
                            seed_classes
                        };

                    });

                year.totalRecords = yearRecords;

                FIELDS.forEach(f => {

                    grandTotals[f] += year.totals[f];

                });

                grandRecords += yearRecords;

                return {
                    ...year,
                    users
                };

            }

            // =====================================================
            // NORMAL USER
            // =====================================================

            else {

                let yearRecords = 0;

                const seed_classes =
                    Object.values(year.seed_classes).map(sc => {

                        let scRecords = 0;

                        const seasons =
                            Object.values(sc.seasons).map(season => {

                                let seasonRecords = 0;

                                const crops =
                                    Object.values(season.crops).map(crop => {

                                        let cropRecords = 0;

                                        const varieties =
                                            Object.values(crop.varieties).map(variety => {

                                                let varietyRecords = 0;

                                                const districts =
                                                    Object.values(variety.districts).map(district => {

                                                        let districtRecords = 0;

                                                        const cities =
                                                            Object.values(district.cities).map(city => {

                                                                const count =
                                                                    city.records?.length || 0;

                                                                city.totalRecords = count;

                                                                districtRecords += count;

                                                                return {
                                                                    ...city
                                                                };

                                                            });

                                                        district.totalRecords =
                                                            districtRecords;

                                                        varietyRecords +=
                                                            districtRecords;

                                                        return {
                                                            ...district,
                                                            cities
                                                        };

                                                    });

                                                variety.totalRecords =
                                                    varietyRecords;

                                                cropRecords +=
                                                    varietyRecords;

                                                return {
                                                    ...variety,
                                                    districts
                                                };

                                            });

                                        crop.totalRecords =
                                            cropRecords;

                                        seasonRecords += cropRecords;

                                        return {
                                            ...crop,
                                            varieties
                                        };

                                    });

                                season.totalRecords =
                                    seasonRecords;

                                scRecords += seasonRecords;

                                return {
                                    ...season,
                                    crops
                                };

                            });

                        sc.totalRecords = scRecords;

                        yearRecords += scRecords;

                        return {
                            ...sc,
                            seasons
                        };

                    });

                year.totalRecords = yearRecords;

                FIELDS.forEach(f => {

                    grandTotals[f] += year.totals[f];

                });

                grandRecords += yearRecords;

                return {
                    ...year,
                    seed_classes
                };

            }

        });

        return {
            grandTotals,
            totalRecords: grandRecords,
            years
        };

    } catch (err) {

        console.log(
            "buildDisposalReport Error => ",
            err
        );

        return {
            grandTotals: {},
            totalRecords: 0,
            years: []
        };

    }

};




const buildStorageReport = (data, userType) => {

  try {

    const FIELDS = ['storage_capacity'];

    const emptyTotals = () =>
      FIELDS.reduce((a, f) => ({
        ...a,
        [f]: 0
      }), {});

    const tree = {};
    data.forEach(row => {

      const {
        year,
        state_code,
        district_code,
        user_id
      } = row;

      tree[year] ??= {
        year,
        year_name: row.year_name,
        totals: emptyTotals(),
        users: {},
        states: {}
      };
      const yearNode = tree[year];
      if (userType == 'SD') {

        yearNode.users[user_id] ??= {
          user_id,
          user_name: row.user_name,
          totals: emptyTotals(),
          states: {}
        };
        const agencyNode =
          yearNode.users[user_id];
        agencyNode.states[state_code] ??= {
          state_code,
          state_name: row.state_name,
          totals: emptyTotals(),
          districts: {}
        };
        const stateNode = agencyNode.states[state_code];
        stateNode.districts[district_code] ??= {
          district_code,
          district_name: row.district_name,
          totals: emptyTotals(),
          records: []
        };
        const districtNode =
          stateNode.districts[district_code];
        FIELDS.forEach(f => {

          const val = Number(row[f] || 0);

          districtNode.totals[f] += val;
          stateNode.totals[f] += val;
          agencyNode.totals[f] += val;
          yearNode.totals[f] += val;

        });
        districtNode.records.push(row);
      }
      else {
        yearNode.states[state_code] ??= {
          state_code,
          state_name: row.state_name,
          totals: emptyTotals(),
          districts: {}
        };
        const stateNode =
          yearNode.states[state_code];
        stateNode.districts[district_code] ??= {
          district_code,
          district_name: row.district_name,
          totals: emptyTotals(),
          records: []
        };
        const districtNode =
          stateNode.districts[district_code];
        FIELDS.forEach(f => {
          const val = Number(row[f] || 0);
          districtNode.totals[f] += val;
          stateNode.totals[f] += val;
          yearNode.totals[f] += val;
        });
        districtNode.records.push(row);
      }
    });
    const grandTotals = emptyTotals();
    let grandRecords = 0;
    const years = Object.values(tree).map(year => {
      if (userType == 'SD') {
        let yearRecords = 0;
        const users =
          Object.values(year.users).map(agency => {

            let agencyRecords = 0;

            const states =
              Object.values(agency.states).map(state => {

                let stateRecords = 0;

                const districts =
                  Object.values(state.districts).map(district => {

                    const recordCount =
                      district.records.length;

                    district.totalRecords = recordCount;

                    stateRecords += recordCount;

                    return district;

                  });

                state.totalRecords = stateRecords;

                agencyRecords += stateRecords;

                return {
                  ...state,
                  districts
                };

              });

            agency.totalRecords = agencyRecords;

            yearRecords += agencyRecords;

            return {
              ...agency,
              states
            };

          });

        year.totalRecords = yearRecords;

        FIELDS.forEach(f => {

          grandTotals[f] += year.totals[f];

        });

        grandRecords += yearRecords;

        return {
          ...year,
          users
        };

      }
      else {
        let yearRecords = 0;

        const states =
          Object.values(year.states).map(state => {

            let stateRecords = 0;

            const districts =
              Object.values(state.districts).map(district => {

                const recordCount =
                  district.records.length;

                district.totalRecords = recordCount;

                stateRecords += recordCount;

                return district;

              });

            state.totalRecords = stateRecords;

            yearRecords += stateRecords;

            return {
              ...state,
              districts
            };

          });

        year.totalRecords = yearRecords;

        FIELDS.forEach(f => {

          grandTotals[f] += year.totals[f];

        });

        grandRecords += yearRecords;

        return {
          ...year,
          states
        };

      }

    });
    return {
      grandTotals,
      totalRecords: grandRecords,
      years
    };

  } catch (err) {

    console.log(err);

  }

};
module.exports=new nsrReportController();