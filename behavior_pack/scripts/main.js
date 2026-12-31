import { system, world } from "@minecraft/server";

const ORE_ID = "solaris:solar_ore";
const CHECK_INTERVAL = 100;
const MAX_ORES_PER_CHUNK = 3;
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

function chunkKey(cx, cz) {
  return `solaris:retro_surface:${cx}:${cz}`;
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

      // Aproximadamente 3 tentativas por chunk, sem substituir o terreno.
      if (hashColumn(x, z) % 86 !== 0 || placed >= MAX_ORES_PER_CHUNK) {
        yield;
        continue;
      }

      try {
        const surface = dimension.getTopmostBlock({ x, z });
        if (!surface || !NATURAL_SURFACE_BLOCKS.has(surface.typeId)) {
          yield;
          continue;
        }

        const targetY = surface.location.y + 1;
        const target = dimension.getBlock({ x, y: targetY, z });

        // O minério é colocado no ar logo acima do solo: nenhum bloco do mapa é removido.
        if (target && target.isAir) {
          target.setType(ORE_ID);
          placed++;
        }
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

function queueChunk(dimension, cx, cz) {
  const key = chunkKey(cx, cz);
  if (processedThisSession.has(key) || runningChunks.has(key)) return;

  try {
    if (world.getDynamicProperty(key) === true) {
      processedThisSession.add(key);
      return;
    }

    const center = { x: cx * 16 + 8, y: 80, z: cz * 16 + 8 };
    if (!dimension.isChunkLoaded(center)) return;

    runningChunks.add(key);
    system.runJob(scanChunk(dimension, cx, cz, key));
  } catch {
    runningChunks.delete(key);
  }
}

// Examina o chunk do jogador e chunks vizinhos que já estejam carregados.
// Cada chunk é processado apenas uma vez por mundo.
system.runInterval(() => {
  const dimension = world.getDimension("overworld");

  for (const player of world.getPlayers()) {
    if (player.dimension.id !== "minecraft:overworld") continue;

    const cx = Math.floor(player.location.x / 16);
    const cz = Math.floor(player.location.z / 16);

    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        queueChunk(dimension, cx + dx, cz + dz);
      }
    }
  }
}, CHECK_INTERVAL);
