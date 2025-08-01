require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });

// Load Google API credentials
const auth = new google.auth.GoogleAuth({
  keyFile: path.join(__dirname, 'google-credentials.json'),
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

// Spreadsheet ID and range
const SPREADSHEET_ID = process.env.SHEET_ID;
const SHEET_RANGE = 'Tasks!A2:B';

// Add New Task Command
bot.onText(/\/newtask (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const task = match[1];
  try {
    const client = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: client });
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_RANGE,
      valueInputOption: 'RAW',
      requestBody: { values: [[msg.from.username || msg.from.first_name, task]] }
    });
    bot.sendMessage(chatId, '✅ Task added successfully!');
  } catch (err) {
    console.error('Google Sheets error:', err);
    bot.sendMessage(chatId, '❌ Failed to add task.');
  }
});

// AI Auto Response (simple logic)
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text.toLowerCase();
  if (text.includes("hello") || text.includes("hi")) {
    bot.sendMessage(chatId, `👋 Hello ${msg.from.first_name}! How can I assist you today?`);
  } else if (text.includes("help")) {
    bot.sendMessage(chatId, "🛠 Available Commands:\n/newtask [your task] - to add a new task");
  }
});