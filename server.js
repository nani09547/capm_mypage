const cds   = require("@sap/cds");
const express = require("express");
const https  = require("https");
const fs     = require("fs");
const path   = require("path");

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

    // Sync badges — fetch from Credly and write certifications.json
    app.post("/sync-badges", (_req, res) => {
        const url = "https://www.credly.com/users/venkata-naga-raju-thottempudi/badges.json";
        https.get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, r => {
            let raw = "";
            r.on("data", c => raw += c);
            r.on("end", () => {
                try {
                    const all = JSON.parse(raw);
                    const out = {
                        data: (all.data || []).map(b => {
                            const t = b.badge_template || {};
                            return {
                                id: b.id || "",
                                issued_at: b.issued_at || "",
                                badge_template: {
                                    name: t.name || "",
                                    image: { url: (t.image || {}).url || "" }
                                }
                            };
                        })
                    };
                    const dest = path.join(__dirname, "app/webapp/data/certifications.json");
                    fs.writeFileSync(dest, JSON.stringify(out, null, 2));
                    res.json({ ok: true, count: out.data.length });
                } catch(e) {
                    res.status(500).json({ ok: false, error: e.message });
                }
            });
        }).on("error", e => res.status(500).json({ ok: false, error: e.message }));
    });
});

module.exports = cds.server;
