const zsrm = require("../controllers/zsrm_traget_reports.controller");
const auth = require('../_middleware/auth');
const apiValidation = require('../_middleware/api-validation');

// const redis = require('../_middleware/redis');
require('dotenv').config()
module.exports = app => {
    app.post(`${process.env.MICRO_SERVICE}/api/get-zsrm-target-and-achivement-report`, auth, zsrm.getZsrmTargetAndAchivementReport);
    app.get(`${process.env.MICRO_SERVICE}/api/get-target-year-data`, auth, zsrm.getTarGetYearData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-target-crop-data`, auth, zsrm.getTarGetCropData);




    //====================== seed  division ========================//
    app.get(`${process.env.MICRO_SERVICE}/api/get-target-year-data-seed-division`, auth, zsrm.getSeedDivisionTarGetYearData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-target-year-data-seed-division-state-data`, auth, zsrm.getAllStateNameByYear);
    app.post(`${process.env.MICRO_SERVICE}/api/get-target-year-data-seed-division-crop-data`, auth, zsrm.getSeedDivisionTarGetCropData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-zsrm-seed-division-target-and-achivement-report`, auth, zsrm.getZsrmSeedDivisionTargetAndAchivementReport);


};