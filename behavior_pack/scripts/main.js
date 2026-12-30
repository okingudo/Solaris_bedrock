import { world, system, ItemStack } from "@minecraft/server";

const COIN_ID = "solaris:coin";
const ADMIN_TAG = "solaris_admin";
const PREFIX = "§6[SOLARIS]§r";

function inventoryOf(player) {
  return player.getComponent("minecraft:inventory")?.container;
}

function countCoins(player) {
  const inv = inventoryOf(player);
  if (!inv) return 0;
  let total = 0;
  for (let i = 0; i < inv.size; i++) {
    const item = inv.getItem(i);
    if (item?.typeId === COIN_ID) total += item.amount;
  }
  return total;
}

function removeCoins(player, amount) {
  const inv = inventoryOf(player);
  if (!inv || countCoins(player) < amount) return false;
  let left = amount;
  for (let i = 0; i < inv.size && left > 0; i++) {
    const item = inv.getItem(i);
    if (item?.typeId !== COIN_ID) continue;
    const take = Math.min(item.amount, left);
    if (take === item.amount) inv.setItem(i, undefined);
    else {
      item.amount -= take;
      inv.setItem(i, item);
    }
    left -= take;
  }
  return left === 0;
}

function giveCoins(player, amount) {
  const inv = inventoryOf(player);
  if (!inv) return 0;
  let left = amount;
  while (left > 0) {
    const batch = Math.min(64, left);
    const overflow = inv.addItem(new ItemStack(COIN_ID, batch));
    const accepted = overflow ? batch - overflow.amount : batch;
    left -= accepted;
    if (overflow) break;
  }
  return amount - left;
}

function findPlayer(name) {
  const wanted = name.toLowerCase();
  return world.getPlayers().find(p => p.name.toLowerCase() === wanted);
}

function help(player) {
  player.sendMessage(`${PREFIX} Comandos:
§e!solaris saldo§r — conta suas moedas
§e!solaris pagar <jogador> <quantia>§r — transfere Solaris
§e!solaris ajuda§r — mostra esta ajuda
§7Administradores: !solaris dar <jogador> <quantia> e !solaris tirar <jogador> <quantia>`);
}

function runCommand(player, message) {
  const args = message.trim().split(/\s+/);
  if (args[0]?.toLowerCase() !== "!solaris") return;
  const action = (args[1] || "ajuda").toLowerCase();

  if (action === "ajuda") return help(player);
  if (action === "saldo") {
    player.sendMessage(`${PREFIX} Você possui §e${countCoins(player)} Solaris§r no inventário.`);
    return;
  }

  if (action === "pagar" || action === "dar" || action === "tirar") {
    const isAdminAction = action === "dar" || action === "tirar";
    if (isAdminAction && !player.hasTag(ADMIN_TAG)) {
      player.sendMessage(`${PREFIX} §cVocê não tem permissão para isso.`);
      return;
    }
    const targetName = args[2];
    const amount = Number(args[3]);
    if (!targetName || !Number.isSafeInteger(amount) || amount < 1 || amount > 1000000) {
      player.sendMessage(`${PREFIX} §cUse: !solaris ${action} <jogador> <quantia>`);
      return;
    }
    const target = findPlayer(targetName);
    if (!target) {
      player.sendMessage(`${PREFIX} §cJogador não encontrado ou offline.`);
      return;
    }
    if (target.id === player.id && action === "pagar") {
      player.sendMessage(`${PREFIX} §cVocê não pode pagar a si mesmo.`);
      return;
    }

    if (action === "tirar") {
      if (!removeCoins(target, amount)) {
        player.sendMessage(`${PREFIX} §c${target.name} não possui Solaris suficientes.`);
        return;
      }
      player.sendMessage(`${PREFIX} Removidos §e${amount} Solaris§r de ${target.name}.`);
      target.sendMessage(`${PREFIX} §cForam removidos ${amount} Solaris do seu inventário por um administrador.`);
      return;
    }

    const payer = action === "pagar" ? player : null;
    if (payer && !removeCoins(payer, amount)) {
      player.sendMessage(`${PREFIX} §cVocê não possui Solaris suficientes.`);
      return;
    }

    const delivered = giveCoins(target, amount);
    if (delivered < amount) {
      if (delivered > 0) removeCoins(target, delivered);
      if (payer) giveCoins(payer, amount);
      player.sendMessage(`${PREFIX} §cInventário de ${target.name} sem espaço. Transferência cancelada.`);
      return;
    }

    if (action === "pagar") {
      player.sendMessage(`${PREFIX} Você transferiu §e${amount} Solaris§r para ${target.name}.`);
      target.sendMessage(`${PREFIX} Você recebeu §e${amount} Solaris§r de ${player.name}.`);
    } else {
      player.sendMessage(`${PREFIX} Emitidos §e${amount} Solaris§r para ${target.name}.`);
      target.sendMessage(`${PREFIX} Você recebeu §e${amount} Solaris§r de um administrador.`);
    }
    return;
  }

  help(player);
}

world.beforeEvents.chatSend.subscribe((event) => {
  if (!event.message.trim().toLowerCase().startsWith("!solaris")) return;
  event.cancel = true;
  const player = event.sender;
  const message = event.message;
  system.run(() => {
    try { runCommand(player, message); }
    catch (error) {
      player.sendMessage(`${PREFIX} §cErro ao executar comando. Confira se o addon está atualizado.`);
      console.warn(`Solaris error: ${error}`);
    }
  });
});

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn) player.sendMessage(`${PREFIX} Economia carregada! Use §e!solaris ajuda§r.`);
});
