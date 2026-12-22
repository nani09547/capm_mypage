const cds   = require("@sap/cds");
const express = require("express");
const https  = require("https");

cds.on("bootstrap", app => {
    app.use(express.static("app/webapp"));

    // Proxy Credly badges — avoids browser CORS restriction
    app.get("/credly-badges", (_req, res) => {
        const url = "https://www.credly.com/users/venkata-naga-raju-thottempudi/badges.json";
        https.get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, r => {
            let raw = "";
            r.on("data", c => raw += c);
            r.on("end", () => {
                res.setHeader("Content-Type", "application/json");
                res.send(raw);
            });
        }).on("error", () => res.status(500).json({ data: [] }));
    });
});

module.exports = cds.server;
