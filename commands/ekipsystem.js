const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
} = require('discord.js');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ekipsystem')
        .setDescription('Ekip başvuru panelini kurar')
        .addStringOption(opt =>
            opt.setName('log_kanal_id')
                .setDescription('Başvuruların gönderileceği log kanalı ID\'si (opsiyonel)')
                .setRequired(false)
        ),

    async execute(interaction, client) {
        if (!config.ownerIds.includes(interaction.member.id)) {
            return interaction.reply({ embeds: [noPermEmbed()], flags: 64 });
        }

        const logChannelId = interaction.options.getString('log_kanal_id');

        if (logChannelId) {
            const logChannel = interaction.guild.channels.cache.get(logChannelId);
            if (!logChannel || !logChannel.isTextBased()) {
                return interaction.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor(0xe74c3c)
                            .setTitle('❌ Geçersiz Log Kanalı')
                            .setDescription(`\`${logChannelId}\` ID'li geçerli bir metin kanalı bulunamadı.`)
                            .setTimestamp(),
                    ],
                    flags: 64,
                });
            }
        }

        const panelEmbed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle('📋 Ekip Başvuru Paneli')
            .setDescription(
                '> Ekibimize katılmak mı istiyorsun?\n\n' +
                'Aşağıdaki **Başvur** butonuna tıklayarak başvuru formunu doldurabilirsin.\n' +
                'Başvurun incelendikten sonra en kısa sürede geri dönüş yapılacaktır.\n\n' +
                '**📌 Dikkat edilmesi gerekenler:**\n' +
                '• Bilgilerini eksiksiz ve doğru gir\n' +
                '• Ciddi olmayan başvurular reddedilir\n' +
                '• Her üye yalnızca bir kez başvurabilir'
            )
            .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
            .setTimestamp()
            .setFooter({ text: interaction.guild.name + ' • Ekip Başvurusu' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ekip_basvur')
                .setLabel('📝 Başvur')
                .setStyle(ButtonStyle.Primary),
        );

        const panelMsg = await interaction.channel.send({ embeds: [panelEmbed], components: [row] });

        if (logChannelId) {
            client.ekipLogChannels.set(panelMsg.id, logChannelId);
        }

        return interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setColor(0x2ecc71)
                    .setTitle('✅ Ekip Paneli Kuruldu')
                    .setDescription('Başvuru paneli bu kanala başarıyla gönderildi.')
                    .addFields(
                        { name: '📌 Panel', value: `[Mesaja Git](${panelMsg.url})`, inline: true },
                        { name: '📬 Log Kanalı', value: logChannelId ? `<#${logChannelId}>` : 'Belirlenmedi', inline: true }
                    )
                    .setTimestamp(),
            ],
            flags: 64,
        });
    },

    async handleButton(interaction, client) {
        if (!interaction.isButton() || interaction.customId !== 'ekip_basvur') return;

        const modal = new ModalBuilder()
            .setCustomId('ekip_form')
            .setTitle('📋 Ekip Başvuru Formu');

        const adInput = new TextInputBuilder()
            .setCustomId('ekip_ad')
            .setLabel('Adın')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Örn: Ahmet')
            .setRequired(true)
            .setMaxLength(50);

        const oyunlarInput = new TextInputBuilder()
            .setCustomId('ekip_oyunlar')
            .setLabel('Oynadığın Oyunlar')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('Örn: Valorant, CS2, Minecraft...')
            .setRequired(true)
            .setMaxLength(500);

        const nedenInput = new TextInputBuilder()
            .setCustomId('ekip_neden')
            .setLabel('Neden ekibimize katılmak istiyorsun?')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('Motivasyonunu ve hedeflerini anlat...')
            .setRequired(true)
            .setMaxLength(500);

        modal.addComponents(
            new ActionRowBuilder().addComponents(adInput),
            new ActionRowBuilder().addComponents(oyunlarInput),
            new ActionRowBuilder().addComponents(nedenInput),
        );

        await interaction.showModal(modal);
    },

    async handleModal(interaction, client) {
        if (!interaction.isModalSubmit() || interaction.customId !== 'ekip_form') return;

        const ad = interaction.fields.getTextInputValue('ekip_ad');
        const oyunlar = interaction.fields.getTextInputValue('ekip_oyunlar');
        const neden = interaction.fields.getTextInputValue('ekip_neden');

        let logChannelId = null;
        for (const [, channelId] of client.ekipLogChannels) {
            logChannelId = channelId;
            break;
        }

        const avatarURL = interaction.user.displayAvatarURL({ dynamic: true, size: 256 });
        const now = Math.floor(Date.now() / 1000);

        const resultEmbed = new EmbedBuilder()
            .setColor(0x5865f2)
            .setAuthor({
                name: `${interaction.user.tag} — Ekip Başvurusu`,
                iconURL: avatarURL,
            })
            .setTitle('📬 Yeni Ekip Başvurusu Geldi!')
            .setThumbnail(avatarURL)
            .setDescription(`<@${interaction.user.id}> adlı kullanıcı ekibe katılmak için başvurdu.`)
            .addFields(
                { name: '👤 Kullanıcı', value: `<@${interaction.user.id}>\n\`${interaction.user.tag}\``, inline: true },
                { name: '🆔 ID', value: `\`${interaction.user.id}\``, inline: true },
                { name: '📅 Başvuru Tarihi', value: `<t:${now}:F>`, inline: false },
                { name: '📛 Ad', value: ad, inline: true },
                { name: '🎮 Oynadığı Oyunlar', value: oyunlar, inline: false },
                { name: '💬 Katılma Nedeni', value: neden, inline: false },
            )
            .setImage(null)
            .setTimestamp()
            .setFooter({
                text: `${interaction.guild.name} • Ekip Başvuru Sistemi`,
                iconURL: interaction.guild.iconURL({ dynamic: true }),
            });

        if (logChannelId) {
            const logChannel = interaction.guild.channels.cache.get(logChannelId);
            if (logChannel) {
                await logChannel.send({ embeds: [resultEmbed] });
            }
        }

        await interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setColor(0x2ecc71)
                    .setTitle('✅ Başvurun Alındı!')
                    .setDescription('Başvurun başarıyla iletildi. En kısa sürede incelenecektir.')
                    .setTimestamp(),
            ],
            flags: 64,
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


