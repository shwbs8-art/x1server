/**
 * Discord Bot Module
 * Handles Discord interactions, commands, and embeds
 */

import { Client, GatewayIntentBits, SlashCommandBuilder, Routes, ChannelType } from 'discord.js';
import { config } from './utils/config.js';
import { createStatusEmbed, createPlayerListEmbed } from './utils/embedBuilder.js';

class DiscordBot {
  constructor() {
    this.client = null;
    this.statusMessage = null;
    this.isReady = false;
  }

  /**
   * Initialize and login the Discord bot
   */
  async login() {
    console.log('🔵 Initializing Discord bot...');

    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages,
      ],
    });

    // Event handlers
    this.client.once('ready', () => this.onReady());
    this.client.on('error', (error) => this.onError(error));
    this.client.on('disconnect', () => this.onDisconnect());

    // Login
    await this.client.login(config.discord.token);

    // Wait for ready
    await this.waitForReady();

    return this;
  }

  /**
   * Wait for bot to be ready
   */
  waitForReady() {
    return new Promise((resolve) => {
      if (this.isReady) {
        resolve();
        return;
      }
      this.client.once('ready', resolve);
    });
  }

  /**
   * Bot ready event handler
   */
  async onReady() {
    console.log(`✅ Discord bot logged in as ${this.client.user.tag}`);
    this.isReady = true;

    // Register slash commands
    await this.registerCommands();

    // Update status
    await this.client.user.setPresence({
      status: 'online',
      activities: [{
        name: 'Minecraft Server',
        type: 3, // WATCHING
      }],
    });

    console.log('✅ Discord bot is ready');
  }

  /**
   * Register slash commands
   */
  async registerCommands() {
    const commands = [
      new SlashCommandBuilder()
        .setName('status')
        .setDescription('View Minecraft server status'),

      new SlashCommandBuilder()
        .setName('players')
        .setDescription('List online players'),

      new SlashCommandBuilder()
        .setName('say')
        .setDescription('Send a message to Minecraft chat')
        .addStringOption(option =>
          option.setName('message')
            .setDescription('The message to send')
            .setRequired(true)
        ),
    ].map(cmd => cmd.toJSON());

    try {
      const rest = this.client.rest;
      await rest.put(
        Routes.applicationGuildCommands(
          this.client.user.id,
          config.discord.guildId
        ),
        { body: commands }
      );
      console.log('✅ Slash commands registered');
    } catch (error) {
      console.error('Failed to register commands:', error);
    }
  }

  /**
   * Setup interaction handler for commands
   */
  setupInteractionHandler(commandHandlers) {
    this.client.on('interactionCreate', async (interaction) => {
      if (!interaction.isChatInputCommand()) return;

      const { commandName } = interaction;

      if (commandHandlers[commandName]) {
        try {
          await commandHandlers[commandName](interaction);
        } catch (error) {
          console.error(`Error handling command ${commandName}:`, error);
          await interaction.reply({
            content: '❌ An error occurred while processing your command.',
            ephemeral: true,
          });
        }
      }
    });
  }

  /**
   * Send embed to the main channel
   */
  async sendEmbed(embed) {
    try {
      const channel = await this.client.channels.fetch(config.discord.channelId);
      if (channel && channel.isTextBased()) {
        return await channel.send({ embeds: [embed] });
      }
    } catch (error) {
      console.error('Failed to send embed:', error);
    }
    return null;
  }

  /**
   * Send message to Minecraft chat bridge channel
   */
  async sendMCChannelMessage(content) {
    try {
      const channel = await this.client.channels.fetch(config.discord.mcChannelId);
      if (channel && channel.isTextBased()) {
        return await channel.send(content);
      }
    } catch (error) {
      console.error('Failed to send MC channel message:', error);
    }
    return null;
  }

  /**
   * Update status message with new embed
   */
  async updateStatusMessage(embed) {
    try {
      const channel = await this.client.channels.fetch(config.discord.channelId);
      if (!channel || !channel.isTextBased()) return;

      // Try to find existing status message
      const messages = await channel.messages.fetch({ limit: 1 });
      const lastMessage = messages.first();

      if (lastMessage && lastMessage.author.id === this.client.user.id) {
        // Edit existing message
        await lastMessage.edit({ embeds: [embed] });
      } else {
        // Send new message
        await channel.send({ embeds: [embed] });
      }
    } catch (error) {
      console.error('Failed to update status message:', error);
    }
  }

  /**
   * Handle command: /status
   */
  async handleStatusCommand(interaction) {
    const { getStatus } = await import('./minecraft.js').catch(() => ({ getStatus: null }));

    let stats = {
      connected: false,
      playerCount: 0,
      maxPlayers: 20,
      uptime: '0m',
    };

    if (getStatus) {
      const mcStatus = getStatus();
      if (mcStatus) {
        stats = {
          connected: mcStatus.connected,
          playerCount: mcStatus.playerCount || 0,
          maxPlayers: mcStatus.maxPlayers || 20,
          uptime: mcStatus.uptime || '0m',
        };
      }
    }

    const embed = createStatusEmbed(true, stats);
    await interaction.reply({ embeds: [embed], ephemeral: false });
  }

  /**
   * Handle command: /players
   */
  async handlePlayersCommand(interaction) {
    const { getStatus } = await import('./minecraft.js').catch(() => ({ getStatus: null }));

    let players = [];
    let maxPlayers = 20;

    if (getStatus) {
      const mcStatus = getStatus();
      if (mcStatus && mcStatus.players) {
        players = mcStatus.players;
        maxPlayers = mcStatus.maxPlayers || 20;
      }
    }

    const embed = createPlayerListEmbed(players, maxPlayers);
    await interaction.reply({ embeds: [embed], ephemeral: false });
  }

  /**
   * Handle command: /say
   */
  async handleSayCommand(interaction) {
    const message = interaction.options.getString('message');
    const { sendChat } = await import('./minecraft.js').catch(() => ({ sendChat: null }));

    if (!sendChat) {
      await interaction.reply({
        content: '❌ Minecraft bot is not connected.',
        ephemeral: true,
      });
      return;
    }

    try {
      await sendChat(`[Discord] ${interaction.user.username}: ${message}`);
      await interaction.reply({
        content: `✅ Message sent to Minecraft: \`${message}\``,
        ephemeral: true,
      });
    } catch (error) {
      console.error('Failed to send message:', error);
      await interaction.reply({
        content: '❌ Failed to send message to Minecraft.',
        ephemeral: true,
      });
    }
  }

  /**
   * Error handler
   */
  onError(error) {
    console.error('Discord bot error:', error);
  }

  /**
   * Disconnect handler
   */
  onDisconnect() {
    console.log('⚠️ Discord bot disconnected');
    this.isReady = false;
  }

  /**
   * Get client instance
   */
  getClient() {
    return this.client;
  }

  /**
   * Check if bot is ready
   */
  isConnected() {
    return this.isReady && this.client?.isReady();
  }
}

export default DiscordBot;
