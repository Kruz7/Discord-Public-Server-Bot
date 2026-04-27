const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('guardekle')
        .setDescription('Guard korumasından istisna bir kullanıcı ekler')
        .addStringOption(opt =>
            opt.setName('discord_id')
                .setDescription('İstisna eklenecek kullanıcının Discord ID\'si')
                .setRequired(true)
        ),

    async execute(interaction, client) {
        if (!config.ownerIds.includes(interaction.member.id)) {
            return interaction.reply({ embeds: [noPermEmbed()], flags: 64 });
        }

        const userId = interaction.options.getString('discord_id').trim();

        if (!/^\d{17,19}$/.test(userId)) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xe74c3c)
                        .setTitle('❌ Geçersiz ID')
                        .setDescription('Lütfen geçerli bir Discord kullanıcı ID\'si girin (17-19 haneli numara).')
                        .setTimestamp(),
                ],
                flags: 64,
            });
        }

        if (client.guardWhitelist.has(userId)) {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xf39c12)
                        .setTitle('⚠️ Zaten Listede')
                        .setDescription(`<@${userId}> kullanıcısı zaten istisna listesinde.`)
                        .setTimestamp(),
                ],
                flags: 64,
            });
        }

        client.guardWhitelist.add(userId);

        const allWhitelist = [...client.guardWhitelist].map((id, i) => `${i + 1}. <@${id}> (\`${id}\`)`).join('\n');

        return interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setColor(0x2ecc71)
                    .setTitle('✅ İstisna Eklendi')
                    .setDescription(`<@${userId}> kullanıcısı guard korumasından **muaf tutuldu**.`)
                    .addFields(
                        { name: '📋 Güncel İstisna Listesi', value: allWhitelist || 'Boş', inline: false }
                    )
                    .setTimestamp()
                    .setFooter({ text: `Ekleyen: ${interaction.user.tag}` }),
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


