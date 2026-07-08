

const auth = require('../_middleware/auth');

require('dotenv').config()
const seed_dbt= require('../controllers/seed-dbt_reports_by_indenter.controller')
module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-dbt-all-state`, auth, seed_dbt.getSeedDBTAllStateName);
    app.post(`${process.env.MICRO_SERVICE}/api/get-dbt-all-district`, auth, seed_dbt.getSeedDBTAllDistrictData);
    
    app.post(`${process.env.MICRO_SERVICE}/api/get-dbt-all-block`, auth, seed_dbt.getSeedDBTAllBlockData);
    
    app.post(`${process.env.MICRO_SERVICE}/api/get-dbt-all-sub-district`, auth, seed_dbt.getSeedDBTAllSubDistrictData);
    
    app.post(`${process.env.MICRO_SERVICE}/api/get-dbt-all-village`, auth, seed_dbt.getSeedDBTAllVillageData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benfinicary`, auth, seed_dbt.getSeedDbtAllData);
    // app.get(`${process.env.MICRO_SERVICE}/api/get-all-block-name`, auth, seed_dbt.getUserBlockName);

   //=======================Seed DBT Details=================================================
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-year-details-in`, auth, seed_dbt.getAllYearSeedDBTByIndDetails);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-season-details-in`, auth, seed_dbt.getAllSeasonSeedDBTDetails);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-crop-grp-details-in`, auth, seed_dbt.getAllCropGroupSeedDBTDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-crop-details-in`, auth, seed_dbt.getAllCropSeedDBTDetails)
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-variety-details-in`, auth, seed_dbt.getAllVarietySeedDBTDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-details-in`, auth, seed_dbt.getAllDetailsData)
};