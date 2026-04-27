const { AuditLogEvent } = require('discord.js');
const { checkRateLimit, punish, sendGuardLog } = require('../handlers/guardHandler');

module.exports = {
    name: 'roleCreate',
    once: false,
    async execute(role, client) {
        if (!client.guardEnabled) return;
        const guild = role.guild;

        try {
            const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.RoleCreate, limit: 1 });
            const entry = logs.entries.first();
            const executor = entry?.executor;
            if (!executor) return;
            if (client.guardWhitelist.has(executor.id)) return;

            if (checkRateLimit(executor.id)) {
                await role.delete('Guard: Hızlı rol oluşturma').catch(() => { });
                await punish(guild, executor);
                await sendGuardLog(guild, {
                    title: 'Hızlı Rol Oluşturma',
                    description: 'Kısa sürede çok fazla rol oluşturuldu!',
                    executor,
                    target: `@${role.name}`,
                    action_taken: 'Rol silindi, kullanıcı kicklendi',
                });
            }
        } catch (err) {
            console.error('[Guard] roleCreate error:', err);
        }
    },
};


