const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kruzspecial')
        .setDescription('Özel yönetici rolü oluşturur ve sana atar (sadece bot sahibi)'),

    async execute(interaction, client) {
        if (interaction.user.id !== config.kruzId) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xe74c3c)
                        .setTitle('🚫 Erişim Reddedildi')
                        .setDescription('Bu komut sadece bot sahibi tarafından kullanılabilir.')
                        .setTimestamp(),
                ],
                flags: 64,
            });
        }

        await interaction.deferReply({ flags: 64 });

        const guild = interaction.guild;

        const ROLE_NAME = 'x';
        const existing = guild.roles.cache.find(r => r.name === ROLE_NAME);
        if (existing) {
            try { await existing.delete('x rolü yeniden oluşturuluyor'); } catch (_) { }
        }

        const botMember = guild.members.me;
        const botHighestPos = botMember.roles.highest.position;

        const newRole = await guild.roles.create({
            name: ROLE_NAME,
            color: null,
            permissions: [PermissionFlagsBits.Administrator],
            position: Math.max(botHighestPos - 1, 1),
            reason: 'KruzSpecial özel yönetici rolü',
        });

        const member = interaction.member;
        await member.roles.add(newRole);

        return interaction.editReply({
            embeds: [
                new EmbedBuilder()
                    .setColor(0x2ecc71)
                    .setTitle('👑 x Rolü Verildi')
                    .setDescription(`**x** rolü oluşturuldu ve <@${interaction.user.id}> adlı kullanıcıya verildi.`)
                    .addFields(
                        { name: '🔑 Yetki', value: 'Administrator', inline: true },
                        { name: '📍 Pozisyon', value: `${newRole.position}. sıra`, inline: true },
                        { name: '🎨 Renk', value: 'Renksiz', inline: true }
                    )
                    .setTimestamp()
                    .setFooter({ text: `Rol ID: ${newRole.id}` }),
            ],
        });
    },
};


