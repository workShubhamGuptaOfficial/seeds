const router = require('express').Router();
const auth = require('../_middleware/auth');
const apiValidation = require('../_middleware/api-validation');

// const redis = require('../_middleware/redis');
require('dotenv').config()
const ctrl = require('../controllers/zsrm_report.controller');




router.get(`${process.env.MICRO_SERVICE}/api/get-all-year`, auth, ctrl.getAllYear),
    router.post(`${process.env.MICRO_SERVICE}/api/get-all-season-by-year`, auth, ctrl.getAllSeason),
    router.post(`${process.env.MICRO_SERVICE}/api/get-crop-by-season-and-year`, auth, ctrl.getAllCropBySeasonAndYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-fs-requirement-by-year-season-crop`, auth, ctrl.getFsRequirementByYearSeasonCrop);




//=========================cs quality ===================================//
router.get(`${process.env.MICRO_SERVICE}/api/get-all-cs-quality-year`, auth, ctrl.getAllCsYear),
    router.post(`${process.env.MICRO_SERVICE}/api/get-all-cs-quality-season-by-year`, auth, ctrl.getAllCsSeason),
    router.post(`${process.env.MICRO_SERVICE}/api/get-cs-quality-crop-by-season-and-year`, auth, ctrl.getAllCsCropBySeasonAndYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-cs-quality-seed-by-year-season-crop`, auth, ctrl.getCsRequirementByYearSeasonCrop);



//========================== Cs Distribution ===============================//
router.get(`${process.env.MICRO_SERVICE}/api/get-all-cs-distribution-year`, auth, ctrl.getAllCsDistributionYear),
    router.post(`${process.env.MICRO_SERVICE}/api/get-all-cs-distribution-season-by-year`, auth, ctrl.getAllCsDistributionSeason),
    router.post(`${process.env.MICRO_SERVICE}/api/get-cs-distribution-crop-by-season-and-year`, auth, ctrl.getAllCsDistributionCropBySeasonAndYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-cs-distribution-seed-by-year-season-crop`, auth, ctrl.getCsDistributionByYearSeasonCrop);


//======================= Crop cs =====================================//
router.get(`${process.env.MICRO_SERVICE}/api/get-year`, auth, ctrl.getYearForBSFs);
router.get(`${process.env.MICRO_SERVICE}/api/get-season`, auth, ctrl.getSeasonForBSFsByYear);
router.get(`${process.env.MICRO_SERVICE}/api/get-crop`, auth, ctrl.getCropForBSFsByYearSeason);

router.get(`${process.env.MICRO_SERVICE}/api/get-data`, auth, ctrl.getDataFromApi);

//======================= get-state-cropWise-conv-fdn-to-cert-seed =====================================//
router.get(`${process.env.MICRO_SERVICE}/api/get-state-cropWise-conv-fdn-to-cert-seed`, auth, ctrl.getStateWiseConvOfFdnToCertSeed);
router.get(`${process.env.MICRO_SERVICE}/api/get-area-register-data`,auth,ctrl.getDataAreaRegisterFromApi)
router.post(`${process.env.MICRO_SERVICE}/api/get-variety-data`,auth,ctrl.getVarietyData);

module.exports=router;


