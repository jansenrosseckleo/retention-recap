#!/usr/bin/env node
/*
 * Einmalig lokal ausführen:  node tools/recap-keygen.js
 * Erzeugt ein Schlüsselpaar für die automatische Board-Aktualisierung.
 *  - tools/recap-public.pem  -> committen (öffentlich, damit verschlüsselt die Automation die Daten)
 *  - recap-private.pem       -> NICHT committen. Inhalt als GitHub-Secret RECAP_PRIVATE_KEY hinterlegen,
 *                               danach die Datei löschen.
 */
const fs = require("fs");
const path = require("path");
const { generateKeyPairSync } = require("crypto");
const root = path.resolve(__dirname, "..");
const pubPath = path.join(__dirname, "recap-public.pem");
const privPath = path.join(root, "recap-private.pem");
if (fs.existsSync(pubPath) && !process.argv.includes("--force")) {
  console.error("tools/recap-public.pem existiert schon. Mit --force neu erzeugen (dann auch das Secret ersetzen).");
  process.exit(1);
}
const { publicKey, privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 4096,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: { type: "pkcs8", format: "pem" }
});
fs.writeFileSync(pubPath, publicKey);
fs.writeFileSync(privPath, privateKey, { mode: 0o600 });
console.log("Öffentlicher Schlüssel: tools/recap-public.pem (committen)");
console.log("Privater Schlüssel:     recap-private.pem");
console.log("-> Inhalt von recap-private.pem komplett als Secret RECAP_PRIVATE_KEY einfügen, dann die Datei löschen.");
