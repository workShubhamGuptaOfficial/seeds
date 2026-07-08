const cron = require('node-cron');
const axios = require('axios');
var https = require('https');

module.exports = () => {
  const httpsAgent = new https.Agent({ rejectUnauthorized: false });
  //Cron will be execuite after every 59 min
    cron.schedule('*/59 * * * *', async () => {
      console.log('Running 1-min job');
      const url = 'https://seedtrace.gov.in/ms-nb-006-production-center/api/update-inspection-report';
      axios({
          url: url,
          method: 'GET',
          httpsAgent: httpsAgent,
      }).then(async function (response) {
        console.log("response", response)
      });
    });

    let isRunning = false;

    cron.schedule('0 * * * *', async () => {
      if (isRunning) {
        console.log("Cron already running, skipping...");
        return;
      }
    
      isRunning = true;
      console.log("Running hourly inspection job");
    
      try {
        const url = "https://seedtrace.gov.in/ms-nb-006-production-center/api/update-inspection-report";
    
        const response = await axios.get(url, {
          httpsAgent,
          timeout: 30000 // 30 seconds
        });
    
        console.log("Cron success:", response.data?.message || "OK");
    
      } catch (error) {
        console.error("Cron failed:", error.message);
      } finally {
        isRunning = false;
      }
    });

};
