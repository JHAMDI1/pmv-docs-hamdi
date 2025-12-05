# Checklist Migration TecDoc → PostgreSQL (Plan Propre et Définitif)

Version: 2.1
Dernière mise à jour: 23 novembre 2025 - 15h21
**STATUT: Schéma PostgreSQL 100% opérationnel, prêt pour implémentation services**

---

## Objectif
Plan de migration complet et « propre » (sans solutions provisoires) pour:
- Normaliser le schéma backend (TypeORM)
- Préparer PostgreSQL (extensions, index, perfs)
- Orchestrer la migration TecDoc → PostgreSQL (6.7M articles)
- Couvrir l’API (REST NestJS + Swagger)
- Garantir qualité (tests + validation)

---

## ÉTAT ACTUEL DES MIGRATIONS (16 nov 2025 - 16h07)

### Migrations Appliquées
```bash
[X] BaselineInitialSchema1763040349713           # Schéma initial complet (26 tables)
[X] AddTestMigrationField1763044300989          # Test système validé
[X] RemoveTestMigrationField1763045185189       # Nettoyage effectué  
[X] AddArticleSpecificationsGinIndex1763045316941 # Index JSONB optimisés
[X] CreateEtlCheckpointTable1763046000000       # Tables ETL (etl_checkpoint, etl_log, etl_metrics)
[X] AddUniqueManufacturerId1763047200000        # UNIQUE sur manufacturer."manufacturerId"
```

### Résultats Validés
- Base PostgreSQL : 26 tables créées avec schéma normalisé
- Manufacturer PK : Simplifié (id unique, manufacturerId unique index)
- PmvModel : Renommé (pmvCategoryId, FK correctes)
- Index JSONB : 4 index GIN créés et validés
- Système migrations : Professionnel avec traçabilité complète
- OpenAPI: routes principales documentées et synchronisées
- Références EAN: staging+merge terminés (checkpoints par fournisseur) — 477 fournisseurs, 3 605 551 articles mis à jour; API JSONB complet (specifications.references.eaNumbers)
- Références OE: staging+merge terminés (checkpoints par fournisseur) — 639 fournisseurs, 4 631 255 articles mis à jour; API JSONB complet (specifications.references.oeNumbers)
- Références Utility: staging+merge terminés (checkpoints par fournisseur) — 326 fournisseurs, 1 026 007 articles mis à jour; API JSONB complet (specifications.references.utilityNumbers)
- Références Replace/New: staging+merge terminés (checkpoints par fournisseur) — 375 fournisseurs, 251 947 articles mis à jour; API JSONB complet (specifications.references.replaceNumbers)
### Services Backend Identifiés
- 13 services implémentés (article, manufacturer, supplier, etc.)
- 13 services manquants (engine, commercial-vehicle, auth, etc.)
- Plan détaillé : `docs/backend-services-audit.md`

---

## Décisions Clés (standards obligatoires)

- [x] Article.specifications = JSONB structuré (tecdoc, technical, references, compatibility)
- [x] REST: Représentation par IDs (FK) côté API, pas d’objets imbriqués
- [x] Manufacturer (schéma propre):
  - [x] PK = `id` (SERIAL) unique (clé primaire unique)
  - [x] `manufacturerId` = identifiant TecDoc, indexé et unique (plus partie du PK)
  - [x] Suppression du PK composite `(id, manufacturerId)`
  - [x] Toutes les FKs (pmv_model, engine) pointent vers `manufacturer.id` uniquement
- [x] PmvModel: renommage cohérent
  - [x] propriété `pmvType` → `pmvCategory`
  - [x] colonne `pmvTypeId` → `pmvCategoryId` + FK vers `pmv_category(id)`
- [x] EngineEntity: ajouter `tecdocId` (int, UNIQUE INDEX)
  - [x] Migration TypeORM: add column `tecdocId int NULL`
  - [x] Ajouter index unique `UQ_engine_tecdocId`
  - [x] Adapter relations/ETL qui utilisent l'identifiant TecDoc
- [x] Files: UUID PK, champs `originalName`, `size`, `category`
- [x] Address: coordonnées GPS obligatoires
- [x] Enums centralisés (RoleCodeEnum, StatusCodeEnum, FileDriver)
- [x] Index JSONB GIN sur `article.specifications` et sous-objets
- [ ] Partitionnement article: Décision après benchmarks (gate formel)

- [x] FTS/Search: Cible = Elasticsearch (Phase 8); FTS Postgres = SKIP

---

## État Actuel (coché) et Plan d’Actions

### Phase 0 — Pré-analyse & Environnement
- [x] Analyse source / volumétrie confirmée
- [x] ERD + flux (Mermaid)
- [x] Choix JSONB pour Article.specifications
- [x] Checklist v2 (présent document)
 - [x] Monorepo/Tooling (Next/Turbopack/pnpm)
   - [x] next.config.mjs: `turbopack.root` pointé vers la racine du monorepo
   - [x] `pnpm.overrides` centralisés au package.json racine (suppression warning)
   - [x] Scripts dev unifiés: ajouter `dev` dans chaque app et orchestrer via `turbo dev`

### Phase 1 — Normalisation du Schéma (TypeORM)
- [x] ArticleEntity: JSONB structuré (tecdoc, technical, references, compatibility)
  - [x] oRPC: ArticleSchema aligné
- [x] SupplierEntity: champs TecDoc (dataVersion, internalId, hasNewVersionArticles, nbrOfArticles)
- [x] ManufacturerEntity: flags TecDoc (isPassengerCar, isCommercialVehicle, isMotorbike, isEngine, isAxle, canBeDisplayed, matchcode)
- [x] PmvModelEntity: `startYear`/`endYear` en `number`
- [x] CommercialVehicleEntity: créée
- [x] Manufacturer (propre): simplifier PK
  - [x] Drop PK composite `(id, manufacturerId)`
  - [x] Définir `id` comme PK unique
  - [x] `manufacturerId` → UNIQUE INDEX (TecDoc)
  - [x] pmv_model/engine: supprimer colonnes `manufacturerManufacturerId`, garder `manufacturerId` (FK → manufacturer.id)
- [x] PmvModel: renommage propre
  - [x] propriété `pmvType` → `pmvCategory`
  - [x] colonne `pmvTypeId` → `pmvCategoryId`

### Phase 2 — Migrations & Seeds
- [x] Migration initiale (BaselineInitialSchema) - Schéma complet créé
- [x] Migration système de test validé (AddTestMigrationField + RemoveTestMigrationField)
- [x] Migration index JSONB (AddArticleSpecificationsGinIndex)
- [x] Système de migrations professionnel opérationnel
- [x] Seeds de base (RBAC + bootstrap + référentiels minimaux)
  - [x] Roles (SUPERADMIN, USER, TENANTADMIN, TENANTEDITOR, TENANTVIEWER)
  - [x] Status (ACTIVE, INACTIVE)
  - [x] AdminUser (ADMIN_EMAIL/ADMIN_PASSWORD/ADMIN_NAME)
  - [x] Language FR (`isoCode` = 'fr')
  - [x] Country FR (`isoCode2` = 'FR')

### Phase 3 — PostgreSQL (Extensions, Index, Maintenance)
#### Terminés
- [x] Extensions: `uuid-ossp` (créée automatiquement)
- [x] `pg_trgm` activé (pour index trigram sur `article.code`)
- [x] Index JSONB (4 index créés et validés)
  - [x] `idx_article_specifications_gin` sur `specifications`
  - [x] `idx_article_tecdoc_gin` sur `specifications->'tecdoc'`
  - [x] `idx_article_compatibility_gin` sur `specifications->'compatibility'`
  - [x] `idx_article_references_gin` sur `specifications->'references'`
- [x] PL/pgSQL: fonctions de normalisation (IMMUTABLE)
  - [x] `normalize_oe(text)`
  - [x] `normalize_ean(text)`
- [x] Index sur valeurs normalisées
  - [x] Index fonctionnels (CONCURRENTLY) sur OE/EAN normalisés
    - [x] `idx_article_ean_norm_gin` (expression GIN sur `article_ean_norm_array(specifications)`) 
    - [x] `idx_article_oe_norm_gin` (expression GIN sur `article_oe_norm_array(specifications)`) 
- [x] Contrainte UNIQUE sur `article("supplierId","code")`
- [x] Index dédiés `article.code`
  - [x] B-Tree: `idx_article_code_btree`
  - [x] GIN Trigram: `idx_article_code_trgm`
  - [x] Composite exact lookup: `idx_article_supplier_code` ("supplierId", "code")
- [x] Migration maintenance: `ReAddTrgmIndexArticleCode1764162000000` appliquée (récréation de `idx_article_code_trgm`)

#### Restants
- [ ] Extensions complémentaires: `postgis`, `btree_gin`
- [ ] (Option) Colonnes générées `oe_normalized` et `ean_normalized` + index
- [ ] (Optionnel) tsvector + trigger builder si FTS Postgres temporaire — à SKIP si Elasticsearch est la cible FTS
- [ ] (Optionnel) Fonctions de gestion de partition si gate ON
- [ ] Index classiques sur FKs (article, linkages, etc.)
- [ ] Full-text `search_tsv` + GIN (name + JSONB) — à SKIP si Elasticsearch
- [ ] Gate partitionnement `article` (décider après POC perf)

### Phase 4 — Migration Données TecDoc → PostgreSQL
#### Terminés
- [x] Service ETL Node/Nest (connecteurs source/PG, backpressure, retries)
  - [x] Batches configurables + retries + métriques + checkpoints
  - [x] Idempotence sans ON CONFLICT (INSERT ... SELECT ... WHERE NOT EXISTS)
  - [x] Fix LIMIT (dialect source; pas de placeholder pour LIMIT)
  - [x] Endpoints ETL accessibles (AllowAnonymous) pour exécution depuis Scalar/PowerShell
- [x] EAN — staging/merge (terminé, checkpoints par fournisseur)
  - [x] Table staging `ean_stage` (supplier_id, code_raw, code_norm, ean) + index
  - [x] Tables de checkpoints: `ean_stage_checkpoint`, `ean_merge_checkpoint`
  - [x] Migration source → `ean_stage` par fournisseur (batch 5k, résumable)
  - [x] Merge `ean_stage` → `article.specifications.references.eaNumbers` (object-merge, dédoublonnage, batch 10k, résumable)
  - [x] Scripts: `scripts/migrate-ean-to-pg-checkpoint.cjs`, `scripts/merge-ean-from-stage.cjs`
  - [x] Exécution complète: 477 fournisseurs, 3 605 551 articles mis à jour
- [x] OE — staging/merge (terminé, checkpoints par fournisseur)
  - [x] Table staging `oe_stage` (supplier_id, code_raw, code_norm, oe, manufacturer_id) + index
  - [x] Tables de checkpoints: `oe_stage_checkpoint`, `oe_merge_checkpoint`
  - [x] Migration source → `oe_stage` par fournisseur (batch 5k, résumable)
  - [x] Merge `oe_stage` → `article.specifications.references.oeNumbers` (object-merge, dédoublonnage, batch 10k, résumable)
  - [x] Scripts: `scripts/migrate-oe-to-pg-checkpoint.cjs`, `scripts/merge-oe-from-stage.cjs`
  - [x] Exécution complète: 639 fournisseurs, 4 631 255 articles mis à jour
- [x] Utility — staging/merge (terminé, checkpoints par fournisseur)
  - [x] Table staging `utility_stage` (supplier_id, code_raw, code_norm, utility) + index
  - [x] Tables de checkpoints: `utility_stage_checkpoint`, `utility_merge_checkpoint`
  - [x] Migration source → `utility_stage` par fournisseur (batch 5k, résumable)
  - [x] Merge `utility_stage` → `article.specifications.references.utilityNumbers` (object-merge, dédoublonnage, batch 10k, résumable)
  - [x] Scripts: `scripts/migrate-utility-to-pg-checkpoint.cjs`, `scripts/merge-utility-from-stage.cjs`
  - [x] Exécution complète: 326 fournisseurs, 1 026 007 articles mis à jour
- [x] Replace/New — staging/merge (terminé, checkpoints par fournisseur)
  - [x] Table staging `replace_stage` (supplier_id, code_raw, code_norm, number) + index
  - [x] Tables de checkpoints: `replace_stage_checkpoint`, `replace_merge_checkpoint`
  - [x] Migration source → `replace_stage` par fournisseur (batch 5k, résumable)
  - [x] Merge `replace_stage` → `article.specifications.references.replaceNumbers` (object-merge, dédoublonnage, batch 10k, résumable)
  - [x] Scripts: `scripts/migrate-replace-to-pg-checkpoint.cjs`, `scripts/merge-replace-from-stage.cjs`
  - [x] Exécution complète: 375 fournisseurs, 251 947 articles mis à jour
- [x] TRUNCATE staging entre lots
- [x] Articles (full dataset 6.7M)
  - [x] Endpoint POST /etl-pro/migrate/articles-full
  - [x] Pagination id-based (source articles.id)
  - [x] Insert set-based (CTE VALUES + anti-join sur article)
  - [x] Pré-upsert supplier par lot (JOIN source → INSERT PG manquants)
  - [x] Checkpoint `table_name='articles_full'` (cursor id)
  - [x] Exécution: insérés 6 711 197, ignorés 11 005, durée 2 090 903ms, ~3 214.98 rec/s
  - [x] Validation SQL:
    - [x] PostgreSQL: total=6 733 723, distinct_pairs=6 733 723, duplicates=0
    - [x] Source: total=6 722 202, distinct_pairs=6 722 200, duplicates=2
- [x] Migration entités
  - [x] Manufacturers
  - [x] Suppliers
  - [x] PmvModels (implémentation ETL + endpoint faits)
    - [x] Endpoint POST /etl-pro/migrate/pmv-models
    - [x] Extraction source (models) avec YEAR(`From`), YEAR(`To`)
    - [x] Insert idempotent (INSERT ... WHERE NOT EXISTS)
    - [x] Checkpoint table_name='pmv_models'
    - [x] Exécution et validation (counts + checkpoint)
  - [x] Engines (implémentation ETL + endpoint faits)
    - [x] Endpoint POST /etl-pro/migrate/engines
    - [x] Extraction source (engines): colonnes id, Description
    - [x] Insert idempotent (INSERT ... WHERE NOT EXISTS)
    - [x] Checkpoint table_name='engines'
    - [x] Exécution et validation (counts + checkpoint)
    - [x] Typage explicite des paramètres SQL (CAST) pour lever l'ambiguïté Postgres
    - [x] SAVEPOINT par ligne pour éviter l'annulation de transaction sur erreurs ponctuelles
  - [x] VehicleEngines (liaison PmvModel ↔ Engine)
    - [x] Introspection TecDoc (lecture seule): `passengercars`, `passengercars_link_engines`
    - [x] Choix clé de mapping Engine: `engine.tecdocId` (préféré) ou `code` si unique
    - [x] Backfill `engine.tecdocId` pour données existantes (si nécessaire)
    - [x] Implémenter ETL + endpoint `/etl-pro/migrate/vehicle-engines`
    - [x] Insert idempotent (INSERT ... WHERE NOT EXISTS)
    - [x] Checkpoint `table_name='vehicle_engines'`
    - [x] Exécution et validation (counts + checkpoint)
    - [x] Validation finale: 46 304 vs 46 312 (Δ=8) accepté
  - [x] VehicleLinkages (Article ↔ PmvModel)
    - [x] Introspection TecDoc: `articles_linkages` (+ colonnes)
    - [x] Dépendance: migration Articles (gating)
    - [x] Choix clé de mapping Article → `article` (supplierId + code)
    - [x] Implémenter ETL + endpoint `/etl-pro/migrate/vehicle-linkages`
    - [x] Insert idempotent + `attributes` JSON + bornes années
    - [x] Checkpoint `table_name='vehicle_linkages'`
    - [x] Exécution et validation (counts + checkpoint)
      - [x] Reconcile suppliers-from-linkages (fallback `matchCode`/`description`)
      - [x] Migration Articles minimale: DISTINCT `(supplier, article)` depuis `articles_linkages` (item_type=1)
      - [x] VehicleLinkages: pagination RN (ROW_NUMBER) sur `(item, supplier, article, product)`
      - [x] Validation counts:
        - [x] Source DISTINCT `(supplier, article, model)` = 11 526
        - [x] PostgreSQL DISTINCT `(articleId, vehicleModelId)` = 11 526
        - [x] Source lignes `articles_linkages` (item_type=1) = 12 808

#### Restants
- [x] Références — pattern staging → merge implémenté (EAN/OE/Utility/Replace)
- [x] (SKIP) Articles/Linkages — staging_* non requis (implémentation directe idempotente déjà en place)
- [x] (SKIP) Bulk insert source → staging (articles/linkages)
- [x] (SKIP) Transformations set-based (articles/linkages)
- [x] (SKIP) Merge/upsert depuis staging (articles/linkages)
- [x] Validation par lot (counts, contraintes, cohérence) — exécutée (voir diagnostics)

#### Restants
- [x] `etl_metrics`: counts staging vs cible
  - [x] Endpoint: `GET /diagnostics/etl-metrics` (AllowAnonymous)
  - [x] Comptes consolidés: `article`, `vehicle_linkage`, `vehicle_engine`, `article_media`, `article_kit_item`
  - [x] Résumé source + deltas attendus (ex: pairs distincts et total lignes linkages)
  - [x] Exécution: OK (voir sortie JSON récente)
- [x] Contrôles cohérence (FK/orphelins, deltas attendus)
  - [x] Endpoint: `GET /diagnostics/consistency-report` (AllowAnonymous)
  - [x] Vérifications: linkages↔articles/models, vehicle_engines↔models/engines, article_media↔articles/files, kit_items↔articles
  - [x] Exécution: OK (0 orphelins détectés sur l’échantillon courant)
- [x] Checkpoint `etl_checkpoint` après succès
- [x] Diagnostics étendus (références) — exécutés
  - Totaux: total=6 733 723; any_enriched=5 613 129; EAN=3 605 551; OE=4 631 255; Utility=1 026 007; Replace=251 947
  - TOP 5 fournisseurs par type (articles enrichis)
    - EAN: 30=177 579; 95=83 166; 435=55 650; 129=54 516; 57=50 816
    - OE: 4832=183 551; 30=93 269; 95=72 162; 4595=63 202; 435=51 497
    - Utility: 30=103 874; 95=89 436; 4832=37 112; 4773=29 278; 2=25 683
    - Replace: 30=40 388; 35=17 524; 156=12 312; 32=9 134; 4402=8 488
  - TOP 5 fournisseurs manquants (0 référence): 4832=249 502; 63=47 574; 4958=46 253; 479=27 209; 4941=26 811
  - Checkpoints: EAN(477), OE(639), Utility(326), Replace(375) — completed
  - Fichier JSON: apps/backend/scripts/diagnostics-extended-last.json
  - Drilldown fournisseur 4832 — exécuté
    - Total=440 657; Missing=249 502 (56,6%); EAN=0; OE=183 551; Utility=37 112; Replace=2 137
    - Combos TOP: ""=249 502; +OE=152 389; +OE+UTILITY=29 791; +UTILITY=6 838
    - Fichier JSON: apps/backend/scripts/diagnostics-drilldown-4832.json
  - Drilldown fournisseur 63 — exécuté
    - Total=61 567; Missing=47 574 (77,3%); EAN=13 593; OE=10 917; Utility=1 638; Replace=808
    - Combos TOP: ""=47 574; EAN+OE=8 659; EAN=2 855; EAN+OE+UTILITY=1 481
    - Fichier JSON: apps/backend/scripts/diagnostics-drilldown-63.json
  - Drilldown fournisseur 4958 — exécuté
    - Total=51 767; Missing=46 253 (89,4%); EAN=0; OE=5 514; Utility=0; Replace=0
    - Combos TOP: ""=46 253; +OE=5 514
    - Fichier JSON: apps/backend/scripts/diagnostics-drilldown-4958.json
  - Drilldown fournisseur 479 — exécuté
    - Total=56 277; Missing=27 209 (48,3%); EAN=16 778; OE=15 642; Utility=23 733; Replace=4
    - Combos TOP: ""=27 209; EAN+OE+UTILITY=8 937; +UTILITY=6 284; +OE+UTILITY=4 467; EAN+UTILITY=4 041
    - Fichier JSON: apps/backend/scripts/diagnostics-drilldown-479.json
  - Drilldown fournisseur 4941 — exécuté
    - Total=38 675; Missing=26 811 (69,3%); EAN=0; OE=7 769; Utility=5 290; Replace=0
    - Combos TOP: ""=26 811; +OE=6 574; +UTILITY=4 095; +OE+UTILITY=1 195
    - Fichier JSON: apps/backend/scripts/diagnostics-drilldown-4941.json
- Crosscheck Top 5 — exécuté
  - 4832: total=440 657, any_ref=191 155, missing=249 502 — aligne PG
  - 63: total=61 563, any_ref=13 993, missing=47 570 — PG Δ=4
  - 4958: total=51 767, any_ref=5 514, missing=46 253 — aligne PG
  - 479: total=56 274, any_ref=29 068, missing=27 206 — PG Δ=3
  - 4941: total=38 675, any_ref=11 864, missing=26 811 — aligne PG
- Join hit-rate source→PG — exécuté
  - 4832: source=440 657, pg=440 657, intersect=440 657, hit=100%
  - 63: source=61 563, pg=61 567, intersect=61 563, hit≈100% (pg +4)
  - 4958: source=51 767, pg=51 767, intersect=51 767, hit=100%
  - 479: source=56 274, pg=56 277, intersect=56 274, hit≈100% (pg +3)
  - 4941: source=38 675, pg=38 675, intersect=38 675, hit=100%
  - Conclusion: normalisation et mapping `article_code_norm` alignés; les manquants proviennent des sources (références absentes), pas d'un problème de jointure.
- [ ] Nettoyage/maintenance
  - [ ] Index auxiliaires staging si nécessaire — Utility/Replace: OK; EAN/OE: à confirmer
- [ ] Mapping complet TecDoc → JSONB (déplacé vers Phases 5–6: implémentation services + validation)
- [ ] References: Cross (si table source identifiée)
- [x] Validation à chaque lot (counts, contraintes, cohérence) — exécutée (voir diagnostics)

### Phase 5 — API & Services NestJS
- [x] REST + Swagger OK
- [ ] Implémenter modules manquants (propre, pas provisoire):
  - [x] engine
    - [x] Module + Service + Controller + DTOs (Zod) créés
    - [x] AppModule: EngineModule importé
    - [x] Smoke tests endpoints (GET /engine?limit=1)
    - [x] Migration UNIQUE(tecdocId) générée et appliquée
  - [x] vehicle-linkage
    - [x] GET /vehicle-linkages/by-article/:articleId (pagination: page, limit, filtre active)
    - [x] GET /vehicle-linkages/by-model/:vehicleModelId (pagination: page, limit, filtre active)
    - [x] AllowAnonymous sur le contrôleur
  - [x] vehicle-engine
    - [x] Module + Service + Controller + DTOs (Zod) créés
    - [x] AppModule: VehicleEngineModule importé
    - [x] Smoke tests endpoints (GET /vehicle-engines/by-model/:pmvModelId)
  - [x] article-media
    - [x] Module + Service + Controller + DTOs (Zod) créés
    - [x] AppModule: ArticleMediaModule importé
    - [x] Smoke tests endpoints (GET /article-media/by-article/:articleId)
  - [x] article-kit-item
    - [x] Module + Service + Controller + DTOs (Zod) créés
    - [x] AppModule: ArticleKitItemModule importé
    - [x] Smoke tests endpoints (GET /article-kit-items/by-parent/:parentArticleId)
  - [x] auth-local (passport + jwt + cookies HttpOnly)
    - [x] Modules: AuthLocalModule (service, controller, DTOs Zod)
    - [x] Entité: auth_user (UUID PK, email unique, passwordHash, name, timestamps)
    - [x] Migration: AddAuthUser1764161075763 (appliquée)
    - [x] Dépendances: @nestjs/jwt, @nestjs/passport, passport, passport-jwt, bcryptjs, cookie-parser
    - [x] cookie-parser global activé (lecture JWT en cookie)
    - [x] Stratégie: JwtStrategy (extraction depuis cookie HttpOnly 'access_token')
    - [x] Endpoints: `/api/auth/sign-up/email`, `/api/auth/sign-in/email`, `/api/auth/session`, `/api/auth/sign-out`
    - [x] Session: `GET /api/auth/session` renvoie `200` avec `{ user: null }` si cookie manquant/invalide (pas de 401)
    - [x] Cookie JWT: `access_token`, HttpOnly, `SameSite=Lax`, `secure=false` (dev)
    - [x] CORS: `origin` = `http://localhost:3000`/`5010`, `credentials=true`
    - [x] OpenAPI: chemins /api/auth/* ajoutés à la spec
    - [x] E2E smoke: OK (sign-up, sign-in, Set-Cookie, session, sign-out)
  - [x] Frontend (Next.js) — Intégration auth-local
    - [x] Client auth: remplacement de `better-auth/react` par client `fetch` (`useSession`, `signIn.email`, `signUp.email`, `signOut`)
    - [x] Provider: `AuthProvider` type ajusté (name: `string | null`)
    - [x] UI/UX formulaires: erreurs lisibles; auto sign-in après sign-up; reload après succès
    - [x] Suppression bouton OAuth GitHub (non implémenté)
    - [x] Middleware: réécriture `/fr` et `/en` → `/` pour éviter 404
    - [x] Next config: `turbopack.root` pointé sur la racine monorepo
    - [x] pnpm: déplacement de `overrides` vers le `package.json` racine (suppression du warning)
  - [x] Client REST: cookies inclus via `credentials: 'include'`
  - [x] OpenAPI: routes `/api/auth/*` documentées
  - [ ] Sécurité Auth (pro)
      - [x] JWT secret via env obligatoire (prod) + rotation/refresh planifiés
      - [x] Cookies: `secure=true` en prod, `domain` configuré, durée via env (SameSite configurable)
      - [ ] Rate limiting sur `/api/auth/*` — reporté (sauté pour maintenant)
      - [ ] Politique mots de passe (longueur/complexité) + verrouillage après tentatives — reporté
      - [ ] Logs/audit sécurité (sign-in/out, erreurs) — reporté
      - [ ] Helmet et en-têtes sécurité — reporté
  - [ ] Tests Auth (pro)
      - [ ] Unit tests (auth-local, services)
      - [ ] Tests d’intégration (auth-local, API)
      - [ ] E2E smoke tests (auth-local, API)
  - [ ] role, status
  - [ ] commercial-vehicle

- [x] Article API (minimal pour QA)
  - [x] GET /article/by-supplier-code/:supplierId/:code
  - [x] GET /article/search?code=&page=&limit=
  - [x] AllowAnonymous sur le contrôleur

- [x] Diagnostics API
  - [x] GET /diagnostics/health
  - [x] GET /diagnostics/pg-counts
  
  - [x] GET /diagnostics/pg-sample-linkage (aide test)
  - [x] GET /diagnostics/pg-sample-article (aide test)
  - [x] GET /diagnostics/search-health?term= (vérifie extension/index + temps de recherche)
  
  
  
#### Nouveaux endpoints ETL (Références Article)
- [x] POST /etl-pro/enrich/articles-references-ean
- [x] POST /etl-pro/enrich/articles-references-oe
- [x] POST /etl-pro/enrich/articles-references-utility
- [x] POST /etl-pro/enrich/articles-references-replace

### Phase 6 — Tests & Validation
- [ ] Unit tests (entités, services)
- [ ] Tests d’intégration (migrations + API)
- [ ] Benchmarks JSONB & recherche
- [ ] Validation métier (échantillons TecDoc)

### Phase 7 — Déploiement
- [ ] Migrations sur staging + jeux d’essai
- [ ] Plan de rollback testé
- [ ] Déploiement prod + smoke tests
- [ ] Monitoring + alerting

### Phase 8 — Elasticsearch (Search/Query)
#### Terminés
- [x] Backend Search bootstrap
  - [x] Module/Service/Controller: `SearchModule`
  - [x] Endpoints (AllowAnonymous): `GET /search`, `GET /search/health`, `GET /search/suggest`, `POST /search/ensure-index`
  - [x] Mapping v1 (analyzers fr/en/de, champs: names.<lang>, categories, ean_norms, oe_norms, vehicleModelIds, attributes)
  - [x] Alias prévu: `articles_current` → index `articles_v2`

#### Restants
- [ ] Mapping v1 et analyzers multilingues
  - [ ] Champs: `names.<lang>`, catégories, numéros (OE/EAN normalisés), attributs plats, véhicules
  - [ ] Analyzers par langue; `keyword` pour exact; facettes dédiées
- [ ] Outbox (PL/pgSQL) et synchro
  - [ ] Table `outbox` append-only
  - [ ] Triggers `AFTER INSERT/UPDATE/DELETE` sur `article`, `vehicle_linkage`
  - [ ] Worker indexation incrémentale (lecture `outbox`)
- [x] Indexation initiale (bulk) depuis PostgreSQL
  - [x] Endpoints: `POST /search/bulk`, `POST /search/bulk-by-id`
  - [x] Script PowerShell: `apps/backend/scripts/es-bulk-index.ps1`
  - [x] Pagination par id (`lastId`) 10k/lot
  - [x] Exécution complète: terminée (checkpoint et reprise OK)
- [x] Endpoints NestJS (AllowAnonymous)
  - [x] `GET /search` (query + filtres + facettes)
  - [x] `GET /suggest`
- [x] Alias et reindex zero-downtime
  - [x] Index `articles_v3` créé (mapping avec normalizer de code)
  - [x] Reindex `articles_current` → `articles_v3`
  - [x] Alias `articles_current` → `articles_v3` (cleanup: retiré de `articles_v2`)
- [ ] Monitoring/alerting
  - [ ] P95 latence recherche, throughput ETL, erreurs
  
#### Incrémental (Outbox)
- [ ] Outbox (PL/pgSQL) et synchro
  - [x] Migration: `CreateOutboxAndTriggers1764175000000` (table `outbox` + triggers `article`, `vehicle_linkage`)
  - [x] Endpoint worker: `POST /search/process-outbox` (batch)
  - [x] Lancer la migration et valider sur un échantillon (update/delete article)
  - [x] Worker outbox activé (env: `SEARCH_OUTBOX_ENABLED`, `SEARCH_OUTBOX_INTERVAL_MS`, `SEARCH_OUTBOX_BATCH_LIMIT`)

---

## 🛠️ Détails d’Implémentation (Solutions propres)

### 1) Manufacturer: simplification PK (propre)
- But: éviter PK composite et FKs dupliquées (`manufacturerId` + `manufacturerManufacturerId`)
- Étapes migration (SQL indicatif):
```sql
-- 1) Ajouter contrainte UNIQUE sur manufacturerId
ALTER TABLE manufacturer ADD CONSTRAINT uq_manufacturer_tecdoc_id UNIQUE ("manufacturerId");

-- 2) Remplacer la PK composite par PK simple sur id
ALTER TABLE manufacturer DROP CONSTRAINT "PK_b9432627caf26373b8bafebe96e"; -- (nom réel à vérifier)
ALTER TABLE manufacturer ADD CONSTRAINT pk_manufacturer_id PRIMARY KEY (id);

-- 3) Ajuster FKs
-- pmv_model: supprimer (manufacturerId, manufacturerManufacturerId)
ALTER TABLE pmv_model DROP CONSTRAINT IF EXISTS "FK_782789f0941ba75107871a947bf"; -- vers manufacturer composite
ALTER TABLE pmv_model DROP COLUMN "manufacturerManufacturerId";
ALTER TABLE pmv_model ALTER COLUMN "manufacturerId" TYPE integer; -- sémantique: référence manufacturer.id
ALTER TABLE pmv_model ADD CONSTRAINT fk_pmv_model_manufacturer
  FOREIGN KEY ("manufacturerId") REFERENCES manufacturer(id);

-- engine: idem
ALTER TABLE engine DROP CONSTRAINT IF EXISTS "FK_a63c13721c3509a65849e514d20";
ALTER TABLE engine DROP COLUMN "manufacturerManufacturerId";
ALTER TABLE engine ALTER COLUMN "manufacturerId" TYPE integer;
ALTER TABLE engine ADD CONSTRAINT fk_engine_manufacturer
  FOREIGN KEY ("manufacturerId") REFERENCES manufacturer(id);
```

### 2) PmvModel: renommage propre pmvType → pmvCategory
- Étapes migration (SQL indicatif):
```sql
ALTER TABLE pmv_model RENAME COLUMN "pmvTypeId" TO "pmvCategoryId";
ALTER TABLE pmv_model DROP CONSTRAINT IF EXISTS "FK_494564f3fba3da5c6aa4697ff72";
ALTER TABLE pmv_model ADD CONSTRAINT fk_pmv_model_pmv_category
  FOREIGN KEY ("pmvCategoryId") REFERENCES pmv_category(id);
```
- Étapes code: renommer propriété `pmvType` → `pmvCategory` (entity + service + controller + DTOs si présents). 

### 3) CommercialVehicle: migration dédiée
- Générer une migration distincte `add-commercial-vehicle` si non présente.

### 4) PostgreSQL: extensions & index
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- Index JSONB déjà définis (à rejouer sur env cible si besoin)
CREATE INDEX IF NOT EXISTS idx_article_specifications_gin 
  ON article USING GIN (specifications);
CREATE INDEX IF NOT EXISTS idx_article_tecdoc 
  ON article USING GIN ((specifications->'tecdoc'));
CREATE INDEX IF NOT EXISTS idx_article_technical 
  ON article USING GIN ((specifications->'technical'));
CREATE INDEX IF NOT EXISTS idx_article_references 
  ON article USING GIN ((specifications->'references'));
CREATE INDEX IF NOT EXISTS idx_article_compatibility 
  ON article USING GIN ((specifications->'compatibility'));
```

### 5) ETL migration (sain & robuste)
- Connexions poolées MySQL/PG, backpressure, retries
- Batches 10k, checkpoints persistés, logs détaillés
- Validation par lot (counts, FKs, intégrité)
- Rejouabilité idempotente

---

## 🔧 Commandes utiles

```bash
# Recommandé: charger l'env local avant chaque commande TypeORM (évite l'erreur "rôle ... n'existe pas")
# .env.local doit contenir DATABASE_HOST/PORT/USERNAME/PASSWORD/NAME

# Voir les diffs de schéma
npx env-cmd -f .env.local pnpm run typeorm -- -d src/database/data-source.ts schema:log

# Générer une migration (TypeORM v0.3, chemin POSITIF requis)
# Astuce: passe un chemin complet vers le fichier à générer (le timestamp sera préfixé automatiquement)
npx env-cmd -f .env.local pnpm run typeorm -- -d src/database/data-source.ts migration:generate ./src/database/migrations/AddEngineTecdocId

# Appliquer migrations
npx env-cmd -f .env.local pnpm run typeorm -- -d src/database/data-source.ts migration:run

# Revenir en arrière (si besoin)
npx env-cmd -f .env.local pnpm run typeorm -- -d src/database/data-source.ts migration:revert
```

Notes:
- Les anciennes syntaxes avec `--name` peuvent échouer (Unknown argument: name) selon le wrapper CLI; passe plutôt un chemin positionnel.
- Si des incohérences persistent, supprimer d'abord le dossier `dist` pour éviter des artefacts d'ancienne compilation.
- En CI/CD, préférer `DATABASE_URL` ou injecter les variables requises.

---

## ✅ Critères de réussite
- Schéma normalisé (PK simples, noms cohérents)
- Migration MySQL → PostgreSQL complète (6.7M articles) sans perte
- Requêtes JSONB performantes (< 500ms P95)
- API REST entièrement couverte par services NestJS
- Tests (unit, intégration, perf) au vert

---

## 🛡️ Risques & Mitigation
- Volume (6.7M articles) → migration par batch + monitoring
- Complexité JSONB → index dédiés + tests ciblés
- Simplification PK Manufacturer → migration contrôlée + tests relations

---

## Journal des actions récentes (Option B + Nettoyage)

- [x] Suppression complète des seeds métiers migrés
  - [x] Suppression des dossiers: `article`, `article-category`, `article-reference`, `manufacturer`, `pmv-category`, `supplier`
  - [x] Confirmation qu'aucune référence n'existait dans `seed.module.ts` et `run-seed.ts`
- [x] Seeds de bootstrap conservés: language, country, role, status, adminUser
- [x] Diagnostics: retrait de toute logique MySQL et des endpoints associés
- [x] Environnement: suppression des variables MYSQL_* de .env.local
- [x] Dépendances: suppression de mysql2 du backend
  - [x] Retrait de la dépendance `mysql2` du `package.json`
  - [x] Exécution de `pnpm install` pour nettoyer `pnpm-lock.yaml`
- [x] ETL: unification et nettoyage (abandon MySQL comme source directe côté code)
- [x] Auth & API: oRPC/Better Auth retirés (passage REST + Swagger)

- [x] Documentation: nettoyage complet pour refléter l'architecture finale
  - [x] Neutralisation des mentions de `MySQL` en `Source/TecDoc`
  - [x] Remplacement des références `oRPC` et `Better Auth` par `REST/Swagger` et `auth-local`
  - [x] Mise à jour des fichiers : `backend-services-audit.md`, `architecture-complete.md`, `backend-analysis-checklist.md`, `etl-pro-solution.md`, `setup.md`, `file-upload.md`

## 📌 Notes
- Cette checklist suit un plan « propre » (pas de workaround). Toute divergence doit être validée en revue d’architecture.
