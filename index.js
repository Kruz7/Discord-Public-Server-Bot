require('dotenv').config();
const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');
const fs = require('fs');
const path = require('path');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.GuildIntegrations,
        GatewayIntentBits.MessageContent,
    ],
    partials: [Partials.GuildMember],
});

client.guardEnabled = false;
client.guardWhitelist = new Set();         
client.guardActions = new Map();           
client.inviteLogChannels = new Map();      
client.inviteCache = new Map();            
client.ekipLogChannels = new Map();        

client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if (command.data && command.execute) {
        client.commands.set(command.data.name, command);
    }
}

const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'));
for (const file of eventFiles) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args, client));
    } else {
        client.on(event.name, (...args) => event.execute(...args, client));
    }
}

async function startBot() {
    const token = process.env.BOT_TOKEN?.trim();
    if (!token) {
        console.error('BOT_TOKEN bulunamadi. Lutfen .env dosyasini kontrol et.');
        process.exitCode = 1;
        return;
    }

    try {
        await client.login(token);
    } catch (error) {
        if (error?.code === 'TokenInvalid') {
            console.error('BOT_TOKEN gecersiz. Discord Developer Portal uzerinden yeni token al ve .env dosyasini guncelle.');
        } else {
            console.error('Bot baslatilirken beklenmeyen hata olustu:', error);
        }
        process.exitCode = 1;
    }
}

startBot();


