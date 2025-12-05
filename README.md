# Tech Docs Turbo Monorepo

A modern full-stack monorepo built with Turborepo, featuring Next.js, NestJS, and Swagger/OpenAPI.

## 📁 Project Structure

```
tech-docs-turbo/
├── apps/
│   ├── web/          # Next.js 16 frontend with shadcn/ui
│   └── backend/      # NestJS API with TypeORM + Swagger
├── packages/
│   ├── ui/                    # Shared React components (shadcn/ui)
│   ├── eslint-config/         # Shared ESLint configurations
│   ├── typescript-config/     # Shared TypeScript configurations
│   └── prettier-config/       # Shared Prettier configuration
└── turbo.json        # Turborepo pipeline configuration
```

## 🚀 Getting Started

### Prerequisites

- **Node.js**: Version 20 ou supérieure.
- **pnpm**: Version 10.4.1 ou supérieure.
- **PostgreSQL**: Une instance locale ou distante fonctionnelle. Optionnel: un environnement Docker Compose est fourni pour tout lancer rapidement.

### Installation & Setup

Suivez ces étapes pour installer et configurer le projet. Deux parcours sont possibles pour la base de données.

#### Option 0 (recommandée Linux) : Docker Compose Quickstart

Cette option démarre PostgreSQL, MinIO, Elasticsearch, le backend et le frontend.

1. Prérequis
   - Docker et le plugin Compose installés
   - Linux: Elasticsearch 8 nécessite d’augmenter `vm.max_map_count` (une fois suffit)
     ```bash
     sudo sysctl -w vm.max_map_count=262144
     ```

2. Préparer les variables du backend pour Docker
   - Ouvrez `apps/backend/.env.docker` et vérifiez/ajoutez (si absent) la ligne suivante car le code lit `ES_URL`:
     ```env
     ES_URL=http://elasticsearch:9200
     ```

3. Lancer les services
   ```bash
   docker compose up -d --build
   ```

4. Exécuter les migrations et seeds (depuis la machine hôte)
   - Copiez l'exemple puis adaptez la connexion vers les services exposés par Compose:
     ```bash
     cp apps/backend/.env.example apps/backend/.env.local
     # Éditez .env.local ainsi :
     # DATABASE_HOST=localhost
     # DATABASE_PORT=5434        # car compose mappe 5434->5432
     # FILE_DRIVER=minio
     # MINIO_ENDPOINT=localhost
     # MINIO_PORT=9000
     # ES_URL=http://localhost:9200
     # CORS_ORIGINS=http://localhost:3000
     ```
   - Puis exécutez:
     ```bash
     pnpm --filter backend run migration:run
     pnpm --filter backend run seed:run
     ```

5. Accès & ports
   - Web: http://localhost:3000
   - Backend: http://localhost:5010 (Swagger: http://localhost:5010/api-docs)
   - PostgreSQL: localhost:5434
   - MinIO: API http://localhost:9000, Console http://localhost:9090 (minioadmin/minioadmin)
   - Elasticsearch: http://localhost:9200

6. Arrêt
   ```bash
   docker compose down
   ```

**Étapes Communes (1 à 3)**

**1. Cloner le Dépôt**
```bash
git clone <URL_DU_REPO> my-app
cd my-app
```

**2. Installer les Dépendances**
```bash
pnpm install
```

**3. Configurer le Backend**

Copiez le fichier d'environnement d'exemple et remplissez-le avec vos propres valeurs.

```bash
cd apps/backend
cp .env.example .env.local
```

Ouvrez `.env.local` et configurez au minimum les variables de la base de données (`DATABASE_*`) et le secret JWT (`JWT_SECRET`).

--- 

**Parcours A : Démarrage Rapide (Base de Données Neuve)**

*Idéal pour un démarrage rapide ou pour travailler sur des fonctionnalités sans avoir besoin de toutes les données.*

**4. Créer la Base de Données Vierge**

Créez manuellement la base de données et l'utilisateur spécifiés dans votre `.env.local`.

Exemple avec `psql` :
```sql
CREATE DATABASE turbo_db;
CREATE USER turbo_user WITH ENCRYPTED PASSWORD 'turbo_password';
GRANT ALL PRIVILEGES ON DATABASE turbo_db TO turbo_user;
```

**5. Initialiser le Schéma et les Données de Démarrage**

Lancez les migrations pour créer les tables, puis les seeds pour peupler les données essentielles (rôles, admin, etc.).

```bash
# Depuis la racine du projet
pnpm --filter backend run migration:run
pnpm --filter backend run seed:run
```

--- 

**Parcours B : Environnement Complet (Restaurer une Sauvegarde)**

*Nécessaire pour travailler avec le jeu de données complet (ex: 6.7M d'articles) ou pour préparer une mise en production.*

**4. Créer une Base de Données Vierge**

Créez une base de données vide qui accueillera les données restaurées.

```sql
-- Exemple avec psql
CREATE DATABASE turbo_db;
```

**5. Restaurer la Sauvegarde**

Utilisez la commande `pg_restore` pour importer les données depuis le fichier `.dump` que vous avez reçu.

```bash
# Placez-vous dans le dossier contenant le fichier .dump
pg_restore -U <votre_user> -d <votre_db> -v pmv_data.dump
```

--- 

**Étape Finale (6)**

**6. Démarrer l'Application**

Une fois la base de données prête (via Parcours A ou B), lancez tous les services.

```bash
# Depuis la racine du projet
pnpm dev
```

Votre backend sera accessible sur `http://localhost:5010` et votre frontend sur `http://localhost:3000`.

### Annexe : Créer une Sauvegarde de la Base de Données

Pour partager la base de données, le développeur source doit créer un fichier de sauvegarde (`.dump`).

Utilisez la commande `pg_dump` avec le format `custom` (`-F c`), qui est compressé et fiable pour les grosses bases de données.

```bash
pg_dump -U <votre_user> -d <votre_db> -F c > pmv_data.dump
```

Partagez ensuite le fichier `pmv_data.dump` généré.

## 📦 Apps & Packages

### Apps

- **web**: Next.js 16 application with App Router, React 19.2, shadcn/ui components, and REST client helpers
- **backend**: NestJS API with TypeORM, PostgreSQL, and Swagger/OpenAPI documentation

### Packages

- **@workspace/ui**: Shared React component library built with shadcn/ui, Radix UI, and Tailwind CSS
- **@workspace/eslint-config**: ESLint configurations for Next.js, NestJS, and React
- **@workspace/typescript-config**: TypeScript configurations for different project types
- **@workspace/prettier-config**: Shared Prettier formatting rules

## 🛠️ Available Scripts

```bash
# Development
pnpm dev              # Start all apps in development mode
pnpm dev --filter=web # Start only web app

# Building
pnpm build            # Build all apps and packages
pnpm build --filter=backend # Build only backend

# Code Quality
pnpm lint             # Lint all packages
pnpm typecheck        # Type-check all packages
pnpm format           # Format code with Prettier

# Utilities
pnpm clean            # Clean all build artifacts and node_modules
```

## 🎨 Adding UI Components

Add shadcn/ui components to your web app:

```bash
pnpm dlx shadcn@canary add [COMPONENT]
```

This places components in `packages/ui/src/components/` for sharing across apps.

### Using Components

```tsx
import { Button } from "@workspace/ui/components/button"

export default function Page() {
  return <Button>Click me</Button>
}
```

## 🗄️ Backend Setup

The backend uses NestJS with TypeORM and PostgreSQL.

## 🔗 API (REST + Swagger)

This monorepo exposes REST endpoints from the NestJS backend and documents them with Swagger UI. See `docs/file-upload.md` for example REST usage (upload, list, presigned URLs) and `apps/backend/src` controllers for annotated endpoints.



### TypeScript

Shared TypeScript configurations:

- **Next.js**: `@workspace/typescript-config/nextjs.json`
- **NestJS**: `@workspace/typescript-config/nestjs.json`
- **React Library**: `@workspace/typescript-config/react-library.json`
- **Base**: `@workspace/typescript-config/base.json`

### Prettier

All packages use `@workspace/prettier-config` for consistent formatting.

## 📝 Development Workflow

1. **Make changes** in any app or package
2. **Turborepo** automatically rebuilds dependent packages
3. **Hot reload** works across the monorepo
4. **Type-check** with `pnpm typecheck`
5. **Lint** with `pnpm lint`
6. **Format** with `pnpm format`

## 🏗️ Build System

This monorepo uses:

- **Turborepo**: Task orchestration and caching
- **pnpm**: Fast, disk-efficient package manager
- **Workspaces**: Shared dependencies and internal packages

## 🐧 Guide d'installation Linux (Ubuntu/Debian) — sans Docker

1. Prérequis système
   - Node.js 20+ et pnpm via Corepack
     ```bash
     # Avec Node 20 installé, activer Corepack et pnpm (version du monorepo)
     corepack enable
     corepack prepare pnpm@10.4.1 --activate
     ```
   - PostgreSQL 16+ installé et en marche
   - Optionnel: Elasticsearch 8 (peut être lancé via Docker) et MinIO (ou `FILE_DRIVER=local`)

2. Dépendances
   ```bash
   pnpm install
   ```

3. Configuration backend
   ```bash
   cp apps/backend/.env.example apps/backend/.env.local
   # Renseignez DATABASE_* et JWT_SECRET, et si vous utilisez la recherche:
   # ES_URL=http://localhost:9200
   # Pour stockage local de fichiers: FILE_DRIVER=local
   ```

4. Base de données
   - Créez la base puis appliquez migrations et seeds:
     ```bash
     pnpm --filter backend run migration:run
     pnpm --filter backend run seed:run
     ```

5. Démarrage
   ```bash
   pnpm dev
   # ou séparément:
   # pnpm --filter backend start:dev
   # pnpm --filter web dev
   ```

## 📚 Tech Stack

### Frontend (web)
- Next.js 16 (App Router)
- React 19.2
- TypeScript
- Tailwind CSS 4
- shadcn/ui components
- REST client helpers (fetch)

### Backend (backend)
- NestJS 11
- TypeORM
- PostgreSQL
- TypeScript
- Swagger/OpenAPI via @nestjs/swagger
- Jest for testing

### Shared
- UI components
- ESLint and TypeScript configs

### Tooling
- Turborepo for monorepo management
- ESLint 9 for linting
- Prettier for formatting
- pnpm for package management

## 📄 License
MIT - Public project open for contribution

Next: [Project Setup](./docs/setup.md)
