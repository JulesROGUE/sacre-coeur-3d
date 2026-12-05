/**
 * Points de vue nommés (location.hash, boutons, touches 1 à 4).
 * Choisis près des angles des photos de référence pour pouvoir comparer.
 */
export const VIEWPOINTS = [
  {
    id: 'facade',
    label: 'Square',
    hint: 'Depuis les pelouses du square Louise-Michel',
    position: [0, -27, 150],
    target: [0, 24, 0],
  },
  {
    id: 'trois-quarts',
    label: 'Trois-quarts',
    hint: 'Depuis le sud-ouest du parvis',
    position: [-84, 3, 84],
    target: [0, 29, 4],
  },
  {
    id: 'aerien',
    label: 'Vue aérienne',
    hint: 'La butte Montmartre au-dessus de Paris',
    position: [165, 150, 205],
    target: [0, 12, -8],
  },
  {
    id: 'dome',
    label: 'Dôme',
    hint: 'Le grand dôme et ses quatre coupoles',
    position: [0, 34, 112],
    target: [0, 47, 0],
  },
];

export const DEFAULT_VIEW = 'facade';

export function getViewpoint(id) {
  return VIEWPOINTS.find((v) => v.id === id) || null;
}
