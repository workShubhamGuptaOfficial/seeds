const seed_dbt = require("../controllers/seed_dbt.controller");
const auth = require('../_middleware/auth');

require('dotenv').config()
module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-state-name`, auth, seed_dbt.getUserStateName);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-district-name`, auth, seed_dbt.getUserDistrictName);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-block-name`, auth, seed_dbt.getUserBlockName);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-sub-district-name`, auth, seed_dbt.getUserSubDistrictName);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-village-name`, auth, seed_dbt.getUserVillageName);
    app.post(`${process.env.MICRO_SERVICE}/api/add-seed-dbt`, auth, seed_dbt.createSeedDBTData);
    app.get(`${process.env.MICRO_SERVICE}/api/get-seed-dbt`, auth, seed_dbt.getSeedDBTData)
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-category`, auth, seed_dbt.getAllCategoryName);
    app.put(`${process.env.MICRO_SERVICE}/api/update-seed-dbt/:id`, auth, seed_dbt.updateSeedDBTData);
    app.get(`${process.env.MICRO_SERVICE}/api/get-one-seed-dbt/:id`, auth, seed_dbt.getOneSeedDBTData);
    //DBT details
    app.get(`${process.env.MICRO_SERVICE}/api/get-seed-dbt-year`, auth, seed_dbt.getAllYearSeedDBT)
    app.get(`${process.env.MICRO_SERVICE}/api/get-seed-dbt-month`, auth, seed_dbt.getAllMonthSeedDBT)
    app.get(`${process.env.MICRO_SERVICE}/api/get-seed-dbt-crop`, auth, seed_dbt.getAllCropSeedDBT)
    app.get(`${process.env.MICRO_SERVICE}/api/get-seed-dbt-crop-group`, auth, seed_dbt.getAllCropGroupSeedDBT)
    app.get(`${process.env.MICRO_SERVICE}/api/get-seed-dbt-variety`, auth, seed_dbt.getAllVarietySeedDBT)
    app.post(`${process.env.MICRO_SERVICE}/api/add-seed-dbt-details`, auth, seed_dbt.addSeedDBTDetailsData)
    app.get(`${process.env.MICRO_SERVICE}/api/get-seed-dbt-details`, auth, seed_dbt.getSeedDBTDetailsData);
    app.get(`${process.env.MICRO_SERVICE}/api/get-electronic-mode`, auth, seed_dbt.getElectronicModeData);
    app.get(`${process.env.MICRO_SERVICE}/api/get-others-mode`, auth, seed_dbt.getOthersModeData);
    app.put(`${process.env.MICRO_SERVICE}/api/update-seed-dbt-details/:id`, auth, seed_dbt.updateSeedDBTDetailsData);


    app.get(`${process.env.MICRO_SERVICE}/api/get-total-beneficiaries`,auth,seed_dbt.getTotalBeneFiciaries);
 

};