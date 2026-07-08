const ctrl = require("../controllers/indenter_report.controller.js");
const auth = require('../_middleware/auth.js');
require('dotenv').config()


module.exports = app => { 
    app.get(`${process.env.MICRO_SERVICE}/api/get-indenter-list`, auth,ctrl.getIndenterList);
    app.get(`${process.env.MICRO_SERVICE}/api/get-spa-wise-indenter-report`,auth,ctrl.getAllReportList);

};







