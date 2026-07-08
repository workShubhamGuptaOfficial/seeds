const axios = require("axios");
const { formatYearRange, formatSeason } = require("../_utility/seedtraceFormatter");

async function callSeedtraceApi({
  endpoint,
  year,
  season,
  stateCode,
  cropCode = null,      //  optional
  extraParams = {}
}) {

  const baseUrl = process.env.EXTERNAL_BASE_URL?.replace(/\/$/, '');
  const apiKey = process.env.SEEDTRACE_API_KEY;

  if (!baseUrl || !apiKey) {
    throw new Error("External API configuration missing");
  }

  if (!endpoint) {
    throw new Error("Endpoint is required");
  }

  const formattedYear =year;
  // formatYearRange(year);
  const formattedSeason =season;
  // formatSeason(season, year);

  const api = `${baseUrl}/${endpoint}`;

  const response = await axios.get(api, {
    timeout: 10000,
    params: {
      apiKey,
      year: formattedYear,
      season: formattedSeason,
      stateCode,
      ...(cropCode && { cropCode }),   // cropCode only if exists
      ...extraParams
    }
  });
  return response.data;
}

module.exports = {
  callSeedtraceApi
};