#!/usr/bin/env node
/*
 * Verschlüsselt Board-Seite + Daten für das öffentliche Repo.
 *   node tools/recap-seal.js <index.html> <data.js> [recap.sealed]
 * Braucht nur den öffentlichen Schlüssel (tools/recap-public.pem), kein Passwort.
 * Entschlüsseln kann nur die GitHub-Action mit dem Secret RECAP_PRIVATE_KEY.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const [indexPath, dataPath, outArg] = process.argv.slice(2);
if (!indexPath || !dataPath) { console.error("Aufruf: node tools/recap-seal.js <index.html> <data.js> [recap.sealed]"); process.exit(1); }
const out = outArg || path.resolve(__dirname, "..", "recap.sealed");
const pub = fs.readFileSync(path.join(__dirname, "recap-public.pem"), "utf8");
const index = fs.readFileSync(indexPath, "utf8");
const data = fs.readFileSync(dataPath, "utf8");
if (!index.includes('<script src="data.js"></script>')) { console.error("index.html enthält kein <script src=\"data.js\"></script>"); process.exit(1); }
if (!/window\.RECAP_DATA\s*=/.test(data)) { console.error("data.js definiert window.RECAP_DATA nicht"); process.exit(1); }
const payload = Buffer.from(JSON.stringify({ v: 1, sealedAt: new Date().toISOString(), index, data }), "utf8");
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv("aes-256-gcm", key, iv);
const ct = Buffer.concat([c.update(payload), c.final()]);
const wrapped = crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, key);
fs.writeFileSync(out, JSON.stringify({ v: 1, alg: "RSA-OAEP-256+A256GCM", key: wrapped.toString("base64"), iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), ct: ct.toString("base64") }) + "\n");
console.log("geschrieben:", out, "(" + ct.length + " Bytes)");
