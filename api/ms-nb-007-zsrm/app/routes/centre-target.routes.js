const router = require('express').Router();
const auth = require('../_middleware/auth');
require('dotenv').config()
const ctrl = require('../controllers/centre-target.controller');



//centre target
router.get(`${process.env.MICRO_SERVICE}/api/get-nsr-year`, auth, ctrl.getCentreTargetYear);
router.get(`${process.env.MICRO_SERVICE}/api/get-centre-target-implementing-agency`,auth,ctrl.getCentralTargetImplementingAgency)
router.get(`${process.env.MICRO_SERVICE}/api/get-nsr-season`, auth, ctrl.getCentreTargetSeason);
router.get(`${process.env.MICRO_SERVICE}/api/get-nsr-crop-group`, auth, ctrl.getCentreTargetCropGroup);
router.get(`${process.env.MICRO_SERVICE}/api/get-centre-target-crop-name`, auth, ctrl.getCentreTargetCropName);
router.get(`${process.env.MICRO_SERVICE}/api/get-centre-target-variety-name`, auth, ctrl.getCentreTargetVarietyName);
router.post(`${process.env.MICRO_SERVICE}/api/add-centre-target-data`, auth, ctrl.addCentreTargetData);
router.post(`${process.env.MICRO_SERVICE}/api/edit-centre-target-data`, auth, ctrl.editCentreTargetData);
router.get(`${process.env.MICRO_SERVICE}/api/delete-centre-target-data`, auth, ctrl.deleteCentreTargetData);
router.post(`${process.env.MICRO_SERVICE}/api/get-centre-target-data`, auth, ctrl.getCentreTargetData);


//nsr-achievement
router.get(`${process.env.MICRO_SERVICE}/api/get-nsr-achievement-year`, auth, ctrl.getNsrAchievementYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-crop-by-season`, auth, ctrl.getCropBySeason);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-achievement-variety-list`,auth,ctrl.getNsrAchivementVarietyList);
router.get(`${process.env.MICRO_SERVICE}/api/delete-nsr-achievement-data`, auth, ctrl.deleteNsrAchivementData);
router.post(`${process.env.MICRO_SERVICE}/api/get-dac-target-from-centre-target`,auth,ctrl.getDacTargetFormCentreTarget);
router.post(`${process.env.MICRO_SERVICE}/api/add-nsr-achievement-data`,auth,ctrl.addNsrAchivementData);
router.post(`${process.env.MICRO_SERVICE}/api/edit-nsr-achievement-data`,auth,ctrl.editNsrAchivementData);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-achievement-list`,auth,ctrl.getNsrAchievementList);
router.get(`${process.env.MICRO_SERVICE}/api/get-storage-location-district`,auth,ctrl.getStorageLocationDistrict);
router.get(`${process.env.MICRO_SERVICE}/api/get-city-list-by-district`,auth,ctrl.getCityListByDistrict);

//storage location details
router.get(`${process.env.MICRO_SERVICE}/api/get-state-list`,auth,ctrl.getStateList);
router.get(`${process.env.MICRO_SERVICE}/api/get-district-by-state`,auth,ctrl.getDistrictByState);
router.get(`${process.env.MICRO_SERVICE}/api/get-city-by-district`,auth,ctrl.getCityByDistrict);
router.post(`${process.env.MICRO_SERVICE}/api/add-storage-location-data`,auth,ctrl.addStorageLocationData);
router.post(`${process.env.MICRO_SERVICE}/api/edit-storage-location-data`,auth,ctrl.editStorageLocationData);
router.get(`${process.env.MICRO_SERVICE}/api/delete-storage-location-data`,auth,ctrl.deleteStorageLocationData);
router.post(`${process.env.MICRO_SERVICE}/api/get-storage-location-list`,auth,ctrl.getStorageLocationList);
router.get(`${process.env.MICRO_SERVICE}/api/get-degination-list`,auth,ctrl.getDeginationList);

//transport processing and packing  charges
router.post(`${process.env.MICRO_SERVICE}/api/add-transport-and-packing-charges`,auth,ctrl.addTransportAndPackingCharges);
router.post(`${process.env.MICRO_SERVICE}/api/edit-transport-and-packing-charges`,auth,ctrl.editTransportAndPackingCharges);
router.get(`${process.env.MICRO_SERVICE}/api/delete-transport-and-packing-charges`,auth,ctrl.deleteTransportAndPackingCharges);
router.post(`${process.env.MICRO_SERVICE}/api/get-transport-and-packing-charges`,auth,ctrl.getTransportAndPackingCharges);



//maintenance claimed  cost 
router.get(`${process.env.MICRO_SERVICE}/api/get-nsr-maintenence-claim-year`, auth, ctrl.getNsrMaintenenceClaimYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-crop-by-year-season-seedclass`,auth,ctrl.getCropByYearSeasonSeedClass);
router.post(`${process.env.MICRO_SERVICE}/api/get-varieties-list-by-crop`,auth,ctrl.getVarietiesByCrop);
router.post(`${process.env.MICRO_SERVICE}/api/get-target-qty`,auth,ctrl.getTargetQty);
router.post(`${process.env.MICRO_SERVICE}/api/add-maintenance-claim`,auth,ctrl.addMaintenanceClaim);
router.post(`${process.env.MICRO_SERVICE}/api/edit-maintenance-claim`,auth,ctrl.editMaintenanceClaim);
router.get(`${process.env.MICRO_SERVICE}/api/delete-maintenance-claim`,auth,ctrl.deleteMaintenanceClaim);
router.post(`${process.env.MICRO_SERVICE}/api/get-maintenance-claim`,auth,ctrl.getMaintenanceClaim);


//details disposal of seed 
router.get(`${process.env.MICRO_SERVICE}/api/get-nsr-disposal-year`, auth, ctrl.getNsrDisposalYear);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-disposal-crop`,auth,ctrl.getNsrDisposalCrop);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-disposal-variety`,auth,ctrl.getNsrDisposalVariety);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-disposal-district`,auth,ctrl.getNsrDisposalDistrict);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-disposal-city`,auth,ctrl.getNsrDisposalCity);
router.get(`${process.env.MICRO_SERVICE}/api/get-nsr-indenting-agency`,auth,ctrl.getNsrIndentingAgency);
router.post(`${process.env.MICRO_SERVICE}/api/add-nsr-disposal-data`,auth,ctrl.addDisposalData);
router.post(`${process.env.MICRO_SERVICE}/api/edit-nsr-disposal-data`,auth,ctrl.editDisposalData);
router.get(`${process.env.MICRO_SERVICE}/api/delete-nsr-disposal-data`,auth,ctrl.deleteDisposalData);
router.post(`${process.env.MICRO_SERVICE}/api/get-nsr-disposal-data`,auth,ctrl.getDisposalData);










                                


module.exports=router;


