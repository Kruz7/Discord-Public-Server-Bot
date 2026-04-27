module.exports = {
    name: 'clientReady',
    once: true,
    async execute(client) {
        console.log(`✅ Bot hazır: ${client.user.tag}`);

        for (const guild of client.guilds.cache.values()) {
            try {
                const invites = await guild.invites.fetch();
                client.inviteCache.set(guild.id, new Map(invites.map(i => [i.code, i.uses])));
                console.log(`📧 ${guild.name} için ${invites.size} davet önbelleğe alındı.`);
            } catch (e) {
                console.warn(`[InviteTracker] ${guild.name} davetleri alınamadı:`, e.message);
            }
        }

        client.user.setPresence({
            activities: [{ name: 'Neverours', type: 3 }],
            status: 'online',
        });
    },
};


