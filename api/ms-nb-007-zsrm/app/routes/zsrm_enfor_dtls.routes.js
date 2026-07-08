const zsrm = require("../controllers/zsrm_enfor_dtls_");
const auth = require('../_middleware/auth');
const apiValidation = require('../_middleware/api-validation');

// const redis = require('../_middleware/redis');
require('dotenv').config()
module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-zsrm-enfornment-details`, auth, zsrm.getZsrmEnfornmentDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/modify-zsrm-enfornment-details`, auth, zsrm.modifyZsrmEnfornmentDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/get-enforcement-report`, auth, zsrm.getEnforcementReport);
    app.get(`${process.env.MICRO_SERVICE}/api/get-enforcement-year-data`, auth, zsrm.getEnforcementYearData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-master-enforcement-year-data`, auth, zsrm.getMasterEnforcementReport);


};