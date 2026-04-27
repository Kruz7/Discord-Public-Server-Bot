const { AuditLogEvent } = require('discord.js');
const { checkRateLimit, punish, sendGuardLog } = require('../handlers/guardHandler');

module.exports = {
    name: 'channelCreate',
    once: false,
    async execute(channel, client) {
        if (!client.guardEnabled) return;
        const guild = channel.guild;
        if (!guild) return;

        try {
            const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.ChannelCreate, limit: 1 });
            const entry = logs.entries.first();
            const executor = entry?.executor;
            if (!executor) return;
            if (client.guardWhitelist.has(executor.id)) return;

            if (checkRateLimit(executor.id)) {
                await channel.delete('Guard: Hızlı kanal oluşturma tespit edildi').catch(() => { });
                await punish(guild, executor);
                await sendGuardLog(guild, {
                    title: 'Hızlı Kanal Oluşturma',
                    description: 'Kısa sürede çok fazla kanal oluşturuldu!',
                    executor,
                    target: `#${channel.name}`,
                    action_taken: 'Kanal silindi, kullanıcı kicklendi',
                });
            }
        } catch (err) {
            console.error('[Guard] channelCreate error:', err);
        }
    },
};


