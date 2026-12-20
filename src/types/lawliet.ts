export type SourceClient = 'Wurst' | 'Anubis' | 'ThunderHack' | 'Meteor Base';

export type ModuleCategory =
  | 'Combat'
  | 'Movement'
  | 'Render'
  | 'Player'
  | 'World'
  | 'Misc';

export type ClickGuiCategoryTab = 'Search' | ModuleCategory;

export type PortStatus =
  | 'Unique'
  | 'Planned'
  | 'Ported'
  | 'Duplicate'
  | 'Skipped';

export type LtwCompatibility = 'Safe' | 'Adjust' | 'Caution';

export type PortDifficulty = 'Low' | 'Medium' | 'High';

export type BatchWave = 0 | 1 | 2 | 3 | 4 | 5;

export interface PortModule {
  id: string;
  name: string;
  source: SourceClient;
  category: ModuleCategory;
  status: PortStatus;
  meteorEquivalent: string | null;
  mergedDuplicates: string[];
  batchWave: BatchWave;
  isShaderOptional?: boolean;
  summary: string;
  targetPackage: string;
  ltwCompatibility: LtwCompatibility;
  ltwNote: string;
  difficulty: PortDifficulty;
  portingNote: string;
  isCustom?: boolean;
}

export interface ClickGuiSetting {
  id: string;
  label: string;
  type: 'toggle' | 'slider' | 'mode';
  value: boolean | number | string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: string[];
}

export interface ClickGuiModule {
  id: string;
  name: string;
  category: ModuleCategory;
  source: SourceClient;
  enabled: boolean;
  keybind: string;
  isShaderOptional?: boolean;
  expanded?: boolean;
  settings: ClickGuiSetting[];
}

export type HudElementId =
  | 'watermark'
  | 'arraylist'
  | 'coords'
  | 'stats'
  | 'target'
  | 'armor'
  | 'keystrokes';

export interface HudElementConfig {
  id: HudElementId;
  label: string;
  visible: boolean;
  xPercent: number;
  yPercent: number;
}

export type AccentMode = 'Pure White' | 'Silver Hairline' | 'Inverted Fill';
export type GuiSurfaceHex = '#000000' | '#0a0a0a' | '#121212' | '#181818';

export interface ThemeConfig {
  surfaceHex: GuiSurfaceHex;
  surfaceOpacity: number;
  borderWidth: 0 | 1 | 2;
  borderOpacity: number;
  cornerRadius: 0 | 2 | 4 | 6;
  accentMode: AccentMode;
  hudScale: number;
  ltwSafeMode: boolean;
  showModuleSource: boolean;
  arrayListAlign: 'left' | 'right';
  watermarkStyle: 'bracket' | 'minimal' | 'detailed';
  watermarkText: string;
}

export interface TermuxChecklistItem {
  id: string;
  title: string;
  detail: string;
  command?: string;
  done: boolean;
}

export type AppView = 'studio' | 'matrix' | 'export' | 'termux';
