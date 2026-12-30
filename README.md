# HoloDex

Site de fan non officiel : cote et rareté des cartes à collectionner Pokémon, scanner gratuit, favoris et alertes de prix.

- Site 100 % statique ([Astro](https://astro.build)), hébergé sur GitHub Pages.
- Données et images : API publique [TCGdex](https://tcgdex.dev), appelée depuis le navigateur. Aucune image n'est copiée dans ce dépôt.
- Scanner : caméra avec cadre de visée ou photo, OCR dans le navigateur (Tesseract.js, servi par le site : `scripts/copy-ocr.mjs` copie le moteur dans `public/ocr/` à chaque build), puis recherche approchée dans l'index complet TCGdex (nom + numéro + taille d'extension). La photo ne quitte jamais l'appareil.
- Favoris, alertes, quêtes, succès et Boutique (bannières, objets du personnage) : stockés dans le navigateur (localStorage), sauvegarde en fichier ou en code depuis l'onglet Compte.

## Développement

```bash
npm install
npm run dev      # http://localhost:4321/HoloCote/
npm run build    # génère dist/
```

## Déploiement

1. Sur GitHub : Settings > Pages > Build and deployment > Source : **GitHub Actions**.
2. Chaque push sur `main` déclenche `.github/workflows/deploy.yml`.
3. Le site est publié sur https://edgarm44.github.io/HoloCote/

## À compléter avant publication

- Activer les Issues du dépôt (Settings > General > Features > Issues) : elles servent de contact.

## Structure

```
src/
  layouts/Base.astro      en-tête, pied de page (disclaimer)
  pages/                  accueil, recherche, marché, opportunités, carte, scanner, favoris, compte, boutique, pages légales
  lib/tcgdex.ts           accès API TCGdex, choix de la cote
  lib/rarity.ts           paliers de rareté, badge de cote
  lib/condition.ts        états de carte et coefficients
  lib/favorites.ts        favoris et prix cibles
  lib/scan.ts             OCR et recherche des candidats
  lib/market.ts           cours, variations, indice HoloDex (page Marché)
```

## Cadre légal

Site non commercial : pas de publicité, d'affiliation, de vente ni d'échange entre utilisateurs. Toute demande de retrait d'un titulaire de droits est traitée sans délai via les Issues du dépôt.
