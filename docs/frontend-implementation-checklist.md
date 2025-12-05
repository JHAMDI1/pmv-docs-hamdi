# Checklist Implémentation Frontend

## [High] Initialisation & Structure
- [ ] Initialiser un nouveau projet Next.js avec TypeScript
- [ ] Configurer Tailwind CSS pour le styling
- [ ] Mettre en place une structure de dossiers (components, pages, services, hooks, etc.)
- [ ] Installer les dépendances de base (axios, react-query, etc.)

## [High] UI & Composants
- [ ] Créer un layout principal (header, sidebar, content)
- [ ] Intégrer une bibliothèque de composants (par exemple, Shadcn/UI)
- [ ] Créer les composants de base réutilisables (Button, Input, Card, etc.)
- [ ] Développer un thème clair et un thème sombre (dark mode)

## [Medium] Gestion d'état
- [ ] Configurer un provider pour la gestion de l'état global (React Context ou Zustand)
- [ ] Gérer l'état de l'utilisateur (authentifié ou non)
- [ ] Utiliser React Query (ou SWR) pour le data fetching, caching, et la synchronisation avec le serveur

## [High] Authentification & Routage
- [ ] Créer une page de connexion (`/login`)
- [ ] Créer une page d'inscription (`/register`)
- [ ] Implémenter la logique de connexion/inscription avec le backend
- [ ] Mettre en place des routes protégées qui redirigent si l'utilisateur n'est pas authentifié
- [ ] Gérer la déconnexion

## [High] Fonctionnalités Principales
- [ ] **Page de recherche d'articles**
  - [ ] Barre de recherche principale
  - [ ] Affichage des résultats de recherche
  - [ ] Filtres (par fournisseur, catégorie, etc.)
  - [ ] Pagination
- [ ] **Page de détails d'un article**
  - [ ] Affichage des informations de l'article
  - [ ] Affichage des liens avec les véhicules
- [ ] **Dashboard Admin** (pour `SUPERADMIN`)
  - [ ] Affichage des métriques (ETL, recherche)
  - [ ] Panneau pour lancer les tâches admin (migration, indexation)

## [Medium] Déploiement
- [ ] Configurer les variables d'environnement pour la production (`.env.production`)
- [ ] Créer un build de production optimisé
- [ ] Déployer sur une plateforme (Vercel, Netlify, etc.)

