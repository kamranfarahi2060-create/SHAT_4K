const TelegramBot = require('node-telegram-bot-api');
const express = require('express');

const token = process.env.TELEGRAM_TOKEN;
const groqKey = process.env.GROQ_API_KEY;
const channelUsername = '@KINGFARAHI_4K';
const slash = String.fromCharCode(47);
const colon = String.fromCharCode(58);
const channelLink = 'https' + colon + slash + slash + 't.me' + slash + 'KINGFARAHI_4K';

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

async function isUserMember(userId) {
  try {
    const member = await bot.getChatMember(channelUsername, userId);
    return ['creator', 'administrator', 'member'].includes(member.status);
  } catch (error) {
    return false;
  }
}

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text;

  if (!text) return;

  const joined = await isUserMember(userId);
  if (!joined) {
    return bot.sendMessage(
      chatId,
      `⚠️ کاربر گرامی، برای استفاده از ربات ابتدا عضو کانال ما شوید و سپس دوباره پیام بدهید:\n\n🔗 @KINGFARAHI_4K\n\n⚠️ ګرانه کارونکیه، د روباټ څخه د ګټې اخیستنې لپاره لومړی زموږ په کانال کې ګډون وکړئ او بیا پیغام ولیږئ:\n🔗 @KINGFARAHI_4K`,
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: '📢 عضویت در کانال / په کانال کې ګډون', url: channelLink }]
          ]
        }
      }
    );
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
        model: 'llama-3.3-70b-versatile',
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
