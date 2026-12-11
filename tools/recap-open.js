#!/usr/bin/env node
/*
 * Nur für die GitHub-Action: entschlüsselt recap.sealed mit RECAP_PRIVATE_KEY und
 * schreibt eine einzelne HTML-Datei mit eingebetteten Daten (Eingabe für staticrypt).
 *   RECAP_PRIVATE_KEY=... node tools/recap-open.js recap.sealed build/plain/index.html
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const [sealedPath, outPath] = process.argv.slice(2);
const priv = process.env.RECAP_PRIVATE_KEY;
if (!priv) { console.error("RECAP_PRIVATE_KEY fehlt"); process.exit(1); }
const s = JSON.parse(fs.readFileSync(sealedPath, "utf8"));
const key = crypto.privateDecrypt({ key: priv, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, Buffer.from(s.key, "base64"));
const d = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(s.iv, "base64"));
d.setAuthTag(Buffer.from(s.tag, "base64"));
const p = JSON.parse(Buffer.concat([d.update(Buffer.from(s.ct, "base64")), d.final()]).toString("utf8"));
const inline = "<script>\n" + p.data.replace(/<\/script/gi, "<\\/script") + "\n</script>";
const html = p.index.replace('<script src="data.js"></script>', () => inline);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html);
console.log("entschlüsselt, Stand", p.sealedAt);
