import { system, world } from "@minecraft/server";

const ORE_ID = "solaris:solar_ore";
const CHECK_INTERVAL = 100;
const MAX_ORES_PER_CHUNK = 2;
const MIN_SKY_LIGHT = 15;
const processedThisSession = new Set();
const runningChunks = new Set();

const NATURAL_SURFACE_BLOCKS = new Set([
  "minecraft:grass_block",
  "minecraft:dirt",
  "minecraft:coarse_dirt",
  "minecraft:podzol",
  "minecraft:mycelium",
  "minecraft:stone",
  "minecraft:granite",
  "minecraft:diorite",
  "minecraft:andesite",
  "minecraft:deepslate",
  "minecraft:tuff",
  "minecraft:calcite",
  "minecraft:sand",
  "minecraft:red_sand",
  "minecraft:gravel",
  "minecraft:snow",
  "minecraft:snow_layer"
]);

// v2 faz uma nova verificação das chunks já processadas pelas versões anteriores.
function chunkKey(cx, cz) {
  return `solaris:retro_surface_v2:${cx}:${cz}`;
}

function hashColumn(x, z) {
  let value = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return (value ^ (value >>> 16)) >>> 0;
}

function* scanChunk(dimension, cx, cz, key) {
  let placed = 0;

  for (let localX = 0; localX < 16; localX++) {
    for (let localZ = 0; localZ < 16; localZ++) {
      const x = cx * 16 + localX;
      const z = cz * 16 + localZ;

      if (hashColumn(x, z) % 86 !== 0 || placed >= MAX_ORES_PER_CHUNK) {
        yield;
        continue;
      }

      try {
        // Busca o bloco mais alto da coluna, começando no topo do mundo.
        const surface = dimension.getTopmostBlock({ x, z });
        if (!surface || !NATURAL_SURFACE_BLOCKS.has(surface.typeId)) {
          yield;
          continue;
        }

        const targetY = surface.location.y + 1;
        const target = dimension.getBlock({ x, y: targetY, z });

        // Só aceita céu totalmente aberto; impede geração em cavernas e camadas subterrâneas.
        if (!target || !target.isAir) {
          yield;
          continue;
        }

        if (dimension.getSkyLightLevel({ x, y: targetY, z }) < MIN_SKY_LIGHT) {
          yield;
          continue;
        }

        target.setType(ORE_ID);
        placed++;
      } catch {
        // Uma coluna indisponível não interrompe a varredura do restante do chunk.
      }

      yield;
    }
  }

  world.setDynamicProperty(key, true);
  processedThisSession.add(key);
  runningChunks.delete(key);
}

function queueChunk(dimension, cx, cz, referenceY) {
  const key = chunkKey(cx, cz);
  if (processedThisSession.has(key) || runningChunks.has(key)) return;

  try {
    if (world.getDynamicProperty(key) === true) {
      processedThisSession.add(key);
      return;
    }

    const center = { x: cx * 16 + 8, y: referenceY, z: cz * 16 + 8 };
    if (!dimension.isChunkLoaded(center)) return;

    runningChunks.add(key);
    system.runJob(scanChunk(dimension, cx, cz, key));
  } catch {
    runningChunks.delete(key);
  }
}

system.runInterval(() => {
  const dimension = world.getDimension("overworld");

  for (const player of world.getPlayers()) {
    if (player.dimension.id !== "minecraft:overworld") continue;

    const cx = Math.floor(player.location.x / 16);
    const cz = Math.floor(player.location.z / 16);

    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        queueChunk(dimension, cx + dx, cz + dz, Math.floor(player.location.y));
      }
    }
  }
}, CHECK_INTERVAL);
