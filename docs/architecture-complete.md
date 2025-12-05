# 🚗 **PMV-Docs - Application SaaS de Pièces de Rechange Automobiles**

## **🏗️ Architecture Générale**

Le projet **PMV-Docs** est une **application SaaS (Software as a Service) spécialisée dans la gestion de pièces de rechange pour véhicules automobiles (PMV - Probable Motor Vehicles)**. Il s'agit d'un **monorepo Turborepo moderne** qui implémente une architecture full-stack complète avec les technologies les plus récentes.

### **🎯 Objectif Métier**
Cette plateforme permet aux **fournisseurs de pièces automobiles**, **fabricants** et **distributeurs** de :
- **Cataloguer** leurs pièces de rechange avec spécifications techniques
- **Gérer** les relations fabricants/fournisseurs/articles
- **Organiser** les pièces par catégories et références
- **Associer** les pièces aux modèles de véhicules compatibles
- **Stocker** et gérer les images/documents techniques
- **Collaborer** via un système multi-tenant (organisations)

### **🔧 Technologies Principales**
- **Monorepo**: Turborepo + pnpm workspace
- **Frontend**: Next.js 16 + React 19 + shadcn/ui + TailwindCSS
- **Backend**: NestJS + TypeORM + PostgreSQL
- **API**: REST (NestJS) + Swagger (OpenAPI)
- **Auth**: Auth-local (JWT cookies HttpOnly)
- **Base de données**: PostgreSQL avec PostGIS

## **📁 Structure du Projet**

### **🎯 Applications (apps/)**
1. **`web/`** - Frontend Next.js 16
   - React 19 avec Server Components
   - shadcn/ui pour les composants UI
   - Lucide React pour les icônes
   - Next Themes pour le mode sombre
   - Appels API via REST documentés par Swagger

2. **`backend/`** - API NestJS
   - Architecture modulaire avec 20+ modules métier
   - TypeORM pour l'ORM
   - REST + Swagger pour la documentation API
   - Auth-local (JWT HttpOnly) pour l'authentification
   - Support multilingue (i18n)
   - Upload de fichiers avec MinIO
   - Système de mailing

### **📦 Packages Partagés (packages/)**
- **`ui/`** - Bibliothèque de composants React (shadcn/ui)
- **`eslint-config/`** - Configuration ESLint partagée
- **`typescript-config/`** - Configuration TypeScript partagée
- **`prettier-config/`** - Configuration Prettier partagée

## **🚀 Fonctionnalités Métier SaaS**

### **🔧 Catalogue de Pièces Automobiles**
- **Articles/Pièces** avec spécifications techniques JSON
- **Catégories hiérarchiques** d'articles (freinage, moteur, carrosserie, etc.)
- **Références croisées** entre pièces compatibles
- **Codes articles** et numéros de série
- **Images et documents** techniques (fiches, plans, photos)

### **🏭 Gestion des Acteurs Métier**
- **Fabricants automobiles** (Renault, Peugeot, BMW, etc.)
- **Fournisseurs de pièces** avec compteurs d'articles
- **Pays d'origine** et informations géographiques
- **Sites web** et informations de contact

### **🚗 Compatibilité Véhicules**
- **Modèles PMV** avec années de production (startYear/endYear)
- **Catégories de véhicules** (berline, SUV, utilitaire, etc.)
- **Association pièces ↔ modèles** compatibles
- **Recherche par véhicule** pour trouver les pièces

### **👥 Multi-Tenant SaaS**
- **Organisations** pour séparer les données clients
- **Membres** avec rôles et permissions
- **Invitations** pour collaborer
- **Authentification sociale** (GitHub, Google)
- **Sessions sécurisées** avec JWT

### **🌍 International & Localisation**
- **Support multilingue** (i18n) complet
- **Gestion des pays** avec codes ISO
- **Devises** et zones géographiques
- **Adresses** avec coordonnées GPS (PostGIS)

### **📁 Gestion de Fichiers Techniques**
- **Upload sécurisé** avec MinIO
- **Types de fichiers** : images, PDF, Excel, Word, PowerPoint
- **Validation** de taille et format
- **URLs présignées** pour l'accès sécurisé
- **Métadonnées** (MIME type, taille, nom original)

### **🔧 Outils Développement & Admin**
- **Documentation API** automatique (Swagger UI)
- **Interface d'administration** (Adminer)
- **Système de mailing** (MailDev pour tests)
- **Tests** avec Jest
- **Migrations** de base de données
- **Seeds** pour données de test

## **🐳 Infrastructure & Déploiement**

### **Docker Compose Services**
- **PostgreSQL** avec PostGIS (port configurable)
- **Adminer** pour l'administration DB
- **MinIO** pour le stockage de fichiers (ports 9000/9001)
- **MailDev** pour les tests d'emails

### **🔧 Configuration**
- Variables d'environnement pour tous les services
- Scripts de migration TypeORM
- Seeds de données pour le développement

## **⚡ Scripts Disponibles**

### **Racine du projet**
```bash
pnpm dev          # Démarrage en mode développement
pnpm build        # Build de production
pnpm lint         # Linting du code
pnpm typecheck    # Vérification TypeScript
```

### **Backend spécifique**
```bash
pnpm migration:generate  # Génération de migrations
pnpm migration:run      # Exécution des migrations
pnpm seed:run          # Exécution des seeds
```

---

# 🗄️ **Base de Données - Tables et Propriétés**

## **📋 Tables Principales**

### **👤 Authentification & Utilisateurs**

#### **`user`** - Utilisateurs
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | text | PRIMARY KEY | Identifiant unique |
| `name` | text | NOT NULL | Nom complet |
| `email` | text | UNIQUE, NOT NULL | Email unique |
| `emailVerified` | boolean | NOT NULL | Email vérifié |
| `image` | text | NULLABLE | Photo de profil |
| `createdAt` | date | NOT NULL | Date de création |
| `updatedAt` | date | NOT NULL | Date de modification |

#### **`session`** - Sessions utilisateur
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | text | PRIMARY KEY | Identifiant de session |

#### **`account`** - Comptes liés
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | text | PRIMARY KEY | Identifiant du compte |

#### **`verification`** - Vérifications
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | text | PRIMARY KEY | Identifiant de vérification |

#### **`organization`** - Organisations
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | text | PRIMARY KEY | Identifiant organisation |

#### **`member`** - Membres d'organisation
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | text | PRIMARY KEY | Identifiant membre |

#### **`invitation`** - Invitations
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | text | PRIMARY KEY | Identifiant invitation |

### **🔐 Rôles & Statuts**

#### **`role`** - Rôles utilisateur
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY | Identifiant du rôle |
| `name` | string | NOT NULL | Nom du rôle |
| `code` | RoleCodeEnum | DEFAULT: USER | Code enum du rôle |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

#### **`status`** - Statuts système
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY | Identifiant du statut |
| `name` | string | NOT NULL | Nom du statut |
| `code` | StatusCodeEnum | DEFAULT: INACTIVE | Code enum du statut |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

### **🌍 Localisation**

#### **`language`** - Langues
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY AUTO | Identifiant de la langue |
| `name` | text | NOT NULL | Nom de la langue |
| `isoCode` | varchar(10) | NOT NULL | Code ISO de la langue |
| `locale` | varchar(10) | NULLABLE | Locale de la langue |
| `flagEmoji` | text | NULLABLE | Emoji du drapeau |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

#### **`country`** - Pays
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY AUTO | Identifiant du pays |
| `isoCode1` | varchar(255) | NULLABLE | Code ISO 1 |
| `isoCode2` | varchar(255) | NULLABLE | Code ISO 2 |
| `isoCode3` | varchar(255) | NULLABLE | Code ISO 3 |
| `isoCodeNo` | number | NULLABLE | Code ISO numérique |
| `currencyCode` | varchar(255) | NULLABLE | Code devise |
| `isGroup` | boolean | NULLABLE | Est un groupe de pays |
| `Description` | text | NULLABLE | Description du pays |
| `language` | LanguageEntity | FK, CASCADE, EAGER | Langue du pays |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

#### **`address`** - Adresses
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY AUTO | Identifiant de l'adresse |
| `street` | string | NOT NULL | Rue |
| `city` | string | NOT NULL | Ville |
| `zip` | string | NOT NULL | Code postal |
| `longitude` | double precision | NOT NULL | Longitude GPS |
| `latitude` | double precision | NOT NULL | Latitude GPS |
| `country` | CountryEntity | FK, RESTRICT, EAGER | Pays de l'adresse |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

### **📁 Gestion de Fichiers**

#### **`file`** - Fichiers
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | uuid | PRIMARY KEY AUTO | Identifiant UUID du fichier |
| `path` | string | NOT NULL | Chemin du fichier |
| `mimeType` | string | NOT NULL | Type MIME du fichier |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

### **🔧 Catalogue de Pièces Automobiles**

#### **`article_category`** - Catégories de pièces automobiles
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY | Identifiant de la catégorie |
| `name` | string | NOT NULL | Nom de la catégorie |
| `level` | number | NOT NULL | Niveau hiérarchique |
| `parent` | ArticleCategoryEntity | FK, NULLABLE | Catégorie parente |
| `children` | ArticleCategoryEntity[] | ONE-TO-MANY, CASCADE | Sous-catégories |
| `language` | LanguageEntity | FK, CASCADE, EAGER | Langue de la catégorie |
| `image` | FileEntity | FK, NULLABLE, EAGER | Image de la catégorie |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

#### **`article_reference`** - Références de pièces automobiles
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY AUTO | Identifiant de la référence |
| `code` | ArticleReferenceEnum | ENUM, NOT NULL | Code enum de référence |
| `name` | string | NOT NULL | Nom de la référence |
| `language` | LanguageEntity | FK, EAGER | Langue de la référence |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

#### **`article`** - Pièces automobiles
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY AUTO | Identifiant de la pièce |
| `name` | string | NOT NULL | Nom de la pièce automobile |
| `code` | string | NOT NULL | Code/référence de la pièce |
| `specifications` | jsonb | NULLABLE | Spécifications techniques (dimensions, matériau, etc.) |
| `supplier` | SupplierEntity | FK, EAGER | Fournisseur de la pièce |
| `articleCategory` | ArticleCategoryEntity | FK, EAGER | Catégorie de pièce (freinage, moteur, etc.) |
| `articleReference` | ArticleReferenceEntity | FK, EAGER | Type de référence (OEM, aftermarket, etc.) |
| `language` | LanguageEntity | FK, EAGER | Langue de la description |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

### **🚗 Gestion des Véhicules (PMV - Probable Motor Vehicles)**

#### **`pmv_category`** - Catégories de véhicules
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY AUTO | Identifiant de la catégorie |
| `value` | text | NOT NULL | Code de la catégorie (sedan, suv, hatchback, etc.) |
| `label` | text | NOT NULL | Libellé affiché (Berline, SUV, Citadine, etc.) |
| `language` | LanguageEntity | FK, CASCADE, EAGER | Langue de la catégorie |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

#### **`manufacturer`** - Constructeurs automobiles
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY AUTO | Identifiant auto-généré |
| `manufacturerId` | number | PRIMARY KEY | Identifiant métier |
| `name` | varchar | NOT NULL | Nom du constructeur (Renault, BMW, Toyota, etc.) |
| `description` | varchar | NULLABLE | Description du constructeur |
| `websiteURL` | varchar | NULLABLE | Site web officiel |
| `modelsCount` | decimal | DEFAULT: 0 | Nombre de modèles de véhicules |
| `image` | FileEntity | FK, NULLABLE, EAGER | Logo du constructeur |
| `pmvCategory` | PmvCategoryEntity | FK, RESTRICT, EAGER | Type de véhicules produits |
| `originCountry` | CountryEntity | FK, RESTRICT, EAGER | Pays d'origine du constructeur |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

#### **`pmv_model`** - Modèles de véhicules
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY | Identifiant du modèle |
| `name` | string | NOT NULL | Nom du modèle (Clio, Golf, 308, etc.) |
| `startYear` | date | NOT NULL | Année de début de production |
| `endYear` | date | NOT NULL | Année de fin de production |
| `manufacturer` | ManufacturerEntity | FK, EAGER | Constructeur du véhicule |
| `pmvType` | PmvCategoryEntity | FK, EAGER | Catégorie du véhicule |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

#### **`supplier`** - Fournisseurs de pièces automobiles
| Propriété | Type | Contraintes | Description |
|-----------|------|-------------|-------------|
| `id` | number | PRIMARY KEY | Identifiant du fournisseur |
| `name` | string | NOT NULL | Nom du fournisseur (Bosch, Valeo, etc.) |
| `matchCode` | string | NOT NULL | Code de correspondance interne |
| `description` | text | NULLABLE | Description du fournisseur |
| `websiteURL` | varchar | NULLABLE | Site web du fournisseur |
| `articlesCount` | int | DEFAULT: 0 | Nombre de pièces au catalogue |
| `originCountry` | CountryEntity | FK, RESTRICT, EAGER | Pays d'origine du fournisseur |
| `image` | FileEntity | FK, SET NULL, EAGER | Logo du fournisseur |
| `createdAt` | timestamp | AUTO | Date de création |
| `updatedAt` | timestamp | AUTO | Date de modification |
| `deletedAt` | timestamp | NULLABLE | Date de suppression (soft delete) |

## **🔗 Relations entre Tables**

### **Relations Principales**
- **`article`** → **`supplier`** (ManyToOne)
- **`article`** → **`article_category`** (ManyToOne)
- **`article`** → **`article_reference`** (ManyToOne)
- **`article`** → **`language`** (ManyToOne)
- **`article_category`** → **`language`** (ManyToOne)
- **`article_category`** → **`file`** (ManyToOne)
- **`article_category`** → **`article_category`** (Self-referencing, Parent-Children)
- **`manufacturer`** → **`pmv_category`** (ManyToOne)
- **`manufacturer`** → **`country`** (ManyToOne)
- **`manufacturer`** → **`file`** (ManyToOne)
- **`pmv_model`** → **`manufacturer`** (ManyToOne)
- **`pmv_model`** → **`pmv_category`** (ManyToOne)
- **`supplier`** → **`country`** (ManyToOne)
- **`supplier`** → **`file`** (ManyToOne)
- **`country`** → **`language`** (ManyToOne)
- **`address`** → **`country`** (ManyToOne)

### **Héritage EntityHelper**
Toutes les entités métier héritent de **`EntityHelper`** qui fournit :
- `createdAt` : Date de création automatique
- `updatedAt` : Date de modification automatique
- `deletedAt` : Support du soft delete

## **🎨 Points Forts de l'Architecture**

1. **Type Safety** - DTOs + class-validator et schéma OpenAPI assurent la cohérence des types
2. **Monorepo** - Partage de code et configurations centralisées
3. **Moderne** - Utilise les dernières versions (Next.js 16, React 19)
4. **Scalable** - Architecture modulaire et bien structurée
5. **Developer Experience** - Hot reload, documentation auto, tests intégrés
6. **Production Ready** - Docker, migrations, seeds, monitoring
7. **Multilingue** - Support complet de l'internationalisation
8. **Géolocalisation** - Support des coordonnées GPS dans les adresses
9. **Gestion de fichiers** - Upload et stockage avec MinIO
10. **Soft Delete** - Suppression logique pour toutes les entités

## **🎯 Cas d'Usage SaaS - Pièces Automobiles**

### **👥 Acteurs de la Plateforme**

#### **🏢 Fournisseurs de Pièces**
- **Catalogage** : Ajout de leurs pièces avec spécifications techniques
- **Gestion** : Mise à jour des stocks, prix, disponibilités
- **Compatibilité** : Association des pièces aux modèles de véhicules
- **Documentation** : Upload de fiches techniques, photos, certificats

#### **🏭 Constructeurs Automobiles**
- **Référencement** : Validation des pièces OEM (Original Equipment Manufacturer)
- **Partenariats** : Gestion des fournisseurs agréés
- **Modèles** : Maintenance du catalogue de véhicules et années

#### **🔧 Distributeurs/Garages**
- **Recherche** : Trouver les pièces compatibles par véhicule
- **Commande** : Interface de commande intégrée
- **Comparaison** : Prix et qualité entre fournisseurs
- **Historique** : Suivi des commandes et garanties

### **🔍 Fonctionnalités Clés SaaS**

#### **🚗 Recherche par Véhicule**
```sql
-- Exemple : Trouver toutes les pièces pour une Renault Clio 2019
SELECT a.*, s.name as supplier_name, ac.name as category
FROM article a
JOIN supplier s ON a.supplier_id = s.id
JOIN article_category ac ON a.article_category_id = ac.id
JOIN pmv_model pm ON pm.manufacturer_id IN (
  SELECT id FROM manufacturer WHERE name = 'Renault'
)
WHERE pm.name = 'Clio'
  AND '2019-01-01' BETWEEN pm.start_year AND pm.end_year;
```

#### **📊 Analytics Multi-Tenant**
- **Métriques par organisation** : Nombre de pièces, fournisseurs, commandes
- **Rapports de compatibilité** : Couverture par marque/modèle
- **Statistiques d'usage** : Pièces les plus recherchées
- **Performance fournisseurs** : Délais, qualité, prix

#### **🔐 Sécurité SaaS**
- **Isolation des données** par organisation (tenant)
- **Authentification** multi-facteur et SSO
- **Audit trail** complet des modifications
- **Backup** automatique et récupération

### **📈 Modèle Économique**
- **Freemium** : Catalogue de base gratuit, fonctionnalités avancées payantes
- **Abonnement** : Par nombre d'utilisateurs ou volume de pièces
- **Commission** : Pourcentage sur les transactions
- **Services** : Intégration, formation, support premium

### **🌐 Évolutivité**
- **Multi-région** : Déploiement dans différents pays
- **API publique** : Intégration avec ERP/CRM clients
- **Mobile** : Application pour techniciens terrain
- **IA/ML** : Recommandations de pièces, prédiction de pannes

Le projet est **prêt pour le développement** avec une architecture SaaS solide et moderne qui facilite la collaboration dans l'écosystème automobile et la maintenance à long terme.
