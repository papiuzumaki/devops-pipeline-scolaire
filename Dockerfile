# ── Étape 1 : Build ─────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copie les manifestes en premier (cache Docker plus efficace)
COPY app/package*.json ./

# Installe les dépendances
RUN npm install

# Copie le code source
COPY app/ .

# ── Étape 2 : Image finale (légère) ─────────────────────────────
FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app ./

# Crée un utilisateur non-root pour la sécurité
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 3000

# Docker vérifie que l'app répond avant de la déclarer "healthy"
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "index.js"]
