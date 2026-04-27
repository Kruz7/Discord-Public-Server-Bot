const { AuditLogEvent } = require('discord.js');
const { checkRateLimit, punish, sendGuardLog } = require('../handlers/guardHandler');

module.exports = {
    name: 'channelDelete',
    once: false,
    async execute(channel, client) {
        if (!client.guardEnabled) return;
        const guild = channel.guild;
        if (!guild) return;

        try {
            const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.ChannelDelete, limit: 1 });
            const entry = logs.entries.first();
            const executor = entry?.executor;
            if (!executor) return;
            if (client.guardWhitelist.has(executor.id)) return;

            if (checkRateLimit(executor.id)) {
                await punish(guild, executor);
                await sendGuardLog(guild, {
                    title: 'Hızlı Kanal Silme',
                    description: 'Kısa sürede çok fazla kanal silindi!',
                    executor,
                    target: `#${channel.name} (silindi)`,
                    action_taken: 'Kullanıcı kicklendi',
                });
            }
        } catch (err) {
            console.error('[Guard] channelDelete error:', err);
        }
    },
};


