const crtl=require('../controllers/bspc_report.controller');
const auth=require('../_middleware/auth');

module.exports = app => {
    app.get(`${process.env.MICRO_SERVICE}/api/get-bspc-report-year`,auth,crtl.getBspcReportYear);
    app.get(`${process.env.MICRO_SERVICE}/api/get-bspc-report-season`,auth,crtl.getBspcReportSeason);
    app.get(`${process.env.MICRO_SERVICE}/api/get-bspc-report-crop`,auth,crtl.getBspcReportCrop);
    app.post(`${process.env.MICRO_SERVICE}/api/get-bspc-report-list`,auth,crtl.getBspcReportList);
    app.post(`${process.env.MICRO_SERVICE}/api/get-unindented-report-list`,auth,crtl.getUnindentedReportList);
    app.post(`${process.env.MICRO_SERVICE}/api/get-unindented-filter-data`,auth,crtl.getUnindentedFilterData);
}