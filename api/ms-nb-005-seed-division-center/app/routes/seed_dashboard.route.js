    const ctrl = require("../controllers/seed_dashboard.controller.js")
    const auth = require('../_middleware/auth.js');
    require('dotenv').config()


    module.exports = app => {
        app.get(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-year-wise-season`,auth,ctrl.getYearWiseSeason);
        app.get(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-crop-wise-season`,auth,ctrl.getCropWiseSeason);
        app.post(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-state-wise-year`,auth,ctrl.getStateWiseYear);
        app.post(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-crop-wise-year`,auth,ctrl.getCropWiseYear);
        app.get(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-kpi-performance-indicator`,auth,ctrl.getKpiKeyPerformanceIndicators);
        app.get(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-year-wise-chart-data`,auth,ctrl.getYearWiseChartData);
        app.get(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-quarterly-wise-chart-data`,auth,ctrl.getQuarterlyWiseChartData);
        app.post(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-seed-availability-year-wise`,auth,ctrl.getSeedAvalilabilityYearWise);
        app.post(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-seed-availability-state-wise`,auth,ctrl.getSeedAvalilabilityStateWise);
        app.post(`${process.env.MICRO_SERVICE}/api/seed-dashboard/get-seed-availability-crop-wise`,auth,ctrl.getSeedAvalilabilityCropWise);

    };