# Zéro Gâchis

Plateforme anti-gaspillage pour donner une seconde vie aux objets inutilisés. Publiez gratuitement, trouvez des objets près de chez vous et échangez via messagerie intégrée.

## Fonctionnalités

- Parcourir les annonces par catégorie, recherche et rayon géographique
- Publier une annonce avec photo et géolocalisation
- Contacter un donateur via messagerie en temps réel
- Gérer ses annonces (marquer comme donné, supprimer)
- Authentification sécurisée via Supabase

## Stack

- **Frontend** : React 19, Vite, React Router
- **Backend** : Supabase (Auth, Postgres, Storage, Realtime)
- **UI** : CSS custom, Framer Motion

## Démarrage

### 1. Cloner et installer

```bash
npm install
```

### 2. Configurer Supabase

Copiez `.env.example` vers `.env` et renseignez vos clés :

```bash
cp .env.example .env
```

Variables requises :
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### 3. Schéma base de données

Créez les tables `annonces` et `messages`, un bucket Storage `donation-images`, et activez les politiques RLS appropriées dans Supabase.

### 4. Lancer le projet

```bash
npm run dev
```

## Scripts

| Commande        | Description              |
|-----------------|--------------------------|
| `npm run dev`   | Serveur de développement |
| `npm run build` | Build de production      |
| `npm run lint`  | Vérification ESLint      |
| `npm run preview` | Prévisualiser le build |

## Structure

```
src/
├── components/   # UI réutilisable (Header, Button, Card…)
├── constants/    # Catégories, statuts
├── context/      # AuthProvider
├── pages/        # Routes de l'application
└── utils/        # Supabase, upload, distance
```

## Licence

Projet personnel — usage libre.
