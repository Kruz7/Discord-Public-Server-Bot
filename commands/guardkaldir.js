const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('guardkaldir')
        .setDescription('Guard istisnasını kaldırır')
        .addStringOption(opt =>
            opt.setName('discord_id')
                .setDescription('İstisna kaldırılacak kullanıcının Discord ID\'si')
                .setRequired(true)
        ),

    async execute(interaction, client) {
        if (!config.ownerIds.includes(interaction.member.id)) {
            return interaction.reply({ embeds: [noPermEmbed()], flags: 64 });
        }

        const userId = interaction.options.getString('discord_id').trim();

        if (!client.guardWhitelist.has(userId)) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xf39c12)
                        .setTitle('⚠️ Listede Bulunamadı')
                        .setDescription(`<@${userId}> kullanıcısı zaten istisna listesinde değil.`)
                        .setTimestamp(),
                ],
                flags: 64,
            });
        }

        client.guardWhitelist.delete(userId);

        const remaining = [...client.guardWhitelist].map((id, i) => `${i + 1}. <@${id}> (\`${id}\`)`).join('\n');

        return interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setColor(0xe74c3c)
                    .setTitle('🗑️ İstisna Kaldırıldı')
                    .setDescription(`<@${userId}> kullanıcısının guard istisnası **kaldırıldı**.`)
                    .addFields(
                        { name: '📋 Güncel İstisna Listesi', value: remaining || 'Liste boş', inline: false }
                    )
                    .setTimestamp()
                    .setFooter({ text: `Kaldıran: ${interaction.user.tag}` }),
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


