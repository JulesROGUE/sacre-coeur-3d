<p align="center">
  <img src="docs/banner.png" alt="Sacré-Cœur 3D — la basilique de Montmartre modélisée uniquement en code" width="100%">
</p>

<p align="center">
  <a href="https://github.com/JulesROGUE/sacre-coeur-3d/releases/latest"><img src="https://img.shields.io/github/v/release/JulesROGUE/sacre-coeur-3d?label=version&color=6750A4" alt="Version"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux-2ea44f" alt="Windows · Linux">
  <img src="https://img.shields.io/badge/Three.js%200.187%20%2B%20Electron-000000?logo=threedotjs&logoColor=white" alt="Three.js + Electron">
  <img src="https://img.shields.io/badge/licence-MIT-f5c518" alt="Licence MIT">
</p>

<p align="center"><b>La basilique du Sacré-Cœur de Montmartre reconstruite en 3D, uniquement avec du code : on tourne autour, on zoome, on passe du jour à la nuit.</b></p>

<p align="center"><a href="https://github.com/JulesROGUE/sacre-coeur-3d/releases/latest"><b>⬇️ Télécharger (Windows · Linux)</b></a></p>

---

## L'idée

Le défi : reproduire la basilique du Sacré-Cœur **sans aucun modèle 3D ni texture téléchargés**. Tout est construit en code avec Three.js — boîtes, cylindres, profils de révolution, formes extrudées — avec l'aide de l'IA, puis calé sur des **images de référence réelles** (photos et plan des toitures de Wikimedia Commons) : chaque niveau du dôme a été mesuré sur une vue de face en rapportant la hauteur de l'image aux 83 m officiels, puis chaque capture a été comparée à une photo prise sous un angle proche.

Le résultat est une reproduction **stylisée** : les proportions, la silhouette et les décors qui rendent le monument reconnaissable (coupole « en œuf », quatre coupoles, portique à trois arcades, statues équestres, terrasse du square Louise-Michel) sont là, pas chaque sculpture.

## Aperçu

<p align="center">
  <img src="docs/screenshots/square.png" alt="Vue depuis le square Louise-Michel" width="49%">
  <img src="docs/screenshots/trois-quarts.png" alt="Vue de trois-quarts depuis le sud-ouest" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/dome.png" alt="Le grand dôme et les quatre coupoles" width="49%">
  <img src="docs/screenshots/aerien.png" alt="Vue aérienne de la butte Montmartre" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/nuit.png" alt="La basilique illuminée la nuit" width="49%">
</p>

## Références visuelles

| Image (Wikimedia Commons) | Ce qu'on en a tiré |
|---|---|
| [Basilique du Sacré-Cœur de Montmartre, Paris 18e 140223 2.jpg](https://commons.wikimedia.org/wiki/File:Basilique_du_Sacr%C3%A9-C%C5%93ur_de_Montmartre,_Paris_18e_140223_2.jpg) | Vue de face au téléobjectif : échelle (≈ 0,117 m/px rapportée aux 83 m), hauteur de chaque niveau (tambour 25–37,5 m, corniche, galerie 41,7–47,6 m, coupole jusqu'à 65 m, lanternon, croix), pignon (pointe à 37,9 m), coupoles élancées (H/R ≈ 1,75) |
| [Basilique du Sacré-Cœur de Montmartre - Paris - GT-01 - 2024.jpg](https://commons.wikimedia.org/wiki/File:Basilique_du_Sacr%C3%A9-C%C5%93ur_de_Montmartre_-_Paris_-_GT-01_-_2024.jpg) | Largeur totale de la façade (≈ 2,8 fois le pignon), roses sous les coupoles avant, tourelles et clochetons, statues sur les piles d'angle |
| [Sacré-Cœur-de-Montmartre plan roofs.png](https://commons.wikimedia.org/wiki/File:Sacr%C3%A9-C%C5%93ur-de-Montmartre_plan_roofs.png) | Plan des toitures : croix grecque inscrite, position des quatre coupoles, chevet semi-circulaire, campanile au nord |
| [Sacré-Cœur Montmartre Paris France.JPG](https://commons.wikimedia.org/wiki/File:Sacr%C3%A9-C%C5%93ur_Montmartre_Paris_France.JPG) | Vue de trois-quarts sud-ouest : profondeur du portique, faible retrait des roses (la façade a été reculée de 6,5 m après comparaison), flanc ouest |
| [Paris, Sacré-Cœur de Montmartre -- 2014 -- 1180.jpg](https://commons.wikimedia.org/wiki/File:Paris,_Sacr%C3%A9-C%C5%93ur_de_Montmartre_--_2014_--_1180.jpg) | Grand escalier devant le parvis, portique à trois arcades, portes de bronze, statues équestres vert-de-gris |
| [Le sacre coeur.jpg](https://commons.wikimedia.org/wiki/File:Le_sacre_coeur.jpg) | Terrasse à balustrade portée par un mur à trois grandes arcades, pelouses en pente, escaliers latéraux et ifs taillés du square Louise-Michel |
| [Basilique du Sacré-Cœur de Montmartre 1.jpg](https://commons.wikimedia.org/wiki/File:Basilique_du_Sacr%C3%A9-C%C5%93ur_de_Montmartre_1.jpg) | Vue lointaine depuis le bas du square : place de la basilique dans le paysage, arbres de part et d'autre |

> Ces images ont servi **uniquement à mesurer et à comparer**. Elles ne sont pas redistribuées : ni dans ce dépôt, ni dans l'application.

## Ce qui est modélisé

| Élément | Construction | Dimensions retenues |
|---|---|---|
| Grand dôme | `LatheGeometry` au profil « en œuf » relevé sur la photo, assises en écailles dessinées dans une `CanvasTexture` | Ø 24,5 m, naissance à 47,6 m, croix à 83 m |
| Tambour et galerie | Cylindres texturés (16 baies, 16 groupes de 3 arcades), 16 contreforts, corniche à 48 consoles | tambour 25–37,5 m, galerie 41,7–47,6 m |
| Lanternon | 12 colonnettes, petite coupole, boule et croix | 65–83 m |
| Quatre coupoles | Tours carrées à clochetons, tambours à baies géminées, coupoles élancées, lanternons à 8 colonnettes | tours de 13,4 m, croix à 50,5 m |
| Corps | Croix grecque inscrite dans un carré : boîtes fusionnées (`mergeGeometries`), toits à deux pans (`ExtrudeGeometry`) | ≈ 61 m de large au transept (plan calé sur le pignon de 22,8 m) |
| Façade et portique | Mur extrudé percé de 3 arcades (`Shape` + trous), portes, baies, arcature, pignon, niche et Christ, roses à remplage | arcades 4,6 × 7 m, pignon à 37,9 m |
| Statues équestres | Saint Louis et Jeanne d'Arc stylisés, bronze vert-de-gris | sur les piles d'angle, à 11 m |
| Chevet et abside | Demi-cylindres, cul-de-four, 16 baies | rayon 30,6 m |
| Campanile | Fût à contreforts, beffroi, clochetons, coupole, croix | 84 m (91 m croix comprise) |
| Abords | Parvis dallé, grand escalier (20 marches), terrasse à balustrade, mur à 3 arcades, pelouses, escaliers latéraux, ifs, lampadaires | parvis à 0 m, bas des pelouses à −36 m |
| Butte et Paris | Terrain à maillage resserré autour du monument, ≈ 150 arbres et ≈ 2 000 immeubles en `InstancedMesh` | Paris ≈ 60 m en contrebas (vue réduite) |

L'ensemble tient en une trentaine de draw calls. Les sources donnent 85 × 35 m pour l'édifice ; le plan des toitures calé sur les photos donne une emprise plus large au transept : le modèle suit les photos. Les cotes sont regroupées et sourcées dans [`src/model/dimensions.js`](src/model/dimensions.js).

## Commandes

| Action | Souris / clavier |
|---|---|
| Tourner autour | glisser avec le clic gauche |
| Zoomer | molette |
| Déplacer | glisser avec le clic droit |
| Points de vue | boutons **Square**, **Trois-quarts**, **Vue aérienne**, **Dôme** ou touches **1** à **4** (aussi `#facade`, `#trois-quarts`, `#aerien`, `#dome`) |
| Jour / nuit | bouton **Nuit** / **Jour** ou touche **N** |
| Visite | bouton **Visite** : rotation lente, qui s'arrête dès qu'on reprend la souris |

## Installation

Téléchargez la dernière version sur la page [Releases](https://github.com/JulesROGUE/sacre-coeur-3d/releases/latest).

| Système | Fichier |
|---|---|
| Windows 10 / 11 | `Sacre-Coeur.3D-1.0.0-portable.exe` — exécutable portable, aucun installateur |
| Linux (toutes distributions) | `Sacre-Coeur.3D-1.0.0-linux-x86_64.AppImage` |
| Debian, Ubuntu et dérivées | `Sacre-Coeur.3D-1.0.0-linux-amd64.deb` |

**Windows** — téléchargez l'exécutable portable et double-cliquez dessus : il n'y a rien à installer.

> L'exécutable n'est pas signé : Windows SmartScreen peut afficher « Windows a protégé votre ordinateur ». Cliquez sur **Informations complémentaires** puis **Exécuter quand même**.

**Linux**

```bash
# AppImage
chmod +x Sacre-Coeur.3D-1.0.0-linux-x86_64.AppImage
./Sacre-Coeur.3D-1.0.0-linux-x86_64.AppImage

# .deb
sudo apt install ./Sacre-Coeur.3D-1.0.0-linux-amd64.deb
```

## Développement

```bash
npm install
npm start        # lance l'application en développement
npm run dist     # construit les paquets (Windows portable, AppImage, .deb)
```

La scène est **rendue à la demande** : pas de boucle d'animation permanente, une image est calculée au chargement, quand la caméra bouge, au redimensionnement et pendant les courtes transitions entre points de vue.

```
src/
├── App.jsx            # monte la scène et la surcouche
├── viewpoints.js      # points de vue nommés (hash, boutons, touches 1-4)
├── scene/             # renderer, lumières, ciel, terrain, arbres, ville, contrôles
├── model/             # dôme, coupoles, corps, façade, campanile, abords + dimensions.js
└── ui/                # carte, barre de commandes, aide
```

| Brique | Version | Rôle |
|---|---|---|
| [Three.js](https://threejs.org/) | 0.187.0 | rendu WebGL, `OrbitControls`, `BufferGeometryUtils` |
| React | 19 | surcouche (fiche, boutons) |
| Vite | — | build du rendu |
| Electron | 45 | application de bureau |
| electron-builder | — | exécutable portable Windows, AppImage et .deb |
| GitHub Actions | — | builds Windows et Linux à chaque tag |

## Sources

- [Basilique du Sacré-Cœur de Montmartre — Wikipédia](https://fr.wikipedia.org/wiki/Basilique_du_Sacr%C3%A9-C%C5%93ur_de_Montmartre) : dôme de 83 m, diamètre intérieur 16 m, campanile de 91 m croix comprise, quatre coupoles, plan en croix grecque, portique à trois arcades, la Savoyarde (18 835 kg), dates de construction
- [Sacré-Cœur, Paris — Wikipedia (en)](https://en.wikipedia.org/wiki/Sacr%C3%A9-C%C5%93ur,_Paris) : dôme de 83,33 m, campanile de 84 m, travertin de Château-Landon, statues équestres d'Hippolyte Lefèbvre
- [Catégorie Wikimedia Commons de la basilique](https://commons.wikimedia.org/wiki/Category:Exterior_of_the_Basilique_du_Sacr%C3%A9-C%C5%93ur_de_Montmartre) : images de référence listées plus haut

## Licence

Code sous licence MIT © Jules ROGUE. Police Roboto sous licence SIL Open Font License.

Il s'agit d'une **reproduction stylisée et non officielle**, réalisée à des fins pédagogiques, sans lien avec la basilique du Sacré-Cœur ni avec son gestionnaire. L'édifice (Paul Abadie, 1875–1914) appartient au domaine public.
