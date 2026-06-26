# 🎮 Minecraft-Discord Bridge Bot

<div dir="rtl">

بوت متكامل يربط بين سيرفر ماينكرافت وسيرفر الديسكورد مع ميزات متقدمة.

</div>

![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Discord.js](https://img.shields.io/badge/Discord.js-14.14-5865F2?style=flat-square&logo=discord&logoColor=white)
![Mineflayer](https://img.shields.io/badge/Mineflayer-4.14-07AE3F?style=flat-square&logo=npm&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## ✨ Features

<div dir="rtl">

### الميزات الأساسية:
- **Anti-AFK** - مشي + قفز + لف الرأس تلقائياً
- **إعادة اتصال تلقائية** - إعادة الاتصال عند الانقطاع
- **إشعارات اللاعبين** - دخول وخروج اللاعبين
- **تحديث Embed** - كل 5 دقائق
- **رسالة ترحيب** - كل ساعة
- **نقل الشات** - ماينكرافت ↔ ديسكورد
- **أوامر Slash** - /status, /players, /say

</div>

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Discord Bot Token ([Guide](https://discordjs.guide/preparations/setting-up-a-bot-application.html))
- Minecraft Server (online mode or cracked)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/minecraft-discord-bot.git
cd minecraft-discord-bot

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Start the bot
npm start
```

---

## ⚙️ Configuration

<div dir="rtl">

### متغيرات البيئة:

| المتغير | الوصف | مطلوب |
|---------|-------|-------|
| `DISCORD_TOKEN` | رمز بوت الديسكورد | ✅ |
| `DISCORD_CHANNEL_ID` | قناة الإشعارات | ✅ |
| `DISCORD_GUILD_ID` | سيرفر الديسكورد | ✅ |
| `MC_HOST` | عنوان سيرفر ماينكرافت | ✅ |
| `MC_PORT` | بورت السيرفر | ✅ |
| `MC_USERNAME` | اسم البوت في ماينكرافت | ✅ |
| `MC_VERSION` | إصدار ماينكرافت | ✅ |

</div>

---

## 📁 Project Structure

```
minecraft-discord-bot/
├── src/
│   ├── index.js          # نقطة الدخول الرئيسية
│   ├── discord.js         # بوت ديسكورد
│   ├── minecraft.js       # بوت ماينكرافت
│   ├── bridge.js          # نظام نقل الشات
│   ├── antiAFK.js         # نظام Anti-AFK
│   ├── commands/          # أوامر Slash
│   ├── events/            # أحداث البوت
│   └── utils/             # أدوات مساعدة
├── .env                   # المتغيرات البيئية
├── railway.json           # إعدادات Railway
├── Dockerfile             # إعدادات Docker
└── SPEC.md                # مواصفات المشروع
```

---

## 🌐 Deployment

### Railway (Recommended)

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)

1. Fork this repository
2. Connect Railway to GitHub
3. Add environment variables
4. Deploy!

### Docker

```bash
# Build image
docker build -t minecraft-discord-bot .

# Run container
docker run -d \
  --name mc-discord-bot \
  --env-file .env \
  minecraft-discord-bot
```

### Manual

```bash
npm install
npm start
```

---

## 🎯 Slash Commands

| Command | Description |
|---------|-------------|
| `/status` | View server connection status |
| `/players` | List online players |
| `/say <message>` | Send message to Minecraft chat |

---

## 📝 License

<div dir="rtl">

هذا المشروع مرخص تحت رخصة MIT.

</div>

---

<div align="center">

**Made with ❤️ by MiniMax Agent**

</div>
