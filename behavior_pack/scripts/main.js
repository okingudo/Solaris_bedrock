import { world, system } from "@minecraft/server";

const MIN_ORE_Y = 90;
const CHUNK_RADIUS = 1;
const CHECK_INTERVAL_TICKS = 200;

const ALLOWED_SURFACES = new Set([
  "minecraft:stone",
  "minecraft:snow"
]);

const SNOW_LAYER = "minecraft:snow_layer";

function chunkPropertyKey(chunkX, chunkZ) {
  return `solaris:solar_ore_v1_${chunkX}_${chunkZ}`;
}

function shuffledColumns(chunkX, chunkZ) {
  const columns = [];

  for (let localX = 0; localX < 16; localX++) {
    for (let localZ = 0; localZ < 16; localZ++) {
      columns.push({
        x: chunkX * 16 + localX,
        z: chunkZ * 16 + localZ
      });
    }
  }

  for (let i = columns.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [columns[i], columns[j]] = [columns[j], columns[i]];
  }

  return columns;
}

function findExposedSurface(dimension, x, z) {
  // Omit minHeight so the API searches from the dimension's actual top.
  // Passing 89 here caused the search to miss terrain above that starting point.
  const topBlock = dimension.getTopmostBlock({ x, z });

  if (!topBlock) {
    return undefined;
  }

  // If a snow layer covers stone or a snow block, replace the layer itself.
  if (topBlock.typeId === SNOW_LAYER) {
    const support = dimension.getBlock({
      x,
      y: topBlock.location.y - 1,
      z
    });

    if (!support || !ALLOWED_SURFACES.has(support.typeId)) {
      return undefined;
    }

    return { y: topBlock.location.y, surface: support, replaceSnowLayer: true };
  }

  // Without a snow layer, place the ore in the air directly above the surface.
  if (!ALLOWED_SURFACES.has(topBlock.typeId)) {
    return undefined;
  }

  return { y: topBlock.location.y + 1, surface: topBlock, replaceSnowLayer: false };
}

function processChunk(dimension, chunkX, chunkZ) {
  const propertyKey = chunkPropertyKey(chunkX, chunkZ);

  if (world.getDynamicProperty(propertyKey) === true) {
    return;
  }

  const chunkCenter = {
    x: chunkX * 16 + 8,
    y: MIN_ORE_Y,
    z: chunkZ * 16 + 8
  };

  if (!dimension.isChunkLoaded(chunkCenter)) {
    return;
  }

  // Each chunk receives a random amount: zero, one, or two ores.
  const roll = Math.random();
  const desiredOres = roll < 0.25 ? 0 : roll < 0.75 ? 1 : 2;

  if (desiredOres === 0) {
    world.setDynamicProperty(propertyKey, true);
    return;
  }

  let placedOres = 0;
  const columns = shuffledColumns(chunkX, chunkZ);

  for (const column of columns) {
    if (placedOres >= desiredOres) {
      break;
    }

    try {
      const found = findExposedSurface(
        dimension,
        column.x,
        column.z
      );

      if (!found) {
        continue;
      }

      const oreLocation = {
        x: column.x,
        y: found.y,
        z: column.z
      };

      // Y=90 is included; every higher altitude is valid too.
      if (oreLocation.y < MIN_ORE_Y) {
        continue;
      }

      const targetBlock = dimension.getBlock(oreLocation);

      // Replace a snow layer covering valid ground, otherwise use air above it.
      if (!targetBlock || (!targetBlock.isAir && !(found.replaceSnowLayer && targetBlock.typeId === SNOW_LAYER))) {
        continue;
      }

      targetBlock.setType("solaris:solar_ore");
      placedOres++;
    } catch {
      // Ignore unavailable columns and continue checking this chunk.
    }
  }

  // Mark only after the loaded chunk has been checked completely.
  world.setDynamicProperty(propertyKey, true);
}

function scanLoadedChunks() {
  for (const player of world.getAllPlayers()) {
    if (player.dimension.id !== "minecraft:overworld") {
      continue;
    }

    const chunkX = Math.floor(player.location.x / 16);
    const chunkZ = Math.floor(player.location.z / 16);

    for (let offsetX = -CHUNK_RADIUS; offsetX <= CHUNK_RADIUS; offsetX++) {
      for (let offsetZ = -CHUNK_RADIUS; offsetZ <= CHUNK_RADIUS; offsetZ++) {
        processChunk(
          player.dimension,
          chunkX + offsetX,
          chunkZ + offsetZ
        );
      }
    }
  }
}

world.afterEvents.worldLoad.subscribe(() => {
  system.runInterval(() => {
    try {
      scanLoadedChunks();
    } catch {
      // A temporary chunk-loading issue must not stop future scans.
    }
  }, CHECK_INTERVAL_TICKS);
});
