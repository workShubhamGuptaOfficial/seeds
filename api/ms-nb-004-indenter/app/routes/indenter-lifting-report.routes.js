const ctrl= require("../controllers/indenter-lifting-report.controller");
const auth = require('../_middleware/auth');
const apiValidation = require('../_middleware/api-validation');
require('dotenv').config()

module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-indenter-lifting-year`,auth,ctrl.getIndenterLiftingYear);
    app.get(`${process.env.MICRO_SERVICE}/api/get-indenter-lifting-season`,auth,ctrl.getIndenterLiftingSeason);
    app.get(`${process.env.MICRO_SERVICE}/api/get-indenter-lifting-crop`,auth,ctrl.getIndenterLiftingCrop);
    app.post(`${process.env.MICRO_SERVICE}/api/get-indenter-lifting-list`,auth,ctrl.getIndenterLiftingList);


    //spa wise - indenter lifting report
    app.get(`${process.env.MICRO_SERVICE}/api/get-spa-wise-indenter-lifting-crop`,auth,ctrl.getSpaWiseIndenterLiftingCrop);
    app.get(`${process.env.MICRO_SERVICE}/api/get-spa-list`,auth,ctrl.getSpaList);

    app.post(`${process.env.MICRO_SERVICE}/api/get-spa-wise-indenter-lifting-report`,auth,ctrl.getSpaWiseIndenterLifitingReport);

}