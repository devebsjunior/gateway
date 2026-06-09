const axios = require("axios");

module.exports = async (req, res, baseUrl) => {

    const url = baseUrl + req.originalUrl;

    try {

        const response = await axios({
            method: req.method,
            url: url,
            data: req.body,
            timeout: 5000,
            headers: {
                Authorization: req.headers.authorization,
                "Content-Type": "application/json",
                "x-ip": req.ip,
                "x-country": req.geo?.country
            }
        });

        res.status(response.status).json(response.data);

    } catch (error) {

        console.error("❌ Erro no proxy:", error.message);

        res
            .status(error.response?.status || 500)
            .json(error.response?.data || {
                erro: "Erro no gateway"
            });
    }
};