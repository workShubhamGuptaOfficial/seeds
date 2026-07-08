const router = require('express').Router();
const auth = require('../_middleware/auth');
require('dotenv').config()
const ctrl = require('../controllers/nsr-public-api.controller');

router.get('/get-nsr-stock-details',ctrl.getNsrStockDetails);
router.get('/storage-locations-district/by-district',ctrl.getStorageLocationByDistrict);
router.get('/storage-locations/by-id',ctrl.getStorageLocationListById);

module.exports=router;