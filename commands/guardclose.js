const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('guardclose')
        .setDescription('Sunucu koruma sistemini kapatır'),

    async execute(interaction, client) {
        if (!config.ownerIds.includes(interaction.member.id)) {
            return interaction.reply({ embeds: [noPermEmbed()], flags: 64 });
        }

        if (!client.guardEnabled) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xf39c12)
                        .setTitle('⚠️ Guard Zaten Kapalı')
                        .setDescription('Koruma sistemi zaten kapalı durumda.')
                        .setTimestamp(),
                ],
                flags: 64,
            });
        }

        client.guardEnabled = false;
        client.guardActions.clear();

        return interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setColor(0xe74c3c)
                    .setTitle('🔓 Guard Sistemi Kapatıldı')
                    .setDescription('Sunucu koruma sistemi devre dışı bırakıldı.')
                    .addFields(
                        { name: '⚠️ Uyarı', value: 'Sunucu artık koruma altında değil. Dikkatli olun!', inline: false }
                    )
                    .setTimestamp()
                    .setFooter({ text: `Kapatan: ${interaction.user.tag}` }),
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


