const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'guildMemberAdd',
    once: false,

    async execute(member, client) {
        const guild = member.guild;

        const logChannelId = client.inviteLogChannels.get(guild.id);
        if (logChannelId) {
            try {
                const cachedInvites = client.inviteCache.get(guild.id) || new Map();
                const newInvites = await guild.invites.fetch();
                const newInviteMap = new Map(newInvites.map(i => [i.code, i.uses]));

                let usedInvite = null;
                for (const [code, uses] of newInviteMap) {
                    const oldUses = cachedInvites.get(code) ?? 0;
                    if (uses > oldUses) {
                        usedInvite = newInvites.get(code);
                        break;
                    }
                }

                client.inviteCache.set(guild.id, newInviteMap);

                const logChannel = guild.channels.cache.get(logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor(0x2ecc71)
                        .setTitle('👋 Yeni Üye Katıldı')
                        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
                        .addFields(
                            { name: '👤 Kullanıcı', value: `<@${member.id}> \`${member.user.tag}\``, inline: false },
                            { name: '📬 Davet Eden', value: usedInvite?.inviter ? `<@${usedInvite.inviter.id}> \`${usedInvite.inviter.tag}\`` : '`Bilinmiyor (Vanity / Widget)`', inline: false },
                            { name: '🔗 Kullanılan Davet', value: usedInvite ? `\`${usedInvite.code}\` (${usedInvite.uses} kez kullanıldı)` : 'Bilinmiyor', inline: false },
                            { name: '🗓️ Katılış Tarihi', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false }
                        )
                        .setTimestamp()
                        .setFooter({ text: `Kullanıcı ID: ${member.id}` });

                    await logChannel.send({ embeds: [embed] });
                }
            } catch (err) {
                console.error('[InviteTracker] guildMemberAdd error:', err);
            }
        }

        if (member.user.bot && client.guardEnabled) {
            try {
                const audit = await guild.fetchAuditLogs({ type: 28, limit: 1 }); 
                const entry = audit.entries.first();
                const executor = entry?.executor;

                if (executor && !client.guardWhitelist.has(executor.id)) {

                    await member.kick('Guard: Yetkisiz bot eklendi');

                    await notifyGuard(guild, client, {
                        action: '🤖 Yetkisiz Bot Eklendi',
                        color: 0xe74c3c,
                        executor,
                        target: `${member.user.tag} (Bot)`,
                        action_taken: 'Bot kicklendi',
                    });
                }
            } catch (err) {
                console.error('[Guard] Bot add check error:', err);
            }
        }
    },
};

async function notifyGuard(guild, client, { action, color, executor, target, action_taken }) {
    const embed = new EmbedBuilder()
        .setColor(color)
        .setTitle(`🛡️ Guard | ${action}`)
        .addFields(
            { name: '👤 Yapan Kişi', value: executor ? `<@${executor.id}> \`${executor.tag}\`` : 'Bilinmiyor', inline: true },
            { name: '🎯 Hedef', value: target || 'Bilinmiyor', inline: true },
            { name: '⚡ Alınan Önlem', value: action_taken, inline: false }
        )
        .setTimestamp();

    const logChannel = guild.channels.cache.find(c => c.isTextBased() && c.name.toLowerCase().includes('log'))
        || guild.systemChannel;
    if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => { });
}


