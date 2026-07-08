require('dotenv').config();
const router=require('express').Router();
const auth = require('../_middleware/auth');
const ctrl=require('../controllers/dashboard.controller');

router.get('/get-season-list',auth,ctrl.findLatestYearAndSeasons);
router.post('/get-croup-group',auth,ctrl.getCropGroup);
router.post('/get-dashboard-item-count',auth,ctrl.getDashboarItemCout);

router.post('/get-indenter-chart-crop-wise',auth,ctrl.getIndenterChartCropWise);
router.post('/get-indenter-chart-crop-to-variety-wise',auth,ctrl.getIndenterChartCropToVarietyWise);


router.post('/get-indenter-chart-crop-wise-crop-list',auth,ctrl.getChartIndentCropWiseCropList);
router.post('/get-chart-data-indenter-wise',auth,ctrl.getChartDataIndenterWise);
router.post('/get-chart-data-indenter-wise-indenter-list',auth,ctrl.getChartDataIndenterWiseIndenterList);

router.post('/get-spa-list',auth,ctrl.getSpaList);
router.post('/get-state-list-by-year-season',auth,ctrl.getStateListByYearSeason);
    
module.exports=router;




