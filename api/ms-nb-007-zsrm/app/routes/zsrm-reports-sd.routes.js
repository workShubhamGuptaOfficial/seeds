const router=require('express').Router();
const auth = require('../_middleware/auth');
const apiValidation = require('../_middleware/api-validation');

// const redis = require('../_middleware/redis');
require('dotenv').config()
const ctrl=require('../controllers/zsrm-report-sd.controller');

//=============================ZSRM Report By SD=========================//
router.get(`${process.env.MICRO_SERVICE}/api/fs-get-all-year`,auth,ctrl.getAllYear),
router.post(`${process.env.MICRO_SERVICE}/api/fs-get-all-season-by-year`,auth,ctrl.getAllSeason)
router.post(`${process.env.MICRO_SERVICE}/api/fs-get-state-name-by-season-and-year`,auth,ctrl.getAllStateNameBySeasonAndYear);
router.post(`${process.env.MICRO_SERVICE}/api/fs-get-crop-name-by-year-season-and-state`,auth,ctrl.getAllCropBySeasonAndYearAndStateName);
router.post(`${process.env.MICRO_SERVICE}/api/fs-get-fs-requirement-by-year-season-crop-state`,auth,ctrl.getFsRequirementByYearSeasonCrop);
router.post(`${process.env.MICRO_SERVICE}/api/fs-get-fs-summary-report-by-year-season-crop-state`,auth,ctrl.getFsSummaryReportByYearSeasonCrop);
//========================== Cs Quality Seed Division Report ===============================//
router.get(`${process.env.MICRO_SERVICE}/api/get-all-cs-quality-seed-division-year`,auth,ctrl.getAllCsYear),
router.post(`${process.env.MICRO_SERVICE}/api/get-all-cs-quality-seed-division-season-by-year`,auth,ctrl.getAllCsSeasonByYear),
router.post(`${process.env.MICRO_SERVICE}/api/get-all-cs-quality-seed-division-state-by-season-year`,auth,ctrl.getAllCsStateNameBySeasonAndYear),
router.post(`${process.env.MICRO_SERVICE}/api/get-cs-quality-seed-division-crop-by-season-state-and-year`,auth,ctrl.getAllCsCropBySeasonStateAndYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-cs-quality-seed-division-by-year-season-state-crop`,auth,ctrl.getCsRequirementByYearSeasonStateCrop);
router.post(`${process.env.MICRO_SERVICE}/api/get-cs-summary-report-seed-division-by-year-season-state-crop`,auth,ctrl.getCsSummaryReportByYearSeasonStateCrop);


//=========================== Cs Distribution (varity-wise) ======================================//
router.get(`${process.env.MICRO_SERVICE}/api/get-all-cs-distribution-seed-division-year`,auth,ctrl.getAllCsDistributionYear),
router.post(`${process.env.MICRO_SERVICE}/api/get-all-cs-distribution-seed-division-season-by-year`,auth,ctrl.getAllCsDistributionSeasonByYear),
router.post(`${process.env.MICRO_SERVICE}/api/get-all-cs-distribution-seed-division-state-by-season-year`,auth,ctrl.getAllCsDistributionStateNameBySeasonAndYear),
router.post(`${process.env.MICRO_SERVICE}/api/get-cs-distribution-seed-division-crop-by-season-state-and-year`,auth,ctrl.getAllCsDistributionCropBySeasonStateAndYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-cs-distribution-seed-division-by-year-season-state-crop`,auth,ctrl.getCsDistributionByYearSeasonStateCrop);
 

module.exports=router;