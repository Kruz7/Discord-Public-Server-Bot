const { EmbedBuilder, PermissionFlagsBits, AuditLogEvent } = require('discord.js');

const actionTracker = new Map();
const THRESHOLD = 3;       
const WINDOW_MS = 10000;   

function checkRateLimit(userId) {
    const now = Date.now();
    if (!actionTracker.has(userId)) actionTracker.set(userId, []);
    const times = actionTracker.get(userId).filter(t => now - t < WINDOW_MS);
    times.push(now);
    actionTracker.set(userId, times);
    return times.length >= THRESHOLD;
}

async function punish(guild, executor) {
    try {
        const exMember = await guild.members.fetch(executor.id).catch(() => null);
        if (exMember && exMember.bannable) {
            await exMember.kick('🛡️ Guard: Şüpheli toplu işlem tespit edildi');
        }
    } catch (err) {
        console.error('[Guard] Punish error:', err);
    }
}

async function sendGuardLog(guild, { title, description, executor, target, action_taken, color }) {
    const embed = new EmbedBuilder()
        .setColor(color || 0xe74c3c)
        .setTitle(`🛡️ Guard | ${title}`)
        .setDescription(description || '')
        .addFields(
            { name: '👤 Yapan Kişi', value: executor ? `<@${executor.id}> \`${executor.tag}\`` : 'Bilinmiyor', inline: true },
            { name: '🎯 Hedef', value: target || 'Bilinmiyor', inline: true },
            { name: '⚡ Alınan Önlem', value: action_taken || 'Yok', inline: false }
        )
        .setTimestamp();

    const logCh = guild.channels.cache.find(c => c.isTextBased() && c.name.toLowerCase().includes('log'))
        || guild.systemChannel;
    if (logCh) await logCh.send({ embeds: [embed] }).catch(() => { });
}

module.exports = { checkRateLimit, punish, sendGuardLog, actionTracker };


