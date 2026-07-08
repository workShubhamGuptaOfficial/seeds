const axios = require("axios");

async function callSeedtraceVarietyApi({ endpoint,year,season,stateCode,cropCode}){
    const baseUrl = process.env.EXTERNAL_BASE_URL?.replace(/\/$/, '');
    const apiKey = process.env.SEEDTRACE_API_KEY;

    if (!baseUrl || !apiKey) {
        throw new Error("External API configuration missing");
    }

    if (!endpoint) {
        throw new Error("Endpoint is required");
    }

    const api = `${baseUrl}/${endpoint}`;
    const response = await axios.get(api, {
            timeout: 10000,
            params: {
                apiKey,
                year,
                season,
                stateCode,
                ...(cropCode && { cropCode })
            },
                paramsSerializer: params => {
                    return Object.entries(params)
                    .map(([key, value]) =>
                        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
                    )
                    .join('&');
                }
        });
    return response.data;
}


module.exports = {
  callSeedtraceVarietyApi
};