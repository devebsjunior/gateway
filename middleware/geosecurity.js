const blockedCountries = [
    "Russia",
    "Vietnam",
    "Venezuela",
    "North Korea"
];

function bloquearPorPais(req, res, next) {

    const country = req.geo?.country;

    if (!country) return next();

    if (blockedCountries.includes(country)) {
        return res.status(403).json({
            erro: "Acesso bloqueado por localização"
        });
    }

    next();
}

module.exports = { bloquearPorPais };
