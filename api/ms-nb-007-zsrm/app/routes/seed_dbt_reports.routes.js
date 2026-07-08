

const auth = require('../_middleware/auth');

require('dotenv').config()
const seed_dbt = require('../controllers/seed_dbt_reports.controller')
module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-state-name-report`, auth, seed_dbt.getSeedDBTAllStateData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-district-name-report`, auth, seed_dbt.getSeedDBTAllDistrictData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-block-name-report`, auth, seed_dbt.getSeedDBTAllBlockData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-sub-district-name-report`, auth, seed_dbt.getSeedDBTAllSubDistrictData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-village-name-report`, auth, seed_dbt.getSeedDBTAllVillageData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benfinicary-report`, auth, seed_dbt.getSeedDbtAllData);
    //=======================Seed DBT Details=================================================
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-year-details`, auth, seed_dbt.getAllYearSeedDBTDetails);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-season-details`, auth, seed_dbt.getAllSeasonSeedDBTDetails);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-crop-grp-details`, auth, seed_dbt.getAllCropGroupSeedDBTDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-crop-details`, auth, seed_dbt.getAllCropSeedDBTDetails)
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-variety-details`, auth, seed_dbt.getAllVarietySeedDBTDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-details`, auth, seed_dbt.getAllDetailsData)


};