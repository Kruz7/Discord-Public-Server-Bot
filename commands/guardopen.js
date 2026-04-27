const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('guardopen')
        .setDescription('Sunucu koruma sistemini aktifleştirir'),

    async execute(interaction, client) {
        if (!config.ownerIds.includes(interaction.member.id)) {
            return interaction.reply({ embeds: [noPermEmbed()], flags: 64 });
        }

        if (client.guardEnabled) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xf39c12)
                        .setTitle('⚠️ Guard Zaten Aktif')
                        .setDescription('Koruma sistemi zaten çalışıyor.')
                        .setTimestamp(),
                ],
                flags: 64,
            });
        }

        client.guardEnabled = true;
        client.guardActions.clear();

        const whitelistDisplay = client.guardWhitelist.size > 0
            ? [...client.guardWhitelist].map(id => `<@${id}>`).join(', ')
            : 'Henüz kimse eklenmedi';

        return interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setColor(0x2ecc71)
                    .setTitle('🛡️ Guard Sistemi Aktifleştirildi')
                    .setDescription('Sunucu koruma sistemi şu anda **aktif**.')
                    .addFields(
                        { name: '🔒 Korunan Eylemler', value: '• Hızlı kanal oluşturma/silme\n• Hızlı rol oluşturma/silme\n• Admin permi olan rol verme\n• Sunucuya bot ekleme', inline: false },
                        { name: '✅ İstisna Listesi', value: whitelistDisplay, inline: false },
                        { name: '⚙️ Eşik', value: '3 eylem / 10 saniye', inline: true }
                    )
                    .setTimestamp()
                    .setFooter({ text: `Aktifleştiren: ${interaction.user.tag}` }),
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


