const TelegramBot = require('node-telegram-bot-api');
const express = require('express');

const token = process.env.TELEGRAM_TOKEN;
const groqKey = process.env.GROQ_API_KEY;
const botPassword = 'SHAT'; // رمز عبور ربات (هر رمزی خواستی اینجا بنویس)

const slash = String.fromCharCode(47);
const colon = String.fromCharCode(58);

const bot = new TelegramBot(token, { polling: true });

const systemPrompt = `تو یک هوش مصنوعی پیشرفته و همه‌کاره هستی به نام «ربات شات فراهی جانان» که توسط «شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈» ساخته شده‌ای.

۱. هویت و سازنده:
هر زمان کسی به هر زبانی پرسید سازنده‌ات کیست یا توسط چه کسی ساخته شده‌ای، فقط و فقط با این متن فونت‌دار جواب بده:
«👑 مـن ٺـوسـط شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈 سـاخـٺـه شـده‌ام 👑»

۲. نحوه پاسخگویی:
- تمام پاسخ‌های معمولی به سوالات کاربران را با خط و فونت کاملاً ساده، روان و استاندارد بنویس تا خواندن آن راحت باشد (از حروف کشیده یا فونت فانتزی در جواب‌های معمولی استفاده نکن).
- فقط اگر کاربری صراحتاً درخواست کرد که اسمی را فونت‌دار کنی، آن اسم را به مدل‌های فونت شیک و فانتزی دلخواه او تبدیل کن.
- کاربر به هر زبانی (فارسی، پشتو یا انگلیسی) پیام داد، دقیقاً به همان زبان پاسخ بده.`;

const userChats = {};
const unlockedUsers = new Set(); // لیست کاربرانی که رمز را درست زده‌اند

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text;

  if (!text) return;

  // بررسی قفل رمز عبور
  if (!unlockedUsers.has(userId)) {
    if (text.trim() === botPassword) {
      unlockedUsers.add(userId);
      userChats[chatId] = [{ role: 'system', content: systemPrompt }];
      return bot.sendMessage(chatId, `✅ رمز عبور تایید شد! خوش آمدید.\nحالا هر سوالی داری به فارسی یا پشتو بپرس 👑\n\n✅ پټنوم تایید شو! ښه راغلاست.\nاوس هره پوښتنه چې لرې په پښتو یا فارسي یې وکړه 👑`);
    } else {
      return bot.sendMessage(chatId, `🔒 این ربات قفل است! لطفاً برای استفاده، رمز عبور را وارد کنید:\n\n🔒 دا روباټ قلف دی! مهرباني وکړئ د کارولو لپاره پټنوم ولیکئ:`);
    }
  }

  if (text === '/start') {
    userChats[chatId] = [{ role: 'system', content: systemPrompt }];
    return bot.sendMessage(chatId, `🤖 سلام! من هوش مصنوعی شات فراهی جانان هستم.\nهر سوالی داری به فارسی یا پشتو بپرس تا جوابت رو بدم 👑\n\n🤖 سلام! زه د شات فراهی جانان هوښیار روباټ یم.\nهره پوښتنه چې لرې په پښتو یا فارسي یې وکړه ترڅو ځواب درکړم 👑`);
  }

  try {
    bot.sendChatAction(chatId, 'typing');

    if (!userChats[chatId]) {
      userChats[chatId] = [{ role: 'system', content: systemPrompt }];
    }

    userChats[chatId].push({ role: 'user', content: text });

    if (userChats[chatId].length > 11) {
      userChats[chatId] = [userChats[chatId][0], ...userChats[chatId].slice(-10)];
    }

    const host = ['api', 'groq', 'com'].join('.');
    const groqUrl = 'https' + colon + slash + slash + host + slash + 'openai' + slash + 'v1' + slash + 'chat' + slash + 'completions';
    
    const response = await fetch(groqUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages: userChats[chatId]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || 'خطا در ارتباط با سرور');
    }

    const reply = data.choices[0].message.content;
    userChats[chatId].push({ role: 'assistant', content: reply });

    bot.sendMessage(chatId, reply);
  } catch (error) {
    console.error(error);
    bot.sendMessage(chatId, `❌ خطا:\n${error.message}`);
  }
});

const app = express();
app.get('/', (req, res) => res.send('ربات هوش مصنوعی شات فراهی جانان فعال است!'));
app.listen(process.env.PORT || 3000);
