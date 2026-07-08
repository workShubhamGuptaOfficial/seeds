require('dotenv').config()
const db = require("../models");
let Validator = require('validatorjs');
const uuid = require("uuid").v4;
const { where, col } = require('sequelize');
const Op = require('sequelize').Op;
const request = require('request');
const response = require('../_helpers/response');
const { sequelize } = db;
const status = require('../_helpers/status.conf');


class SeedDashboardController{
    async getYearWiseSeason(req,res){
        try {
            const data=await db.seedAvailabilityStateWiseModel.findAll({
                include:[
                    {
                        model:db.seasonModel,
                        attributes:[]
                    }
                ],
                attributes:[
                     [sequelize.col('m_season.season'), 'season'],
                     [sequelize.col('m_season.season_code'), 'season_code']
                ],
                group:[
                    'm_season.season',
                    'm_season.season_code'
                ]
            })
            return response(res, status.DATA_AVAILABLE, 200,data);
        } catch (error) {
             console.log(error);
             return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }

    async getCropWiseSeason(req,res){
        try {
            const data=await db.seedAvailabilityCropWiseModel.findAll({
                include:[
                    {
                        model:db.seasonModel,
                        attributes:[]
                    }
                ],
                attributes:[
                     [sequelize.col('m_season.season'), 'season'],
                     [sequelize.col('m_season.season_code'), 'season_code']
                ],
                group:[
                    'm_season.season',
                    'm_season.season_code'
                ]
            })
            return response(res, status.DATA_AVAILABLE, 200,data);
            
        } catch (error) {
            console.log(error);
             return response(res, status.UNEXPECTED_ERROR, 500, []);
            
        }
    }

    async getStateWiseYear(req,res){
        try {
            const {season}=req.body;
            const data=await db.seedAvailabilityStateWiseModel.findAll({
                where: {
                    season: {
                        [Op.in]: season
                    }
                },
                include:[
                    {
                        model:db.finYearModel,
                        attributes:[]
                    }
                ],
                attributes:[
                     [sequelize.col('m_fin_year.fin_year'), 'year_name'],
                    'year'
                ],
                group: ['m_seed_aval_state_wise.year','m_fin_year.fin_year'],
                raw: true
            })
            return response(res, status.DATA_AVAILABLE, 200,data);
        } catch (error) {
              console.log(error);
             return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }

    async getCropWiseYear(req,res){
        try {
            const {season}=req.body;
            const data=await db.seedAvailabilityCropWiseModel.findAll({
                where: {
                    season: {
                        [Op.in]: season
                    }
                },
                include:[
                    {
                        model:db.finYearModel,
                        attributes:[]
                    }
                ],
                attributes:[
                     [sequelize.col('m_fin_year.fin_year'), 'year_name'],
                     'year'
                ],
                 group: ['m_seed_aval_crop_wise.year','m_fin_year.fin_year'],
            })
            return response(res, status.DATA_AVAILABLE, 200,data);
        } catch (error) {
              console.log(error);
             return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }
    async getKpiKeyPerformanceIndicators(req, res) {
        try {
            const [cropCount, varietyCount] = await Promise.all([
                db.cropModel.count({
                    where: {
                        is_active: 1
                    }
                }),
                db.varietyModel.count({
                    where: {
                        is_active: 1
                    }
                })
            ]);

            return response(res, status.DATA_AVAILABLE, 200, {
                crop_count: cropCount,
                variety_count: varietyCount
            });

        } catch (err) {
            console.error(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }

    async getYearWiseChartData(req,res){
        try {
           const data = await db.quarterlyModel.findAll({
                where: {
                    is_active: true
                },
                attributes: [
                    'year',
                    [
                        sequelize.literal(
                            'COALESCE(quater_1,0) + COALESCE(quater_2,0) + COALESCE(quater_3,0) + COALESCE(quater_4,0)'
                        ),
                        'total'
                    ],
                    [sequelize.col('m_fin_year.fin_year'), 'year_name']
                ],
                include: [
                    {
                        model: db.finYearModel,
                        attributes: []
                    }
                ],
                order: [
                    [
                        sequelize.literal('m_quarterly_released_smsp.year'),
                        'ASC'
                    ]
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200, data);
        } catch (error) {
             console.log(error);
             return response(res, status.UNEXPECTED_ERROR, 500, []); 
        }
    }

    async getQuarterlyWiseChartData(req,res){
        try {
            const data=await db.quarterlyModel.findAll({
                where:{
                    is_active:true
                },
                attributes:[
                     [sequelize.col('m_fin_year.fin_year'), 'year_name'],
                     'quater_1',
                     'quater_2',
                     'quater_3',
                     'quater_4',
                     'year'
                ],
                include: [
                    {
                        model: db.finYearModel,
                        attributes: []
                    }
                ],
                order: [
                    [
                        sequelize.literal("m_quarterly_released_smsp.year"),
                        'ASC'
                    ]
                ],
            });
            return response(res, status.DATA_AVAILABLE, 200,data);
        } catch (err) {
            console.log(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []); 
        }
    }

    async getSeedAvalilabilityYearWise(req,res){
        try {
            const {season}=req.body;
            const whereCondition={
                is_active:true
            };
            if(season){
                whereCondition['season']={[Op.in]:season}
            }
           const data = await db.seedAvailabilityStateWiseModel.findAll({
                where:whereCondition,
                attributes: [
                    'year',
                    [sequelize.col('m_fin_year.fin_year'), 'year_name'],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(sequelize.col('req'), 'NUMERIC')
                        ),
                        'req_value'
                    ],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(sequelize.col('aval'), 'NUMERIC')
                        ),
                        'aval_value'
                    ]
                ],
                include: [
                    {
                        model: db.finYearModel,
                        attributes: []
                    }
                ],
                group: ['m_seed_aval_state_wise.year','m_fin_year.fin_year'],
                order: [
                    [
                        sequelize.literal('m_seed_aval_state_wise.year'),
                        'ASC'
                    ]
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200,data);

            
        } catch (error) {
            console.log(error);
            return response(res, status.UNEXPECTED_ERROR, 500, []); 
        }
    }
    async getSeedAvalilabilityStateWise(req,res){
        try{
            const {season,year}=req.body;
            const whereCondition={
                is_active:true
            };
            if(season){
                whereCondition['season']={[Op.in]:season}
            }
            if(year){
                  whereCondition['year']={[Op.in]:year}
            }

            const data = await db.seedAvailabilityStateWiseModel.findAll({
                 where:whereCondition,
                attributes: [
                    'state_code',
                    [sequelize.col('m_state.state_name'), 'state_name'],
                     [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(sequelize.col('req'), 'NUMERIC')
                        ),
                        'req_value'
                    ],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(sequelize.col('aval'), 'NUMERIC')
                        ),
                        'aval_value'
                    ]
                ],
                include: [
                    {
                        model: db.stateModel,
                        attributes: []
                    }
                ],
                group: [
                    'm_seed_aval_state_wise.state_code',
                    'm_state.state_name'
                ],
                order: [
                    [
                        sequelize.literal('"aval_value"'),
                        'DESC'
                    ]
                ],
                raw: true
            });
            return response(res, status.DATA_AVAILABLE, 200,data);

        }catch(err){
            console.log(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []); 
        }
    }
    async getSeedAvalilabilityCropWise(req,res){
        try{
            const {season,year}=req.body;
            const whereCondition={
                is_active:true
            };
            if(season){
                whereCondition['season']={[Op.in]:season}
            }
            if(year){
                  whereCondition['year']={[Op.in]:year}
            }
             const data=await db.seedAvailabilityCropWiseModel.findAll({
                where:whereCondition,
                attributes:[
                     'crop_code',
                    [sequelize.col('m_crop.crop_name'), 'crop_name'],
                     [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(sequelize.col('req'), 'NUMERIC')
                        ),
                        'req_value'
                    ],
                    [
                        sequelize.fn(
                            'SUM',
                            sequelize.cast(sequelize.col('aval'), 'NUMERIC')
                        ),
                        'aval_value'
                    ]
                ],
                include:[
                    {
                        model:db.cropModel,
                        attributes:[]
                    }
                ],
                group:[
                    'm_seed_aval_crop_wise.crop_code',
                    'm_crop.crop_name'
                ],
                order: [
                    [
                        sequelize.literal('"aval_value"'),
                        'DESC'
                    ]
                ],
                raw:true
            });
            return response(res, status.DATA_AVAILABLE, 200,data);
        }catch(err){
            console.log(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []); 
        }
    }
}

module.exports = new SeedDashboardController();