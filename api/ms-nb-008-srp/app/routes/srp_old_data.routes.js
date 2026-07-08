const auth = require('../_middleware/auth');
const ctrl = require('../controllers/srp_old_data.controller');

module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-srp-old-data-year`, auth, ctrl.getYear);
    app.post(`${process.env.MICRO_SERVICE}/api/get-srp-old-data-season`, auth, ctrl.getSeasonByYear);
    app.get(`${process.env.MICRO_SERVICE}/api/get-srp-old-data-state`, auth, ctrl. getStateByYear);
    app.post(`${process.env.MICRO_SERVICE}/api/get-srp-old-data-crop-group`, auth, ctrl.getCropByCropGroup);
 app.post(`${process.env.MICRO_SERVICE}/api/get-srp-old-data-crop`, auth, ctrl.getCropByYearSeason);
    app.post(`${process.env.MICRO_SERVICE}/api/get-srp-old-data-variety`, auth, ctrl.getVarietyDataByYearSeasonCrop);

 app.post(`${process.env.MICRO_SERVICE}/api/get-srp-old-data-details`, auth, ctrl.getAllDetailsSeeedDivisionData);
    // // seed division 
    // app.post(`${process.env.MICRO_SERVICE}/api/get-Data-by-year-season-crop-master`, auth, ctrl.getDataByCropYearSeasonMaster);
    //  app.post(`${process.env.MICRO_SERVICE}/api/get-crop-by-crop-group`,auth,ctrl.getCropByCropGroup);
    // app.post(`${process.env.MICRO_SERVICE}/api/get-variety-data-by-year-season-crop-master`, auth, ctrl.getSeedRollingPlanningVarietyWiseReport);
};