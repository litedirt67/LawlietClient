import {
  ClickGuiModule,
  HudElementConfig,
  TermuxChecklistItem,
  ThemeConfig,
} from '../types/lawliet';
import { FULL_260_CATALOG } from './modules260';

export const BACKDROP_IMAGE_URL =
  '/src/assets/images/lawliet_in_game_backdrop_1797779162440.jpg';

export const CLIENT_ICON_URL =
  '/src/assets/images/lawliet_client_icon_1797779163440.jpg';

export const INITIAL_PORT_CATALOG = FULL_260_CATALOG;

export const DEFAULT_THEME: ThemeConfig = {
  surfaceHex: '#0a0a0a',
  surfaceOpacity: 88,
  borderWidth: 1,
  borderOpacity: 24,
  cornerRadius: 0,
  accentMode: 'Pure White',
  hudScale: 1,
  ltwSafeMode: true,
  showModuleSource: false,
  arrayListAlign: 'right',
  watermarkStyle: 'bracket',
  watermarkText: '[ L ] Lawliet',
};

export const DEFAULT_HUD_ELEMENTS: HudElementConfig[] = [
  { id: 'watermark', label: 'Watermark', visible: true, xPercent: 2.5, yPercent: 3.5 },
  { id: 'stats', label: 'FPS / Ping / TPS', visible: true, xPercent: 2.5, yPercent: 11 },
  { id: 'arraylist', label: 'Active Modules', visible: true, xPercent: 80, yPercent: 3.5 },
  { id: 'coords', label: 'Coordinates', visible: true, xPercent: 2.5, yPercent: 86 },
  { id: 'armor', label: 'Armor Strip', visible: true, xPercent: 50, yPercent: 86 },
  { id: 'target', label: 'Target Panel', visible: true, xPercent: 69, yPercent: 68 },
  { id: 'keystrokes', label: 'Keystrokes', visible: false, xPercent: 2.5, yPercent: 62 },
];

export const INITIAL_CLICKGUI_MODULES: ClickGuiModule[] = [
  {
    id: 'cg-tunneller',
    name: 'Tunneller',
    category: 'World',
    source: 'Wurst',
    enabled: true,
    keybind: 'NONE',
    settings: [
      { id: 's-height', label: 'Tunnel Height', type: 'mode', value: '1x2', options: ['1x1', '1x2', '2x2', '3x3'] },
      { id: 's-torch', label: 'Auto Torch', type: 'toggle', value: true },
    ],
  },
  {
    id: 'cg-killaura',
    name: 'KillAura',
    category: 'Combat',
    source: 'Meteor Base',
    enabled: true,
    keybind: 'R',
    settings: [
      { id: 's-range', label: 'Range', type: 'slider', value: 4.2, min: 2.0, max: 6.0, step: 0.1, unit: 'm' },
      { id: 's-prio', label: 'Priority', type: 'mode', value: 'Distance', options: ['Distance', 'Health', 'Angle'] },
    ],
  },
  {
    id: 'cg-popchams',
    name: 'PopChams',
    category: 'Render',
    source: 'ThunderHack',
    enabled: true,
    keybind: 'NONE',
    settings: [
      { id: 's-fade', label: 'Fade Time', type: 'slider', value: 1.4, min: 0.4, max: 3.0, step: 0.2, unit: 's' },
      { id: 's-wire', label: 'Wireframe Only', type: 'toggle', value: true },
    ],
  },
  {
    id: 'cg-burrow-esp',
    name: 'BurrowESP',
    category: 'Render',
    source: 'Anubis',
    enabled: true,
    keybind: 'NONE',
    settings: [
      { id: 's-box', label: 'Box Mode', type: 'mode', value: 'Lines', options: ['Lines', 'Sides', 'Both'] },
      { id: 's-self', label: 'Highlight Self', type: 'toggle', value: false },
    ],
  },
  {
    id: 'cg-shader-esp',
    name: 'ShaderESP',
    category: 'Render',
    source: 'ThunderHack',
    enabled: false,
    keybind: 'NONE',
    isShaderOptional: true,
    settings: [
      { id: 's-glow', label: 'Glow Radius', type: 'slider', value: 2, min: 1, max: 5, step: 1, unit: 'px' },
    ],
  },
  {
    id: 'cg-elytra',
    name: 'ElytraFly',
    category: 'Movement',
    source: 'Meteor Base',
    enabled: true,
    keybind: 'V',
    settings: [
      { id: 's-speed', label: 'Cruise Speed', type: 'slider', value: 1.8, min: 0.5, max: 4.0, step: 0.1, unit: '' },
      { id: 's-mode', label: 'Mode', type: 'mode', value: 'Control', options: ['Vanilla', 'Control', 'Bounce'] },
    ],
  },
  {
    id: 'cg-pearl-pred',
    name: 'PearlPredictor',
    category: 'Render',
    source: 'ThunderHack',
    enabled: true,
    keybind: 'NONE',
    settings: [
      { id: 's-label', label: 'Show Distance', type: 'toggle', value: true },
    ],
  },
  {
    id: 'cg-stash',
    name: 'StashFinder',
    category: 'World',
    source: 'Meteor Base',
    enabled: true,
    keybind: 'NONE',
    settings: [
      { id: 's-chests', label: 'Min Containers', type: 'slider', value: 4, min: 2, max: 20, step: 1, unit: '' },
      { id: 's-file', label: 'Save to CSV', type: 'toggle', value: true },
    ],
  },
  {
    id: 'cg-replenish',
    name: 'AutoReplenish',
    category: 'Player',
    source: 'Meteor Base',
    enabled: false,
    keybind: 'NONE',
    settings: [
      { id: 's-thresh', label: 'Stack Threshold', type: 'slider', value: 16, min: 1, max: 32, step: 1, unit: '' },
    ],
  },
  {
    id: 'cg-autofarm',
    name: 'AutoFarm',
    category: 'World',
    source: 'Wurst',
    enabled: false,
    keybind: 'NONE',
    settings: [
      { id: 's-radius', label: 'Radius', type: 'slider', value: 4, min: 2, max: 6, step: 1, unit: 'm' },
      { id: 's-replant', label: 'Auto Replant', type: 'toggle', value: true },
    ],
  },
  {
    id: 'cg-autototem',
    name: 'AutoTotem',
    category: 'Combat',
    source: 'Meteor Base',
    enabled: true,
    keybind: 'NONE',
    settings: [
      { id: 's-smart', label: 'Smart Health', type: 'slider', value: 12, min: 4, max: 20, step: 1, unit: 'hp' },
    ],
  },
  {
    id: 'cg-chunktrails',
    name: 'ChunkTrails',
    category: 'Render',
    source: 'Anubis',
    enabled: false,
    keybind: 'NONE',
    settings: [
      { id: 's-new', label: 'New Chunks', type: 'toggle', value: true },
    ],
  },
  {
    id: 'cg-basehunter',
    name: 'BaseHunterAlerts',
    category: 'Misc',
    source: 'Anubis',
    enabled: false,
    keybind: 'NONE',
    settings: [
      { id: 's-range', label: 'Alert Radius', type: 'slider', value: 64, min: 16, max: 128, step: 8, unit: 'm' },
    ],
  },
  {
    id: 'cg-invclean',
    name: 'InventoryCleaner',
    category: 'Player',
    source: 'ThunderHack',
    enabled: false,
    keybind: 'NONE',
    settings: [
      { id: 's-delay', label: 'Drop Delay', type: 'slider', value: 3, min: 1, max: 10, step: 1, unit: 't' },
    ],
  },
  {
    id: 'cg-waypoint-beam',
    name: 'WaypointBeam',
    category: 'Render',
    source: 'Anubis',
    enabled: false,
    keybind: 'NONE',
    settings: [
      { id: 's-alpha', label: 'Beam Opacity', type: 'slider', value: 45, min: 15, max: 100, step: 5, unit: '%' },
    ],
  },
  {
    id: 'cg-scaffold',
    name: 'Scaffold',
    category: 'Movement',
    source: 'Meteor Base',
    enabled: false,
    keybind: 'G',
    settings: [
      { id: 's-tower', label: 'Fast Tower', type: 'toggle', value: false },
    ],
  },
];

export const DEFAULT_TERMUX_CHECKLIST: TermuxChecklistItem[] = [
  {
    id: 'tc-backup',
    title: 'Snapshot current working zip',
    detail: 'Back up LawlietClient.zip and your edited branding files before switching to 26.2 (1.26.2).',
    command: 'mkdir -p ~/lawliet-backup && cp ~/LawlietClient/gradle.properties ~/LawlietClient/src/main/resources/fabric.mod.json ~/lawliet-backup/',
    done: true,
  },
  {
    id: 'tc-checkout',
    title: 'Checkout Meteor 26.2 (1.26.2) commit 2e4536008',
    detail: 'Official Meteor master moved to 26.3, so pin cleanly to commit 2e4536008 (minecraft = "26.2", jdk = "25").',
    command: 'cd ~/LawlietClient && git fetch origin && git checkout -f 2e4536008',
    done: false,
  },
  {
    id: 'tc-rename',
    title: 'Rename JAR output to lawliet-client',
    detail: 'Prevents Gradle from emitting meteor-client-*.jar so Releases clearly identify Lawliet.',
    command: "sed -i 's/archives_base_name=meteor-client/archives_base_name=lawliet-client/' gradle.properties",
    done: false,
  },
  {
    id: 'tc-push',
    title: 'Push to GitHub with JDK 25 auto-release workflow',
    detail: 'GitHub Actions compiles with Temurin 25 (avoiding Android Termux JDK/RAM limits) and publishes the .jar to Releases.',
    command: 'git add . && git commit -m "Lawliet 26.2 (1.26.2) base" && git push -u origin main',
    done: false,
  },
  {
    id: 'tc-batch',
    title: 'Port merged 260 modules batch by batch',
    detail: 'Follow Batch 1 (Render/HUD) -> Batch 2 (Player/World) -> Batch 3 (Misc) -> Batch 4 (Movement/Combat) -> Batch 5 (Optional Shaders).',
    done: false,
  },
  {
    id: 'tc-ltw',
    title: 'Verify LTW Safe Mode in PojavLauncher / FCL',
    detail: 'Keep LawlietRenderGuard active so optional shader modules in Batch 5 stay guarded on mobile GLES.',
    done: false,
  },
];

export const TERMUX_TROUBLESHOOTING = [
  {
    title: 'Could not find org.lwjgl:lwjgl-freetype:3.4.1-mojang-2.15.0.3',
    cause: 'Gradle searched only Maven Central instead of Mojang\'s libraries.minecraft.net repository where the Mojang-patched LWJGL FreeType artifact is hosted.',
    fix: 'Add maven("https://libraries.minecraft.net/") { metadataSources { mavenPom(); artifact() } } at the top of repositories { } in build.gradle.kts, then run ./gradlew build --no-daemon --refresh-dependencies.',
  },
  {
    title: 'Build says JDK 25 required on Meteor 26.2 (1.26.2)',
    cause: 'Meteor commit 2e4536008 sets jdk = "25" in gradle/libs.versions.toml, so Java 21 will fail.',
    fix: 'Build via the included GitHub Actions build.yml which uses Temurin 25 automatically and publishes the runnable .jar to Releases.',
  },
  {
    title: 'Built jar is still named meteor-client-*.jar',
    cause: 'archives_base_name inside gradle.properties is still set to meteor-client.',
    fix: 'Run sed -i "s/archives_base_name=meteor-client/archives_base_name=lawliet-client/" gradle.properties before building.',
  },
  {
    title: 'Duplicate module name crash on game launch',
    cause: 'A ported module from Wurst, Anubis, or ThunderHack shares an ID with an existing Meteor Base module.',
    fix: 'Use the 260-module Porting Matrix to check Merged Duplicates before uncommenting modules.add(...) in LawlietModuleRegistry.java.',
  },
  {
    title: 'Black screen or glitchy boxes on LTW renderer',
    cause: 'One of the 7 optional shader modules (Batch 5) invoked desktop OpenGL GLSL passes on mobile.',
    fix: 'Keep LTW Safe Mode enabled so LawlietRenderGuard.canUsePostProcessShaders() cleanly skips optional shader passes.',
  },
  {
    title: 'Process killed during compileJava (OOM) in Termux',
    cause: 'Termux hit Android memory limits when Gradle spawned parallel workers locally.',
    fix: 'Use GitHub Actions auto-release builds instead of compiling locally, or pass --no-daemon -Dorg.gradle.workers.max=1.',
  },
];
