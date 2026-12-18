# Avenoir — mobile

Application mobile d’Avenoir : un espace de travail d’équipe qui réunit agenda, tâches, e-mails et messagerie, pensé natif sur iOS et Android.

## Fonctionnalités

- **Accueil** : résumé de la journée, prochains rendez-vous et activité de l’équipe.
- **Calendrier** : vues Jour, Semaine et Mois, swipe continu entre les périodes, glisser-déposer des événements et des tâches en vue Jour.
- **Tâches** : tableau Kanban et liste, statuts personnalisables, échéances, priorités et assignations.
- **E-mails** : boîte de réception, lecture, rédaction et pièces jointes.
- **Messagerie** : conversations d’équipe.
- **Équipe** : membres, invitations, activité et réussites.
- **Catégories, notifications, espaces de travail et réglages**.

## Stack

| Domaine | Outils |
| --- | --- |
| Framework | [Expo SDK 58](https://expo.dev), React Native 0.88, React 19 |
| Langage | TypeScript |
| Navigation | Expo Router (routes par fichiers, onglets natifs, feuilles natives) |
| UI native | `@expo/ui` (SwiftUI / Jetpack Compose), `expo-symbols`, `expo-glass-effect`, `expo-blur` |
| Animations et gestes | Reanimated 4, React Native Worklets, Gesture Handler 3 |
| Clavier | `react-native-keyboard-controller` |
| Retours | `expo-haptics` |
| Qualité | Biome (lint et format), TypeScript strict |
| Builds | Projets natifs `ios/` et `android/`, EAS |

## Démarrer

Prérequis : Node.js et [Bun](https://bun.sh). Pour compiler : Android Studio (SDK Android, Java 17) et, pour iOS, un Mac avec Xcode.

```bash
bun install
bun run start
```

### Builds natifs

```bash
bun run android
bun run ios
```

Version de release Android (APK) :

```bash
cd android && ./gradlew assembleRelease
```

Sur Mac, avant le premier build iOS :

```bash
cd ios && pod install
```

## Scripts

| Commande | Rôle |
| --- | --- |
| `bun run start` | Lance le serveur de développement Expo |
| `bun run android` | Compile et lance l’app Android |
| `bun run ios` | Compile et lance l’app iOS |
| `bun run lint` | Vérifie le code avec Biome |
| `bun run format` | Formate le code avec Biome |

## Structure

```
src/
  app/        Routes Expo Router (auth, onboarding, onglets principaux)
  features/   Un dossier par fonctionnalité, importé uniquement via son index.ts
  shared/     Composants, hooks, navigation, thème et utilitaires partagés
```

## Licence

[MIT](LICENSE) © 2026 Mel Turham
