/**
 * Anti-AFK Module
 * Keeps the Minecraft bot active by simulating player actions
 */

import { config } from './utils/config.js';

class AntiAFK {
  constructor(bot) {
    this.bot = bot;
    this.enabled = config.antiAFK.enabled;
    this.walkInterval = config.antiAFK.walkInterval;
    this.jumpInterval = config.antiAFK.jumpInterval;
    this.rotateInterval = config.antiAFK.rotateInterval;

    this.intervals = {
      walk: null,
      jump: null,
      rotate: null,
    };

    this.isActive = false;
    this.direction = 1; // 1 = forward, -1 = backward
    this.rotationYaw = 0;
    this.rotationPitch = 0;
  }

  /**
   * Start Anti-AFK actions
   */
  start() {
    if (!this.enabled) {
      console.log('ℹ️ Anti-AFK is disabled');
      return;
    }

    if (this.isActive) {
      console.log('ℹ️ Anti-AFK is already running');
      return;
    }

    if (!this.bot || !this.bot.entity) {
      console.log('⚠️ Bot not spawned yet, waiting...');

      // Wait for bot to spawn
      this.bot.once('spawn', () => {
        this.start();
      });
      return;
    }

    console.log('✅ Anti-AFK system started');
    this.isActive = true;

    // Start walk action
    this.intervals.walk = setInterval(() => {
      this.walk();
    }, this.walkInterval);

    // Start jump action
    this.intervals.jump = setInterval(() => {
      this.jump();
    }, this.jumpInterval);

    // Start head rotation
    this.intervals.rotate = setInterval(() => {
      this.rotateHead();
    }, this.rotateInterval);
  }

  /**
   * Stop Anti-AFK actions
   */
  stop() {
    console.log('🛑 Stopping Anti-AFK system');

    // Clear all intervals
    Object.values(this.intervals).forEach(interval => {
      if (interval) clearInterval(interval);
    });

    // Stop any movement
    if (this.bot && this.bot.entity) {
      try {
        this.bot.setControlState('forward', false);
        this.bot.setControlState('back', false);
        this.bot.setControlState('jump', false);
      } catch (e) {
        // Ignore errors when stopping
      }
    }

    this.isActive = false;
  }

  /**
   * Walk back and forth
   */
  walk() {
    if (!this.bot || !this.bot.entity) return;

    try {
      // Get current yaw for direction
      const yaw = this.bot.entity.yaw || 0;
      const direction = Math.cos(yaw) > 0 ? 'forward' : 'back';

      // Alternate between forward and back
      this.direction *= -1;

      const controlState = this.direction === 1 ? 'forward' : 'back';

      // Stop previous movement
      this.bot.setControlState('forward', false);
      this.bot.setControlState('back', false);

      // Start new movement
      this.bot.setControlState(controlState, true);

      // Auto-stop after half the interval
      setTimeout(() => {
        try {
          this.bot.setControlState(controlState, false);
        } catch (e) {
          // Ignore
        }
      }, this.walkInterval / 2);

    } catch (error) {
      // Bot might be in a state where it can't move
    }
  }

  /**
   * Jump action
   */
  jump() {
    if (!this.bot || !this.bot.entity) return;

    try {
      // Check if bot is on ground
      if (!this.bot.entity.onGround) return;

      this.bot.setControlState('jump', true);

      // Release jump after a short time
      setTimeout(() => {
        try {
          this.bot.setControlState('jump', false);
        } catch (e) {
          // Ignore
        }
      }, 100);

    } catch (error) {
      // Ignore errors
    }
  }

  /**
   * Rotate head
   */
  rotateHead() {
    if (!this.bot || !this.bot.entity) return;

    try {
      // Calculate new yaw
      this.rotationYaw += Math.PI / 4; // Rotate 45 degrees

      // Calculate new pitch (slight up/down movement)
      this.rotationPitch = Math.sin(Date.now() / 2000) * 0.5;

      // Set rotation
      this.bot.look(this.rotationYaw, this.rotationPitch, true);

    } catch (error) {
      // Ignore errors
    }
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      active: this.isActive,
      enabled: this.enabled,
      intervals: {
        walk: this.walkInterval,
        jump: this.jumpInterval,
        rotate: this.rotateInterval,
      },
    };
  }
}

export default AntiAFK;
