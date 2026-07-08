require('dotenv').config()
const response = require('../_helpers/response')
const status = require('../_helpers/status.conf')
const db = require("../models");
let Validator = require('validatorjs');
const uuid = require("uuid").v4;
const { where, col } = require('sequelize');
const Op = require('sequelize').Op;
const request = require('request')
const axios = require('axios');
var https = require('https');

class IndenterReportController {
    async getCropData(req, res) {
        try {
            const userId = req.body.loginedUserid.id
            const user = await db.userModel.findAll({
                where: {
                    user_type: "SD",
                    id: userId
                },
            });
            if (!user) {
                return response(res, status.UNAUTHORIZED_USER, 403);
            }
            const data = await db.cropModel.findAll({
                attributes: ['crop_code', 'crop_name']
            })
            return response(res, status.DATA_AVAILABLE, 200, data);
        } catch (err) {
            console.error(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }
    async getSeedAvailabilityCropWiseList(req, res) {
        try {
            const { year, season, crop_code } = req.body;
            const userId = req.body.loginedUserid.id;

            const user = await db.userModel.findOne({
                where: {
                    user_type: "SD",
                    id: userId
                }
            });

            if (!user) {
                return response(res, status.UNAUTHORIZED_USER, 403);
            }

            const whereCondition = {
                user_id: userId,
                is_active: true
            };

            if (year) {
                whereCondition.year = year;
            }

            if (season) {
                whereCondition.season = season;
            }

            if (crop_code) {
                whereCondition.crop_code = crop_code;
            }

            const data = await db.seedAvailabilityCropWiseModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.cropModel,
                        attributes: ['crop_code', 'crop_name'],
                        required: false
                    },
                    {
                        model: db.finYearModel,
                        attributes: ['year', 'fin_year'],
                        required: false
                    },
                    {
                        model: db.seasonModel,
                        attributes: ['season_code', 'season'],
                        required: false
                    }
                ],
                raw: true
            });

            const formattedData = data.map((item) => ({
                id: item.id,
                crop_code: item.crop_code,
                season_code: item.season,
                season: item['m_season.season'],
                year: item['m_fin_year.fin_year'],
                crop: item['m_crop.crop_name'],
                req: item.req,
                aval: item.aval
            }));

            return response(res, status.DATA_AVAILABLE, 200, formattedData);

        } catch (err) {
            console.error(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }

    async getSeedAvailabilityStateWiseList(req, res) {
        try {
            const { year, season, state_code } = req.body;
            const userId = req.body.loginedUserid.id;

            const user = await db.userModel.findOne({
                where: {
                    user_type: "SD",
                    id: userId
                }
            });

            if (!user) {
                return response(res, status.UNAUTHORIZED_USER, 403);
            }

            const whereCondition = {
                user_id: userId,
                is_active: true
            };

            if (year) {
                whereCondition.year = year;
            }

            if (season) {
                whereCondition.season = season;
            }

            if (state_code) {
                whereCondition.state_code = state_code;
            }

            const data = await db.seedAvailabilityStateWiseModel.findAll({
                where: whereCondition,
                include: [
                    {
                        model: db.stateModel,
                        attributes: ['state_code', 'state_name'],
                        required: false
                    },
                    {
                        model: db.finYearModel,
                        attributes: ['year', 'fin_year'],
                        required: false
                    },
                    {
                        model: db.seasonModel,
                        attributes: ['season_code', 'season'],
                        required: false
                    }
                ],
                raw: true
            });

            const formattedData = data.map((item) => ({
                id: item.id,
                state_code: item.state_code,
                season_code: item.season,
                season: item['m_season.season'],
                year: item['m_fin_year.fin_year'],
                state: item['m_state.state_name'],
                req: item.req,
                aval: item.aval
            }));

            return response(res, status.DATA_AVAILABLE, 200, formattedData);

        } catch (err) {
            console.error(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }

    async getSeedAvailabilityQuaterlyWiseList(req, res) {
        try {
            const userId = req.body.loginedUserid.id
            const user = await db.userModel.findAll({
                where: {
                    user_type: "SD",
                    id: userId
                },
            });
            if (!user) {
                return response(res, status.UNAUTHORIZED_USER, 403);

            }
            const { year } = req.body;
            console.log(year)
            let data;
            if (year) {
                data = await db.quarterlyModel.findAll({
                    where: {
                        year: year,
                        user_id: userId,
                        is_active: true
                    },
                    include: [

                        {
                            model: db.finYearModel,
                            attributes: ['year', 'fin_year'],
                            required: true
                        },
                    ]
                })
            } else {
                data = await db.quarterlyModel.findAll({
                    where: {

                        user_id: userId,
                        is_active: true
                    },
                    include: [

                        {
                            model: db.finYearModel,
                            attributes: ['year', 'fin_year'],
                            required: true
                        },
                    ]
                })
            }

            const formattedData = data.map((item) => ({
                id: item.id,
                year_name:item.m_fin_year.fin_year || null,
                year: item.year || null,
                quater_1: item.quater_1,
                quater_2: item.quater_2,
                quater_3: item.quater_3,
                quater_4: item.quater_4
            }));
            return response(res, status.DATA_AVAILABLE, 200, formattedData);
        } catch (err) {
            console.error(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }

    async createSeedAvailabiltyQuarterlyList(req, res) {
        try {
            const userId = req.body.loginedUserid.id;

            // Check user authorization
            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: "SD"
                }
            });

            if (!user) {
                return response(res, status.UNAUTHORIZED_USER, 403);
            }

            
            const alreadyExistData = await db.quarterlyModel.findOne({
                where: {
                    year: req.body.year,
                    is_active:true
                }
            });

            if (alreadyExistData) {
                return response(res, "Data already exists for this year.", 204);
            }

      
            const data = await db.quarterlyModel.create({
                user_id: userId,
                year: req.body.year,
                quater_1: req.body.quater_1,
                quater_2: req.body.quater_2,
                quater_3: req.body.quater_3,
                quater_4: req.body.quater_4
            });

            return response(res, status.DATA_SAVE, 201, data);

        } catch (error) {
            console.error("Error:", error);
            return response(res, status.UNEXPECTED_ERROR, 500);
        }
    }

    async createSeedAvailabiltyCropWiseList(req, res) {
        try {
            const userId = req.body.loginedUserid.id;

            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: "SD"
                }
            });

            if (!user) {
                return response(res, status.UNAUTHORIZED_USER, 403);
            }
            const alreadyExistData = await db.seedAvailabilityCropWiseModel.findOne({
                where: {
                    year: req.body.year,
                    crop_code: req.body.crop_code,
                    season: req.body.season,

                }
            });

            if (alreadyExistData) {
                return response(res, "Data already exists for this year.", 204);
            }
            const data = await db.seedAvailabilityCropWiseModel.create({
                user_id: userId,
                year: req.body.year,
                crop_code: req.body.crop_code,
                season: req.body.season,
                req: req.body.req || 0,
                aval: req.body.avql || 0
            });

            console.log(data, "data....................");

            return response(res, status.DATA_SAVE, 201, data);

        } catch (error) {
            console.error("Error:", error);
            return response(res, status.UNEXPECTED_ERROR, 500);
        }
    }

    async createSeedAvailabiltyStateWiseList(req, res) {
        try {
            const userId = req.body.loginedUserid.id;

            const user = await db.userModel.findOne({
                where: {
                    id: userId,
                    user_type: "SD"
                }
            });

            if (!user) {
                return response(res, status.UNAUTHORIZED_USER, 403);
            }

            const alreadyExistData = await db.seedAvailabilityStateWiseModel.findOne({
                where: {
                    year: req.body.year,
                    state_code: req.body.state_code,
                    season: req.body.season,

                }
            });

            if (alreadyExistData) {
                return response(res, "Data already exists for this year.", 204);
            }
            const data = await db.seedAvailabilityStateWiseModel.create({
                user_id: userId,
                year: req.body.year,
                state_code: req.body.state_code,
                season: req.body.season,
                req: req.body.req || 0,
                aval: req.body.avql || 0
            });



            return response(res, status.DATA_SAVE, 201, data);

        } catch (error) {
            console.error("Error:", error);
            return response(res, status.UNEXPECTED_ERROR, 500);
        }
    }

    async updateSeedAvailabiltyQuarterlyList(req, res) {
        try {
            const { quant_1, quant_2, quant_3, quant_4 } = req.body;
            const record = await db.quarterlyModel.findOne({
                where: {
                    id: req.query.id,
                    is_active: true
                }
            });
            if (!record) {
                return response(res, "Record not found", 404);
            }
            await record.update({
                quant_1,
                quant_2,
                quant_3,
                quant_4,
                updatedAt: new Date()
            });

            return response(res, "Updated successfully", 200, record);

        } catch (error) {
            console.log(error,"error/.................")
            return response(res, status.SERVER_ERROR, 500);
        }
    }

    async updateSeedAvailabiltyStateWiseList(req, res) {
        try {


            const record = await db.seedAvailabilityStateWiseModel.findOne({
                where: {
                    id: req.query.id,
                    is_active: true
                }
            });

            if (!record) {
                return response(res, "Record not found", 404);
            }

            await record.update({
                req: req.body.req, aval: req.body.aval,
                updatedAt: new Date()
            });

            return response(res, "Updated successfully", 201, record);

        } catch (error) {
            console.error(error);
            return response(res, status.SERVER_ERROR, 500);
        }
    }

    async deleteSeedAvailabiltyStateWiseList(req, res) {
        try {
            const id = req.query.id;

            const record = await db.seedAvailabilityStateWiseModel.findOne({
                where: {
                    id,
                    is_active: true
                }
            });

            if (!record) {
                return response(res, "Record not found", 404);
            }

            await record.update({
                is_active: false
            });

            return response(res, "Deleted successfully", 200);

        } catch (error) {
            console.error(error);
            return response(res, status.SERVER_ERROR, 500);
        }
    }

    async updateSeedAvailabiltyCropWiseList(req, res) {
        try {


            const record = await db.seedAvailabilityCropWiseModel.findOne({
                where: {
                    id: req.query.id,
                    is_active: true
                }
            });

            if (!record) {
                return response(res, "Record not found", 404);
            }

            await record.update({
                req: req.body.req, aval: req.body.aval,
                updatedAt: new Date()
            });

            return response(res, "Updated successfully", 201, record);

        } catch (error) {
            console.error(error);
            return response(res, status.SERVER_ERROR, 500);
        }
    }

    async deleteSeedAvailabiltyCropWiseList(req, res) {
        try {
            const id = req.query.id;

            const record = await db.seedAvailabilityCropWiseModel.findOne({
                where: {
                    id,
                    is_active: true
                }
            });

            if (!record) {
                return response(res, "Record not found", 404);
            }

            await record.update({
                is_active: false
            });

            return response(res, "Deleted successfully", 200);

        } catch (error) {
            console.error(error);
            return response(res, status.SERVER_ERROR, 500);
        }
    }
    async deleteSeedAvailabiltyQuarterlyList(req, res) {
        try {
            const id = req.query.id;

            const record = await db.quarterlyModel.findOne({
                where: {
                    id,
                    is_active: true
                }
            });
            if (!record) {
                return response(res, "Record not found", 404);
            }

            await record.update({
                is_active: false
            });

            return response(res, "Deleted successfully", 200);

        } catch (error) {
            console.error(error);
            return response(res, status.SERVER_ERROR, 500);
        }
    }


}

module.exports = new IndenterReportController();