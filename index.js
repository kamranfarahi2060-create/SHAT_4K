const TelegramBot = require('node-telegram-bot-api');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const express = require('express');

const token = process.env.TELEGRAM_TOKEN;
const geminiKey = process.env.GEMINI_API_KEY;
const channelUsername = '@KINGFARAHI_4K';
const channelLink = 'https://t.me';

const bot = new TelegramBot(token, { polling: true });
const genAI = new GoogleGenerativeAI(geminiKey);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  systemInstruction: `تو یک هوش مصنوعی پیشرفته و همه‌کاره هستی به نام «ربات شات فراهی جانان» که توسط «شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈» ساخته شده‌ای.

  ۱. هویت و سازنده:
  هر زمان کسی به هر زبانی پرسید سازنده‌ات کیست یا توسط چه کسی ساخته شده‌ای، فقط و فقط با این متن فونت‌دار جواب بده:
  «👑 مـن ٺـوسـط شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈 سـاخـٺـه شـده‌ام 👑»

  ۲. نحوه پاسخگویی:
  - تمام پاسخ‌های معمولی به سوالات کاربران را با خط و فونت کاملاً ساده، روان و استاندارد بنویس تا خواندن آن راحت باشد (از حروف کشیده یا فونت فانتزی در جواب‌های معمولی استفاده نکن).
  - فقط اگر کاربری صراحتاً درخواست کرد که اسمی را فونت‌دار کنی، آن اسم را به مدل‌های فونت شیک و فانتزی دلخواه او تبدیل کن.
  - کاربر به هر زبانی (فارسی، پشتو یا انگلیسی) پیام داد، دقیقاً به همان زبان پاسخ بده.`
});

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
    userChats[chatId] = model.startChat({ history: [] });
    return bot.sendMessage(chatId, `🤖 سلام! من هوش مصنوعی شات فراهی جانان هستم.\nهر سوالی داری به فارسی یا پشتو بپرس تا جوابت رو بدم 👑\n\n🤖 سلام! زه د شات فراهی جانان هوښیار روباټ یم.\nهره پوښتنه چې لرې په پښتو یا فارسي یې وکړه ترڅو ځواب درکړم 👑`);
  }

  try {
    bot.sendChatAction(chatId, 'typing');

    if (!userChats[chatId]) {
      userChats[chatId] = model.startChat({ history: [] });
    }

    const result = await userChats[chatId].sendMessage(text);
    const response = result.response.text();
    bot.sendMessage(chatId, response);
  } catch (error) {
    console.error(error);
    bot.sendMessage(chatId, `❌ خطا در اتصال به هوش مصنوعی:\n${error.message}`);
  }
});

const app = express();
app.get('/', (req, res) => res.send('ربات هوش مصنوعی شات فراهی جانان فعال است!'));
app.listen(process.env.PORT || 3000);
