const express = require('express');
const client = require('prom-client');

const app = express();
const PORT = process.env.PORT || 3000;

// Prometheus : collecte automatique des métriques Node.js (CPU, RAM, event loop)
const register = new client.Registry();
client.collectDefaultMetrics({ register });

// Compteur personnalisé : nombre de visites sur chaque page
const visitCounter = new client.Counter({
  name: 'demo_page_visits_total',
  help: 'Nombre total de visites par page',
  labelNames: ['page'],
  registers: [register],
});

// Page d'accueil — montre le pipeline en action
app.get('/', (req, res) => {
  visitCounter.inc({ page: 'home' });
  res.send(`
    <html>
      <head>
        <title>DevOps Pipeline — Démo</title>
        <style>
          body { font-family: sans-serif; padding: 40px; background: #0d1117; color: #c9d1d9; }
          h1   { color: #58a6ff; }
          .step { background: #161b22; border: 1px solid #30363d; border-radius: 8px;
                  padding: 16px; margin: 10px 0; display: flex; align-items: center; gap: 12px; }
          .arrow { color: #3fb950; font-size: 24px; }
          a    { color: #58a6ff; }
        </style>
      </head>
      <body>
        <h1>✅ Pipeline DevOps — Application en production</h1>
        <p>Cette page tourne dans un <strong>conteneur Docker</strong> déployé automatiquement.</p>

        <div class="step">📝 <b>1. Code</b> — écrit en Node.js/Express sur VS Code</div>
        <div class="step arrow">↓</div>
        <div class="step">📤 <b>2. Commit</b> — envoyé sur GitHub avec <code>git push</code></div>
        <div class="step arrow">↓</div>
        <div class="step">🤖 <b>3. Build CI</b> — GitHub Actions vérifie et construit automatiquement</div>
        <div class="step arrow">↓</div>
        <div class="step">🐳 <b>4. Docker Image</b> — l'app est empaquetée dans un conteneur</div>
        <div class="step arrow">↓</div>
        <div class="step">🚀 <b>5. Deploy CD</b> — Docker Compose relance les conteneurs</div>
        <div class="step arrow">↓</div>
        <div class="step">📊 <b>6. Monitor</b> — Prometheus collecte / Grafana affiche les métriques</div>

        <br>
        <a href="/health">→ Vérifier l'état de l'app (health check)</a><br>
        <a href="/metrics">→ Voir les métriques Prometheus</a>
      </body>
    </html>
  `);
});

// Health check — utilisé par Docker et le pipeline CI pour vérifier que l'app tourne
app.get('/health', (req, res) => {
  visitCounter.inc({ page: 'health' });
  res.json({
    status: 'ok',
    uptime_seconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Endpoint scrapé par Prometheus toutes les 15 secondes
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.listen(PORT, () => {
  console.log(`App démarrée sur http://localhost:${PORT}`);
});
