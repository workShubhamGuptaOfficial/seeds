// const users = require("../controllers/user.controller.js");
const spaRoutes = require("../controllers/assign-spa.controller");
const auth = require('../_middleware/auth');
// const apiValidation = require('../_middleware/api-validation');

// require('dotenv').config()

module.exports = app => {
    app.post(`${process.env.MICRO_SERVICE}/api/get-variety`,auth, spaRoutes.getSrpVarietyAssignBySpa);
    app.post(`${process.env.MICRO_SERVICE}/api/get-state`,auth, spaRoutes.getSrpSpaStateId);
    app.post(`${process.env.MICRO_SERVICE}/api/add-spa-details`,auth,spaRoutes.postSrpSpaData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-crop`,spaRoutes.getCropName);
    app.get(`${process.env.MICRO_SERVICE}/api/delete-spa`,spaRoutes.deleteSrpSpa);

    app.get(`${process.env.MICRO_SERVICE}/api/bspc-year-willingness`,auth,spaRoutes.getAllYear);
    app.post(`${process.env.MICRO_SERVICE}/api/bspc-willingness-season-by-year`,auth,spaRoutes.getSeasonByYear);
    app.post(`${process.env.MICRO_SERVICE}/api/bspc-willingness-crop-by-season-year`,auth,spaRoutes.getCropBySeasonYear);

    app.post(`${process.env.MICRO_SERVICE}/api/bspc-willingness-get-variety-details`,auth,spaRoutes.getVaritesDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/bspc-willingness-srp-add-willingness`,auth,spaRoutes.postAddSrpWillingnessData);
    app.post(`${process.env.MICRO_SERVICE}/api/bspc-willingness-get-variety-details-by-crop-code`,auth,spaRoutes.getVarietyDetailsByCropCode);


    app.get(`${process.env.MICRO_SERVICE}/api/bspc-willingness-srp-willingness-replace-variety`,auth,spaRoutes.getSrpWillingnessReplaceVariety);
    app.get(`${process.env.MICRO_SERVICE}/api/bspc-srp-willingness-variety`, auth,spaRoutes.deleteSrpWillingness)
    app.post(`${process.env.MICRO_SERVICE}/api/bspc-srp-variety-wise-indentor-list`,auth,spaRoutes.getSrpWillingnessIndentorName);



    app.get(`${process.env.MICRO_SERVICE}/api/willingness-status-year`,auth,spaRoutes.getWillingnessStatusYear);
    app.post(`${process.env.MICRO_SERVICE}/api/willingness-status-season-by-year`,auth,spaRoutes.getWillingnessStatusSeason);
    app.post(`${process.env.MICRO_SERVICE}/api/willingness-status-crop-by-season-year`,auth,spaRoutes.getWillingnessStatusCropBySeasonYear);
    app.post(`${process.env.MICRO_SERVICE}/api/willingness-status-data-by-year-season-crop`,auth,spaRoutes.WillingnessStatusDataByYearSeasonCrop);
    app.post(`${process.env.MICRO_SERVICE}/api/get-additional-willingness-status-by-year-season-crop`,auth,spaRoutes.getAddditionalWillingnesByYearSeasonCrop);





};
