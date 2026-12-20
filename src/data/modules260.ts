import {
  BatchWave,
  LtwCompatibility,
  ModuleCategory,
  PortDifficulty,
  PortModule,
  PortStatus,
  SourceClient,
} from '../types/lawliet';

export const BATCH_LABELS: Record<BatchWave, string> = {
  0: 'Batch 0 · Meteor Base Core',
  1: 'Batch 1 · Core Render & HUD',
  2: 'Batch 2 · Player & World Utility',
  3: 'Batch 3 · Misc & Automation',
  4: 'Batch 4 · Movement & Combat',
  5: 'Batch 5 · Optional Shaders & FX',
};

interface RawSeed {
  name: string;
  source: SourceClient;
  status: PortStatus;
  merged?: string[];
  batch?: BatchWave;
  ltw?: LtwCompatibility;
  shader?: boolean;
  diff?: PortDifficulty;
  summary: string;
  note?: string;
}

function buildCategory(category: ModuleCategory, seeds: RawSeed[]): PortModule[] {
  const pkgCat = category.toLowerCase();
  return seeds.map((s) => {
    const slug = `${pkgCat}-${s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
    const merged = s.merged ?? [];
    const ltw = s.ltw ?? 'Safe';
    const batch: BatchWave =
      s.batch ??
      (s.shader
        ? 5
        : s.source === 'Meteor Base'
        ? 0
        : category === 'Render'
        ? 1
        : category === 'Player' || category === 'World'
        ? 2
        : category === 'Misc'
        ? 3
        : 4);

    const ltwNote =
      s.shader || ltw === 'Caution'
        ? 'Optional shader/post-FX pass; guard with LawlietRenderGuard.canUsePostProcessShaders() on PojavLauncher/FCL LTW.'
        : ltw === 'Adjust'
        ? 'Limit vertex/entity caps or disable backdrop blur on mobile LTW to keep steady frame times.'
        : 'Uses standard flat Meteor Renderer2D/Renderer3D or non-render logic; safe under LTW.';

    return {
      id: slug,
      name: s.name,
      source: s.source,
      category,
      status: s.status,
      meteorEquivalent:
        s.source === 'Meteor Base'
          ? 'Built-in'
          : merged.length > 0 && s.source !== 'Wurst' && s.source !== 'Anubis' && s.source !== 'ThunderHack'
          ? s.name
          : null,
      mergedDuplicates: merged,
      batchWave: batch,
      isShaderOptional: Boolean(s.shader),
      summary: s.summary,
      targetPackage:
        s.name.endsWith('HUD') || s.name.endsWith('Overlay')
          ? 'meteordevelopment.meteorclient.systems.hud.elements'
          : `meteordevelopment.meteorclient.systems.modules.${pkgCat}`,
      ltwCompatibility: ltw,
      ltwNote,
      difficulty: s.diff ?? (s.shader ? 'High' : s.source === 'Meteor Base' ? 'Low' : 'Medium'),
      portingNote:
        s.note ??
        (s.source === 'Meteor Base'
          ? 'Included in Meteor 26.2 (1.26.2) commit 2e4536008; restyle UI accents to #000000 / #121212 / #FFFFFF.'
          : merged.length > 0
          ? `Single merged Lawliet module absorbing ${merged.join(', ')} to avoid duplicate Modules.init() IDs.`
          : `Port cleanly into ${pkgCat} package on Meteor 26.2 (1.26.2) / JDK 25 without overlapping Meteor base names.`),
    };
  });
}

// 44 Combat modules
const COMBAT_SEEDS: RawSeed[] = [
  { name: 'KillAura', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Killaura', 'ThunderHack:Aura', 'Anubis:KillAura'], summary: 'Unified melee target selector with priority, swing delay, and range settings.' },
  { name: 'CrystalAura', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:AutoCrystal', 'Anubis:CrystalAura'], summary: 'Places and triggers end crystals with damage calculations and safety checks.' },
  { name: 'AnchorAura', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:AutoAnchor', 'Anubis:AnchorAura'], summary: 'Manages respawn anchor charge and trigger sequences in Overworld/End.' },
  { name: 'BedAura', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:BedAura'], summary: 'Handles Nether/End bed placement and trigger timing.' },
  { name: 'AutoTotem', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:AutoTotem+', 'Wurst:AutoTotem', 'ThunderHack:OffHand'], summary: 'Offhand totem keeper with merged low-stock monochrome HUD alert.' },
  { name: 'AutoArmor', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoArmor', 'Anubis:AutoArmor', 'ThunderHack:AutoArmor'], summary: 'Equips strongest available armor piece per slot automatically.' },
  { name: 'Surround', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:Surround', 'ThunderHack:Surround'], summary: 'Places obsidian around the player base block for defense.' },
  { name: 'SelfTrap', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:SelfTrap', 'ThunderHack:SelfTrap'], summary: 'Encloses player hitbox overhead and sides with blast-resistant blocks.' },
  { name: 'AutoTrap', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:AutoTrap', 'Anubis:AutoTrap'], summary: 'Places defensive blocks around nearby opponent positions.' },
  { name: 'HoleFiller', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:HoleFill', 'Anubis:HoleFiller'], summary: 'Fills nearby 1x1 obsidian holes around targets.' },
  { name: 'AutoWeb', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:AutoWeb'], summary: 'Places cobwebs at opponent foot level when in reach.' },
  { name: 'Criticals', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Criticals', 'ThunderHack:Criticals'], summary: 'Applies critical hit timing helper on melee strikes.' },
  { name: 'AimAssist', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Aimbot', 'ThunderHack:AimBot'], summary: 'Smooth yaw/pitch alignment helper with configurable FOV cap.' },
  { name: 'TriggerBot', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:TriggerBot', 'ThunderHack:TriggerBot'], summary: 'Swings automatically when crosshair rests on a valid target.' },
  { name: 'BowSpam', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:BowSpam'], summary: 'Releases drawn arrows at configurable charge duration.' },
  { name: 'AutoCity', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:AutoCity', 'ThunderHack:AutoCity'], summary: 'Selects optimal surrounding obsidian block to mine around a target.' },
  { name: 'AutoLog', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoLog', 'Anubis:AutoLog'], summary: 'Disconnects cleanly when health or totem count drops below threshold.' },
  { name: 'AntiAnvil', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:AntiAnvil'], summary: 'Guards overhead against falling anvil damage.' },
  { name: 'AntiBed', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:AntiBed'], summary: 'Breaks nearby hostile bed placements automatically.' },
  { name: 'AutoAnvil', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:AutoAnvil'], summary: 'Drops anvils over trapped targets when aligned.' },
  { name: 'Burrow', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:Burrow', 'ThunderHack:Burrow'], summary: 'Places a support block inside the player foot position.' },
  { name: 'Hitboxes', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:HitBox'], summary: 'Adjusts local target interaction bounding box previews.' },
  { name: 'OffhandExtra', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:OffHandPlus'], summary: 'Switches offhand between totem, crystal, and golden apple by condition.' },
  { name: 'Quiver', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Shoots tipped utility arrows vertically at self with minimal charge.' },
  { name: 'BowAimbot', source: 'Wurst', status: 'Planned', merged: ['ThunderHack:BowHelper'], summary: 'Gravity-compensated pitch and yaw helper for drawn bows and crossbows.', diff: 'Low' },
  { name: 'BowBomb', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Optional arrow velocity timing helper with strict toggle defaults.', diff: 'Medium' },
  { name: 'MaceHelper', source: 'ThunderHack', status: 'Unique', merged: ['Anubis:MaceAssist'], summary: 'Aligns mace swap and fall-distance readout for 26.2 (1.26.2) combat.', diff: 'Low' },
  { name: 'ShieldBreaker', source: 'Anubis', status: 'Unique', merged: ['Wurst:AxeSwap'], summary: 'Swaps briefly to axe when attacking a shielding opponent.', diff: 'Low' },
  { name: 'AutoGapple', source: 'ThunderHack', status: 'Unique', merged: ['Wurst:AutoEatCombat'], summary: 'Switches to golden apple automatically below combat HP threshold.', diff: 'Low' },
  { name: 'PearlPhase', source: 'Anubis', status: 'Unique', merged: [], summary: 'Displays optimal ender pearl pitch guide for corner phasing.', diff: 'Medium' },
  { name: 'TotemGuard', source: 'Anubis', status: 'Unique', merged: [], summary: 'Logs remaining player totem estimates and pops during fights.', diff: 'Low' },
  { name: 'PistonPush', source: 'ThunderHack', status: 'Unique', merged: ['Anubis:PistonCrystal'], summary: 'Visual helper highlighting valid piston-redstone alignments.', diff: 'High' },
  { name: 'AutoMendCombat', source: 'Anubis', status: 'Unique', merged: [], summary: 'Triggers quick XP bottle repair cycles between combat rounds.', diff: 'Low' },
  { name: 'SafeAnchor', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Prevents accidental anchor activation while standing unshielded.', diff: 'Low' },
  { name: 'SelfWeb', source: 'Anubis', status: 'Unique', merged: [], summary: 'Drops a cobweb at self feet on hotkey to stop knockback.', diff: 'Low' },
  { name: 'WebRemover', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Prioritizes clearing cobwebs around player hitbox using shears/sword.', diff: 'Low' },
  { name: 'CombatHUD', source: 'ThunderHack', status: 'Ported', merged: ['Anubis:FightStats'], batch: 1, summary: 'Compact monochrome panel displaying ping, totem stock, and combat timer.', diff: 'Low' },
  { name: 'AntiAimView', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Visual-only local head angle display decoupled from camera pitch.', diff: 'Low' },
  { name: 'BacktrackPreview', source: 'ThunderHack', status: 'Unique', merged: [], ltw: 'Adjust', summary: 'Renders recent opponent position box silhouettes cleanly.', diff: 'Medium' },
  { name: 'SwordSwap', source: 'Wurst', status: 'Unique', merged: [], summary: 'Restores primary weapon slot automatically after eating or mining.', diff: 'Low' },
  { name: 'CevHelper', source: 'Anubis', status: 'Unique', merged: [], summary: 'Highlights crystal-over-obsidian placements above trapped targets.', diff: 'Medium' },
  { name: 'AutoPot', source: 'ThunderHack', status: 'Unique', merged: ['Wurst:AutoPotion'], summary: 'Throws splash healing/resistance potions when health dips.', diff: 'Low' },
  { name: 'ReachPreview', source: 'Wurst', status: 'Unique', merged: [], summary: 'Draws a thin monochrome ring showing effective melee reach.', diff: 'Low' },
  { name: 'ArrowDodge', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:ProjectileDodge'], summary: 'Sidesteps incoming arrows using lightweight trajectory prediction.' },
];

// 42 Movement modules
const MOVEMENT_SEEDS: RawSeed[] = [
  { name: 'ElytraFly', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:ElytraPlus', 'Wurst:ElytraFlight', 'Anubis:ElytraFly'], summary: 'Unified elytra cruise, control, and bounce flight profiles.' },
  { name: 'Flight', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Flight', 'ThunderHack:Flight'], summary: 'Creative/ability flight toggle with configurable vertical speed.' },
  { name: 'Speed', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:SpeedHack', 'ThunderHack:Speed', 'Anubis:Speed'], summary: 'Consolidated ground/strafe movement speed helper.' },
  { name: 'Sprint', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoSprint', 'ThunderHack:Sprint'], summary: 'Maintains sprint state continuously while moving.' },
  { name: 'Step', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Step', 'ThunderHack:Step'], summary: 'Steps smoothly over full-block ledges without jumping.' },
  { name: 'Scaffold', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:ScaffoldWalk', 'ThunderHack:Scaffold', 'Anubis:Scaffold'], summary: 'Places supporting blocks beneath player path automatically.' },
  { name: 'Jesus', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Jesus', 'ThunderHack:WaterWalk'], summary: 'Treats liquid surfaces as walkable solid ground.' },
  { name: 'NoSlow', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:NoSlowdown', 'ThunderHack:NoSlow'], summary: 'Keeps movement speed steady while using items or crossing webs.' },
  { name: 'NoFall', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:NoFall', 'ThunderHack:NoFall'], summary: 'Fall damage mitigation helper with landing checks.' },
  { name: 'AutoWalk', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoWalk', 'Anubis:AutoWalk'], summary: 'Holds forward movement automatically for long highway travel.' },
  { name: 'AutoJump', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoJump'], summary: 'Triggers jumps automatically when moving across terrain.' },
  { name: 'BoatFly', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:BoatFly', 'ThunderHack:BoatFly'], summary: 'Allows controlled flight movement inside ridden boats.' },
  { name: 'EntitySpeed', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:EntitySpeed', 'ThunderHack:EntitySpeed'], summary: 'Adjusts horizontal speed while riding horses or llamas.' },
  { name: 'EntityControl', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:EntityControl'], summary: 'Steers rideable mobs cleanly without requiring a saddle item.' },
  { name: 'GUIMove', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:GuiMove', 'Wurst:InvWalk'], summary: 'Allows walking while ClickGUI or inventory screens stay open.' },
  { name: 'SafeWalk', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:SafeWalk', 'ThunderHack:SafeWalk'], summary: 'Prevents walking off block edges while building high bridges.' },
  { name: 'ReverseStep', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:ReverseStep', 'Anubis:FastFall'], summary: 'Pulls player cleanly down single-block steps and ledges.' },
  { name: 'Spider', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Spider', 'ThunderHack:Spider'], summary: 'Allows climbing vertical walls smoothly.' },
  { name: 'Slippy', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Customizes surface friction locally for ice-style drifting.' },
  { name: 'AirJump', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AirJump'], summary: 'Permits jumping repeatedly in mid-air on allowed servers.' },
  { name: 'Anchor', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:Anchor'], summary: 'Centers player precisely over 1x1 holes when passing overhead.' },
  { name: 'Blink', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Blink', 'ThunderHack:Blink'], summary: 'Queues local movement packets briefly while displaying origin marker.' },
  { name: 'ClickTP', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:ClickTP'], summary: 'Short-range pointer teleport helper for singleplayer/creative testing.' },
  { name: 'ElytraBoost', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:ElytraBoost'], summary: 'Configurable firework boost interval and velocity cap.' },
  { name: 'FastClimb', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:FastLadder'], summary: 'Speeds up climbing on ladders, vines, and scaffolding.' },
  { name: 'HighJump', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:HighJump'], summary: 'Adjusts vertical jump impulse height.' },
  { name: 'LongJump', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:LongJump'], summary: 'Extends forward horizontal distance during jumps.' },
  { name: 'Parkour', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Parkour', 'ThunderHack:Parkour'], summary: 'Jumps automatically at the very lip of block ledges.' },
  { name: 'TridentBoost', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:TridentBoost'], summary: 'Scales riptide trident launch velocity in rain or water.' },
  { name: 'Velocity', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AntiKnockback', 'ThunderHack:Velocity'], summary: 'Reduces knockback vectors cleanly with percentage sliders.' },
  { name: 'AutoSwim', source: 'Wurst', status: 'Unique', merged: [], summary: 'Maintains surface buoyancy and forward swimming automatically.', diff: 'Low' },
  { name: 'Dolphin', source: 'Wurst', status: 'Unique', merged: [], summary: 'Smooth vertical water bobbing assist for long ocean crossings.', diff: 'Low' },
  { name: 'HighwayGuide', source: 'Anubis', status: 'Unique', merged: [], summary: 'Locks yaw angle cleanly to Nether cardinal and diagonal highways.', diff: 'Low' },
  { name: 'ElytraRecast', source: 'ThunderHack', status: 'Unique', merged: ['Anubis:AutoTakeoff'], summary: 'Automatically re-opens elytra smoothly after brief ground bounces.', diff: 'Medium' },
  { name: 'SneakToggle', source: 'Wurst', status: 'Unique', merged: ['Anubis:StickySneak'], summary: 'Toggles persistent sneak state for bridge building on FCL touch screens.', diff: 'Low' },
  { name: 'IceSpeed', source: 'ThunderHack', status: 'Unique', merged: ['Wurst:FastIce'], summary: 'Stabilizes drift velocity across packed and blue ice highways.', diff: 'Low' },
  { name: 'StrafeHelper', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Smooth air-steering adjustment for directional jumps.', diff: 'Low' },
  { name: 'StairStep', source: 'Wurst', status: 'Unique', merged: [], summary: 'Smoothly climbs stair and slab gradients without camera jitter.', diff: 'Low' },
  { name: 'AutoElytraSwap', source: 'Anubis', status: 'Unique', merged: ['ThunderHack:ChestSwap'], summary: 'Single-keybind swap between chestplate and elytra.', diff: 'Low' },
  { name: 'LiquidBounce', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Small hop timing helper when exiting shallow water onto blocks.', diff: 'Low' },
  { name: 'TimerAdjust', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Timer', 'ThunderHack:Timer'], summary: 'Scales client tick speed smoothly for testing and movement.' },
  { name: 'AntiVoid', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:AntiVoid'], summary: 'Detects End void drops and triggers recovery/bounce action.' },
];

// 56 Render modules (includes optional shader modules flagged LTW risk!)
const RENDER_SEEDS: RawSeed[] = [
  { name: 'Fullbright', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Fullbright', 'ThunderHack:Fullbright', 'Anubis:Fullbright'], summary: 'Removes darkness via gamma override or night vision toggle.' },
  { name: 'Freecam', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Freecam', 'ThunderHack:FreeCam', 'Anubis:Freecam'], summary: 'Detaches local camera cleanly for inspection without moving player.' },
  { name: 'Tracers', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Tracers', 'ThunderHack:Tracers', 'Anubis:Tracers'], summary: 'Crisp white monochrome guide lines toward selected entities.' },
  { name: 'Nametags', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:NameTags', 'ThunderHack:NameTags+'], summary: 'Compact monochrome entity labels with ping, HP, and armor durability.' },
  { name: 'StorageESP', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:ChestESP', 'Anubis:StorageESP'], summary: 'Outlines chests, shulkers, barrels, and ender chests cleanly.' },
  { name: 'HoleESP', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:HoleESP', 'ThunderHack:HoleESP'], summary: 'Marks safe bedrock and obsidian 1x1 holes with hairline borders.' },
  { name: 'ESP', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:PlayerESP', 'Wurst:MobESP', 'ThunderHack:ESP'], summary: 'Box and wireframe entity highlights compatible with LTW.' },
  { name: 'Xray', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:X-Ray', 'Anubis:XRay'], ltw: 'Adjust', summary: 'Filters visible blocks to reveal configured ores with LTW chunk checks.' },
  { name: 'Waypoints', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:Waypoints'], summary: 'Saves and renders dimension-aware coordinate markers.' },
  { name: 'BlockSelection', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Restyles targeted block wireframe in crisp white monochrome.' },
  { name: 'BreakIndicators', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:BreakHighLight'], summary: 'Shows mining progress percentages on blocks being broken.' },
  { name: 'CameraTweaks', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:CameraDistance', 'Wurst:NoClipCamera'], summary: 'Third-person distance, clip-through, and scroll zoom controls.' },
  { name: 'Chams', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:Chams'], ltw: 'Adjust', summary: 'Depth-adjusted entity silhouette highlighting.' },
  { name: 'CityESP', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:CityESP'], summary: 'Highlights breakable surround blocks adjacent to targets.' },
  { name: 'EntityOwner', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Displays owner UUID/name above tamed horses, wolves, and cats.' },
  { name: 'HandView', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:ViewModel'], summary: 'Adjusts first-person mainhand/offhand scale, position, and tilt.' },
  { name: 'ItemHighlight', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Tints selected inventory slots in high-contrast monochrome.' },
  { name: 'ItemPhysics', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:ItemPhysics'], summary: 'Renders dropped items flat on ground surfaces.' },
  { name: 'LightOverlay', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:LightOverlay'], summary: 'Marks blocks where hostile mobs can spawn based on light level.' },
  { name: 'LogoutSpots', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:LogoutSpots', 'ThunderHack:LogoutSpots'], summary: 'Leaves monochrome outline markers where players disconnected.' },
  { name: 'Marker', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Draws geometric shapes/spheres around saved coordinates.' },
  { name: 'NoRender', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:NoOverlay', 'ThunderHack:NoRender'], summary: 'Hides heavy fog, fire, weather, and HUD clutter for mobile FPS.' },
  { name: 'PhaseESP', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Indicates adjacent safe phasing blocks around player feet.' },
  { name: 'PopChams', source: 'ThunderHack', status: 'Unique', merged: ['Anubis:TotemPopChams'], ltw: 'Adjust', summary: 'Fading monochrome ghost pose wireframe on Totem of Undying pops.' },
  { name: 'BurrowESP', source: 'Anubis', status: 'Unique', merged: ['ThunderHack:BurrowESP'], summary: 'Flags players standing inside solid blocks with wireframe boxes.', diff: 'Low' },
  { name: 'PearlPredictor', source: 'ThunderHack', status: 'Planned', merged: ['Wurst:Trajectories'], summary: 'Plots landing arc, impact block outline, and distance for ender pearls.', diff: 'Low' },
  { name: 'ChunkTrails', source: 'Anubis', status: 'Unique', merged: ['ThunderHack:NewChunks'], ltw: 'Adjust', summary: 'Distinguishes newly generated chunks from visited chunks for stashes.' },
  { name: 'WaypointBeam', source: 'Anubis', status: 'Unique', merged: [], summary: 'Adds clean vertical monochrome beams onto existing Meteor waypoints.', diff: 'Low' },
  { name: 'DamageTint', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Subtle 2D edge vignette pulsing briefly on incoming damage.', diff: 'Low' },
  { name: 'TargetHUD', source: 'ThunderHack', status: 'Ported', merged: ['Anubis:TargetOverlay'], summary: 'Compact monochrome target readout with HP bar, distance, and pops.', diff: 'Low' },
  { name: 'KeystrokesHUD', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Minimalist WASD + mouse overlay synced to live input state.', diff: 'Low' },
  { name: 'CaveFinder', source: 'Wurst', status: 'Unique', merged: [], ltw: 'Adjust', summary: 'Lightweight async air-pocket scanner without full Xray overhead.' },
  { name: 'TimeChanger', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:WorldTweaks'], summary: 'Locks client-side sky clock (midnight Death Note mood) cleanly.' },
  { name: 'Tooltips', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:ShulkerPreview', 'Anubis:MapTooltip'], summary: 'Renders shulker contents, map previews, and food stats on hover.' },
  { name: 'VoidESP', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:VoidESP'], summary: 'Marks open bedrock holes leading into the void.' },
  { name: 'WallHack', source: 'Meteor Base', status: 'Ported', merged: [], ltw: 'Adjust', summary: 'Lowers opacity of selected surrounding blocks.' },
  { name: 'Zoom', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Zoom'], summary: 'Smooth scroll-adjustable telescopic zoom.' },
  { name: 'Breadcrumbs', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:Trails'], summary: 'Draws fading monochrome path lines behind your movement.' },
  { name: 'UnfocusedCPU', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Caps FPS when window is backgrounded to save battery.' },
  { name: 'SoundLocator', source: 'ThunderHack', status: 'Unique', merged: ['Anubis:SoundESP'], summary: 'Marks nearby explosions, portals, and chest opens on screen.', diff: 'Low' },
  { name: 'PortalESP', source: 'Anubis', status: 'Unique', merged: ['Wurst:PortalESP'], summary: 'Highlights nearby Nether and End portals cleanly.', diff: 'Low' },
  { name: 'SpawnerESP', source: 'Wurst', status: 'Unique', merged: [], summary: 'Outlines dungeon mob spawners and displays mob type tag.', diff: 'Low' },
  { name: 'ArmorHUD', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:ArmorHUD'], summary: 'Compact monochrome durability percentage strip.' },
  { name: 'CompassHUD', source: 'Anubis', status: 'Unique', merged: [], summary: 'Thin top-edge cardinal direction tape for highway navigation.', diff: 'Low' },
  { name: 'RadarOverlay', source: 'Wurst', status: 'Unique', merged: ['ThunderHack:Radar'], summary: 'Monochrome top-down entity dots grid inside a crisp frame.', diff: 'Low' },
  { name: 'CrosshairCustom', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Minimalist customizable hairline reticle with gap and dot toggles.', diff: 'Low' },
  { name: 'HitParticles', source: 'ThunderHack', status: 'Unique', merged: [], ltw: 'Adjust', summary: 'Spawns clean white geometric spark particles on melee hits.', diff: 'Low' },
  { name: 'ItemTagGlow', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Clean count/name labels above dropped valuable items.', diff: 'Low' },
  { name: 'JumpCircles', source: 'ThunderHack', status: 'Unique', merged: [], ltw: 'Adjust', summary: 'Expanding flat monochrome ring ripple beneath player jumps.', diff: 'Low' },
  // Optional Shader & Post-FX Modules (Batch 5 — kept with LTW warning flags!)
  { name: 'ShaderESP', source: 'ThunderHack', status: 'Unique', merged: ['Anubis:GlowESP'], batch: 5, ltw: 'Caution', shader: true, summary: 'Optional full-screen GLSL outline glow pass for entities (disabled when LTW Safe Mode is on).' },
  { name: 'MotionBlurFX', source: 'ThunderHack', status: 'Unique', merged: [], batch: 5, ltw: 'Caution', shader: true, summary: 'Optional frame-accumulation motion blur shader pass (high GPU cost on mobile).' },
  { name: 'GuiBlurShader', source: 'ThunderHack', status: 'Unique', merged: ['Anubis:MenuBlur'], batch: 5, ltw: 'Caution', shader: true, summary: 'Optional frosted backdrop blur behind ClickGUI panels; bypasses cleanly under LTW.' },
  { name: 'BloomOverlay', source: 'ThunderHack', status: 'Unique', merged: [], batch: 5, ltw: 'Caution', shader: true, summary: 'Optional soft white bloom pass on active HUD lines and target highlights.' },
  { name: 'ChromaLineShader', source: 'ThunderHack', status: 'Unique', merged: [], batch: 5, ltw: 'Caution', shader: true, summary: 'Optional monochrome gradient shader for 3D box edges and pearl trails.' },
  { name: 'KillEffectShader', source: 'ThunderHack', status: 'Unique', merged: [], batch: 5, ltw: 'Caution', shader: true, summary: 'Optional monochrome flash shader on defeat events; falls back to 2D fade in LTW.' },
  { name: 'DepthFogShader', source: 'Anubis', status: 'Unique', merged: [], batch: 5, ltw: 'Caution', shader: true, summary: 'Optional atmospheric silver-black horizon fog pass for desktop screenshots.' },
];

// 40 Player modules
const PLAYER_SEEDS: RawSeed[] = [
  { name: 'AutoEat', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoEat', 'ThunderHack:AutoEat'], summary: 'Switches to food automatically when hunger drops below threshold.' },
  { name: 'AutoFish', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoFish+', 'ThunderHack:AutoFish'], summary: 'Merged auto-fish with bite-box preview, rod swap, and cast delay.' },
  { name: 'AutoMend', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:AutoMend'], summary: 'Swaps damaged mending gear into hands during XP repairs.' },
  { name: 'AutoReplenish', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:HotbarReplenish', 'Wurst:AutoSwitch'], summary: 'Refills depleted hotbar stacks with smart offhand and blacklist rules.' },
  { name: 'AutoRespawn', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoRespawn', 'ThunderHack:AutoRespawn'], summary: 'Skips the death screen cleanly after optional delay.' },
  { name: 'AutoTool', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoTool', 'ThunderHack:AutoTool'], summary: 'Selects fastest hotbar tool automatically for targeted block.' },
  { name: 'ChestSwap', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:ElytraSwap'], summary: 'Swaps between chestplate and elytra on a single tap.' },
  { name: 'EXPThrower', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:FastXP'], summary: 'Throws experience bottles steadily downward for armor repair.' },
  { name: 'FakePlayer', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:FakePlayer', 'Anubis:Dummy'], summary: 'Spawns a local test player entity for testing HUD and theme.' },
  { name: 'FastUse', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:FastPlace', 'ThunderHack:FastUse'], summary: 'Trims placement/use cooldown for blocks and utility items.' },
  { name: 'GhostHand', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Opens containers cleanly through adjacent solid walls.' },
  { name: 'InstantRebreak', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:Rebreak'], summary: 'Re-mines the last broken block coordinate automatically.' },
  { name: 'LiquidInteract', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:LiquidInteract'], summary: 'Allows placing blocks directly against water/lava surfaces.' },
  { name: 'MiddleClickExtra', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:MiddleClick'], summary: 'Quick-uses pearl, firework, or friend toggle from one action.' },
  { name: 'Multitask', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:MultiTask'], summary: 'Allows mining/blocking while using an offhand item.' },
  { name: 'NoInteract', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Prevents accidentally opening chests/beds while placing blocks.' },
  { name: 'NoMiningTrace', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Targets blocks behind entities when holding a pickaxe.' },
  { name: 'NoRotate', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:NoRotate'], summary: 'Keeps local camera steady when server updates yaw/pitch.' },
  { name: 'OffhandCrashGuard', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Defensive filter preventing unintended rapid offhand swap spam.' },
  { name: 'Portals', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:PortalGUI'], summary: 'Allows opening chat and ClickGUI while standing inside Nether portals.' },
  { name: 'PotionSaver', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Freezes potion tick UI countdown locally when standing still.' },
  { name: 'PotionSpoof', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Tests client-side potion icon/effect displays locally.' },
  { name: 'Reach', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Reach'], summary: 'Displays extended interaction reach settings for creative tests.' },
  { name: 'Rotation', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Locks player yaw/pitch cleanly to exact compass headings.' },
  { name: 'SpeedMine', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:SpeedNuker', 'ThunderHack:SpeedMine'], summary: 'Accelerated mining progress with switch and instant options.' },
  { name: 'InventoryCleaner', source: 'ThunderHack', status: 'Unique', merged: ['Wurst:ItemCleaner'], summary: 'Drops listed clutter blocks safely with tick delay and screen guard.', diff: 'Low' },
  { name: 'ShulkerSort', source: 'Anubis', status: 'Unique', merged: [], summary: 'Sorts container slots by item category or stack count cleanly.', diff: 'Low' },
  { name: 'AutoCraftRefill', source: 'Wurst', status: 'Unique', merged: [], summary: 'Quick-refills crafting grid slots for bulk obsidian/rocket recipes.', diff: 'Medium' },
  { name: 'ToolSaver', source: 'Wurst', status: 'Unique', merged: ['Anubis:DurabilityGuard'], summary: 'Stops swinging pickaxe/sword automatically when durability hits threshold.', diff: 'Low' },
  { name: 'AutoArmorDrop', source: 'Anubis', status: 'Unique', merged: [], summary: 'Moves broken low-durability pieces into safe inventory slots.', diff: 'Low' },
  { name: 'QuickDrop', source: 'Wurst', status: 'Unique', merged: [], summary: 'Tosses configured junk items cleanly while mining tunnels.', diff: 'Low' },
  { name: 'AutoPotionDrink', source: 'Wurst', status: 'Unique', merged: [], summary: 'Drinks fire resistance or night vision potions when timers expire.', diff: 'Low' },
  { name: 'SlotLock', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Prevents accidentally dropping protected hotbar tools/totems.', diff: 'Low' },
  { name: 'AutoSignFill', source: 'Wurst', status: 'Unique', merged: ['Anubis:AutoSign'], summary: 'Pre-populates placed signs with custom reusable monochrome lines.', diff: 'Low' },
  { name: 'BookHelper', source: 'Wurst', status: 'Unique', merged: [], summary: 'Saves and loads draft book pages locally from JSON files.', diff: 'Low' },
  { name: 'AutoDye', source: 'Wurst', status: 'Unique', merged: [], summary: 'Dyes nearby wool sheep and beds automatically matching chosen color.', diff: 'Low' },
  { name: 'ShulkerPacker', source: 'Wurst', status: 'Unique', merged: [], summary: 'Bundles matching gear kits neatly inside labeled shulker boxes.', diff: 'Medium' },
  { name: 'AutoMilk', source: 'Wurst', status: 'Unique', merged: [], summary: 'Clears unwanted status effects using hotbar milk buckets.', diff: 'Low' },
  { name: 'XCarry', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Keeps crafting grid slots usable for compact local testing.', diff: 'Medium' },
  { name: 'AutoReconnect', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoReconnect', 'ThunderHack:AutoReconnect'], summary: 'Rejoins server automatically after disconnects with backoff timer.' },
];

// 40 World modules
const WORLD_SEEDS: RawSeed[] = [
  { name: 'Nuker', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Nuker', 'ThunderHack:Nuker'], summary: 'Clears blocks in selected radius matching whitelist/blacklist.' },
  { name: 'AirPlace', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:AirPlace'], summary: 'Places blocks against air coordinates within normal reach.' },
  { name: 'AutoBreed', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Feeds nearby matching animals for automated farm upkeep.' },
  { name: 'AutoBrewer', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Loads brewing stand ingredients in sequence.' },
  { name: 'AutoMount', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AutoMount'], summary: 'Mounts nearby horses, donkeys, or boats automatically.' },
  { name: 'AutoNametag', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Tags nearby entities with configured nametag items.' },
  { name: 'AutoShearer', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Shears sheep automatically when within interaction range.' },
  { name: 'AutoSmelter', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Refills furnace fuel and input slots automatically.' },
  { name: 'BuildHeight', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:BuildRandom'], summary: 'Adjusts placement angle check near world height limits.' },
  { name: 'Collisions', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Toggles local collision boxes for cactus, magma, and sweet berries.' },
  { name: 'EChestFarmer', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:ObsidianFarm'], summary: 'Places and mines ender chests to gather obsidian stacks.' },
  { name: 'EndermanLook', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Angles head pitch slightly away to avoid aggroing endermen.' },
  { name: 'Flamethrower', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Ignites nearby mobs with flint and steel.' },
  { name: 'HighwayBuilder', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:HighwayPaver'], summary: 'Clears and paves Nether highway corridors automatically.' },
  { name: 'InfinityMiner', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Alternates mining and repair loops smoothly.' },
  { name: 'LiquidFiller', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:Liquids'], summary: 'Fills exposed water and lava source blocks cleanly.' },
  { name: 'NoGhostBlocks', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Requests block-state resync when fast mining causes desyncs.' },
  { name: 'PacketMine', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:PacketMine'], summary: 'Tracks background block break progress without holding swing.' },
  { name: 'StashFinder', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:StashLogger', 'ThunderHack:StashFinder'], summary: 'Logs container-dense chunks to CSV with coordinates and counts.' },
  { name: 'SpawnProofer', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Places torches, carpets, or slabs on dark spawnable tiles.' },
  { name: 'Timer', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'World-tick preview slider for local singleplayer tests.' },
  { name: 'VeinMiner', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:VeinMiner'], summary: 'Chains mining across connected matching ore blocks.' },
  { name: 'Tunneller', source: 'Wurst', status: 'Unique', merged: ['Anubis:TunnelBot'], summary: 'Automated directional tunnel digging with wall patching and torches.' },
  { name: 'TreeBot', source: 'Wurst', status: 'Unique', merged: [], summary: 'Locates nearby tree trunks and clears logs/leaves sequentially.' },
  { name: 'AutoFarm', source: 'Wurst', status: 'Planned', merged: ['Anubis:CropBot'], summary: 'Harvests mature crops in reach and replants matching seeds.', diff: 'Low' },
  { name: 'Excavator', source: 'Wurst', status: 'Unique', merged: [], ltw: 'Adjust', summary: 'Region selection tool that clears layered cuboid volumes top-down.', diff: 'High' },
  { name: 'ObsidianHelper', source: 'Anubis', status: 'Unique', merged: [], summary: 'Displays quick obsidian count and highlights placement anchors.', diff: 'Low' },
  { name: 'AutoTorch', source: 'Wurst', status: 'Unique', merged: [], summary: 'Drops torches automatically when mining reaches low light level.', diff: 'Low' },
  { name: 'AutoBonemeal', source: 'Wurst', status: 'Unique', merged: [], summary: 'Applies bonemeal to nearby saplings and crops automatically.', diff: 'Low' },
  { name: 'AutoMine', source: 'Wurst', status: 'Unique', merged: [], summary: 'Holds mining input cleanly while moving forward down corridors.', diff: 'Low' },
  { name: 'NetherPortalHelper', source: 'Anubis', status: 'Unique', merged: [], summary: 'Computes matching Overworld/Nether portal coordinates cleanly.', diff: 'Low' },
  { name: 'AutoPave', source: 'Anubis', status: 'Unique', merged: [], summary: 'Lays flat 1xN obsidian/netherrack paths beneath walking direction.', diff: 'Low' },
  { name: 'WaterRemover', source: 'Wurst', status: 'Unique', merged: [], summary: 'Places sand/sponge helpers to drain enclosed build areas.', diff: 'Medium' },
  { name: 'LadderBuilder', source: 'Wurst', status: 'Unique', merged: [], summary: 'Places ladders cleanly while ascending vertical mine shafts.', diff: 'Low' },
  { name: 'GrassReplacer', source: 'Wurst', status: 'Unique', merged: [], summary: 'Swaps dirt/stone surfaces in radius for base landscaping.', diff: 'Medium' },
  { name: 'ScaffoldBridge', source: 'Anubis', status: 'Unique', merged: [], summary: 'Builds clean straight bridges with optional rail borders.', diff: 'Low' },
  { name: 'AutoPlant', source: 'Wurst', status: 'Unique', merged: [], summary: 'Plants saplings spaced on clean grids for timber farms.', diff: 'Low' },
  { name: 'ChunkBorderSnap', source: 'Anubis', status: 'Unique', merged: [], summary: 'Displays exact 16x16 chunk lines while outlining base walls.', diff: 'Low' },
  { name: 'BedrockFlatten', source: 'Anubis', status: 'Unique', merged: [], summary: 'Visual map marking safe flat roof coordinates in the Nether.', diff: 'Low' },
  { name: 'ChestOrganizer', source: 'Wurst', status: 'Unique', merged: [], summary: 'Moves matching item types into labeled stash chests automatically.', diff: 'Medium' },
];

// 38 Misc modules
const MISC_SEEDS: RawSeed[] = [
  { name: 'AntiAFK', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:AntiAFK', 'ThunderHack:AntiAFK'], summary: 'Performs gentle periodic rotation/jump to prevent idle kicks.' },
  { name: 'ProximityLog', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:PanicLog'], summary: 'Disconnects immediately on low HP, low totems, or proximity trigger.' },
  { name: 'BetterChat', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:ChatTweaks'], summary: 'Timestamps, longer history, and compact monochrome chat lines.' },
  { name: 'BetterTab', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:ExtraTab'], summary: 'Shows exact numeric ping, gamemode, and expanded tab grid.' },
  { name: 'BookBot', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Writes structured template text into writable books.' },
  { name: 'DiscordPresence', source: 'Meteor Base', status: 'Ported', merged: ['ThunderHack:RPC'], summary: 'Optional desktop status display showing [ L ] Lawliet.' },
  { name: 'InventoryTweaks', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:InvTweaks'], summary: 'One-click sorting, slot dumping, and stack moving shortcuts.' },
  { name: 'MessageAura', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Optional greeting whisper when configured friends enter range.' },
  { name: 'NameProtect', source: 'Meteor Base', status: 'Ported', merged: ['Wurst:NameProtect', 'ThunderHack:NameProtect'], summary: 'Replaces your username locally with an alias for screenshots.' },
  { name: 'Notebot', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Loads and plays local .nbs songs on nearby note blocks.' },
  { name: 'Notifier', source: 'Meteor Base', status: 'Ported', merged: ['Anubis:ChatAlerts', 'ThunderHack:Notifications'], summary: 'Quiet monochrome notifications for totem pops, enters, and stashes.' },
  { name: 'PacketCanceller', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Developer inspection filter for local debugging sessions.' },
  { name: 'PacketLogger', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Writes debug packet summary lines locally to console.' },
  { name: 'ServerSpoof', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Modifies optional local brand string during testing.' },
  { name: 'SoundBlocker', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Mutes noisy portals, pistons, explosions, or ambient sounds.' },
  { name: 'Spam', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Repeating chat message utility kept disabled by default.' },
  { name: 'Swarm', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Optional local LAN multi-instance command sync helper.' },
  { name: 'TemplateTool', source: 'Wurst', status: 'Unique', merged: [], summary: 'Exports and replays compact JSON block templates for utility builds.', diff: 'Medium' },
  { name: 'BaseHunterAlerts', source: 'Anubis', status: 'Unique', merged: ['ThunderHack:BaseNotify'], summary: 'Alerts when player-placed beds, banners, or signs enter chunk range.', diff: 'Low' },
  { name: 'ChatEncrypt', source: 'Anubis', status: 'Unique', merged: [], summary: 'Optional local shared-key encoding for private party chat notes.', diff: 'Medium' },
  { name: 'CoordCopy', source: 'ThunderHack', status: 'Unique', merged: ['Wurst:CopyCoords'], summary: 'One-tap button copying Overworld/Nether coords for Termux notes.', diff: 'Low' },
  { name: 'AutoScreenshot', source: 'Anubis', status: 'Unique', merged: [], summary: 'Saves timestamped screenshots automatically on stash discovery.', diff: 'Low' },
  { name: 'FriendSync', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Imports/exports friend lists cleanly as JSON across devices.', diff: 'Low' },
  { name: 'ConfigBackup', source: 'Anubis', status: 'Unique', merged: [], summary: 'Writes quick snapshots of Lawliet HUD/module configs before edits.', diff: 'Low' },
  { name: 'KeybindProfile', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Switches instantly between Touch/FCL and Desktop keybind maps.', diff: 'Low' },
  { name: 'DeathCoords', source: 'Wurst', status: 'Unique', merged: ['Anubis:DeathPoint'], summary: 'Logs last death coordinates and optionally adds a waypoint.', diff: 'Low' },
  { name: 'AutoTrashFilter', source: 'Wurst', status: 'Unique', merged: [], summary: 'Shared item-filter profile reused by Cleaner and Nuker.', diff: 'Low' },
  { name: 'TPSLogger', source: 'Anubis', status: 'Unique', merged: [], summary: 'Logs server TPS dips over time to a lightweight local CSV.', diff: 'Low' },
  { name: 'AutoTradeHelper', source: 'Wurst', status: 'Unique', merged: [], summary: 'Repeats selected villager trade cycles safely without misclicks.', diff: 'Low' },
  { name: 'SessionStats', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Tracks playtime, blocks mined, distance flown, and pop counts.', diff: 'Low' },
  { name: 'WaypointShare', source: 'Anubis', status: 'Unique', merged: [], summary: 'Copies formatted coordinate strings compatible with Meteor waypoints.', diff: 'Low' },
  { name: 'NoTelemetry', source: 'Wurst', status: 'Unique', merged: [], summary: 'Disables optional Minecraft client telemetry hooks cleanly.', diff: 'Low' },
  { name: 'MemoryGuard', source: 'Anubis', status: 'Unique', merged: [], summary: 'Suggests clearing cached chunk markers when Android RAM runs low.', diff: 'Low' },
  { name: 'FclTouchBar', source: 'Anubis', status: 'Unique', merged: [], summary: 'Adds compact touch-friendly quick toggle strip for PojavLauncher/FCL.', diff: 'Medium' },
  { name: 'QuickPreset', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Switches between Highway, Base Build, and PvP monochrome presets.', diff: 'Low' },
  { name: 'CommandAlias', source: 'ThunderHack', status: 'Unique', merged: [], summary: 'Maps short custom chat aliases to Meteor commands.', diff: 'Low' },
  { name: 'AutoMuteSpam', source: 'Wurst', status: 'Unique', merged: [], summary: 'Filters repeated bot messages locally in client chat.', diff: 'Low' },
  { name: 'LawlietStartup', source: 'Meteor Base', status: 'Ported', merged: [], summary: 'Applies Death Note [ L ] title, icon.png, and LTW Safe defaults at boot.' },
];

export const FULL_260_CATALOG: PortModule[] = [
  ...buildCategory('Combat', COMBAT_SEEDS),
  ...buildCategory('Movement', MOVEMENT_SEEDS),
  ...buildCategory('Render', RENDER_SEEDS),
  ...buildCategory('Player', PLAYER_SEEDS),
  ...buildCategory('World', WORLD_SEEDS),
  ...buildCategory('Misc', MISC_SEEDS),
];

export interface CatalogMetrics {
  mergedTotal: number;
  foldedDuplicates: number;
  rawTotal: number;
  ported: number;
  remaining: number;
  ltwRiskCount: number;
  ltwAdjustCount: number;
  shaderCount: number;
  byCategory: Record<ModuleCategory, number>;
  byBatch: Record<BatchWave, number>;
}

export function computeCatalogMetrics(modules: PortModule[]): CatalogMetrics {
  const byCategory: Record<ModuleCategory, number> = {
    Combat: 0,
    Movement: 0,
    Render: 0,
    Player: 0,
    World: 0,
    Misc: 0,
  };
  const byBatch: Record<BatchWave, number> = {
    0: 0,
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let foldedDuplicates = 0;
  let ported = 0;
  let remaining = 0;
  let ltwRiskCount = 0;
  let ltwAdjustCount = 0;
  let shaderCount = 0;

  for (const m of modules) {
    byCategory[m.category] += 1;
    byBatch[m.batchWave] += 1;
    foldedDuplicates += m.mergedDuplicates.length;
    if (m.status === 'Ported') ported += 1;
    if (m.status === 'Unique' || m.status === 'Planned') remaining += 1;
    if (m.ltwCompatibility === 'Caution') ltwRiskCount += 1;
    if (m.ltwCompatibility === 'Adjust') ltwAdjustCount += 1;
    if (m.isShaderOptional) shaderCount += 1;
  }

  return {
    mergedTotal: modules.length,
    foldedDuplicates,
    rawTotal: modules.length + foldedDuplicates,
    ported,
    remaining,
    ltwRiskCount,
    ltwAdjustCount,
    shaderCount,
    byCategory,
    byBatch,
  };
}
