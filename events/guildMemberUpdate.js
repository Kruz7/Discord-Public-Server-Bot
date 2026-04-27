const { AuditLogEvent, PermissionFlagsBits } = require('discord.js');
const { punish, sendGuardLog } = require('../handlers/guardHandler');

module.exports = {
    name: 'guildMemberUpdate',
    once: false,
    async execute(oldMember, newMember, client) {
        if (!client.guardEnabled) return;
        const guild = newMember.guild;

        const addedRoles = newMember.roles.cache.filter(r => !oldMember.roles.cache.has(r.id));
        const hasAdminRole = addedRoles.some(r => r.permissions.has(PermissionFlagsBits.Administrator));

        if (!hasAdminRole) return;

        try {
            const logs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberRoleUpdate, limit: 1 });
            const entry = logs.entries.first();
            const executor = entry?.executor;
            if (!executor) return;

            if (client.guardWhitelist.has(executor.id)) return;
            if (executor.id === client.user.id) return;

            for (const [, role] of addedRoles) {
                if (role.permissions.has(PermissionFlagsBits.Administrator)) {
                    await newMember.roles.remove(role, 'Guard: Yetkisiz admin rolü verme tespit edildi').catch(() => { });
                }
            }

            await punish(guild, executor);
            await sendGuardLog(guild, {
                title: 'Yetkisiz Admin Rolü Verme',
                description: `<@${newMember.id}> adlı kullanıcıya yönetici yetkisi olan rol verildi!`,
                executor,
                target: `<@${newMember.id}> (${newMember.user.tag})`,
                action_taken: 'Admin rolü geri alındı, veren kullanıcı kicklendi',
                color: 0xe74c3c,
            });
        } catch (err) {
            console.error('[Guard] guildMemberUpdate error:', err);
        }
    },
};


