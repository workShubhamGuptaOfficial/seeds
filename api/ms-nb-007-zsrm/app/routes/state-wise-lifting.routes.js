const lifting = require("../controllers/statewise-lifting.controller");
const auth = require('../_middleware/auth');

require('dotenv').config()
module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-lifting-year`, auth, lifting.getLiftingYear);
    app.get(`${process.env.MICRO_SERVICE}/api/get-lifting-season`, auth, lifting.getLiftingSeason);
    app.get(`${process.env.MICRO_SERVICE}/api/get-lifting-crop`, auth, lifting.getLiftingCrop);
    app.get(`${process.env.MICRO_SERVICE}/api/get-lifting-variety`, auth, lifting.getLiftingVariety);
    app.get(`${process.env.MICRO_SERVICE}/api/get-lifting-parental-line`, auth, lifting.getLiftingParentalLine);
    app.post(`${process.env.MICRO_SERVICE}/api/get-basic-data`, auth, lifting.getBasicData);
    app.get(`${process.env.MICRO_SERVICE}/api/get-bspc-data`, auth, lifting.getBspcData);
    app.post(`${process.env.MICRO_SERVICE}/api/modify-lifting-data`, auth, lifting.modifyLiftingData);
    app.get(`${process.env.MICRO_SERVICE}/api/delete-lifting-data`, auth, lifting.deleteLiftingData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-lifting-data`, auth, lifting.getLiftingData);

    //  helth check api
    app.get(`${process.env.MICRO_SERVICE}/api/health`, lifting.helthCheck)
};