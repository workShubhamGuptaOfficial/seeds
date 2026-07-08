const auth = require('../_middleware/auth');
const ctrl = require('../controllers/srp_report.controller');
const ctrl1 = require('../controllers/srp_progress_report.controller');
// srp_progress_report.controller
module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-year`, auth, ctrl.getYear);
    app.post(`${process.env.MICRO_SERVICE}/api/get-season-by-year`, auth, ctrl.getSeasonByYear);
    app.post(`${process.env.MICRO_SERVICE}/api/get-crop-by-year-season`, auth, ctrl.getCropByYearSeason);
    app.post(`${process.env.MICRO_SERVICE}/api/get-Data-by-year-season-crop`, auth, ctrl.getDataByCropYearSeason);

    app.post(`${process.env.MICRO_SERVICE}/api/get-variety-data-by-year-season-crop`, auth, ctrl.getVarietyDataByYearSeasonCrop);


    // seed division 
    app.post(`${process.env.MICRO_SERVICE}/api/get-Data-by-year-season-crop-master`, auth, ctrl.getDataByCropYearSeasonMaster);
    app.post(`${process.env.MICRO_SERVICE}/api/get-crop-by-crop-group`, auth, ctrl.getCropByCropGroup);
    app.post(`${process.env.MICRO_SERVICE}/api/get-variety-data-by-year-season-crop-master`, auth, ctrl.getSeedRollingPlanningVarietyWiseReport);

    // SRP- Progress Report Indentor + Seed Division
    // app.post(`${process.env.MICRO_SERVICE}/api/get-Data-by-year-season-crop-master`, auth, ctrl1.getDataByCropYearSeasonMaster);
    app.post(`${process.env.MICRO_SERVICE}/api/get-srp-progress-report`, auth, ctrl1.getSrpProgressReport);
    app.post(`${process.env.MICRO_SERVICE}/api/get-srp-variety-progress-report`, auth, ctrl1.getSrpVarietyProgressReport);


};