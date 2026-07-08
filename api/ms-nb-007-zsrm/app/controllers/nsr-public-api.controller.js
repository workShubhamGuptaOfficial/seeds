require('dotenv').config()
const response = require('../_helpers/response')
const sequelize = require('sequelize');
const { Op } = require('sequelize');
const sequelizer = require("../models/db");
const db = require("../models");
const status = require('../_helpers/status.conf');




class centreTargetController{
    async getNsrStockDetails(req, res) {
        const transaction = await sequelizer.transaction();
        try {
            const { year } = req.query;
            const [
                sscData,
                centralTargetData,
                nsrStorageData,
                disposalDetailData
            ] = await Promise.all([

                db.nsrAchievementModel.findAll({
                    where: { year },
                    attributes: [
                        [sequelize.col('m_fin_year.fin_year'), 'fin_year'],
                        [sequelize.col('m_season.season'), 'season_name'],
                        'seed_class',
                        [sequelize.col('m_crop.crop_name'), 'crop_name'],
                        [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
                        'year',
                        'season',
                        'crop_code',
                        'variety_code',
                        'duration',
                        'qty_reversed_saar'
                    ],
                    include: [
                        {
                            model: db.zsrmMfinYearModel,
                            attributes: []
                        },
                        {
                            model: db.seasonModel,
                            attributes: []
                        },
                        {
                            model: db.cropModel,
                            attributes: []
                        },
                        {
                            model: db.varietyModel,
                            attributes: []
                        }
                    ],
                    transaction
                }),

                db.nsrCentralTargetModel.findAll({
                    where: { year },
                    attributes: [
                        [sequelize.col('m_fin_year.fin_year'), 'fin_year'],
                        [sequelize.col('m_season.season'), 'season_name'],
                        'seed_class',
                        [sequelize.col('m_crop.crop_name'), 'crop_name'],
                        [sequelize.col('m_crop_variety.variety_name'), 'variety_name'],
                        'year',
                        'season',
                        'crop_code',
                        'qty_target'
                    ],
                    include: [
                        {
                            model: db.zsrmMfinYearModel,
                            attributes: []
                        },
                        {
                            model: db.cropModel,
                            attributes: []
                        },
                        {
                            model: db.seasonModel,
                            attributes: []
                        },
                        {
                            model: db.varietyModel,
                            attributes: []
                        }
                    ],
                    transaction
                }),

                db.nsrStorageLocationDetailsModel.findAll({
                    where: { year },
                    attributes: [
                        [sequelize.col('m_fin_year.fin_year'), 'fin_year'],
                        [sequelize.col('m_district.district_name'), 'district_name'],
                        [sequelize.col('m_city.city_name'), 'city_name'],
                        'district_code',
                        'city_code',
                        'maintenance_status',
                        'cut_off_date_adherence',
                        'incharge_office_name',
                        'incharge_office_designation',
                        'incharge_office_contact'
                        // [sequelize.col('m_season.season'), 'season_name'],
                        //  [sequelize.col('m_crop.crop_name'), 'crop_name'],
                    ],
                    include: [
                        {
                            model:db.zsrmMfinYearModel,
                            attributes:[]
                        },
                        // {
                        //     model: db.seasonModel,
                        //     attributes: []
                        // },
                        //   {
                        //     model: db.cropModel,
                        //     attributes: []
                        // },
                        {
                            model: db.districtModel,
                            attributes: []
                        },
                        {
                            model:db.cityModel,
                            attributes:[]
                        },

                    ],
                    transaction
                }),

                db.nsrDisposalSeedDetailsModel.findAll({
                    attributes: [
                        [sequelize.col('nsr_achievement_ssc.m_fin_year.fin_year'), 'fin_year'],
                        [sequelize.col('nsr_achievement_ssc.m_season.season'), 'season_name'],
                        [sequelize.col('nsr_achievement_ssc.seed_class'), 'seed_class'],
                        [sequelize.col('nsr_achievement_ssc.m_crop.crop_name'), 'crop_name'],
                         [sequelize.col('nsr_achievement_ssc.m_crop_variety.variety_name'), 'variety_name'],
                        [sequelize.col('nsr_achievement_ssc.m_district.district_name'), 'district_name'],
                         [sequelize.col('nsr_achievement_ssc.m_city.city_name'), 'city_name'],
                        'disposal_mode_sold',
                        'disposal_mode_condemned'
                    ],
                    include: [
                        {
                            model: db.nsrAchievementModel,
                            attributes: [
                            //     'year','season' ,'seed_class', 'crop_code', 'variety_code',
                            //  'storage_location', 'city_code'
                            ],
                            required: true,
                            where: { year },
                            include: [
                                {
                                    model: db.seasonModel,
                                    attributes: [
                                        // 'season','season_code'
                                    ]
                                },
                                {
                                    model: db.zsrmMfinYearModel,
                                    attributes: [
                                        // 'fin_year'
                                    ],
                                
                                },
                                {
                                    model: db.cropModel,
                                    attributes: [
                                        // 'crop_code', 'crop_name'
                                    ]
                                },
                                {
                                    model: db.varietyModel,
                                    attributes: [
                                        // 'variety_name', 'variety_code'
                                    ]
                                },
                                {
                                    model: db.districtModel,
                                    attributes: [
                                        // 'district_name', 'district_code'
                                    ]
                                },
                                {
                                    model: db.cityModel,
                                    attributes: [
                                        // 'city_name', 'city_code'
                                    ]
                                }
                            ]
                        }
                    ],
                    transaction
                })
            ]);

            await transaction.commit();

            const data = {
                achievementDetails: sscData,
                centralTargetDetails: centralTargetData,
                storageLocationDetails: nsrStorageData,
                disposalDetails: disposalDetailData
            };

            return response(res, status.DATA_AVAILABLE, 200, data);

        } catch (err) {
            await transaction.rollback();
            console.log(err);
            return response(res, status.DATA_NOT_AVAILABLE, 500, {
                status: false,
                message: err.message
            });
        }
    }

    async getStorageLocationByDistrict(req,res){
        try{
            const {district_code}=req.query;
            const data=await db.nsrStorageLocationDetailsModel.findAll({
                where: {district_code },
                attributes: [
                    'id',
                    [sequelize.col('m_fin_year.fin_year'), 'fin_year'],
                    [sequelize.col('m_district.district_name'), 'district_name'],
                    [sequelize.col('m_city.city_name'), 'city_name'],
                    'district_code',
                    'city_code',
                    'maintenance_status',
                    'cut_off_date_adherence',
                    'incharge_office_name',
                    'incharge_office_designation',
                    'incharge_office_contact'
                    // [sequelize.col('m_season.season'), 'season_name'],
                    //  [sequelize.col('m_crop.crop_name'), 'crop_name'],
                ],
                include: [
                    {
                        model:db.zsrmMfinYearModel,
                        attributes:[]
                    },
                    // {
                    //     model: db.seasonModel,
                    //     attributes: []
                    // },
                    //   {
                    //     model: db.cropModel,
                    //     attributes: []
                    // },
                    {
                        model: db.districtModel,
                        attributes: []
                    },
                    {
                        model:db.cityModel,
                        attributes:[]
                    },

                ]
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

    async getStorageLocationListById(req,res){
        try{
             const {id}=req.query;
             const data=await db.nsrStorageLocationDetailsModel.findAll({
                    where: {id,is_active:1},
                    attributes:[
                        'id',
                        [sequelize.col('m_fin_year.fin_year'), 'fin_year'],
                        'year',
                        [sequelize.col('m_state.state_name'), 'state_name'],
                        'state_code',
                        [sequelize.col('m_district.district_name'), 'district_name'],
                        'district_code',
                        [sequelize.col('m_city.city_name'), 'city_name'],
                        'city_code',
                        'address',
                        'owner',
                        'storage_capacity',
                        'maintenance_status',
                        'cut_off_date_adherence',
                        'incharge_office_name',
                        'incharge_office_designation',
                        'incharge_office_contact',
                        'user_id',
                        'updated_at',
                        'created_at'
                    ],
                   include: [
                    {
                        model:db.stateModel,
                        attributes:[]
                    },
                    {
                        model:db.zsrmMfinYearModel,
                        attributes:[]
                    },
                    // {
                    //     model: db.seasonModel,
                    //     attributes: []
                    // },
                    //   {
                    //     model: db.cropModel,
                    //     attributes: []
                    // },
                    {
                        model: db.districtModel,
                        attributes: []
                    },
                    {
                        model:db.cityModel,
                        attributes:[]
                    },

                ]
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
}

module.exports=new centreTargetController();