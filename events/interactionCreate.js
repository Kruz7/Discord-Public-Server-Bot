const ekipsystem = require('../commands/ekipsystem');

module.exports = {
    name: 'interactionCreate',
    once: false,

    async execute(interaction, client) {

        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;
            try {
                await command.execute(interaction, client);
            } catch (err) {
                console.error(`[Command Error] /${interaction.commandName}:`, err);
                const payload = {
                    content: '❌ Komut çalıştırılırken bir hata oluştu.',
                    ephemeral: true,
                };
                try {
                    if (interaction.deferred || interaction.replied) {
                        await interaction.followUp(payload);
                    } else {
                        await interaction.reply(payload);
                    }
                } catch (_) { }
            }
            return;
        }

        if (interaction.isButton()) {
            if (interaction.customId === 'ekip_basvur') {
                await ekipsystem.handleButton(interaction, client);
            }
            return;
        }

        if (interaction.isModalSubmit()) {
            if (interaction.customId === 'ekip_form') {
                await ekipsystem.handleModal(interaction, client);
            }
            return;
        }
    },
};


