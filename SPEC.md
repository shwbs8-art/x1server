# 🎮 Minecraft-Discord Bridge Bot

<div dir="rtl">

## 1. المشروع والرؤية

بوت ذكي يربط بين سيرفر ماينكرافت وسيرفر الديسكورد، يوفر تجربة سلسة للاعبين مع ميزات متقدمة مثل Anti-AFK، إشعارات فورية، ونقل الشات. المشروع يستهدف سيرفرات ماينكرافت العربية والإنجليزية.

**الشخصية:** بوت موثوق، سريع الاستجابة، مع تصميم داكن عصري يعكس عالم ماينكرافت.

</div>

---

## 2. لغة التصميم

### Aesthetic Direction
<div dir="rtl">

**Theme:** Cyberpunk-Gaming Fusion - تصميم داكن مع لمسات نيون زرقاء وبنفسجية، يعكس أجواء الألعاب الحديثة.

</div>

### Color Palette
| Role | Hex | Usage |
|------|-----|-------|
| Primary | `#6366F1` | Buttons, links, accents |
| Secondary | `#8B5CF6` | Gradients, highlights |
| Success | `#10B981` | Online status, success |
| Warning | `#F59E0B` | AFK status, warnings |
| Error | `#EF4444` | Errors, offline |
| Background | `#0F172A` | Main background |
| Surface | `#1E293B` | Cards, embeds |
| Text Primary | `#F8FAFC` | Main text |
| Text Secondary | `#94A3B8` | Muted text |

### Typography
- **Headings:** `Vazirmatn` (Arabic) / `Inter` (English) - Bold
- **Body:** `Vazirmatn` / `Inter` - Regular
- **Code:** `JetBrains Mono`

### Motion Philosophy
- Smooth transitions 200-300ms
- Pulse animations for live status
- Fade-in for embeds
- Shake for reconnecting status

---

## 3. الهيكل والميزات

### File Structure
```
minecraft-discord-bot/
├── src/
│   ├── index.js          # Main entry point
│   ├── discord.js         # Discord bot logic
│   ├── minecraft.js       # Minecraft bot logic
│   ├── bridge.js          # Chat bridge system
│   ├── commands/
│   │   ├── status.js      # /status command
│   │   ├── players.js     # /players command
│   │   └── say.js         # /say command
│   ├── events/
│   │   ├── playerJoin.js
│   │   ├── playerLeave.js
│   │   └── chatBridge.js
│   ├── utils/
│   │   ├── embedBuilder.js
│   │   └── config.js
│   └── antiAFK.js         # Anti-AFK module
├── .env                   # Environment variables
├── .env.example           # Example env file
├── package.json
├── railway.json           # Railway deployment
├── Dockerfile
├── .gitignore
├── README.md
└── SPEC.md
```

### Core Features

#### 3.1 Anti-AFK System
| Feature | Description |
|---------|-------------|
| Walk Pattern | Back and forth movement every 3 seconds |
| Jump | Jump action every 5 seconds |
| Head Rotation | Rotate head 180° every 2 seconds |
| Status Display | Shows "AFK" in bot name when active |

#### 3.2 Auto Reconnect
- Automatic reconnection on disconnect
- Exponential backoff (1s → 2s → 4s → 8s → max 30s)
- Max retry attempts: 10
- Status notification in Discord on reconnect

#### 3.3 Discord Integration
| Command | Description | Response |
|---------|-------------|----------|
| `/status` | Server status | Embed with connection info |
| `/players` | Online players | List of current players |
| `/say <message>` | Send message to MC | Broadcasts to MC chat |

#### 3.4 Notifications
| Event | Discord Channel | Embed Color |
|-------|-----------------|-------------|
| Player Join | #player-activity | Green (#10B981) |
| Player Leave | #player-activity | Red (#EF4444) |
| Server Restart | #server-status | Yellow (#F59E0B) |
| Bot Online | #server-status | Blue (#6366F1) |

#### 3.5 Scheduled Messages
| Task | Interval | Channel | Content |
|------|----------|---------|---------|
| Welcome Message | Every 1 hour | #general | Rotating welcome messages |
| Status Embed | Every 5 min | #server-status | Updated player count |

#### 3.6 Chat Bridge
- Minecraft → Discord: All chat messages forwarded
- Discord → Minecraft: Messages from #minecraft-chat channel
- Format: `[MC] Username: message`
- Supports Arabic and English

---

## 4. Component Inventory

### Discord Embeds

#### Status Embed
```javascript
{
  title: "🎮 Minecraft Server Status",
  color: 0x6366F1,
  fields: [
    { name: "Connection", value: "🟢 Online", inline: true },
    { name: "Players", value: "5/20", inline: true },
    { name: "Uptime", value: "2h 30m", inline: true }
  ],
  footer: { text: "Last updated: 5 mins ago" },
  timestamp: true
}
```

#### Player Activity Embed
```javascript
{
  title: "👋 Player Joined",
  color: 0x10B981,
  description: "**Steve** joined the server!",
  thumbnail: { url: "player-skin-url" },
  timestamp: true
}
```

### Anti-AFK States
| State | Visual Indicator | Actions |
|-------|------------------|---------|
| Idle | Normal bot name | Monitoring |
| Active | "[AFK]" prefix | Walking, jumping, rotating |
| Reconnecting | "[RECONNECTING]" | Attempting connection |

---

## 5. Technical Stack

### Dependencies
```json
{
  "dependencies": {
    "discord.js": "^14.14.1",
    "mineflayer": "^4.14.0",
    "dotenv": "^16.3.1",
    "node-cron": "^3.0.3"
  }
}
```

### Environment Variables
| Variable | Description | Required |
|----------|-------------|----------|
| `DISCORD_TOKEN` | Discord bot token | ✅ |
| `DISCORD_CHANNEL_ID` | Channel for logs | ✅ |
| `DISCORD_GUILD_ID` | Guild for slash commands | ✅ |
| `MC_HOST` | Minecraft server IP | ✅ |
| `MC_PORT` | Minecraft server port | ✅ |
| `MC_USERNAME` | Bot username | ✅ |
| `MC_PASSWORD` | Bot password (if online mode) | ❌ |
| `MC_VERSION` | Minecraft version | ✅ |

### Deployment

#### Railway
- Automatic detection from `railway.json`
- Environment variables from Railway dashboard
- Persistent connection with auto-restart

#### GitHub
- GitHub Actions for CI/CD
- Automatic Railway deployment on push to main

---

## 6. Error Handling

| Error Type | Handling | User Feedback |
|------------|----------|---------------|
| MC Connection Failed | Retry with backoff | Discord status update |
| Discord Token Invalid | Crash with error | Console error |
| Rate Limited | Wait and retry | Console warning |
| Player Command Fail | Graceful fallback | Ephemeral error message |

---

## 7. Success Metrics

- ✅ Bot connects to both services within 10 seconds
- ✅ Chat bridge transfers messages in <500ms
- ✅ Anti-AFK keeps bot active 24/7
- ✅ Status embed updates every 5 minutes
- ✅ Auto-reconnect succeeds within 60 seconds

</div>

---

*Author: MiniMax Agent*
