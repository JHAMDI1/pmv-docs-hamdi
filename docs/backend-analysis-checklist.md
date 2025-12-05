# Backend Analysis Checklist

- [x] 1. Create analysis checklist file
- [x] 2. Inventory modules and directories (apps/backend/src)
- [x] 3. Map controllers and API endpoints
- [x] 4. Review auth/security (guards, sessions/JWT, CORS)
- [x] 5. Review data models and migrations (TypeORM entities, seeds)
- [x] 6. Review background jobs/outbox/search and indexing
- [x] 7. Review storage (Minio) and file handling
- [x] 8. Review mailer module and templates
- [x] 9. Review i18n and localization
- [x] 10. Review logging/monitoring/metrics
- [x] 11. Review tests coverage and health
- [x] 12. Identify unused/deprecated code and propose cleanup plan
- [x] 13. Produce final backend tasks checklist for MVP readiness

---

## Findings

### 2) Inventory (modules/directories)
- apps/backend/src modules:
  - address, article, article-category, article-kit-item, article-media, article-reference
  - auth-local, country, diagnostics, engine, etl, files, language, mail
  - manufacturer, pmv-category, pmv-model, supplier, vehicle-linkage, vehicle-engine
  - search, statuses, roles, utils, shared, i18n, database

### 3) Controllers & endpoints (map rapide)
- search: health, ensure-index, GET /search, GET /search/suggest, bulk, bulk-by-id, process-outbox, metrics, create-index, reindex-to, alias-swap
- etl / etl-pro: endpoints de migration (nombreux)
- article: POST, GET, GET/:id, PATCH/:id, DELETE/:id
- vehicle-linkages: by-article, by-model
- vehicle-engines: CRUD partiel + by-model/by-engine
- diagnostics: endpoints utilitaires
- plusieurs contrôleurs scaffolding vides/minimaux: supplier, manufacturer, pmv-category, language, files, mail (à compléter selon besoins MVP)

### 4) Auth/Sécurité
- auth-local: signup, signin (JWT en cookie HttpOnly), session, sign-out
- CORS activé (origins: http://localhost:3000, http://localhost:5010)
- Aucune utilisation trouvée de UseGuards/Roles sur les contrôleurs (roles.guard/roles.decorator présents mais non branchés)
- Reco: protéger endpoints sensibles (ETL, admin) via guard JWT + rôles; config CORS via env

### 5) Données & migrations
- ~16 migrations, incluant indexations article, checkpoints ETL, auth user, outbox + triggers
- Entities: ~20 (article, supplier, vehicle-*, etc.). Soft-delete support via EntityHelper (deletedAt)
- Intégrité clés/uniques pour article (uq supplierId + code) et index code

### 6) Background/Outbox/Search
- Outbox table + triggers (article, vehicle_linkage)
- Worker Outbox avec backoff adaptatif (2s→30s), endpoint process-outbox
- Elasticsearch: index v3, alias `articles_current` → `articles_v3`, bulk initial OK, incrémental OK, endpoints d’admin (create-index, reindex-to, alias-swap), metrics recherche (p95/p99)

### 7) Storage (Minio)
- MinioModule global; provider retourne un stub si `file.driver` ≠ MINIO (sécurise l’absence de config en dev).
- FilesModule expose upload (single/multi), list, get, update, delete via REST (NestJS controller); `FilesService` supporte driver local vs minio.
- Presigned URL upload implémenté (`generatePresignedUrl`).
- Implémenté: endpoint download URL (`GET /files/download/:id`) et stream local (`GET /files/raw/:key`), presigned GET Minio.
- Validation taille/MIME déjà gérée via Multer (fileFilter + limits.fileSize).
- Logs debug conditionnels en prod (MulterConfig), évitent le bruit.

### 8) Mailer
- MailerModule configuré via env validés (mail.config.ts). `MailService.sendEmail` + `sendDummyMail`.
- Controller expose `POST /mail/send/dummy` (REST NestJS).
- À prévoir: modèles transactionnels (signup/verify/reset), variables env pour prod, gestion d’erreurs uniformisée.

### 9) i18n
- Dossiers ar/en/fr présents. I18n utilisé dans Files/Minio pour messages d’erreurs.
- À compléter: couverture des messages métier (auth, uploads, ETL) et fallback.

### 10) Logging/Monitoring
- HttpExceptionFilter loggue Zod serialization; TransformInterceptor pass‑through.
- DiagnosticsController/Service: santé PostgreSQL, cohérences ETL, métriques agrégées.
- SearchService: endpoint `/search/metrics` (latence P95/P99, outbox counters).
- À compléter: logger structuré (pino/winston), trace ID, métriques globales (CPU/RAM, req/s) et exposition Prometheus (optionnel).

### 11) Tests
- Aucun test détecté (*.spec.ts). À ajouter: smoke (auth/session), E2E (search + outbox), unitaires ciblés (SearchService, FilesService).

### 12) Code non utilisé / scaffolding
- `roles.*` présents mais non branchés (guard durci pour éviter erreurs sans metadata).
- Méthodes placeholder: `pmv-model.service.ts` (create/findAll/etc.), `article.service.ts` (create/findAll).
- Contrôleurs minimalistes: supplier, manufacturer, pmv-category, language.
- `utils/mock/typeorm-faker/*`: réserver dev/test; exclure build prod.
- Logs de debug nettoyés dans FilesController/Service; MulterConfig verbeux à réduire pour prod.

---

## Final backend tasks (avant frontend)

- [High] Sécurité
  - [x] Appliquer JwtAuthGuard sur endpoints sensibles (ETL, search admin, files)
    - [x] ETL: guard activé sur test-connections/analyze/migrate/*
    - [x] Search admin: guard activé sur ensure-index/bulk/bulk-by-id/process-outbox/create-index/reindex-to/alias-swap
    - [x] Files: guard activé sur tout le contrôleur
  - [x] Durcir RolesGuard (pas d’erreur sans metadata)
  - [x] Brancher rôles (`roles.*`) pour endpoints admin (SUPERADMIN requis)
    - [x] ETL: @Roles(SUPERADMIN) + JwtAuthGuard + RolesGuard
    - [x] Search admin: @Roles(SUPERADMIN) + JwtAuthGuard + RolesGuard
    - [x] Files: rôles `SUPERADMIN` requis pour `update` et `delete`
  - [x] Centraliser CORS via env (`CORS_ORIGINS`)
  - [x] Cookies SameSite/secure pilotés par env (COOKIE_SAMESITE, COOKIE_SECURE, COOKIE_DOMAIN)
  - [x] JWT: support `Authorization: Bearer` en plus du cookie HttpOnly
- [High] Search
  - [ ] Finaliser analyzers/synonymes/facettes. Si modif: reindex `articles_v4` + swap alias
  - [ ] Dashboard simple de métriques (exposer /metrics global)
  - [x] Migration idempotente créée pour `pg_trgm` + indexes article.code (btree + GIN trgm) + composite (supplierId, code)
  - [x] Migration exécutée en dev + validation via `/api/diagnostics/search-health` (staging/prod à planifier)
- [Medium] Outbox worker
  - [ ] Paramétrage env par environnement + doc d’exploitation
- [Medium] Fichiers (Minio)
  - [x] Endpoint download/stream local + URL presignée Minio (GET)
  - [x] Validation taille/MIME via Multer
  - [x] Nettoyage logs upload (FilesController/FilesService)
  - [x] Nettoyage logs MulterConfig en prod
- [Medium] Mailer
  - [ ] Env prod, templates transactionnels (signup/reset), endpoint test ok
- [High] Nettoyage
  - [x] Remplacer les méthodes «This action…» (pmv-model, article) ou supprimer endpoints inutilisés
  - [x] Exclure `utils/mock` des builds prod
- [High] Tests
  - [x] Smoke: auth/session (script PowerShell `scripts/smoke-auth.ps1`)
  - [ ] E2E: search + outbox
  - [ ] Unitaires: SearchService, FilesService

- [Medium] Documentation API
  - [x] Remplacer Scalar par Swagger UI sur `/api-docs` et exposer `/api/spec.json`
  - [x] Ajouter des exemples request/response et descriptions enrichies dans l'OpenAPI
  - [x] Nettoyer dépendance obsolète `@scalar/nestjs-api-reference` (optionnel)

