import { Telegraf } from "telegraf";

const bot = new Telegraf(process.env.BOT_TOKEN);
const session = new Map();

bot.on("text", async (ctx) => {
  const uid = ctx.from.id;
  session.set(uid, { text: ctx.message.text, used: false });

  return ctx.reply("Select file format:", {
    reply_markup: {
      inline_keyboard: [
        [{ text: ".txt", callback_data: "txt" }],
        [{ text: ".pdf", callback_data: "pdf" }]
      ]
    }
  });
});

bot.on("callback_query", async (ctx) => {
  const uid = ctx.from.id;
  const data = ctx.callbackQuery.data;
  const state = session.get(uid);

  if (!state) return ctx.answerCbQuery("Send text first.");
  if (state.used) return ctx.answerCbQuery("Already processed.");

  state.used = true;
  session.set(uid, state);
  await ctx.deleteMessage();

  if (data === "txt") {
    const buf = Buffer.from(state.text);
    return ctx.replyWithDocument({ source: buf, filename: "file.txt" });
  }

  if (data === "pdf") {
    const content = state.text.replace(/[()]/g, "");
    const pdf = Buffer.from(
      `%PDF-1.4
1 0 obj<<>>endobj
2 0 obj<< /Length 44 >>stream
BT /F1 12 Tf 72 720 Td (${content}) Tj ET
endstream
endobj
3 0 obj<< /Type /Page /Parent 4 0 R /Contents 2 0 R >>endobj
4 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 /MediaBox [0 0 612 792] >>endobj
5 0 obj<< /Type /Catalog /Pages 4 0 R >>endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000178 00000 n 
0000000257 00000 n 
0000000342 00000 n 
trailer<< /Size 6 /Root 5 0 R >>
startxref
420
%%EOF`
    );
    return ctx.replyWithDocument({ source: pdf, filename: "file.pdf" });
  }
});

export default bot.webhookCallback("/");
