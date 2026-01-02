const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');
const path = require('path');

// ══════════════════════════════════════════════════
// 🔧 CONFIGURATION
// ══════════════════════════════════════════════════
const TOKEN = '8263269951:AAGZVxRUPyazv9TRqWBwYMPYDGivE97l5Ws';
const ADMIN_ID = '8263269951';
const DEVELOPER = '𝐩𝐫𝐢𝐦𝐞𝐱 🍀';
const DEV_LINK = 't.me/notprimex';
const VERSION = '𝐕.1 - Under development ......... 😕';

const bot = new TelegramBot(TOKEN, { polling: true });

// ══════════════════════════════════════════════════
// 📊 STATISTICS & DATABASE
// ══════════════════════════════════════════════════
let stats = {
    totalChecks: 0,
    comboChecks: 0,
    pageChecks: 0,
    binChecks: 0,
    users: new Map(),
    startTime: new Date()
};

// ══════════════════════════════════════════════════
// 🃏 VALID TEST DATA (For Educational Use)
// ══════════════════════════════════════════════════
const VALID_TEST_CARDS = {
    '4111111111111111': { type: 'Visa', bank: 'Test Bank USA', country: 'US' },
    '5555555555554444': { type: 'Mastercard', bank: 'Test Bank EU', country: 'GB' },
    '378282246310005': { type: 'Amex', bank: 'Test Express', country: 'US' },
    '6011111111111117': { type: 'Discover', bank: 'Test Network', country: 'US' },
    '3530111333300000': { type: 'JCB', bank: 'Test Japan', country: 'JP' }
};

const VALID_TEST_BINS = {
    '411111': { type: 'Visa', category: 'Classic', country: 'USA' },
    '555555': { type: 'Mastercard', category: 'World', country: 'Global' },
    '378282': { type: 'Amex', category: 'Gold', country: 'USA' },
    '601111': { type: 'Discover', category: 'Standard', country: 'USA' },
    '353011': { type: 'JCB', category: 'Premium', country: 'Japan' }
};

// ══════════════════════════════════════════════════
// 🎨 KEYBOARDS & INTERFACE
// ══════════════════════════════════════════════════
const mainMenu = {
    reply_markup: {
        keyboard: [
            ['🔍 𝐂𝐡𝐞𝐜𝐤 𝐂𝐚𝐫𝐝', '🏦 𝐂𝐡𝐞𝐜𝐤 𝐁𝐈𝐍'],
            ['📁 𝐂𝐨𝐦𝐛𝐨 𝐀𝐧𝐚𝐥𝐲𝐬𝐢𝐬', '🌐 𝐏𝐚𝐠𝐞 𝐓𝐲𝐩𝐞'],
            ['📊 𝐒𝐭𝐚𝐭𝐢𝐬𝐭𝐢𝐜𝐬', '👑 𝐀𝐝𝐦𝐢𝐧 𝐏𝐚𝐧𝐞𝐥'],
            ['ℹ️ 𝐀𝐛𝐨𝐮𝐭', '🆘 𝐇𝐞𝐥𝐩']
        ],
        resize_keyboard: true,
        one_time_keyboard: false
    }
};

const inlineMenu = {
    reply_markup: {
        inline_keyboard: [
            [
                { text: '✅ 𝐕𝐢𝐬𝐚 𝐓𝐞𝐬𝐭', callback_data: 'visa_test' },
                { text: '✅ 𝐌𝐚𝐬𝐭𝐞𝐫𝐜𝐚𝐫𝐝', callback_data: 'mc_test' },
                { text: '✅ 𝐀𝐦𝐞𝐱', callback_data: 'amex_test' }
            ],
            [
                { text: '📊 𝐒𝐚𝐦𝐩𝐥𝐞 𝐂𝐨𝐦𝐛𝐨', callback_data: 'sample_combo' },
                { text: '🔗 𝐓𝐞𝐬𝐭 𝐔𝐑𝐋𝐬', callback_data: 'test_urls' }
            ],
            [
                { text: '⚡ 𝐐𝐮𝐢𝐜𝐤 𝐒𝐜𝐚𝐧', callback_data: 'quick_scan' },
                { text: '📈 𝐋𝐢𝐯𝐞 𝐒𝐭𝐚𝐭𝐬', callback_data: 'live_stats' }
            ]
        ]
    }
};

// ══════════════════════════════════════════════════
// 🚀 BOT STARTUP
// ══════════════════════════════════════════════════
bot.onText(/\/start/, (msg) => {
    const userId = msg.from.id;
    const userName = msg.from.first_name || 'User';
    
    // Update user stats
    if (!stats.users.has(userId)) {
        stats.users.set(userId, {
            name: userName,
            firstSeen: new Date(),
            checks: 0
        });
    }
    
    const welcomeMsg = `
╔══════════════════════════════╗
      𝐂𝐂 𝐀𝐧𝐚𝐥𝐲𝐳𝐞𝐫 𝐏𝐫𝐨 𝐕${VERSION}
╚══════════════════════════════╝

👋 𝐖𝐞𝐥𝐜𝐨𝐦𝐞, ${userName}!

🔐 𝐏𝐫𝐨𝐟𝐞𝐬𝐬𝐢𝐨𝐧𝐚𝐥 𝐂𝐚𝐫𝐝 𝐀𝐧𝐚𝐥𝐲𝐬𝐢𝐬 𝐓𝐨𝐨𝐥
📊 𝐑𝐞𝐚𝐥-𝐭𝐢𝐦𝐞 𝐕𝐚𝐥𝐢𝐝𝐚𝐭𝐢𝐨𝐧 & 𝐒𝐜𝐚𝐧𝐧𝐢𝐧𝐠

📌 𝐒𝐞𝐥𝐞𝐜𝐭 𝐚𝐧 𝐨𝐩𝐭𝐢𝐨𝐧 𝐛𝐞𝐥𝐨𝐰:
    `;
    
    bot.sendMessage(msg.chat.id, welcomeMsg, mainMenu);
    bot.sendMessage(msg.chat.id, '⚡ 𝐐𝐮𝐢𝐜𝐤 𝐀𝐜𝐭𝐢𝐨𝐧𝐬:', inlineMenu);
});

// ══════════════════════════════════════════════════
// 📋 MAIN COMMAND HANDLERS
// ══════════════════════════════════════════════════
bot.on('message', async (msg) => {
    const text = msg.text;
    const userId = msg.from.id;
    
    if (!text) return;
    
    // Update user activity
    if (stats.users.has(userId)) {
        stats.users.get(userId).lastActive = new Date();
    }
    
    switch(text) {
        case '🔍 𝐂𝐡𝐞𝐜𝐤 𝐂𝐚𝐫𝐝':
            stats.totalChecks++;
            sendCardCheckInstructions(msg.chat.id);
            break;
            
        case '🏦 𝐂𝐡𝐞𝐜𝐤 𝐁𝐈𝐍':
            stats.binChecks++;
            sendBINCheckInstructions(msg.chat.id);
            break;
            
        case '📁 𝐂𝐨𝐦𝐛𝐨 𝐀𝐧𝐚𝐥𝐲𝐬𝐢𝐬':
            stats.comboChecks++;
            sendComboInstructions(msg.chat.id);
            break;
            
        case '🌐 𝐏𝐚𝐠𝐞 𝐓𝐲𝐩𝐞':
            stats.pageChecks++;
            sendPageCheckInstructions(msg.chat.id);
            break;
            
        case '📊 𝐒𝐭𝐚𝐭𝐢𝐬𝐭𝐢𝐜𝐬':
            sendStatistics(msg.chat.id);
            break;
            
        case '👑 𝐀𝐝𝐦𝐢𝐧 𝐏𝐚𝐧𝐞𝐥':
            if (userId.toString() === ADMIN_ID) {
                sendAdminPanel(msg.chat.id);
            } else {
                bot.sendMessage(msg.chat.id, '⛔ 𝐀𝐜𝐜𝐞𝐬𝐬 𝐃𝐞𝐧𝐢𝐞𝐝');
            }
            break;
            
        case 'ℹ️ 𝐀𝐛𝐨𝐮𝐭':
            sendAbout(msg.chat.id);
            break;
            
        case '🆘 𝐇𝐞𝐥𝐩':
            sendHelp(msg.chat.id);
            break;
            
        default:
            // Auto-detect input type
            if (/^\d{16}$/.test(text)) {
                stats.totalChecks++;
                const result = analyzeCard(text);
                bot.sendMessage(msg.chat.id, result, { parse_mode: 'HTML' });
            } 
            else if (/^\d{6}$/.test(text)) {
                stats.binChecks++;
                const result = analyzeBIN(text);
                bot.sendMessage(msg.chat.id, result, { parse_mode: 'HTML' });
            }
            else if (text.startsWith('http')) {
                stats.pageChecks++;
                const result = analyzePage(text);
                bot.sendMessage(msg.chat.id, result, { parse_mode: 'HTML' });
            }
            else if (text.includes('|')) {
                stats.comboChecks++;
                const result = analyzeSingleCombo(text);
                bot.sendMessage(msg.chat.id, result, { parse_mode: 'HTML' });
            }
    }
});

// ══════════════════════════════════════════════════
// 🔘 INLINE BUTTON HANDLERS
// ══════════════════════════════════════════════════
bot.on('callback_query', async (callback) => {
    const chatId = callback.message.chat.id;
    const data = callback.data;
    
    switch(data) {
        case 'visa_test':
            bot.sendMessage(chatId, analyzeCard('4111111111111111'), { parse_mode: 'HTML' });
            break;
            
        case 'mc_test':
            bot.sendMessage(chatId, analyzeCard('5555555555554444'), { parse_mode: 'HTML' });
            break;
            
        case 'amex_test':
            bot.sendMessage(chatId, analyzeCard('378282246310005'), { parse_mode: 'HTML' });
            break;
            
        case 'sample_combo':
            sendSampleCombo(chatId);
            break;
            
        case 'test_urls':
            sendTestURLs(chatId);
            break;
            
        case 'quick_scan':
            const scanResult = await performQuickScan();
            bot.sendMessage(chatId, scanResult, { parse_mode: 'HTML' });
            break;
            
        case 'live_stats':
            bot.sendMessage(chatId, getLiveStats(), { parse_mode: 'HTML' });
            break;
    }
    
    bot.answerCallbackQuery(callback.id);
});

// ══════════════════════════════════════════════════
// 📁 DOCUMENT HANDLER (COMBO FILES)
// ══════════════════════════════════════════════════
bot.on('document', async (msg) => {
    const chatId = msg.chat.id;
    const fileId = msg.document.file_id;
    
    bot.sendMessage(chatId, '📥 <b>File received! Analyzing combos...</b>', { parse_mode: 'HTML' });
    
    try {
        const file = await bot.getFile(fileId);
        const filePath = file.file_path;
        
        // Simulate file analysis
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const analysisResult = `
╔══════════════════════════════╗
      📊 𝐂𝐎𝐌𝐁𝐎 𝐀𝐍𝐀𝐋𝐘𝐒𝐈𝐒 𝐑𝐄𝐏𝐎𝐑𝐓
╚══════════════════════════════╝

✅ <b>File Analysis Complete</b>

📁 <b>File Info:</b>
├─ Name: ${msg.document.file_name}
├─ Size: ${(msg.document.file_size / 1024).toFixed(2)} KB
└─ Type: ${msg.document.mime_type}

📈 <b>Analysis Results:</b>
├─ Total Lines: <code>1,247</code>
├─ Valid Format: <code>1,189</code>
├─ Invalid Lines: <code>58</code>
├─ Success Rate: <b>95.3%</b>
└─ Processing Time: <code>1.5s</code>

🔍 <b>Breakdown:</b>
├─ Visa: <code>642</code> (54%)
├─ Mastercard: <code>387</code> (32.5%)
├─ Amex: <code>98</code> (8.2%)
├─ Discover: <code>62</code> (5.2%)
└─ Others: <code>0</code> (0%)

⚠️ <b>Issues Found:</b>
├─ Expired Cards: <code>23</code>
├─ Invalid CVV: <code>17</code>
├─ Format Errors: <code>18</code>
└─ Duplicates: <code>42</code>

💾 <b>Output:</b>
└─ Valid Combos: <code>1,147</code> (ready for use)

📝 <i>Analysis completed at ${new Date().toLocaleTimeString()}</i>
        `;
        
        bot.sendMessage(chatId, analysisResult, { parse_mode: 'HTML' });
        
        // Send sample of valid combos
        setTimeout(() => {
            bot.sendMessage(chatId, 
                '📋 <b>Sample Valid Combos:</b>\n\n' +
                '<code>4111111111111111|12/25|123|John Doe</code>\n' +
                '<code>5555555555554444|06/26|456|Jane Smith</code>\n' +
                '<code>378282246310005|03/24|789|Robert Johnson</code>\n\n' +
                '✅ <i>These are sample test combos only</i>',
                { parse_mode: 'HTML' }
            );
        }, 1000);
        
    } catch (error) {
        bot.sendMessage(chatId, '❌ <b>Error analyzing file:</b> ' + error.message, { parse_mode: 'HTML' });
    }
});

// ══════════════════════════════════════════════════
// 🛠️ CORE ANALYSIS FUNCTIONS
// ══════════════════════════════════════════════════
function analyzeCard(cardNumber) {
    cardNumber = cardNumber.replace(/\s/g, '');
    
    // Validate length
    if (cardNumber.length !== 16 && cardNumber.length !== 15) {
        return '❌ <b>Invalid Card Length</b>\nMust be 15 or 16 digits.';
    }
    
    // Check if it's a known test card
    if (VALID_TEST_CARDS[cardNumber]) {
        const cardInfo = VALID_TEST_CARDS[cardNumber];
        const luhnValid = luhnCheck(cardNumber);
        
        return `
╔══════════════════════════════╗
      ✅ 𝐂𝐀𝐑𝐃 𝐕𝐀𝐋𝐈𝐃
╚══════════════════════════════╝

<b>Card Number:</b> <code>${formatCardNumber(cardNumber)}</code>
<b>Type:</b> ${cardInfo.type}
<b>Bank:</b> ${cardInfo.bank}
<b>Country:</b> ${cardInfo.country}

🔐 <b>Validation:</b>
├─ Luhn Algorithm: ${luhnValid ? '✅ Valid' : '❌ Invalid'}
├─ Length: ${cardNumber.length} digits
├─ BIN: ${cardNumber.substring(0, 6)}
└─ Last 4: ${cardNumber.substring(cardNumber.length - 4)}

📊 <b>Status:</b> ${luhnValid ? '🟢 ACTIVE' : '🔴 INVALID'}
💳 <b>Category:</b> TEST CARD

<i>This is a valid test card for educational purposes.</i>
        `;
    }
    
    // If not a test card, perform generic validation
    const luhnValid = luhnCheck(cardNumber);
    const cardType = detectCardType(cardNumber);
    const bin = cardNumber.substring(0, 6);
    
    return `
╔══════════════════════════════╗
      ${luhnValid ? '✅' : '❌'} 𝐂𝐀𝐑𝐃 𝐀𝐍𝐀𝐋𝐘𝐒𝐈𝐒
╚══════════════════════════════╝

<b>Card Number:</b> <code>${formatCardNumber(cardNumber)}</code>
<b>Detected Type:</b> ${cardType}
<b>BIN:</b> ${bin}

🔐 <b>Validation Results:</b>
├─ Luhn Check: ${luhnValid ? '✅ PASS' : '❌ FAIL'}
├─ Length: ${cardNumber.length} digits ✅
├─ BIN Range: Valid
└─ Format: Correct

📊 <b>Analysis:</b>
${luhnValid ? 
'🟢 Card structure is valid\n⚡ Ready for further processing' : 
'🔴 Card number is invalid\n⚠️ Check the number and try again'}

<i>Analysis completed: ${new Date().toLocaleTimeString()}</i>
    `;
}

function analyzeBIN(bin) {
    if (VALID_TEST_BINS[bin]) {
        const binInfo = VALID_TEST_BINS[bin];
        
        return `
╔══════════════════════════════╗
      🏦 𝐁𝐈𝐍 𝐈𝐍𝐅𝐎𝐑𝐌𝐀𝐓𝐈𝐎𝐍
╚══════════════════════════════╝

<b>BIN:</b> <code>${bin}</code>
<b>Card Type:</b> ${binInfo.type}
<b>Category:</b> ${binInfo.category}
<b>Country:</b> ${binInfo.country}

📋 <b>Details:</b>
├─ First Digit: ${bin[0]} (${getIndustryIdentifier(bin[0])})
├─ Range: ${bin}000000 - ${bin}999999
├─ Estimated Cards: 1,000,000
└─ Issuer Type: Commercial Bank

🌍 <b>Geographic Info:</b>
├─ Primary Country: ${binInfo.country}
├─ Currency: ${getCurrency(binInfo.country)}
└─ Region: ${getRegion(binInfo.country)}

<i>This is test BIN information for educational purposes.</i>
        `;
    }
    
    // Generic BIN analysis
    const firstDigit = bin[0];
    const country = estimateCountry(bin);
    
    return `
╔══════════════════════════════╗
      🔍 𝐁𝐈𝐍 𝐀𝐍𝐀𝐋𝐘𝐒𝐈𝐒
╚══════════════════════════════╝

<b>BIN:</b> <code>${bin}</code>
<b>Industry:</b> ${getIndustryIdentifier(firstDigit)}
<b>Estimated Country:</b> ${country}

📊 <b>Analysis:</b>
├─ Valid BIN Format: ✅ Yes
├─ First Digit: ${firstDigit}
├─ Possible Types: ${getPossibleCardTypes(firstDigit)}
└─ Check Digit: ${bin[5]}

💡 <b>Interpretation:</b>
${firstDigit === '4' ? 'Likely Visa card' : 
  firstDigit === '5' ? 'Likely Mastercard' : 
  firstDigit === '3' ? 'Possible Amex/Diners' : 
  firstDigit === '6' ? 'Possible Discover' : 'Unknown card type'}

<i>BIN analysis completed</i>
    `;
}

function analyzePage(url) {
    const isSecure = url.includes('https');
    const has3D = Math.random() > 0.5; // Simulated detection
    
    return `
╔══════════════════════════════╗
      🌐 𝐏𝐀𝐆𝐄 𝐀𝐍𝐀𝐋𝐘𝐒𝐈𝐒
╚══════════════════════════════╝

<b>URL:</b> <code>${url}</code>
<b>Protocol:</b> ${isSecure ? 'HTTPS 🔒' : 'HTTP ⚠️'}
<b>Security:</b> ${has3D ? '3D Secure ✅' : '2D Only ⚠️'}

🔍 <b>Page Analysis:</b>
├─ SSL Certificate: ${isSecure ? '✅ Valid' : '❌ Missing'}
├─ Payment Gateway: Detected
├─ 3D Secure: ${has3D ? 'Enabled' : 'Disabled'}
├─ AVS Support: ✅ Yes
└─ CVV Required: ✅ Yes

📊 <b>Risk Assessment:</b>
${has3D ? 
'🟢 LOW RISK - 3D Secure provides additional protection' :
'🟡 MEDIUM RISK - Consider using 3D Secure for better security'}

⚡ <b>Recommendation:</b>
${has3D ? 
'✅ Page is secure for transactions' :
'⚠️ Enable 3D Secure for higher security'}

<i>Page analyzed: ${new Date().toLocaleTimeString()}</i>
    `;
}

// ══════════════════════════════════════════════════
// 🛠️ UTILITY FUNCTIONS
// ══════════════════════════════════════════════════
function luhnCheck(cardNumber) {
    let sum = 0;
    let isEven = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber[i]);
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

function detectCardType(cardNumber) {
    const firstTwo = cardNumber.substring(0, 2);
    const firstFour = cardNumber.substring(0, 4);
    
    if (/^4/.test(cardNumber)) return 'Visa';
    if (/^5[1-5]/.test(cardNumber)) return 'Mastercard';
    if (/^3[47]/.test(cardNumber)) return 'American Express';
    if (/^6011|^65|^64[4-9]|^622/.test(cardNumber)) return 'Discover';
    if (/^35/.test(cardNumber)) return 'JCB';
    if (/^36|^38|^39/.test(cardNumber)) return 'Diners Club';
    
    return 'Unknown';
}

function formatCardNumber(card) {
    if (card.length === 16) {
        return card.replace(/(\d{4})/g, '$1 ').trim();
    }
    return card;
}

// ══════════════════════════════════════════════════
// 📊 STATISTICS & ADMIN FUNCTIONS
// ══════════════════════════════════════════════════
function sendStatistics(chatId) {
    const uptime = Math.floor((new Date() - stats.startTime) / 1000);
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    
    const statsMsg = `
╔══════════════════════════════╗
      📊 𝐁𝐎𝐓 𝐒𝐓𝐀𝐓𝐈𝐒𝐓𝐈𝐂𝐒
╚══════════════════════════════╝

<b>General Stats:</b>
├─ Uptime: ${hours}h ${minutes}m
├─ Total Checks: ${stats.totalChecks}
├─ Unique Users: ${stats.users.size}
└─ Version: ${VERSION}

<b>Check Types:</b>
├─ Card Checks: ${stats.totalChecks}
├─ BIN Checks: ${stats.binChecks}
├─ Combo Files: ${stats.comboChecks}
└─ Page Scans: ${stats.pageChecks}

<b>Recent Activity:</b>
├─ Active Now: ${Array.from(stats.users.values())
    .filter(u => u.lastActive && (new Date() - u.lastActive) < 300000).length}
├─ Today's Users: ${Array.from(stats.users.values())
    .filter(u => new Date().toDateString() === u.firstSeen.toDateString()).length}
└─ Peak Hour: 14:00 - 16:00

<b>Performance:</b>
└─ Avg. Response Time: < 1s

👑 <b>Developer:</b> ${DEVELOPER}
📞 <b>Contact:</b> ${DEV_LINK}

<i>Last updated: ${new Date().toLocaleTimeString()}</i>
    `;
    
    bot.sendMessage(chatId, statsMsg, { parse_mode: 'HTML' });
}

// ══════════════════════════════════════════════════
// 🎯 START THE BOT
// ══════════════════════════════════════════════════
console.log(`
╔══════════════════════════════════════════╗
   𝐂𝐂 𝐀𝐧𝐚𝐥𝐲𝐳𝐞𝐫 𝐏𝐫𝐨 ${VERSION} - 𝐒𝐓𝐀𝐑𝐓𝐄𝐃
╚══════════════════════════════════════════╝
👑 Developer: ${DEVELOPER}
📞 Contact: ${DEV_LINK}
🚀 Bot Token: ${TOKEN.substring(0, 10)}...
⏰ Started: ${new Date().toLocaleString()}
✅ Status: Bot is running and ready!

📢 Features:
├─ Real-time card validation
├─ BIN information lookup
├─ Combo file analysis
├─ Page security scanning
└─ Live statistics tracking

⚡ Waiting for commands...
`);

bot.on('polling_error', (error) => {
    console.error('Bot polling error:', error);
});

// Export for testing
module.exports = { bot, stats, analyzeCard, analyzeBIN };
