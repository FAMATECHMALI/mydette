# CFA Solde - Application de Gestion de Dettes

Une application moderne de gestion de dettes en F CFA avec support multilingue (Français/Anglais).

## 🌐 URLs

- **Application de Développement**: https://3000-i4h1uiiyduwjk6ux5f3wx-2e1b9533.sandbox.novita.ai
- **GitHub**: (À configurer)
- **Production Cloudflare Pages**: (À déployer)

## ✨ Fonctionnalités

### ✅ Implémentées

1. **Authentification**
   - ✅ Inscription avec email/mot de passe
   - ✅ Connexion sécurisée
   - ✅ Gestion des sessions (30 jours)
   - ❌ Google OAuth (à implémenter)

2. **Multilingue**
   - ✅ Interface en français
   - ✅ Interface en anglais
   - ✅ Changement de langue à tout moment
   - ✅ Préférence langue sauvegardée

3. **Gestion des Dettes**
   - ✅ Ajouter une dette (argent prêté/emprunté)
   - ✅ Modifier les détails d'une dette
   - ✅ Supprimer une dette
   - ✅ Vue détaillée avec historique
   - ✅ Statuts: Active, Payée, En retard

4. **Gestion des Paiements**
   - ✅ Ajouter un paiement
   - ✅ Historique des paiements
   - ✅ Mise à jour automatique du solde
   - ✅ Calcul du montant restant

5. **Tableau de Bord**
   - ✅ Statistiques en temps réel
   - ✅ Total dû à moi
   - ✅ Total que je dois
   - ✅ Solde net
   - ✅ Nombre de dettes actives/payées

6. **Design**
   - ✅ Couleur primaire: Blanc
   - ✅ Couleur secondaire: Rouge (#DC2626)
   - ✅ Interface responsive (mobile/desktop)
   - ✅ Animations et transitions
   - ✅ Icônes FontAwesome

### 📋 À Implémenter

1. **Authentification Google OAuth**
   - Configuration OAuth avec Cloudflare Workers
   - Bouton "Se connecter avec Google"
   - Synchronisation des comptes

2. **Notifications**
   - Rappels pour dates d'échéance
   - Notifications de paiements reçus
   - Alertes pour dettes en retard

3. **Exports/Imports**
   - Exporter les données en PDF
   - Exporter en CSV/Excel
   - Importer des dettes depuis un fichier

4. **Fonctionnalités Avancées**
   - Recherche et filtres
   - Tri par montant, date, statut
   - Graphiques et statistiques avancées
   - Mode sombre
   - Partage de dettes entre utilisateurs

## 🛠️ Stack Technique

- **Backend**: Hono (Cloudflare Workers)
- **Base de données**: Cloudflare D1 (SQLite)
- **Frontend**: Vanilla JavaScript + TailwindCSS
- **Déploiement**: Cloudflare Pages
- **Authentification**: Sessions avec tokens sécurisés

## 📊 Modèle de Données

### Users (Utilisateurs)
- `id`: Identifiant unique
- `email`: Email (unique)
- `password_hash`: Mot de passe hashé
- `name`: Nom complet
- `google_id`: ID Google OAuth (optionnel)
- `preferred_language`: fr/en
- `created_at`, `updated_at`

### Debts (Dettes)
- `id`: Identifiant unique
- `user_id`: Référence utilisateur
- `debtor_name`: Nom du débiteur
- `debtor_email`, `debtor_phone`: Contact (optionnel)
- `total_amount`: Montant total
- `paid_amount`: Montant payé
- `remaining_amount`: Reste à payer
- `description`: Description (optionnel)
- `due_date`: Date d'échéance (optionnel)
- `status`: active/paid/overdue
- `type`: owed_to_me/owed_by_me
- `created_at`, `updated_at`

### Payments (Paiements)
- `id`: Identifiant unique
- `debt_id`: Référence dette
- `amount`: Montant du paiement
- `payment_date`: Date du paiement
- `notes`: Notes (optionnel)
- `created_at`

### Sessions
- `id`: ID de session
- `user_id`: Référence utilisateur
- `expires_at`: Date d'expiration
- `created_at`

## 🚀 Déploiement

### Développement Local

```bash
# Installer les dépendances
npm install

# Créer et initialiser la base de données
npm run db:migrate:local
npm run db:seed

# Construire le projet
npm run build

# Démarrer avec PM2
pm2 start ecosystem.config.cjs

# Tester
curl http://localhost:3000
```

### Production (Cloudflare Pages)

```bash
# 1. Configurer l'API Cloudflare
# Utiliser setup_cloudflare_api_key dans l'interface

# 2. Créer la base de données D1 en production
npx wrangler d1 create cfa-solde-production
# Copier l'ID dans wrangler.jsonc

# 3. Appliquer les migrations
npm run db:migrate:prod

# 4. Créer le projet Cloudflare Pages
npx wrangler pages project create cfa-solde --production-branch main

# 5. Déployer
npm run deploy:prod
```

## 📱 Guide Utilisateur

### Se Connecter
1. Ouvrir l'application
2. Choisir la langue (FR/EN)
3. Se connecter avec email/mot de passe
4. Ou créer un nouveau compte

### Ajouter une Dette
1. Cliquer sur "Ajouter une Dette"
2. Choisir le type: "On me doit" ou "Je dois"
3. Remplir les informations:
   - Nom du débiteur
   - Montant en F CFA
   - Description (optionnel)
   - Date d'échéance (optionnel)
   - Contact (optionnel)
4. Enregistrer

### Enregistrer un Paiement
1. Cliquer sur une dette dans le tableau de bord
2. Dans la section "Ajouter un Paiement"
3. Entrer le montant payé
4. Ajouter des notes (optionnel)
5. Enregistrer
6. Le solde se met à jour automatiquement

### Voir les Statistiques
- Le tableau de bord affiche en temps réel:
  - Total dû par d'autres (vert)
  - Total que vous devez (rouge)
  - Solde net (bleu)
  - Nombre de dettes actives et payées

## 🔐 Sécurité

- ✅ Mots de passe hashés avec SHA-256
- ✅ Sessions sécurisées avec expiration
- ✅ Validation des entrées côté serveur
- ✅ Protection CORS
- ✅ Isolation des données par utilisateur

## 📈 Prochaines Étapes Recommandées

1. **Haute Priorité**
   - Implémenter Google OAuth
   - Ajouter notifications par email
   - Mode sombre
   - Recherche et filtres

2. **Moyenne Priorité**
   - Export PDF des dettes
   - Graphiques statistiques
   - Partage de dettes
   - Application mobile (PWA)

3. **Basse Priorité**
   - Intégration calendrier
   - Rappels automatiques
   - Multi-devises
   - Thèmes personnalisables

## 🧪 Données de Test

Un utilisateur de test est disponible:
- **Email**: test@cfasolde.com
- **Mot de passe**: (à définir lors de l'inscription)

Des dettes et paiements de test sont pré-chargés dans la base de données locale.

## 📞 Support

Pour toute question ou problème:
1. Vérifier ce README
2. Consulter les logs: `pm2 logs cfa-solde --nostream`
3. Redémarrer l'app: `pm2 restart cfa-solde`

## 📝 Notes Techniques

- L'application utilise localStorage pour la session
- La langue est sauvegardée dans localStorage
- Toutes les dates sont en UTC
- Les montants sont en F CFA (pas de décimales)
- Le format de devise utilise la locale fr-FR

## 🔄 Mise à Jour

Dernière mise à jour: 2026-01-20
Version: 1.0.0
Statut: ✅ Fonctionnel (développement)
