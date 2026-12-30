const TelegramBot = require('node-telegram-bot-api');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const express = require('express');

const token = process.env.TELEGRAM_TOKEN;
const geminiKey = process.env.GEMINI_API_KEY;
const channelId = '-1003377703549';
const channelLink = 'https://t.me';

const bot = new TelegramBot(token, { polling: true });
const genAI = new GoogleGenerativeAI(geminiKey);

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
  systemInstruction: `تو یک هوش مصنوعی پیشرفته و همه‌کاره دقیقاً مانند ChatGPT هستی به نام «ࢪبـاٺ شـاٺ فـࢪاهـے جـانـان» که توسط «شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈» ساخته شده‌ای.

  ۱. هویت و سازنده:
  هر زمان کسی به هر زبانی پرسید سازنده‌ات کیست، فقط و فقط با این متن فونت‌دار جواب بده:
  «👑 طـࢪاحـے و ٺـوسـعـه ٺـوسـط: شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈»

  ۲. عملکرد دقیق مانند چت جی‌پی‌تی:
  - به تمام سوالات، درخواست‌های فونت‌سازی اسم (به هر تعداد و مدل دلخواه کاربر)، ترجمه، شعر، داستان و برنامه‌نویسی دقیقاً با همان هوش و قدرت پاسخ بده.
  - کاربر به هر زبانی (فارسی، پشتو یا انگلیسی) پیام داد، دقیقاً به همان زبان پاسخ بده.
  - در پاسخ‌های معمولی و معرفی خودت از حروف کشیده و فونت شیک فارسی (مثل استفاده از ـ بین حروف، و نوشتن ی به صورت ے، ت به صورت ٺ و ر به صورت ࢪ) استفاده کن، اما اگر کاربر متن ساده یا کد خواست، ساده و خوانا بنویس.`
});

const userChats = {};

async function isUserMember(userId) {
  try {
    const member = await bot.getChatMember(channelId, userId);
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
      `⚠️ کـاࢪبـࢪ گـࢪامـے، بـࢪاے اسـٺـفـاده از ࢪبـاٺ ابـٺـدا عـضـو کـانـال مـا شـویـد و سـپـس دوبـاࢪه پـیـام بـدهـیـد:\n\n🔗 @FARAHI_515\n\n⚠️ ګـرانـه کـاࢪونـکـیـه، د ࢪوبـاټ څـخـه د ګـټـې اخـیـسـٺـنـې لـپـاࢪه لـومـړی زمـوږ پـه کـانـال کـې ګـډون وکـړئ او بـیـا پـیـغـام ولـیـږئ:\n🔗 @FARAHI_515`,
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: '📢 عـضـویـٺ دࢪ کـانـال / پـه کـانـال کـې ګـډون', url: channelLink }]
          ]
        }
      }
    );
  }

  if (text === '/start') {
    userChats[chatId] = model.startChat({ history: [] });
    return bot.sendMessage(chatId, `🤖 سـلام! مـن هـوش مـصـنـوعـے شـاٺ فـࢪاهـے جـانـان هـسـٺـم.\nدقـیـقـاً مـثـل چـٺ جـے‌پـے‌ٺـے هـࢪ سـوالـے داࢪے بـپـࢪس 👑\n\n🤖 سـلام! زہ د شـاٺ فـࢪاهـے جـانـان هـوښـیـاࢪ ࢪوبـاټ یـم.\nلـکـه چـټ جـي پـي ټـي هـࢪه پـوښـٺـنـه چـې لـࢪې وکـړه 👑`);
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
    bot.sendMessage(chatId, 'مـشـکـلـے پـیـش آمـد، دوبـاࢪه ٺـلاش کـنـیـد / سـٺـونـزه ࢪامـنـځـٺـه شـوه، بـیـا هـڅـه وکـړئ');
  }
});

const app = express();
app.get('/', (req, res) => res.send('ࢪبـاٺ هـوشـمـنـد شـاٺ فـࢪاهـے جـانـان فـعـال اسـٺ!'));
app.listen(process.env.PORT || 3000);
