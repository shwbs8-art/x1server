/**
 * Chat Bridge Module
 * Bridges Minecraft chat with Discord channel
 */

import { config } from './utils/config.js';
import { createChatEmbed } from './utils/embedBuilder.js';

class ChatBridge {
  constructor(minecraftBot, discordBot) {
    this.mcBot = minecraftBot;
    this.discordBot = discordBot;
    this.enabled = true;

    // Rate limiting
    this.messageQueue = [];
    this.isProcessing = false;
    this.rateLimitDelay = 500; // ms between messages
  }

  /**
   * Initialize the bridge
   */
  init() {
    // Listen for Minecraft chat
    this.mcBot.onChat((username, message) => {
      this.forwardMCToDiscord(username, message);
    });

    // Listen for Discord messages in MC channel
    this.setupDiscordListener();

    console.log('✅ Chat bridge initialized');
  }

  /**
   * Forward Minecraft chat to Discord
   */
  async forwardMCToDiscord(username, message) {
    if (!this.enabled) return;

    try {
      // Filter out system messages
      if (this.isSystemMessage(message)) return;

      // Create embed
      const embed = createChatEmbed(username, message, 'minecraft');

      // Send to Discord
      await this.discordBot.sendEmbed(embed);

      console.log(`💬 [MC→Discord] ${username}: ${message}`);
    } catch (error) {
      console.error('Failed to forward MC message to Discord:', error);
    }
  }

  /**
   * Forward Discord message to Minecraft
   */
  async forwardDiscordToMC(username, message) {
    if (!this.enabled) return;

    // Add to queue for rate limiting
    this.messageQueue.push({ username, message });
    this.processQueue();
  }

  /**
   * Process message queue with rate limiting
   */
  async processQueue() {
    if (this.isProcessing || this.messageQueue.length === 0) return;

    this.isProcessing = true;

    while (this.messageQueue.length > 0) {
      const { username, message } = this.messageQueue.shift();

      try {
        // Format message for Minecraft (limit length)
        let formattedMessage = `[Discord] ${username}: ${message}`;
        if (formattedMessage.length > 200) {
          formattedMessage = formattedMessage.substring(0, 197) + '...';
        }

        await this.mcBot.sendChat(formattedMessage);
        console.log(`💬 [Discord→MC] ${username}: ${message}`);

      } catch (error) {
        console.error('Failed to send message to Minecraft:', error);
      }

      // Rate limit delay
      await this.delay(this.rateLimitDelay);
    }

    this.isProcessing = false;
  }

  /**
   * Setup Discord channel message listener
   */
  setupDiscordListener() {
    const client = this.discordBot.getClient();
    if (!client) return;

    client.on('messageCreate', async (message) => {
      // Ignore bots
      if (message.author.bot) return;

      // Ignore messages not in the MC channel
      if (message.channel.id !== config.discord.mcChannelId) return;

      // Ignore messages starting with !
      if (message.content.startsWith('!')) return;

      // Ignore empty messages
      if (!message.content.trim()) return;

      // Forward to Minecraft
      await this.forwardDiscordToMC(
        message.author.globalName || message.author.username,
        message.content
      );
    });
  }

  /**
   * Check if message is a system message
   */
  isSystemMessage(message) {
    const systemPatterns = [
      /^\[/,
      /^[<]/,
      /^\(/,
      /^ Guild /,
      /^ Party /,
      /^ whispers: /i,
      /^ has joined$/,
      /^ has left$/,
      /^ is now known as /,
      /\[.*?\]\s*$/, // Team/guild tags
    ];

    return systemPatterns.some(pattern => pattern.test(message));
  }

  /**
   * Enable the bridge
   */
  enable() {
    this.enabled = true;
    console.log('✅ Chat bridge enabled');
  }

  /**
   * Disable the bridge
   */
  disable() {
    this.enabled = false;
    console.log('🔴 Chat bridge disabled');
  }

  /**
   * Toggle bridge status
   */
  toggle() {
    this.enabled = !this.enabled;
    console.log(`Chat bridge ${this.enabled ? 'enabled' : 'disabled'}`);
    return this.enabled;
  }

  /**
   * Utility: delay function
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export default ChatBridge;
