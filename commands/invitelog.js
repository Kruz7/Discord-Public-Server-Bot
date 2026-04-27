const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('invitelog')
        .setDescription('Davet loglarını belirtilen kanala gönderir')
        .addStringOption(opt =>
            opt.setName('kanal_id')
                .setDescription('Log mesajlarının gönderileceği kanal ID\'si')
                .setRequired(true)
        ),

    async execute(interaction, client) {
        if (!config.ownerIds.includes(interaction.member.id)) {
            return interaction.reply({ embeds: [noPermEmbed()], flags: 64 });
        }

        const channelId = interaction.options.getString('kanal_id');
        const channel = interaction.guild.channels.cache.get(channelId);

        if (!channel || !channel.isTextBased()) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xe74c3c)
                        .setTitle('❌ Kanal Bulunamadı')
                        .setDescription(`\`${channelId}\` ID'sine ait geçerli bir metin kanalı bulunamadı.`)
                        .setTimestamp(),
                ],
                flags: 64,
            });
        }

        client.inviteLogChannels.set(interaction.guild.id, channelId);

        const invites = await interaction.guild.invites.fetch();
        client.inviteCache.set(
            interaction.guild.id,
            new Map(invites.map(inv => [inv.code, inv.uses]))
        );

        return interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setColor(0x2ecc71)
                    .setTitle('✅ Davet Logu Kuruldu')
                    .setDescription(`Davet logları artık <#${channelId}> kanalına gönderilecek.`)
                    .addFields(
                        { name: '📌 Kanal', value: `<#${channelId}>`, inline: true },
                        { name: '🔍 Mevcut Davetler', value: `${invites.size} davet takibe alındı`, inline: true }
                    )
                    .setTimestamp()
                    .setFooter({ text: interaction.guild.name }),
            ],
        });
    },
};

function noPermEmbed() {
    return new EmbedBuilder()
        .setColor(0xe74c3c)
        .setTitle('🚫 Yetersiz İzin')
        .setDescription('Bu komutu kullanmaya yetkiniz bulunmuyor.')
        .setTimestamp();
}


