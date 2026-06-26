/**
 * Minecraft Bot Module
 * Handles Minecraft connection, chat events, and player management
 */

import mineflayer from 'mineflayer';
import { config } from './utils/config.js';

class MinecraftBot {
  constructor() {
    this.bot = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.startTime = null;
    this.players = [];
    this.chatCallback = null;
    this.joinCallback = null;
    this.leaveCallback = null;
    this.reconnectCallback = null;
    this.antiAFK = null;
  }

  /**
   * Create and connect the Minecraft bot
   */
  async connect() {
    console.log(`🎮 Connecting to Minecraft server ${config.minecraft.host}:${config.minecraft.port}...`);

    try {
      this.bot = mineflayer.createBot({
        host: config.minecraft.host,
        port: config.minecraft.port,
        username: config.minecraft.username,
        password: config.minecraft.password || undefined,
        version: config.minecraft.version,
        hideErrors: false,
      });

      this.setupEventHandlers();
      this.setupAntiAFK();

      return this;
    } catch (error) {
      console.error('Failed to create Minecraft bot:', error);
      throw error;
    }
  }

  /**
   * Setup Minecraft bot event handlers
   */
  setupEventHandlers() {
    // Successful login
    this.bot.once('login', () => {
      console.log(`✅ Logged in to Minecraft as ${this.bot.username}`);
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.startTime = Date.now();
    });

    // Chat messages
    this.bot.on('chat', (username, message) => {
      // Ignore bot's own messages
      if (username === this.bot.username) return;

      if (this.chatCallback) {
        this.chatCallback(username, message);
      }
    });

    // Whispers
    this.bot.on('whisper', (username, message) => {
      if (username === this.bot.username) return;

      if (this.chatCallback) {
        this.chatCallback(username, `[Whisper] ${message}`);
      }
    });

    // Player join
    this.bot.on('playerJoined', (player) => {
      console.log(`👤 ${player.username} joined`);
      this.updatePlayerList();
      if (this.joinCallback) {
        this.joinCallback(player.username);
      }
    });

    // Player leave
    this.bot.on('playerLeft', (player) => {
      console.log(`👋 ${player.username} left`);
      this.updatePlayerList();
      if (this.leaveCallback) {
        this.leaveCallback(player.username);
      }
    });

    // Health changes
    this.bot.on('health', () => {
      if (this.bot.health < 1) {
        // Bot might be dead, respawn
        this.bot.emit('death');
      }
    });

    // Death
    this.bot.on('death', () => {
      console.log('💀 Bot died, respawning...');
      try {
        this.bot.chat('/spawn');
      } catch (e) {
        // Command might not be available
      }
    });

    // Kicked
    this.bot.on('kicked', (reason) => {
      console.log(`⚠️ Bot was kicked: ${reason}`);
      this.isConnected = false;
      this.handleDisconnect();
    });

    // Error
    this.bot.on('error', (error) => {
      console.error('Minecraft bot error:', error.message);
      if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
        this.isConnected = false;
        this.handleDisconnect();
      }
    });

    // End/Disconnect
    this.bot.on('end', (reason) => {
      console.log(`🔴 Disconnected from Minecraft: ${reason}`);
      this.isConnected = false;
      this.handleDisconnect();
    });

    // Spawn
    this.bot.once('spawn', () => {
      console.log('✅ Bot spawned in the world');
      this.isConnected = true;
      this.reconnectAttempts = 0;
    });
  }

  /**
   * Setup Anti-AFK system
   */
  setupAntiAFK() {
    if (!config.antiAFK.enabled) {
      console.log('ℹ️ Anti-AFK is disabled');
      return;
    }

    // Dynamic import to avoid circular dependency
    import('./antiAFK.js').then(({ default: AntiAFK }) => {
      this.antiAFK = new AntiAFK(this.bot);
      this.antiAFK.start();
    }).catch(err => {
      console.error('Failed to load Anti-AFK module:', err);
    });
  }

  /**
   * Update internal player list
   */
  updatePlayerList() {
    try {
      const playerMap = this.bot.players;
      this.players = Object.keys(playerMap);
    } catch (error) {
      this.players = [];
    }
  }

  /**
   * Handle disconnection - attempt reconnect
   */
  handleDisconnect() {
    if (this.reconnectCallback) {
      this.reconnectCallback();
    }

    const { maxAttempts, baseDelay, maxDelay } = config.reconnect;

    if (this.reconnectAttempts >= maxAttempts) {
      console.error(`❌ Max reconnect attempts (${maxAttempts}) reached. Giving up.`);
      return;
    }

    // Calculate delay with exponential backoff
    const delay = Math.min(
      baseDelay * Math.pow(2, this.reconnectAttempts),
      maxDelay
    );

    this.reconnectAttempts++;
    console.log(`🔄 Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${maxAttempts})...`);

    setTimeout(() => {
      this.reconnect();
    }, delay);
  }

  /**
   * Attempt to reconnect
   */
  async reconnect() {
    try {
      // Destroy old bot instance
      if (this.bot) {
        this.bot.quit();
      }

      // Create new bot
      this.bot = mineflayer.createBot({
        host: config.minecraft.host,
        port: config.minecraft.port,
        username: config.minecraft.username,
        password: config.minecraft.password || undefined,
        version: config.minecraft.version,
        hideErrors: false,
      });

      this.setupEventHandlers();
      this.setupAntiAFK();
    } catch (error) {
      console.error('Reconnect failed:', error);
      this.handleDisconnect();
    }
  }

  /**
   * Send chat message
   */
  sendChat(message) {
    if (!this.isConnected || !this.bot) {
      throw new Error('Bot is not connected');
    }

    // Check if message is too long
    if (message.length > 256) {
      message = message.substring(0, 253) + '...';
    }

    this.bot.chat(message);
    console.log(`💬 Sent to MC: ${message}`);
  }

  /**
   * Set chat message callback
   */
  onChat(callback) {
    this.chatCallback = callback;
  }

  /**
   * Set player join callback
   */
  onPlayerJoin(callback) {
    this.joinCallback = callback;
  }

  /**
   * Set player leave callback
   */
  onPlayerLeave(callback) {
    this.leaveCallback = callback;
  }

  /**
   * Set reconnect callback
   */
  onReconnect(callback) {
    this.reconnectCallback = callback;
  }

  /**
   * Get bot status
   */
  getStatus() {
    return {
      connected: this.isConnected,
      username: this.bot?.username || config.minecraft.username,
      playerCount: this.players.length,
      players: this.players,
      maxPlayers: 20,
      uptime: this.getUptime(),
      health: this.bot?.health || 0,
      position: this.bot?.entity?.position
        ? {
          x: Math.floor(this.bot.entity.position.x),
          y: Math.floor(this.bot.entity.position.y),
          z: Math.floor(this.bot.entity.position.z),
        }
        : null,
    };
  }

  /**
   * Get uptime string
   */
  getUptime() {
    if (!this.startTime) return '0m';

    const diff = Date.now() - this.startTime;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m`;
    return `${seconds}s`;
  }

  /**
   * Disconnect the bot
   */
  disconnect() {
    if (this.antiAFK) {
      this.antiAFK.stop();
    }
    if (this.bot) {
      this.bot.quit('Bot shutdown');
    }
    this.isConnected = false;
  }

  /**
   * Check if bot is connected
   */
  isOnline() {
    return this.isConnected && this.bot?.entity != null;
  }
}

export default MinecraftBot;
