const dashboard = require('../controllers/dashboard.controller.js');
const auth = require('../_middleware/auth');
require('dotenv').config();

module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-breeder-season`, auth, dashboard.findLatestYearAndSeasons);
    app.post(`${process.env.MICRO_SERVICE}/api/get-data-dashborad-breeder-seed`, auth, dashboard.getDashboardProjectDirectorProjectCoordinateDate)
    app.post(`${process.env.MICRO_SERVICE}/api/get-crop-group-name`, auth, dashboard.getGroupCrop);
    app.post(`${process.env.MICRO_SERVICE}/api/get-crop-code-and-crop-name`, auth, dashboard.getCropName);
    app.post(`${process.env.MICRO_SERVICE}/api/get-crop-wise-data`, auth, dashboard.getCropWiseData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-variety-wise-data`, auth, dashboard.getVarietyWiseData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-bspc-name`, auth, dashboard.getBspcName);
    app.post(`${process.env.MICRO_SERVICE}/api/get-data-by-bspc`, auth, dashboard.getBspcDashboardData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-crop-data-by-bspc`, auth, dashboard.getCropByBspcData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-variety-data-by-bspc`, auth, dashboard.getVarietyByBspcData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-bspc-data`, auth, dashboard.getBspcData)
    app.post(`${process.env.MICRO_SERVICE}/api/get-bspc-state`, auth, dashboard.getBspcState);
    app.post(`${process.env.MICRO_SERVICE}/api/get-bspc-district`, auth, dashboard.getBspcDistrict);
    app.post(`${process.env.MICRO_SERVICE}/api/get-breeder-production-agency`,auth, dashboard.getProductionAgency)
    app.post(`${process.env.MICRO_SERVICE}/api/production-crop-and-variety-list`, auth, dashboard.getCropDetailsByBspc );
    app.post(`${process.env.MICRO_SERVICE}/api/get-production-crop-group-code`, auth, dashboard.getCropDataByGroupCode )
    app.post(`${process.env.MICRO_SERVICE}/api/get-production-variety-list`,auth,dashboard.getVarietyStatisticsReport)

    // app.post(`${process.env.MICRO_SERVICE}/api/breeder-crop-list`, auth, breeder.breedercropList);



};