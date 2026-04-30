# REX POC MIA Artemia — CD78

Application de retour d'expérience pour le POC MIA Artemia du Conseil Départemental des Yvelines (CD78).

---

## Prérequis

- Node.js 20+
- npm 9+
- Docker & Docker Compose (pour la production)
- PostgreSQL 16 (pour le développement local sans Docker)

---

## Développement local

### 1. Installer les dépendances

```bash
# Dépendances backend
npm install

# Dépendances frontend
cd client && npm install && cd ..
```

### 2. Configurer les variables d'environnement

```bash
cp .env.example .env
```

Éditer `.env` avec vos valeurs :
- `DATABASE_URL` : URL de connexion PostgreSQL
- `JWT_SECRET` : clé secrète aléatoire (ex: `openssl rand -hex 32`)
- `ANTHROPIC_API_KEY` : votre clé API Anthropic
- `ADMIN_DEFAULT_LOGIN` / `ADMIN_DEFAULT_PASSWORD` : identifiants admin initiaux

### 3. Initialiser la base de données

```bash
# Créer les tables
npm run prisma:migrate

# Alimenter avec les données initiales (admin + directions)
npm run prisma:seed
```

### 4. Lancer en développement

```bash
npm run dev
```

- Frontend Vite : http://localhost:5173
- Backend API : http://localhost:3000
- Le frontend proxifie automatiquement les appels `/api` vers le backend

---

## Production avec Docker Compose

### 1. Préparer l'environnement

```bash
cp .env.example .env
# Éditer .env avec des valeurs de production sécurisées
```

### 2. Builder le frontend

```bash
npm install
npm run build
```

### 3. Lancer les containers

```bash
docker-compose up -d
```

### 4. Initialiser la base de données (premier lancement)

```bash
docker-compose exec app npx prisma migrate deploy
docker-compose exec app node prisma/seed.js
```

L'application est accessible sur http://localhost:3000

---

## Accès administrateur

- URL : http://localhost:3000/admin/login (ou http://localhost:5173/admin/login en dev)
- Login par défaut : `admin`
- Mot de passe par défaut : `changeme`

**Important** : Changer le mot de passe en production en modifiant `ADMIN_DEFAULT_PASSWORD` avant le seed, ou directement en base.

---

## Personnalisation du thème

Les couleurs et la typographie sont définies dans deux fichiers :

**Backend** : `src/theme.js`
**Frontend** : `client/src/theme.js` et `client/src/index.css`

Modifier les variables CSS dans `client/src/index.css` pour un changement global immédiat.

---

## Gestion des directions

Les directions sont initialisées via le seed :
```
DRH, DAJE, DPST, DSN, DELT, DAGF, DJE, DC, DSI, Autre
```

Pour ajouter ou modifier des directions, utiliser Prisma Studio :
```bash
npx prisma studio
```

Ou directement via SQL :
```sql
INSERT INTO "Direction" (nom) VALUES ('Nouvelle Direction');
```

---

## Architecture

```
RETEX Mia/
├── src/           # Backend Express
├── client/        # Frontend React + Vite
├── prisma/        # Schéma et migrations DB
├── assets/        # Fichiers statiques
├── Dockerfile
└── docker-compose.yml
```

## Variables d'environnement

| Variable | Description | Défaut |
|---|---|---|
| `DATABASE_URL` | URL PostgreSQL | - |
| `JWT_SECRET` | Clé secrète JWT | - |
| `ANTHROPIC_API_KEY` | Clé API Anthropic | - |
| `ADMIN_DEFAULT_LOGIN` | Login admin initial | `admin` |
| `ADMIN_DEFAULT_PASSWORD` | Mot de passe admin initial | `changeme` |
| `DB_PASSWORD` | Mot de passe PostgreSQL (Docker) | - |
| `NODE_ENV` | Environnement | `development` |
| `PORT` | Port du serveur | `3000` |
