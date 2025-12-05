# Audit des Services Backend - PMV-Docs

## 📊 **ÉTAT ACTUEL DES SERVICES**

### ✅ **Services Implémentés (17)**
| **Module** | **Entité** | **Controller** | **Status** |
|------------|------------|----------------|------------|
| address | AddressEntity | ✅ | Complet |
| article | ArticleEntity | ✅ | Complet |
| article-category | ArticleCategoryEntity | ✅ | Complet |
| article-reference | ArticleReferenceEntity | ✅ | Complet |
| country | CountryEntity | ✅ | Complet |
| files | FileEntity | ✅ | Complet |
| language | LanguageEntity | ✅ | Complet |
| manufacturer | ManufacturerEntity | ✅ | Complet |
| pmv-category | PmvCategoryEntity | ✅ | Complet |
| pmv-model | PmvModelEntity | ✅ | Complet |
| supplier | SupplierEntity | ✅ | Complet |
| mail | - | ✅ | Service utilitaire |
| article-media | ArticleMediaEntity | ✅ | Complet |
| article-kit-item | ArticleKitItemEntity | ✅ | Complet |
| engine | EngineEntity | ✅ | Complet |
| vehicle-engine | VehicleEngineEntity | ✅ | Complet |
| vehicle-linkage | VehicleLinkageEntity | ✅ | Complet |

### ❌ **Services Manquants / Planifiés**

#### **🔧 Catalogue & Relations**
| **Module** | **Entité** | **Priorité** | **Description** |
|------------|------------|---------------|-----------------|
| **commercial-vehicle** | CommercialVehicleEntity | 🔥 **Haute** | Véhicules utilitaires - à implémenter |

#### **👥 Authentification & Autorisation**
| **Module** | **Entité** | **Priorité** | **Description** |
|------------|------------|---------------|-----------------|
| **auth/organization** | OrganizationEntity | 🔥 **Haute** | Multi-tenant |
| **auth/member** | MemberEntity | 🔥 **Haute** | Membres organisations |
| **auth/invitation** | InvitationEntity | 🟡 **Moyenne** | Invitations équipe |
| (implémenté) | AuthUserEntity | ✅ | Auth local (JWT cookies) |
| (implémenté) | Rôles & Statuts | ✅ | Enums + seeds (RBAC) |

## 🎯 **PLAN D'IMPLÉMENTATION RECOMMANDÉ**

### **Phase 1 : Catalogue complémentaire**
1. **commercial-vehicle** - Véhicules utilitaires

### **Phase 2 : Auth multi-tenant**
2. **auth/organization** - Organisations
3. **auth/member** - Membres
4. **auth/invitation** - Invitations

### **Phase 3 : Compléments**
5. **Métriques/Monitoring** (Prometheus)
6. **Docs API enrichies** (exemples, schémas de réponses)

## 📋 **TEMPLATE DE SERVICE STANDARD**

### **Structure Recommandée**
```
src/{module}/
├── entities/{module}.entity.ts     ✅ Existe
├── {module}.controller.ts          ❌ À créer
├── {module}.service.ts             ❌ À créer
├── {module}.module.ts              ❌ À créer
└── dto/
    ├── create-{module}.dto.ts      ❌ À créer
    ├── update-{module}.dto.ts      ❌ À créer
    └── {module}-response.dto.ts    ❌ À créer
```

### **Fonctionnalités Standard**
- **CRUD complet** : Create, Read, Update, Delete
- **Pagination** : Liste avec pagination
- **Recherche** : Filtres et tri
- **Validation** : DTOs avec class-validator
- **Documentation** : Swagger/OpenAPI
- **Tests** : Unit tests + E2E

## 🔗 **API & Documentation**

- **REST**: NestJS controllers/services
- **Swagger/OpenAPI**: `/api-docs` et `/api/spec.json`
- **Sécurité**: JWT HttpOnly + rôles (SUPERADMIN pour endpoints admin)

## 📈 **IMPACT MIGRATION TECDOC**

### **Services Critiques pour TecDoc**
1. **engine** - 🔥 **BLOQUANT** - Données moteurs TecDoc
2. **commercial-vehicle** - 🔥 **BLOQUANT** - Véhicules utilitaires
3. **vehicle-engine** - 🔥 **BLOQUANT** - Relations moteur-véhicule
4. **vehicle-linkage** - 🔥 **BLOQUANT** - Compatibilité pièces

### **Services Auth pour SaaS**
1. **auth-local** - ✅ - Authentification (JWT cookies)
2. **auth/organization** - 🔥 **BLOQUANT** - Multi-tenant
3. **auth/member** - 🔥 **BLOQUANT** - Gestion équipes

## ⏱️ **ESTIMATION DÉVELOPPEMENT**

| **Phase** | **Services** | **Estimation** | **Développeur** |
|-----------|--------------|----------------|-----------------|
| Phase 1 | 4 services catalogue | 2-3 jours | Backend dev |
| Phase 2 | 3 services auth | 2-3 jours | Backend dev |
| Phase 3 | 6 services compléments | 3-4 jours | Backend dev |
| **Total** | **Services restants** | **5-8 jours** | **1 développeur** |

## 🚀 **PROCHAINES ACTIONS**

1. **CommercialVehicleModule** (module/service/controller + DTOs)
2. **Implémenter CRUD standard** avec pagination & filtres
3. **Sécuriser endpoints admin** (JwtAuthGuard + RolesGuard)
4. **Doc Swagger**: exemples et schémas enrichis
5. **Tests**: unitaires + E2E ciblés
