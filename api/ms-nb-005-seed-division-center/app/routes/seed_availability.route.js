const ctrl = require("../controllers/seed_availability.controller.js")
const auth = require('../_middleware/auth.js');
require('dotenv').config()


module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-seed-avl-crop-name`, auth, ctrl.getCropData)
    app.post(`${process.env.MICRO_SERVICE}/api/get-seed-avl-crop-wise`, auth, ctrl.getSeedAvailabilityCropWiseList);
    app.post(`${process.env.MICRO_SERVICE}/api/get-seed-avl-state-wise`, auth, ctrl.getSeedAvailabilityStateWiseList);
    app.post(`${process.env.MICRO_SERVICE}/api/get-seed-avl-quaterly-wise`, auth, ctrl.getSeedAvailabilityQuaterlyWiseList);
    app.post(`${process.env.MICRO_SERVICE}/api/add-seed-avl-quaterly-wise`, auth, ctrl.createSeedAvailabiltyQuarterlyList);
    app.post(`${process.env.MICRO_SERVICE}/api/add-seed-avl-crop-wise`, auth, ctrl.createSeedAvailabiltyCropWiseList);
    app.post(`${process.env.MICRO_SERVICE}/api/add-seed-avl-state-wise`, auth, ctrl.createSeedAvailabiltyStateWiseList);
    app.get(`${process.env.MICRO_SERVICE}/api/delete-seed-avl-state-wise`,auth,ctrl.deleteSeedAvailabiltyStateWiseList);
    app.post(`${process.env.MICRO_SERVICE}/api/update-seed-avl-state-wise`,auth,ctrl.updateSeedAvailabiltyStateWiseList);
    app.get(`${process.env.MICRO_SERVICE}/api/delete-seed-avl-crop-wise`,auth,ctrl.deleteSeedAvailabiltyCropWiseList);
    app.post(`${process.env.MICRO_SERVICE}/api/update-seed-avl-crop-wise`,auth,ctrl.updateSeedAvailabiltyCropWiseList);
    app.get(`${process.env.MICRO_SERVICE}/api/delete-seed-avl-quaterly-wise`,auth,ctrl.deleteSeedAvailabiltyQuarterlyList);
    app.post(`${process.env.MICRO_SERVICE}/api/update-seed-avl-quaterly-wise`,auth,ctrl.updateSeedAvailabiltyQuarterlyList);
    
};
