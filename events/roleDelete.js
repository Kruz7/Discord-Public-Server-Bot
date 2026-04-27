const { AuditLogEvent } = require('discord.js');
const { checkRateLimit, punish, sendGuardLog } = require('../handlers/guardHandler');

module.exports = {
    name: 'roleDelete',
    once: false,
    async execute(role, client) {
        if (!client.guardEnabled) return;
        const guild = role.guild;

        try {
            const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.RoleDelete, limit: 1 });
            const entry = logs.entries.first();
            const executor = entry?.executor;
            if (!executor) return;
            if (client.guardWhitelist.has(executor.id)) return;

            if (checkRateLimit(executor.id)) {
                await punish(guild, executor);
                await sendGuardLog(guild, {
                    title: 'Hızlı Rol Silme',
                    description: 'Kısa sürede çok fazla rol silindi!',
                    executor,
                    target: `@${role.name} (silindi)`,
                    action_taken: 'Kullanıcı kicklendi',
                });
            }
        } catch (err) {
            console.error('[Guard] roleDelete error:', err);
        }
    },
};


