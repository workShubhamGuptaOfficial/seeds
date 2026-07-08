const express = require("express");
const bodyParser = require("body-parser");
const cors = require('cors');
const app = express();
const fileUpload = require('express-fileupload');
const jwt = require('./app/_middleware/jwt');
const errorHandler = require('./app/_middleware/error-handler');
const decryption = require('./app/_middleware/decryption');
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
var sizeOf = require('image-size');
const sequelize = require("./app/models/db.js");

global.sizeOf = require('image-size');
require('dotenv').config()
const  path       = require('path'),
Frontend_Base_URL = process.env.Frontend_Base_URL

//For Response Header Security
app.use(helmet());
app.use(function (req, res, next) {
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('X-Frame-Options','deny');
  next();
});


//For Response Header Security END
console.log("-----");
const data= new Date().toLocaleString('en-US', {
  timeZone: 'Asia/Calcutta'
});

app.use('/api',express.static('assets/images'));
app.use('/api',express.static('assets/secure'));
// app.use(fileUpload());
// File upload (SAFE)
app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: "/tmp/",
  limits: { fileSize: 50 * 1024 * 1024 }
}));
app.use(bodyParser.json({limit: '10mb', extended: true}))
app.use(bodyParser.urlencoded({limit: '10mb', extended: true}))

// app.use(bodyParser.json());
// app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors({credentials: true, origin: Frontend_Base_URL}));

const allowedMethods = [ 'GET', 'POST']
app.use((req, res, next) => {
  if (!allowedMethods.includes(req.method)) {
    let jsonData = {
      "code": 400,
      "failed": "Method not Allowed"
    }
    return res.send({"EncryptedResponse": jsonData })
  }
  return next()
})

// app.use('/api',express.static('public'));
app.use('/uploads',express.static('uploads'));
require("./app/routes/user.routes.js")(app);
require("./app/routes/seed.routes.js")(app);
require("./app/routes/indenter_report.route.js")(app);
require("./app/routes/seed_availability.route.js")(app);
require("./app/routes/seed_dashboard.route.js")(app);



// app.use('',express.static('public'))
app.use(express.static(path.join(__dirname, 'public')));
// require("./app/routes/upload.routes.js")(app);
app.use(errorHandler);

process.on("SIGTERM", async () => {
  console.log("Closing DB connections...");
  await sequelize.close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  await sequelize.close();
  process.exit(0);
});

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});
// module.exports=db