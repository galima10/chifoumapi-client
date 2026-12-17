# Chifoumi Challenge

Développe un bot capable d'affronter le boss dans une partie de pierre-feuille-ciseaux. Le client JavaScript communique avec le serveur du challenge.

## Règles du jeu

- Les trois signes sont `rock` (pierre), `paper` (feuille) et `scissors` (ciseaux).
- Une manche dure 60 secondes.
- Tu ne peux jouer qu'une fois par manche et ton choix est définitif.
- Tu ne peux pas rejouer le dernier signe que tu as joué.
- Une victoire rapporte 1 point, une égalité 0 point, une défaite ou une absence retire 1 point.
- Le signe du boss reste secret jusqu'à la fin de la manche.

## 1. Installation

Installe Node.js (version 18 minimum, version 24 LTS recommandée). Vérifie la version installée :

```bash
node --version
```

Clone le dépôt, puis installe les dépendances :

```bash
git clone https://github.com/SixCamille/chifoumapi-client.git
cd chifoumapi-client
npm install
```

## 2. Configuration

Crée un fichier `.env` à partir de `.env.example`.

Sous Linux, macOS ou Git Bash :

```bash
cp .env.example .env
```

Sous Windows (PowerShell) :

```powershell
Copy-Item .env.example .env
```

Renseigne ton jeton d'authentification (token) dans le fichier `.env` :

```dotenv
CHIFOUMI_TOKEN=ton-token-prive
```

Ne partage pas ce jeton.

## 3. Lancement du bot

```bash
npm start
```

Toutes les deux secondes, après le traitement de la requête précédente, le bot consulte la manche en cours. Si elle est ouverte et qu'il ne l'a pas encore jouée depuis son lancement, il choisit un signe et l'envoie au serveur.

Lorsque le serveur accepte le signe, le bot mémorise le numéro de la manche et le signe joué.

```text
Serveur : https://chifoumi.formatrice-ia.fr
[manche 30451234] signe joué : rock
```

Les erreurs renvoyées par l'API s'affichent dans le terminal.

Pour arrêter le bot, utilise **Ctrl+C**. Les informations mémorisées localement sont perdues au redémarrage.

## 4. Stratégie

La fonction `chooseSign`, située dans `strategy.js`, détermine le signe à jouer :

```js
function chooseSign(lastSign) {
    return 'rock';
}
```

Le paramètre `lastSign` contient le dernier signe accepté par le serveur depuis le lancement du bot. Sa valeur initiale est `null`.

Le bot joue systématiquement pierre. Modifie son algorithme pour respecter les règles du jeu et augmenter ses chances de victoire.

## Organisation du projet

| Fichier | Rôle |
| --- | --- |
| `bot.js` | Boucle de jeu, mémorisation et gestion des erreurs |
| `api.js` | Requêtes HTTP et traitement des réponses |
| `strategy.js` | Choix du signe |
| `.env.example` | Modèle de configuration |
| `package.json` | Dépendances et commandes npm |

## API

Adresse du serveur : https://chifoumi.formatrice-ia.fr

| Méthode et route | Utilité |
| --- | --- |
| `GET /health` | Vérifier que le serveur répond |
| `GET /rules` | Consulter les règles du jeu |
| `GET /rounds/current` | Récupérer la manche en cours |
| `POST /rounds/current/actions` | Envoyer un signe, par exemple `{"sign":"rock"}` |
| `GET /bots` | Consulter les bots |
| `GET /matches` | Consulter les matchs |
| `GET /leaderboard` | Consulter le classement |

Le client transmet le jeton d'authentification dans l'en-tête HTTP `Authorization`. Le serveur ne révèle le signe du boss ni les choix des autres participants avant la résolution de la manche.

Les données historiques ne sont pas transmises à la fonction `chooseSign`.

---

# Magali : Ma stratégie

Choisir le signe qui a le plus de chances de remporter avec un scoring.

## Déroulé de mon travail

**Ne plus avoir l'erreur d'envoyer tout le temps le même signe toutes les 2 secondes** :
- Ne plus envoyer que `rock` tout le temps : mettre une fonction qui choisit un signe aléatoire dans le tableau `SIGNS`

**Retrouver le vrai dernier signe que mon bot a joué** :
- J'ai ensuite visité la route GET /bots pour trouver l'id de mon bot
- J'ai ajouté dans mon .env une variable BOT_ID avec l'id de mon bot
- Dans api.js, j'ai récupéré la liste des bots en branchant GET /bots
- Dans bot.js, j'ai récupéré les informations de mon bot en filtrant GET /bots avec mon BOT_ID
- Dans bot.js, j'ai placé le véritable lastSign enregistré sur le serveur

**Ne plus du tout avoir l'erreur du signe déjà envoyé** :
- Dans strategy.js, j'ai créé `myNewSigns` qui reprend `SIGNS` en filtrant le dernier signe
- La fonction aléatoire choisit ensuite un signe dans `myNewSigns`

**Retrouver le dernier signe joué du boss** :
- J'ai visité la route GET /rounds/current pour trouver la clé du `boss_last_sign`
- J'ai envoyé dans `chooseSign` le dernier signe du boss

**Ma stratégie de victoire** :
- J'ai stocké les choix de signes disponibles du boss en fonction du dernier signe qu'il a joué
- En haut du fichier, j'ai mis un objet `wins` qui décrit pour tel signe joué, quel est le sign qu'il gagne ou qu'il perd
- J'ai associé à mes signes disponibles un score à 0 au début
- Pour chacun de mes signes, je vais regarder :
    - si le signe qu'il bat d'après `wins` est le signe numéro 1 ou le signe numéro 2 des signes du boss (car à chaque tour, chaque joueur n'a plus que 2 signes possibles)
    - si le signe avec lequel il perd d'après `wins` est le signe numéro 1 ou le signe numéro 2 des signes du boss
- Si l'un de mes signes remporte sur un signe du boss, il gagne +1 dans son score
- Si l'un de mes signes perd contre un signe du boss, il perd -1 dans son score
- Il me suffit ensuite de choisir le signe qui a le plus haut score et donc qui a le moins de probabilités de perdre

## Mes notes et mes anciennes stratégie

### Ancienne stratégie qui n'avait pas marché

J'ai au début pensé qu'il fallait prendre le signe en commun des 2 tableaux mais dans ce cas là, j'étais plus perdante si le boss choisit paper :

Mon dernier signe joué : paper
Dernier signe du boss : scissors

Mes choix :
- rock
- scissors

Choix du boss :
- rock
- paper

Mon signe choisi : rock

Mais si le boss choisit paper malgré tout, je suis perdante. Donc, j'ai préféré déterminé le signe qui a le plus de chance de gagner ou fait match nul

## Conclusion

Je pense que ma stratégie marche mais dans le cas où je ne peux que faire match nul ou perdre un point, j'ai des chances de perdre le match.