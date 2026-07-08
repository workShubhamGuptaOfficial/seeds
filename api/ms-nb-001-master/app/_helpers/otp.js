require('dotenv').config()
const request = require('request')
const axios = require('axios');
var https = require('https');

const sendOtp = async (smsData) => {
    const SMS_URL = process.env.SMS_URL ?? 'https://hydgw.sms.gov.in/failsafe/MLink';
    const USERNAME = process.env.USERNAME ?? 'kisaan.otp';
    const SIGNATURE = process.env.SIGNATURE ?? 'KISAAN';
    const DLT_ENTITY_ID = process.env.DLT_ENTITY_ID ?? '1301157485792044671';
    const PIN = process.env.PIN ?? 'Y5%26cB8%40yB8';

    const headers = {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
    };
console.log(headers,"headers...................")
    const data = {
        username: USERNAME,
        pin: PIN,
        mnumber: smsData.mnumber ?? '9456927350',
        message: smsData.message ?? 'Your one time password for Sathi is 123456',
        signature: SIGNATURE,
        dlt_entity_id: DLT_ENTITY_ID,
        dlt_template_id: smsData.dlt_template_id ?? '1507167040737689031',
    };
console.log(data,"data")
    const httpsAgent = new https.Agent({ rejectUnauthorized: false });

    try {
        const response = await axios({
            url: SMS_URL,
            data: data,
            method: 'POST',
            httpsAgent: httpsAgent,
            headers: headers,
        });

        console.log("success", response.data);
        return response.data;

    } catch (error) {
        console.error("error", error);
        throw error; // re-throw so the caller can handle it too
    }
};

module.exports = sendOtp;

