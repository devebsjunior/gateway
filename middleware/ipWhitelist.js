const whitelist = [
    "127.0.0.1",
    "::1"  
];

function validarIP(req, res, next) {

    const ip = req.ip;

    if (!whitelist.includes(ip)) {
        return res.status(403).json({
            erro: "IP não autorizado"
        });
    }

    next();
}

module.exports = { validarIP };