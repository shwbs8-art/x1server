/**
 * Minecraft-Discord Bridge Bot
 * Main entry point
 */

import 'dotenv/config';
import cron from 'node-cron';

import { config, validateConfig } from './utils/config.js';
import { createStatusEmbed, createWelcomeEmbed, createServerStatusEmbed } from './utils/embedBuilder.js';
import DiscordBot from './discord.js';
import MinecraftBot from './minecraft.js';
import ChatBridge from './bridge.js';

class BotManager {
  constructor() {
    this.discord = null;
    this.minecraft = null;
    this.bridge = null;
    this.statusEmbedId = null;
  }

  /**
   * Initialize and start all bots
   */
  async start() {
    console.log('╔════════════════════════════════════════════╗');
    console.log('║   🎮 Minecraft-Discord Bridge Bot           ║');
    console.log('║   Version 1.0.0 • By MiniMax Agent          ║');
    console.log('╚════════════════════════════════════════════╝');

    // Validate configuration
    if (!validateConfig()) {
      process.exit(1);
    }

    try {
      // Start Minecraft bot first
      console.log('\n🎮 Starting Minecraft bot...');
      this.minecraft = new MinecraftBot();
      await this.minecraft.connect();

      // Start Discord bot
      console.log('\n🔵 Starting Discord bot...');
      this.discord = new DiscordBot();
      await this.discord.login();

      // Setup bridge
      console.log('\n🌉 Setting up chat bridge...');
      this.bridge = new ChatBridge(this.minecraft, this.discord);
      this.bridge.init();

      // Setup Discord command handlers
      this.setupCommandHandlers();

      // Setup Minecraft event handlers
      this.setupMinecraftHandlers();

      // Setup scheduled tasks
      this.setupScheduledTasks();

      // Send startup notification
      await this.sendStartupNotification();

      console.log('\n✅ All systems online!');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      // Handle shutdown
      this.setupShutdownHandlers();

    } catch (error) {
      console.error('❌ Failed to start bot:', error);
      process.exit(1);
    }
  }

  /**
   * Setup Discord slash command handlers
   */
  setupCommandHandlers() {
    this.discord.setupInteractionHandler({
      status: (interaction) => this.discord.handleStatusCommand(interaction),
      players: (interaction) => this.discord.handlePlayersCommand(interaction),
      say: (interaction) => this.discord.handleSayCommand(interaction),
    });
  }

  /**
   * Setup Minecraft event handlers
   */
  setupMinecraftHandlers() {
    // Player join notification
    this.minecraft.onPlayerJoin(async (playerName) => {
      const { createPlayerJoinEmbed } = await import('./utils/embedBuilder.js');
      const embed = createPlayerJoinEmbed(playerName);
      await this.discord.sendEmbed(embed);
    });

    // Player leave notification
    this.minecraft.onPlayerLeave(async (playerName) => {
      const { createPlayerLeaveEmbed } = await import('./utils/embedBuilder.js');
      const embed = createPlayerLeaveEmbed(playerName);
      await this.discord.sendEmbed(embed);
    });

    // Reconnect notification
    this.minecraft.onReconnect(async () => {
      const embed = createServerStatusEmbed('reconnecting');
      await this.discord.sendEmbed(embed);
    });
  }

  /**
   * Setup scheduled tasks
   */
  setupScheduledTasks() {
    // Update status embed every 5 minutes
    cron.schedule('*/5 * * * *', async () => {
      if (!this.discord.isConnected()) return;

      const status = this.minecraft.getStatus();
      const embed = createStatusEmbed(this.minecraft.isOnline(), status);
      await this.discord.updateStatusMessage(embed);

      console.log(`📊 Status updated: ${status.playerCount} players online`);
    });

    // Send welcome message every hour
    cron.schedule('0 * * * *', async () => {
      if (!this.discord.isConnected()) return;

      const embed = createWelcomeEmbed();
      await this.discord.sendEmbed(embed);
      console.log('📢 Hourly welcome message sent');
    });
  }

  /**
   * Send startup notification to Discord
   */
  async sendStartupNotification() {
    const embed = createServerStatusEmbed('connected', 'All systems initialized');
    await this.discord.sendEmbed(embed);
  }

  /**
   * Setup shutdown handlers
   */
  setupShutdownHandlers() {
    const shutdown = async (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);

      // Send shutdown notification
      if (this.discord?.isConnected()) {
        const embed = createServerStatusEmbed('disconnected', 'Bot shutting down');
        await this.discord.sendEmbed(embed);
      }

      // Disconnect bots
      if (this.minecraft) {
        this.minecraft.disconnect();
      }

      console.log('✅ Bot shutdown complete');
      process.exit(0);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    // Handle uncaught errors
    process.on('uncaughtException', (error) => {
      console.error('Uncaught Exception:', error);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });
  }
}

// Start the bot
const manager = new BotManager();
manager.start();
