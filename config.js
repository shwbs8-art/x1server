/**
 * Configuration utilities
 */

export const config = {
  // Discord settings
  discord: {
    token: process.env.DISCORD_TOKEN || '',
    channelId: process.env.DISCORD_CHANNEL_ID || '',
    guildId: process.env.DISCORD_GUILD_ID || '',
    mcChannelId: process.env.DISCORD_MC_CHANNEL_ID || process.env.DISCORD_CHANNEL_ID || '',
  },

  // Minecraft settings
  minecraft: {
    host: process.env.MC_HOST || 'localhost',
    port: parseInt(process.env.MC_PORT) || 25565,
    username: process.env.MC_USERNAME || 'DiscordBot',
    password: process.env.MC_PASSWORD || null,
    version: process.env.MC_VERSION || '1.20.4',
    displayName: process.env.MC_DISPLAY_NAME || '[Bot]',
  },

  // Anti-AFK settings
  antiAFK: {
    enabled: process.env.ENABLE_AFK !== 'false',
    walkInterval: parseInt(process.env.AFK_WALK_INTERVAL) || 3000,
    jumpInterval: parseInt(process.env.AFK_JUMP_INTERVAL) || 5000,
    rotateInterval: parseInt(process.env.AFK_ROTATE_INTERVAL) || 2000,
  },

  // Reconnect settings
  reconnect: {
    maxAttempts: parseInt(process.env.MAX_RECONNECT_ATTEMPTS) || 10,
    baseDelay: parseInt(process.env.RECONNECT_BASE_DELAY) || 1000,
    maxDelay: parseInt(process.env.MAX_RECONNECT_DELAY) || 30000,
  },

  // Colors for embeds
  colors: {
    primary: 0x6366F1,    // #6366F1 - Indigo
    success: 0x10B981,    // #10B981 - Emerald
    warning: 0xF59E0B,    // #F59E0B - Amber
    error: 0xEF4444,      // #EF4444 - Red
    info: 0x3B82F6,       // #3B82F6 - Blue
  },

  // Emoji constants
  emojis: {
    online: '🟢',
    offline: '🔴',
    warning: '⚠️',
    info: 'ℹ️',
    player: '👤',
    players: '👥',
    chat: '💬',
    robot: '🤖',
    signIn: '🔵',
    signOut: '🟠',
    welcome: '🎮',
  },
};

/**
 * Validate required configuration
 */
export function validateConfig() {
  const required = [
    { key: 'DISCORD_TOKEN', value: config.discord.token },
    { key: 'DISCORD_CHANNEL_ID', value: config.discord.channelId },
    { key: 'DISCORD_GUILD_ID', value: config.discord.guildId },
    { key: 'MC_HOST', value: config.minecraft.host },
    { key: 'MC_USERNAME', value: config.minecraft.username },
  ];

  const missing = required.filter(r => !r.value);

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(r => console.error(`   - ${r.key}`));
    return false;
  }

  console.log('✅ All required environment variables are set');
  return true;
}

export default config;
