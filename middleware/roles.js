function autorizarAdmin(req, res, next) {

    if (req.usuario.perfil !== "ADMIN") {
        return res.status(403).json({ erro: "Acesso negado (ADMIN apenas)" });
    }

    next();
}

module.exports = { autorizarAdmin };