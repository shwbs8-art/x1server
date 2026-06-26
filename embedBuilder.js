/**
 * Embed Builder - Utility for creating Discord embeds
 */

import { config } from './config.js';

/**
 * Create a status embed showing server connection info
 */
export function createStatusEmbed(bot, stats = {}) {
  const { connected = false, playerCount = 0, maxPlayers = 20, uptime = '0m' } = stats;

  return {
    title: `${config.emojis.robot} Minecraft Server Status`,
    color: connected ? config.colors.success : config.colors.error,
    thumbnail: {
      url: 'https://mc-api.net/image/v3/server/icon/' + config.minecraft.host,
    },
    fields: [
      {
        name: `${config.emojis.online} Connection`,
        value: connected ? '🟢 Online' : '🔴 Offline',
        inline: true,
      },
      {
        name: `${config.emojis.players} Players`,
        value: `${playerCount}/${maxPlayers}`,
        inline: true,
      },
      {
        name: `${config.emojis.info} Uptime`,
        value: uptime,
        inline: true,
      },
      {
        name: `${config.emojis.robot} Bot Status`,
        value: bot ? '🟢 Connected' : '🔴 Disconnected',
        inline: true,
      },
      {
        name: `${config.emojis.chat} Bridge`,
        value: bot ? '🟢 Active' : '🔴 Inactive',
        inline: true,
      },
    ],
    footer: {
      text: 'Last updated',
      icon_url: 'https://cdn.discordapp.com/emojis/104489369560 notes.png',
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * Create a player join embed
 */
export function createPlayerJoinEmbed(playerName) {
  return {
    title: `${config.emojis.signIn} Player Joined`,
    color: config.colors.success,
    description: `**${playerName}** joined the server!`,
    thumbnail: {
      url: `https://mc-heads.net/avatar/${playerName}/100`,
    },
    footer: {
      text: 'Player Activity',
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * Create a player leave embed
 */
export function createPlayerLeaveEmbed(playerName) {
  return {
    title: `${config.emojis.signOut} Player Left`,
    color: config.colors.error,
    description: `**${playerName}** left the server.`,
    thumbnail: {
      url: `https://mc-heads.net/avatar/${playerName}/100`,
    },
    footer: {
      text: 'Player Activity',
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * Create a server status embed
 */
export function createServerStatusEmbed(status, message = '') {
  const statusConfig = {
    connected: { color: config.colors.success, emoji: config.emojis.online, text: 'Connected to Minecraft' },
    disconnected: { color: config.colors.error, emoji: config.emojis.offline, text: 'Disconnected from Minecraft' },
    reconnecting: { color: config.colors.warning, emoji: config.emojis.warning, text: 'Reconnecting...' },
    starting: { color: config.colors.info, emoji: config.emojis.info, text: 'Starting up...' },
  };

  const s = statusConfig[status] || statusConfig.disconnected;

  return {
    title: `${s.emoji} Server Status`,
    color: s.color,
    description: s.text + (message ? `\n\`\`\`${message}\`\`\`` : ''),
    timestamp: new Date().toISOString(),
  };
}

/**
 * Create a welcome message embed
 */
export function createWelcomeEmbed() {
  const welcomeMessages = [
    {
      title: `${config.emojis.welcome} Welcome to the Server!`,
      description: '🎮 This channel is connected to our Minecraft server.\nAll chat messages will be synced here!',
    },
    {
      title: `${config.emojis.chat} Chat Bridge Active`,
      description: 'Messages between Minecraft and Discord are now synced.\nUse `/status` to check server connection.',
    },
    {
      title: `${config.emojis.robot} Bot Online`,
      description: 'The Minecraft-Discord bridge is now active.\nCommands: `/status`, `/players`, `/say <message>`',
    },
  ];

  const msg = welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)];

  return {
    ...msg,
    color: config.colors.primary,
    footer: {
      text: 'Auto message • Powered by MiniMax Agent',
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * Create a chat message embed for bridge
 */
export function createChatEmbed(username, message, source = 'minecraft') {
  const isMC = source === 'minecraft';
  const prefix = isMC ? '⬢' : '📨';
  const sourceName = isMC ? 'Minecraft' : 'Discord';

  return {
    author: {
      name: username,
      icon_url: isMC ? `https://mc-heads.net/avatar/${username}/40` : undefined,
    },
    description: message,
    footer: {
      text: `${prefix} ${sourceName}`,
    },
    timestamp: new Date().toISOString(),
    color: isMC ? config.colors.primary : config.colors.info,
  };
}

/**
 * Create player list embed
 */
export function createPlayerListEmbed(players, maxPlayers = 20) {
  const playerList = players.length > 0
    ? players.map(p => `• **${p}**`).join('\n')
    : 'No players online';

  return {
    title: `${config.emojis.players} Online Players (${players.length}/${maxPlayers})`,
    color: config.colors.primary,
    description: playerList,
    footer: {
      text: 'Player List',
    },
    timestamp: new Date().toISOString(),
  };
}

export default {
  createStatusEmbed,
  createPlayerJoinEmbed,
  createPlayerLeaveEmbed,
  createServerStatusEmbed,
  createWelcomeEmbed,
  createChatEmbed,
  createPlayerListEmbed,
};
