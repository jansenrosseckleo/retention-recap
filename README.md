# retention-recap
miavola Retention-Recap (verschlüsselt). GitHub Pages: https://jansenrosseckleo.github.io/retention-recap

## Wie die Seite aktuell bleibt
1. Die monatliche Claude-Automation aktualisiert das Board (index.html + data.js) und verschlüsselt beides
   mit dem öffentlichen Schlüssel `tools/recap-public.pem` zu `recap.sealed`. Sie kennt kein Passwort.
2. Der Push von `recap.sealed` startet die Action „Board aktualisieren“ (`.github/workflows/deploy-recap.yml`).
3. Die Action entschlüsselt mit dem Secret `RECAP_PRIVATE_KEY`, verschlüsselt die Seite mit dem Board-Passwort
   aus dem Secret `STATICRYPT_PASSWORD` (staticrypt, gleicher Salt wie bisher) und ersetzt `index.html`.
   Link, Passwort und „Angemeldet bleiben“ bleiben gleich.

## Einmalige Einrichtung (lokal, nur Leo)
```bash
git pull
node tools/recap-keygen.js            # erzeugt tools/recap-public.pem und recap-private.pem
git add tools/recap-public.pem && git commit -m "Board: öffentlicher Schlüssel" && git push
```
Dann in GitHub unter Settings → Secrets and variables → Actions → New repository secret:
- `RECAP_PRIVATE_KEY`: kompletter Inhalt von `recap-private.pem` (inkl. BEGIN/END-Zeilen), danach die Datei löschen
- `STATICRYPT_PASSWORD`: das bisherige Board-Passwort

`live-update.sh` wird danach nicht mehr gebraucht.
