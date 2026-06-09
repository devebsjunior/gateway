const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
//const { geolocalizacao } = require("./middleware/geo");
//const { bloquearPorPais } = require("./middleware/geoSecurity");
const { validarIP } = require("./middleware/ipWhitelist");
const { autenticarToken } = require("./middleware/auth");
const { bloquearPorHorario } = require("./middleware/timeSecurity");
const { autorizarAdmin } = require("./middleware/roles");
//const proxy = require("./services/proxy");

console.log(" INICIANDO SERVER...");
const app = express();

app.disable("x-powered-by");
app.set("trust proxy", true);


app.use(express.json({ limit: "10kb" }));


const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 100
});
app.use(limiter);

app.use(cors({
    origin: "http://localhost:4200"
}));


console.log(" Helmet ...");
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'"]
        }
    },
    frameguard: { action: "deny" },
    noSniff: true,
    hsts: { maxAge: 31536000 },
    referrerPolicy: { policy: "no-referrer" }
}));


//app.use(geolocalizacao);

app.use((req, res, next) => {
    console.log(
        `[${new Date().toISOString()}]`,
        req.ip,
        req.geo?.country,
        req.originalUrl
    );
    next();
});


app.use((req, res, next) => {
    const agent = req.headers["user-agent"];
    if (!agent) {
        return res.status(403).json({
            erro: "Cliente não identificado"
        });
    }
    next();
});

const JAVA_API = "http://localhost:8081";


const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20
});

app.post("/login", loginLimiter, (req, res) => {
    proxy(req, res, `${JAVA_API}/api/auth/login`);
});


app.use("/api", autenticarToken);

app.use("/api", (req, res, next) => {

    const country = req.geo?.country;

    if (!country) {
        return res.status(403).json({
            erro: "Localização não identificada"
        });
    }

    if (["Russia", "Vietnam", "Venezuela", "North Korea"].includes(country)) {
        return res.status(403).json({
            erro: "Acesso bloqueado por país"
        });
    }

    next();
});


app.use("/api", (req, res, next) => {

    const hora = new Date().getHours();

    if (hora < 6 || hora > 22) {
        return res.status(403).json({
            erro: "Acesso fora do horário permitido"
        });
    }

    next();
});

app.use("/api/admin", validarIP);
app.use("/api/admin", autorizarAdmin);


app.use("/api", (req, res) => {
    console.log("✅ PROXY LIBERADO:", req.originalUrl);
    proxy(req, res, JAVA_API);
});
 

 
app.listen(3000, () => {
    console.log(" Gateway rodando na porta 3000");
});