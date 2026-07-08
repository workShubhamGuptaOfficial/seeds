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
    async getIndenterList(req, res) {
        try {
            const data = await db.userModel.findAll({
                where: {
                    user_type: "IN",
                    // type:"state"
                },
                attributes: [
                    'name',
                    [col('agency_detail.state_id'), 'id'],
                    [col('agency_detail.user_id'), 'user_id']
                ],
                include: [{
                    model: db.agencyDetailModel,
                    attributes: []
                }],
                raw: true
            });

            return response(res, status.DATA_AVAILABLE, 200, data);
        } catch (err) {
            console.error(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }

    async getAllReportList(req, res) {
        try {
            const APPKEY = process.env.APPKEY;
            const stateCode = req.query.stateCode ? req.query.stateCode : null;
            const url=process.env.EXTERNAL_URL+'/ms015/spaReport/getAllSpa' + "?appKey=" + APPKEY + "&stateCode=" + stateCode;
            console.log(url)
            const httpsAgent = new https.Agent({ rejectUnauthorized: false });
            const data = await new Promise((resolve, reject) => {
                axios({
                    url: url,
                    method: 'get',
                    httpsAgent: httpsAgent,
                    // ...coockie
                }).then(function (response) {
                    if (response.status == 200) {
                        resolve(response.data)
                    }
                }).catch(function (error) {
                    console.log("Inside Error:", error)
                })
            });
            return response(res, status.DATA_AVAILABLE, 200, !Array.isArray(data) ? [] : data);
        } catch (err) {
            console.log(err);
            return response(res, status.UNEXPECTED_ERROR, 500, []);
        }
    }


}

module.exports = new IndenterReportController();