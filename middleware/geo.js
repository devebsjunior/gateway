const axios = require("axios");

async function getGeo(ip) {
    try {
        const response = await axios.get(`http://ip-api.com/json/${ip}`);
        return response.data;
    } catch {
        return null;
    }
}

async function geolocalizacao(req, res, next) {

    const ip = req.ip || req.headers['x-forwarded-for'];

    const geo = await getGeo(ip);

    req.geo = geo;

    console.log("Geo:", geo?.city, geo?.country);

    next();
}

module.exports = { geolocalizacao };
