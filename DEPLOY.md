# Guida al Deploy (Messa online)

Poiché hai scelto di usare un **file JSON** (`data.json`) invece di un database esterno, devi scegliere un servizio di hosting che permetta di **salvare i file in modo permanente**.

Molti servizi gratuiti (come Vercel o Heroku Free) cancellano i file creati dall'utente ogni volta che il sito va in "sleep" o viene aggiornato.

Ecco le opzioni migliori per il tuo caso:

## Opzione 1: Replit (Consigliata per semplicità)
Replit è perfetto per progetti Node.js che scrivono su file.
1. Crea un account su [Replit.com](https://replit.com).
2. Crea un nuovo Repl e scegli "Import from GitHub" (se hai caricato il codice su GitHub) oppure crea un Repl "Node.js" vuoto e copia i file manualmente.
3. Assicurati che il comando di avvio ("Run") esegua `npm start`.
4. Replit manterrà il tuo file `data.json` salvato anche se riavvii il server.

## Opzione 2: Railway (Più professionale)
Railway permette di aggiungere un "Volume" (disco persistente) per salvare i dati.
1. Carica il codice su GitHub.
2. Crea un account su [Railway.app](https://railway.app).
3. Crea un nuovo progetto dal tuo repo GitHub.
4. Nelle impostazioni del servizio, aggiungi un **Volume** e montalo nel percorso `/app/server/data.json` (o dove risiede il file).
   *Nota: Questo richiede un po' di configurazione extra per dire al codice di leggere da quel percorso specifico.*

## Opzione 3: VPS (DigitalOcean, Hetzner, ecc.)
Se hai un piccolo server Linux (VPS):
1. Clona il progetto.
2. Esegui `npm install`.
3. Usa `pm2` per tenere il server attivo: `pm2 start npm --name "secretsanta" -- start`.
4. I dati rimarranno lì per sempre.

## Nota Importante
Se usi servizi come **Vercel** o **Render (Free Tier)** senza dischi persistenti, il sito funzionerà, ma **perderai tutti i gruppi e i dati** ogni volta che il server si riavvia (cosa che accade spesso nei piani gratuiti).

## Struttura per il Deploy
Assicurati che il comando `npm start` nella root avvii sia il client che il server.
Tuttavia, in produzione, è meglio separare:
1. **Buildare il Frontend**: `cd client && npm run build`
2. **Servire i file statici dal Backend**:
   Modifica `server/index.js` per servire la cartella `client/dist` quando viene richiesta una pagina.

### Modifica consigliata per produzione (`server/index.js`)
Aggiungi questo alla fine del file `server/index.js` (prima di `app.listen`):

```javascript
const path = require('path');
// Serve static files from React app
app.use(express.static(path.join(__dirname, '../client/dist')));

// Handle React routing, return all requests to React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist', 'index.html'));
});
```

E aggiorna `package.json` per avere uno script `build` che compila il frontend.
