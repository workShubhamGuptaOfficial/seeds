const router = require('express').Router();
const auth = require('../_middleware/auth');
require('dotenv').config()
const ctrl = require('../controllers/nsr-report.controller');

//centre target
router.get(`${process.env.MICRO_SERVICE}/api/get-all-centre-target-year`,auth,ctrl.getCentreTargetYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-all-implementing-agency-by-year`,ctrl.getImplementingAgencyByYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-centre-target-seedclass`,auth,ctrl.getCentreTargetSeedClass);
router.post(`${process.env.MICRO_SERVICE}/api/get-centre-target-season`,auth,ctrl.getCentreTargetSeason);
router.post(`${process.env.MICRO_SERVICE}/api/get-centre-target-crop-group`,auth,ctrl.getCentreTargetCropGroup);
router.post(`${process.env.MICRO_SERVICE}/api/get-centre-target-crop`,auth,ctrl.getCenterTargetCrop);
router.post(`${process.env.MICRO_SERVICE}/api/get-centre-target-variety`,auth,ctrl.getCentreTargetVariety);
router.post(`${process.env.MICRO_SERVICE}/api/get-centre-target-report`,auth,ctrl.getCentreTargetReport);


//Achievement details
router.get(`${process.env.MICRO_SERVICE}/api/get-all-nsr-year`,auth,ctrl.getAllNsrYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-achievement-implementing-agency-by-year`,auth,ctrl.getAchievementImplementingAgency);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-seedclass`,auth,ctrl.getAllNsrSeedClass);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-season`,auth,ctrl.postAllNsrSeason);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-crop`,auth,ctrl.getAllNsrCrop);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-variety`,auth,ctrl.getAllNsrVariety);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-achievement-report`,auth,ctrl.getNsrAchievementReport);

//storage details
router.get(`${process.env.MICRO_SERVICE}/api/get-storage-detail-year`,auth,ctrl.getStorageDetailYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-storage-implementing-agency-by-year`,auth,ctrl.getStorageImplementingAgencyByYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-all-state`,auth,ctrl.getAllState);
router.post(`${process.env.MICRO_SERVICE}/api/get-all-district`,auth,ctrl.getAllDistrictList);
router.post(`${process.env.MICRO_SERVICE}/api/get-city-list`,auth,ctrl.getCityList);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-storage-report`,auth,ctrl.getNsrStorageReport);


//maintenance claimed
router.get(`${process.env.MICRO_SERVICE}/api/get-maintenance-claimed-year`,auth,ctrl.getMaintenanceClaimedYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-maintenance-implementing-agency-by-year`,auth,ctrl.getMaintenanceImplementingAgency);
router.post(`${process.env.MICRO_SERVICE}/api/get-maintenance-claimed-seedclass`,auth,ctrl.getMaintenanceClaimedseedclass);
router.post(`${process.env.MICRO_SERVICE}/api/get-maintenance-claimed-season`,auth,ctrl.getMaintenanceClaimedseason);
router.post(`${process.env.MICRO_SERVICE}/api/get-maintenance-claimed-crop`,auth,ctrl.getMaintenanceClaimedCrop);
router.post(`${process.env.MICRO_SERVICE}/api/get-maintenance-claimed-variety`,auth,ctrl.getMaintenanceClaimedVariety);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-maintenance-claimed-report`,auth,ctrl.getNsrMaintenenceClaimedReport);

//details of disposal seed
router.get(`${process.env.MICRO_SERVICE}/api/get-delt-disposal-year`,auth,ctrl.getDetailsOfDisposalYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-disposal-implementing-agency-by-year`,auth,ctrl.getDisposalImplementingAgencyByYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-delt-disposal-seedclass`,auth,ctrl.getDeltOfDisposalSeedClass);
router.post(`${process.env.MICRO_SERVICE}/api/get-delt-disposal-season`,auth,ctrl.getDeltOfDisposalSeason);
router.post(`${process.env.MICRO_SERVICE}/api/get-delt-disposal-crop`,auth,ctrl.getDeltOfDisposalCrop);
router.post(`${process.env.MICRO_SERVICE}/api/get-delt-disposal-variety`,auth,ctrl.getDeltOfDisposalVariety);
router.post(`${process.env.MICRO_SERVICE}/api/get-delt-disposal-district`,auth,ctrl.getDeltOfDisposalDistrict);
router.post(`${process.env.MICRO_SERVICE}/api/get-delt-disposal-city`,auth,ctrl.getDeltOfDisposalCity);
router.post(`${process.env.MICRO_SERVICE}/api/get-delt-disposal-report`,auth,ctrl.getDeltOfDisposalReport);



//nsr Transport,Processing and packing charges
router.get(`${process.env.MICRO_SERVICE}/api/get-transport-processing-year`,auth,ctrl.getTransportProcessingYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-transport-processing-implementing-agency-by-year`,auth,ctrl.getTransportProcessingImplementingAgencyByYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-transport-processing-and-packaging-report`,auth,ctrl.getTransportProcessingAndPackingReport)

module.exports=router;
