const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const fs = require('fs');

const token = process.env.TELEGRAM_TOKEN;
const groqKey = process.env.GROQ_API_KEY;
const ADMIN_ID = Number(process.env.ADMIN_ID);

const channelId = -1004418902365;
const channelUsername = 'KINGFARAHI_4K';

if (!token || !groqKey) {
  throw new Error('TELEGRAM_TOKEN یا GROQ_API_KEY تنظیم نشده است.');
}

const bot = new TelegramBot(token, {
  polling: true
});

const usersFile = './users.json';
let usersSet = new Set();
const userChats = {};

if (fs.existsSync(usersFile)) {
  try {
    const saved = JSON.parse(
      fs.readFileSync(usersFile, 'utf8')
    );

    usersSet = new Set(saved);
  } catch (error) {
    console.error('خطا در خواندن کاربران:', error.message);
  }
}

function addUser(userId) {
  if (!usersSet.has(userId)) {
    usersSet.add(userId);

    try {
      fs.writeFileSync(
        usersFile,
        JSON.stringify([...usersSet])
      );
    } catch (error) {
      console.error('خطای ذخیره کاربران:', error.message);
    }
  }
}

function getSystemPrompt() {
  const now = new Date().toLocaleString('fa-AF', {
    timeZone: 'Asia/Kabul'
  });

  return `
تو یک دستیار هوش مصنوعی به نام «ربات شات فراهی جانان» هستی که توسط «شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈» طراحی و راه‌اندازی شده است.

زمان فعلی افغانستان: ${now}

قوانین هویت:

اگر کسی پرسید سازنده‌ات کیست یا چه کسی تو را ساخته، این متن را ارسال کن:

👑 مـن ٺـوسـط شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈 سـاخـٺـه شـده‌ام 👑

اگر پرسید شات فراهی جانان کیست، بگو:

شـاٺ فـࢪاهـے جـانـان ❤ 𝐊𝐈𝐍𝐆 𝐅𝐀𝐑𝐀𝐇𝐈 سازنده و راه‌انداز این ربات است و کانال @KINGFARAHI_4K را معرفی می‌کند.

در سایر مواقع مستقیم پاسخ بده.

قوانین پاسخگویی:

- دقیق، مودب، منظم و منطقی باش.
- به زبان کاربر پاسخ بده.
- از فونت ساده و خوانا استفاده کن.
- در ریاضی، برنامه‌نویسی، ترجمه و معلومات عمومی کمک کن.
- در صورت نیاز از ابزار جستجوی اینترنت استفاده کن.
- اگر اطلاعات زنده در دسترس نبود، وانمود نکن که جستجو کرده‌ای.
- پاسخ‌های کاربردی و قابل فهم بده.
`;
}

function resetChat(chatId) {
  userChats[chatId] = [
    {
      role: 'system',
      content: getSystemPrompt()
    }
  ];
}

async function checkMember(userId) {
  try {
    const member = await bot.getChatMember(
      channelId,
      userId
    );

    return (
      ['creator', 'administrator', 'member']
        .includes(member.status) ||
      (member.status === 'restricted' &&
        member.is_member === true)
    );
  } catch (error) {
    console.error(
      'خطای عضویت کانال:',
      error.message
    );

    return false;
  }
}

function sendJoinMessage(chatId) {
  return bot.sendMessage(
    chatId,
    `🔒 این ربات قفل است!

برای استفاده ابتدا عضو کانال شوید.

🔒 دا روباټ قلف دی!

مهرباني وکړئ لومړی زموږ په چینل کې ګډون وکړئ.`,
    {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: '📢 عضویت در کانال',
              url: `https://t.me/${channelUsername}`
            }
          ],
          [
            {
              text: '✅ تایید عضویت',
              callback_data: 'check_join'
            }
          ]
        ]
      }
    }
  );
}

function sendWelcome(chatId) {
  return bot.sendMessage(
    chatId,
    `🤖 سلام!

من هوش مصنوعی شات فراهی جانان هستم 👑

🧠 پرسش و پاسخ هوشمند
🌐 جستجوی اینترنت در صورت نیاز
🖼 ساخت تصویر
📝 ترجمه فارسی، پشتو و انگلیسی
💻 کمک در برنامه‌نویسی
📚 پاسخ به سوالات عمومی

برای دیدن تمام دستورات /menu را بفرستید.

هر سوالی دارید بپرسید 👑`
  );
}

function sendMenu(chatId) {
  return bot.sendMessage(
    chatId,
    `╭━━━〔 👑 〕━━━╮
  ربات شات فراهی جانان
╰━━━━━━━━━━━━╯

🤖 بخش دستورات:

/start — شروع ربات
/menu — نمایش منو
/reset — پاک کردن حافظه
/image — ساخت عکس
/amar_shat — آمار مدیر

🌐 کانال:
@KINGFARAHI_4K

👑 سازنده:
شـاٺ فـࢪاهـے جـانـان`
  );
}

async function translateToEnglish(promptText) {
  try {
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',

        headers: {
          Authorization: `Bearer ${groqKey}`,
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          model: 'openai/gpt-oss-20b',

          messages: [
            {
              role: 'system',
              content:
                'Translate the image description into a detailed English prompt for an AI image generator. Return only the prompt.'
            },
            {
              role: 'user',
              content: promptText
            }
          ],

          temperature: 0.5
        })
      }
    );

    const data = await response.json();

    return (
      data.choices?.[0]?.message?.content?.trim()
      || promptText
    );
  } catch (error) {
    console.error('خطای ترجمه:', error.message);
    return promptText;
  }
}

async function sendLongMessage(chatId, message) {
  while (message.length > 4000) {
    let index = message.lastIndexOf('\n', 4000);

    if (index < 1000) {
      index = 4000;
    }

    await bot.sendMessage(
      chatId,
      message.slice(0, index)
    );

    message = message.slice(index).trimStart();
  }

  if (message.length > 0) {
    await bot.sendMessage(chatId, message);
  }
}

bot.on('callback_query', async (query) => {
  try {
    if (!query.message) {
      return bot.answerCallbackQuery(query.id);
    }

    const chatId = query.message.chat.id;
    const userId = query.from.id;

    addUser(userId);

    if (query.data === 'check_join') {
      const joined = await checkMember(userId);

      if (joined) {
        await bot.answerCallbackQuery(
          query.id,
          {
            text: '✅ عضویت شما تایید شد!'
          }
        );

        await bot.deleteMessage(
          chatId,
          query.message.message_id
        ).catch(() => {});

        resetChat(chatId);

        return sendWelcome(chatId);
      }

      return bot.answerCallbackQuery(
        query.id,
        {
          text: '❌ هنوز عضویت شما تایید نشده است.',
          show_alert: true
        }
      );
    }

    await bot.answerCallbackQuery(query.id);

  } catch (error) {
    console.error('خطای دکمه:', error.message);

    await bot.answerCallbackQuery(query.id)
      .catch(() => {});
  }
});

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  const text = msg.text?.trim();

  if (!userId || !text) return;

  // فقط گفتگوی خصوصی
  if (msg.chat.type !== 'private') return;

  addUser(userId);

  const command = text
    .split(/\s+/)[0]
    .split('@')[0]
    .toLowerCase();

  // آمار مخفی مدیر
  if (command === '/amar_shat') {
    if (!ADMIN_ID || userId !== ADMIN_ID) {
      return bot.sendMessage(
        chatId,
        '⛔ این دستور مخصوص مدیر ربات است.'
      );
    }

    return bot.sendMessage(
      chatId,
      `📊 آمار ربات شات فراهی جانان

👥 تعداد کل کاربران:
${usersSet.size} نفر

👑 مدیر: شات فراهی جانان`
    );
  }

  const joined = await checkMember(userId);

  if (!joined) {
    return sendJoinMessage(chatId);
  }

  if (command === '/start') {
    resetChat(chatId);
    return sendWelcome(chatId);
  }

  if (command === '/menu') {
    return sendMenu(chatId);
  }

  if (command === '/reset') {
    resetChat(chatId);

    return bot.sendMessage(
      chatId,
      '🧹 حافظه مکالمه پاک شد.\nاکنون می‌توانید گفتگوی جدید را شروع کنید.'
    );
  }

  // تشخیص دستور ساخت تصویر
  const imageRequest =
    command === '/image' ||
    /^(عکس|تصویر|انځور)\s+.+(بساز|بکش|طراحی کن|جوړ کړه)$/i
      .test(text);

  if (imageRequest) {
    let promptText;

    if (command === '/image') {
      promptText = text
        .replace(/^\/image(?:@\w+)?\s*/i, '')
        .trim();
    } else {
      promptText = text
        .replace(/^(عکس|تصویر|انځور)\s*/i, '')
        .replace(/\s*(بساز|بکش|طراحی کن|جوړ کړه)$/i, '')
        .trim();
    }

    if (!promptText) {
      return bot.sendMessage(
        chatId,
        `🖼 توضیح تصویر را بنویسید.

مثال:

/image یک شهر آینده‌نگر در شب`
      );
    }

    let waitMsg;

    try {
      await bot.sendChatAction(
        chatId,
        'upload_photo'
      );

      waitMsg = await bot.sendMessage(
        chatId,
        '🎨 در حال ساخت تصویر شما...\nلطفاً کمی صبر کنید ⏳'
      );

      const englishPrompt =
        await translateToEnglish(promptText);

      const seed = Math.floor(
        Math.random() * 1000000
      );

      const imageUrl =
        'https://image.pollinations.ai/prompt/' +
        encodeURIComponent(englishPrompt) +
        `?width=1024&height=1024&nologo=true&seed=${seed}`;

      const imgRes = await fetch(imageUrl);

      if (!imgRes.ok) {
        throw new Error(
          `Image service: ${imgRes.status}`
        );
      }

      const contentType =
        imgRes.headers.get('content-type') || '';

      if (!contentType.startsWith('image/')) {
        throw new Error('پاسخ سرویس تصویر معتبر نیست.');
      }

      const buffer = Buffer.from(
        await imgRes.arrayBuffer()
      );

      await bot.sendPhoto(
        chatId,
        buffer,
        {
          caption:
            `🖼 تصویر ساخته‌شده توسط ربات شات فراهی جانان 👑\n\n📝 درخواست:\n${promptText.slice(0, 800)}`
        }
      );

    } catch (error) {
      console.error('خطای تصویر:', error.message);

      await bot.sendMessage(
        chatId,
        '❌ ساخت تصویر ناموفق بود.\nلطفاً دوباره امتحان کنید.'
      );

    } finally {
      if (waitMsg) {
        await bot.deleteMessage(
          chatId,
          waitMsg.message_id
        ).catch(() => {});
      }
    }

    return;
  }

  // پاسخ هوش مصنوعی
  try {
    await bot.sendChatAction(chatId, 'typing');

    if (!userChats[chatId]) {
      resetChat(chatId);
    }

    const history = userChats[chatId];

    history[0].content = getSystemPrompt();

    history.push({
      role: 'user',
      content: text
    });

    if (history.length > 15) {
      history.splice(
        1,
        history.length - 15
      );
    }

    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',

        headers: {
          Authorization: `Bearer ${groqKey}`,
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',

          messages: [...history],

          tools: [
            {
              type: 'browser_search'
            }
          ],

          reasoning_effort: 'low',
          temperature: 0.7
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message ||
        'خطای سرور هوش مصنوعی'
      );
    }

    const reply =
      data.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error('پاسخ خالی دریافت شد.');
    }

    history.push({
      role: 'assistant',
      content: reply
    });

    await sendLongMessage(
      chatId,
      reply
    );

  } catch (error) {
    console.error(
      'خطای هوش مصنوعی:',
      error.message
    );

    await bot.sendMessage(
      chatId,
      '❌ ارتباط با هوش مصنوعی ناموفق بود.\nلطفاً دوباره امتحان کنید.'
    );
  }
});

bot.on('polling_error', (error) => {
  console.error(
    'خطای اتصال تلگرام:',
    error.message
  );
});

const app = express();

app.get('/', (req, res) => {
  res.send(
    '👑 ربات هوش مصنوعی شات فراهی جانان فعال است!'
  );
});

app.listen(process.env.PORT || 3000, () => {
  console.log(
    '🤖 ربات شات فراهی جانان روشن شد!'
  );
});
