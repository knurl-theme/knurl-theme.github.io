import { accents } from '../theme';

/** The app figure, in order: [app, the window it shows]. */
export const nine = [
  ['vscode', 'Visual Studio Code'],
  ['zed', 'Zed'],
  ['jetbrains', 'IntelliJ IDEA'],
  ['neovim', 'Neovim'],
  ['ghostty', 'Ghostty'],
  ['sublime', 'Sublime Text'],
  ['obsidian', 'Obsidian'],
  ['thymer', 'Thymer'],
  ['raycast', 'Raycast'],
];

/** Visual Studio Code in each accent. */
export const four = accents;

/** The era's colors next to Knurl's: [era color, Knurl color, era name, Knurl name]. */
export const era = {
  label: 'Colors from the era next to Knurl’s',
  colors: [
    ['#c63927', '#ca5000', 'Braun FM orange', 'Poster'],
    ['#cb8e00', '#a16812', 'Braun phono honey yellow', 'Brass'],
    ['#5158c2', '#3f6bec', 'Le Corbusier enamel blue', 'Enamel'],
    ['#276235', '#006a2e', 'Braun power-button leaf green', 'Patina'],
    ['#babdbc', '#bababa', 'Braun gray', 'Knurl gray'],
  ],
};
