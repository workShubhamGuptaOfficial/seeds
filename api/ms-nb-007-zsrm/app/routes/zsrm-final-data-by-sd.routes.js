const router=require('express').Router();
const auth = require('../_middleware/auth');
const apiValidation = require('../_middleware/api-validation');

// const redis = require('../_middleware/redis');
require('dotenv').config()
const ctrl=require('../controllers/zsrm-final-data-by-sd.controller');

//=============================ZSRM Report By SD=========================//
router.get(`${process.env.MICRO_SERVICE}/api/zsrm-get-all-year`,auth,ctrl.getAllYear)
router.get(`${process.env.MICRO_SERVICE}/api/zsrm-get-all-season`,auth,ctrl.getAllSeason)
router.get(`${process.env.MICRO_SERVICE}/api/zsrm-get-all-state-name`,auth,ctrl.getAllStateName);
router.post(`${process.env.MICRO_SERVICE}/api/zsrm-get-final-data`,auth,ctrl.getAllFinalData);
router.post(`${process.env.MICRO_SERVICE}/api/zsrm-get-freeze-final-data`,auth,ctrl.freezeDataBySeedDivision);
router.post(`${process.env.MICRO_SERVICE}/api/zsrm-get-unfreeze-final-data`,auth,ctrl.unFreezeDataBySeedDivision);
// router.post(`${process.env.MICRO_SERVICE}/api/fs-get-crop-name-by-year-season-and-state`,auth,ctrl.getAllCropBySeasonAndYearAndStateName);
// router.post(`${process.env.MICRO_SERVICE}/api/fs-get-fs-requirement-by-year-season-crop-state`,auth,ctrl.getFsRequirementByYearSeasonCrop);
// router.post(`${process.env.MICRO_SERVICE}/api/fs-get-fs-summary-report-by-year-season-crop-state`,auth,ctrl.getFsSummaryReportByYearSeasonCrop);
module.exports=router;