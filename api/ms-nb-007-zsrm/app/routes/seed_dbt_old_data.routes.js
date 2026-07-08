

const auth = require('../_middleware/auth');

require('dotenv').config()
const seed_dbt = require('../controllers/seed_dbt_old_data.controller')
module.exports = app => {
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benfinicary-old-data`, auth, seed_dbt.getSeedDbtBenefinicaryDetailData);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benfinicary-all-district`, auth, seed_dbt.getSeedDBTAllDistrictData);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benifit-all-old-year`, auth, seed_dbt.getAllYearSeedDBT);
    app.get(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benifit-all-old-season`,auth,seed_dbt.getAllSeasonSeedDBT)
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benifit-all-old-crop-group`, auth, seed_dbt.getAllCropGroupSeedDBTDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benifit-all-old-crop`, auth, seed_dbt.getAllCropSeedDBTDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benifit-all-old-variety`, auth, seed_dbt.getAllVarietySeedDBTDetails);
    app.post(`${process.env.MICRO_SERVICE}/api/get-all-seed-dbt-benifit-all-old-data`, auth, seed_dbt.getAllDetailsSeeedDivisionData);
   
};