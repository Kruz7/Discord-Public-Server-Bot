const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rolsay')
        .setDescription('Belirtilen roldeki tüm üyeleri listeler')
        .addRoleOption(opt =>
            opt.setName('rol')
                .setDescription('Üyeleri listelenecek rol')
                .setRequired(true)
        ),

    async execute(interaction, client) {
        const member = interaction.member;
        const hasPermission =
            config.ownerIds.includes(member.id) ||
            member.roles.cache.some(r => config.allowedRoleIds.includes(r.id));

        if (!hasPermission) {
            return interaction.reply({
                embeds: [noPermEmbed()],
                flags: 64,
            });
        }

        await interaction.deferReply();

        const role = interaction.options.getRole('rol');
        await interaction.guild.members.fetch();
        const members = role.members;

        if (members.size === 0) {
            return interaction.editReply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0xf39c12)
                        .setTitle('⚠️ Sonuç Bulunamadı')
                        .setDescription(`**${role.name}** rolünde hiç üye bulunmuyor.`)
                        .setTimestamp(),
                ],
            });
        }

        const list = members.map(m => `• <@${m.id}> \`${m.user.tag}\``);
        const chunks = [];
        for (let i = 0; i < list.length; i += 20) chunks.push(list.slice(i, i + 20));

        const embed = new EmbedBuilder()
            .setColor(role.color || 0x5865f2)
            .setTitle(`📋 ${role.name} — Üye Listesi`)
            .setDescription(`Toplam **${members.size}** üye bu rolde.`)
            .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
            .setTimestamp()
            .setFooter({ text: interaction.guild.name });

        chunks.forEach((chunk, i) => {
            embed.addFields({
                name: chunks.length > 1 ? `Üyeler (${i + 1}/${chunks.length})` : 'Üyeler',
                value: chunk.join('\n'),
                inline: false,
            });
        });

        return interaction.editReply({ embeds: [embed] });
    },
};

function noPermEmbed() {
    return new EmbedBuilder()
        .setColor(0xe74c3c)
        .setTitle('🚫 Yetersiz İzin')
        .setDescription('Bu komutu kullanmaya yetkiniz bulunmuyor.')
        .setTimestamp();
}


