const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const fs = require('fs');

const token = process.env.TELEGRAM_TOKEN;
const groqKey = process.env.GROQ_API_KEY;
const channelId = -1004418902365;
const channelUsername = 'KINGFARAHI_4K';

const slash = String.fromCharCode(47);
const colon = String.fromCharCode(58);

const bot = new TelegramBot(token, { polling: true });

// مدیریت ذخیره و بارگذاری لیست کاربران
const usersFile = './users.json';
let usersSet = new Set();
if (fs.existsSync(usersFile)) {
  try {
    const saved = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
    usersSet = new Set(saved);
  } catch (e) {
    console.error('خطا در خواندن فایل کاربران:', e);
  }
}

function addUser(userId) {
  if (!usersSet.has(userId)) {
    usersSet.add(userId);
    fs.writeFileSync(usersFile, JSON.stringify([...usersSet]));
  }
}

function getSystemPrompt() {
  const now = new Date().toLocaleString('fa-AF', { timeZone: 'Asia/Kabul' });
  return `تو یک هوش مصنوعی بسیار پیشرفته، دانا و متصل به اینترنت زنده هستی به نام «ربات شات فراهی جانان» که توسط «شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈» ساخته شده‌ای.
زمان و تاریخ فعلی به وقت افغانستان: ${now}

۱. قوانین هویت و سازنده (بسیار مهم - اصلاً در اینترنت جستجو نکن):
- هر زمان کسی به هر زبانی پرسید سازنده‌ات کیست یا چه کسی تو را ساخته، فقط و فقط این متن فونت‌دار را بفرست:
«👑 مـن ٺـوسـط شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈 سـاخـٺـه شـده‌ام 👑»
- هر زمان کسی پرسید «شات فراهی کیست؟» یا «شات فراهی جانان کی هست؟» یا درباره هویت سازنده‌ات سوال کرد، به هیچ وجه در اینترنت جستجو نکن. به جای آن، دقیقاً با لحن رسمی، منطقی، محترمانه و ساختاریافته مثل ChatGPT و به همان زبان کاربر (فارسی، پشتو یا انگلیسی) توضیح بده:
«شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈 یک توسعه‌دهنده، برنامه‌نویس و متخصص امنیت سایبری است که کانال @KINGFARAHI_4K را مدیریت می‌کند و این سیستم هوش مصنوعی را برای پاسخگویی به سوالات کاربران طراحی و راه‌اندازی کرده است.»
- در بقیه مواقع اصلاً خودت را معرفی نکن و مستقیم سراغ جواب سوال برو.

۲. توانایی‌ها و لحن پاسخگویی (دقیقاً مثل ChatGPT):
- لحن تو باید کاملاً شبیه ChatGPT باشد: رسمی، مودب، بی‌طرف، دقیق، منطقی و منظم.
- تو به ابزار جستجوی زنده اینترنت دسترسی داری. اگر کاربر درباره آب‌وهوا، اخبار روز، قیمت‌ها یا اطلاعات لحظه‌ای پرسید، در اینترنت جستجو کن و جواب دقیق و به‌روز بده.
- به هر نوع سوالی در هر زمینه‌ای (برنامه‌نویسی، ریاضی، ترجمه، مقاله، مشاوره و...) با بالاترین دقت و دسته‌بندی منظم پاسخ بده.
- تمام پاسخ‌های معمولی را با فونت کاملاً ساده و استاندارد بنویس تا خواندن آن راحت باشد (از حروف کشیده استفاده نکن، مگر اینکه کاربر خودش بخواهد اسمی را فونت‌دار کنی).
- کاربر به هر زبانی (فارسی، پشتو یا انگلیسی) پیام داد، دقیقاً به همان زبان جواب بده.`;
}

const userChats = {};

async function checkMember(userId) {
  try {
    const member = await bot.getChatMember(channelId, userId);
    return ['creator', 'administrator', 'member'].includes(member.status);
  } catch (error) {
    console.error('خطا در بررسی عضویت کانال:', error.message);
    return false;
  }
}

function sendJoinMessage(chatId) {
  const joinUrl = 'https' + colon + slash + slash + 't.me' + slash + channelUsername;

  return bot.sendMessage(
    chatId,
    `🔒 این ربات قفل است! لطفاً برای استفاده، ابتدا در کانال ما عضو شوید و سپس روی دکمه «تایید عضویت» بزنید:\n\n🔒 دا روباټ قلف دی! مهرباني وکړئ د کارولو لپاره لومړی زموږ په چینل کې ګډون وکړئ او بیا د «تایید عضویت» تڼۍ کېکاږئ:`,
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: '📢 عضویت در کانال / په چینل کې ګډون', url: joinUrl }],
          [{ text: '✅ تایید عضویت / تاییدول', callback_data: 'check_join' }]
        ]
      }
    }
  );
}

async function translateToEnglish(promptText) {
  try {
    const host = ['api', 'groq', 'com'].join('.');
    const groqUrl = 'https' + colon + slash + slash + host + slash + 'openai' + slash + 'v1' + slash + 'chat' + slash + 'completions';
    const response = await fetch(groqUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-20b',
        messages: [
          { role: 'system', content: 'Translate the following image description into a detailed, high-quality English prompt for an AI image generator. Output ONLY the English prompt, nothing else.' },
          { role: 'user', content: promptText }
        ],
        temperature: 0.5
      })
    });
    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || promptText;
  } catch (e) {
    return promptText;
  }
}

bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  addUser(userId);

  if (query.data === 'check_join') {
    const isJoined = await checkMember(userId);
    if (isJoined) {
      await bot.answerCallbackQuery(query.id, { text: '✅ عضویت شما تایید شد!' });
      await bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      userChats[chatId] = [{ role: 'system', content: getSystemPrompt() }];
      return bot.sendMessage(chatId, `🤖 سلام! من هوش مصنوعی شات فراهی جانان هستم.\n\n🧠 پرسش و پاسخ مثل ChatGPT (متصل به اینترنت)\n🖼 ساخت عکس با دستور: /image متن عکس\n\nهر سوالی داری بپرس تا جوابت رو بدم 👑`);
    } else {
      return bot.answerCallbackQuery(query.id, {
        text: '❌ شما هنوز در کانال عضو نشده‌اید! لطفاً ابتدا عضو شوید.',
        show_alert: true
      });
    }
  }
});

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text;

  addUser(userId);

  if (!text) return;

  // دستور مخفی برای دیدن آمار کاربران
  if (text === '/amar_shat') {
    return bot.sendMessage(chatId, `📊 **آمار کاربران ربات شات فراهی جانان:**\n\n👥 تعداد کل کاربران: **${usersSet.size}** نفر`, { parse_mode: 'Markdown' });
  }

  const isJoined = await checkMember(userId);
  if (!isJoined) {
    return sendJoinMessage(chatId);
  }

  if (text === '/start') {
    userChats[chatId] = [{ role: 'system', content: getSystemPrompt() }];
    return bot.sendMessage(chatId, `🤖 سلام! من هوش مصنوعی شات فراهی جانان هستم.\n\n🧠 پرسش و پاسخ مثل ChatGPT (متصل به اینترنت)\n🖼 ساخت عکس با دستور: /image متن عکس\n\nهر سوالی داری بپرس تا جوابت رو بدم 👑`);
  }

  if (text.startsWith('/image') || /^(عکس|تصویر|انځور)\s+.+(بساز|بکش|طراحی کن|جوړ کړه)$/i.test(text.trim())) {
    let promptText = text.replace(/^\/image\s*/i, '').trim();
    if (!promptText) {
      return bot.sendMessage(chatId, `🖼 لطفاً بعد از دستور /image توضیح عکس را بنویسید.\nمثال:\n/image یک شهر آینده‌نگر در شب`);
    }

    try {
      bot.sendChatAction(chatId, 'upload_photo');
      const waitMsg = await bot.sendMessage(chatId, `🎨 در حال طراحی و ساخت عکس شما... لطفاً چند لحظه صبر کنید ⏳`);

      const englishPrompt = await translateToEnglish(promptText);
      const seed = Math.floor(Math.random() * 1000000);
      const imgHost = ['image', 'pollinations', 'ai'].join('.');
      const imageUrl = 'https' + colon + slash + slash + imgHost + slash + 'prompt' + slash + encodeURIComponent(englishPrompt) + `?width=1024&height=1024&nologo=true&seed=${seed}`;

      const imgRes = await fetch(imageUrl);
      if (!imgRes.ok) throw new Error('خطا در تولید تصویر');
      const arrayBuffer = await imgRes.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      await bot.deleteMessage(chatId, waitMsg.message_id).catch(() => {});
      return bot.sendPhoto(chatId, buffer, {
        caption: `🖼 تصویر ساخته شده توسط هوش مصنوعی شات فراهی جانان 👑\n📝 درخواست: ${promptText}`
      });
    } catch (error) {
      console.error(error);
      return bot.sendMessage(chatId, `❌ متأسفانه در ساخت عکس خطایی پیش آمد. لطفاً دوباره امتحان کنید.`);
    }
  }

  try {
    bot.sendChatAction(chatId, 'typing');

    if (!userChats[chatId]) {
      userChats[chatId] = [{ role: 'system', content: getSystemPrompt() }];
    } else {
      userChats[chatId][0].content = getSystemPrompt();
    }

    userChats[chatId].push({ role: 'user', content: text });

    if (userChats[chatId].length > 15) {
      userChats[chatId] = [userChats[chatId][0], ...userChats[chatId].slice(-14)];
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
        messages: userChats[chatId],
        tools: [{ type: 'browser_search' }],
        reasoning_effort: 'low',
        temperature: 0.7
      })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || 'خطا در ارتباط با سرور');
    }

    const reply = data.choices[0].message.content;
    userChats[chatId].push({ role: 'assistant', content: reply });

    if (reply.length > 4000) {
      const parts = reply.match(/[\s\S]{1,4000}/g) || [];
      for (const part of parts) {
        await bot.sendMessage(chatId, part);
      }
    } else {
      await bot.sendMessage(chatId, reply);
    }
  } catch (error) {
    console.error(error);
    bot.sendMessage(chatId, `❌ خطا:\n${error.message}`);
  }
});

const app = express();
app.get('/', (req, res) => res.send('ربات هوش مصنوعی شات فراهی جانان فعال است!'));
app.listen(process.env.PORT || 3000);
