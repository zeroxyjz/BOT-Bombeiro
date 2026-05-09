const {
  SlashCommandBuilder,
  ContainerBuilder,
  TextDisplayBuilder,
  SectionBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('anuncio')
    .setDescription('Sistema de anúncio'),

  async execute(interaction) {

    const button = new ButtonBuilder()
      .setCustomId('abrir_anuncio')
      .setLabel('Criar Anúncio')
      .setStyle(ButtonStyle.Secondary);

    const container = new ContainerBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder()
          .setContent('## Sistema de Anúncio')
      )
      .addSectionComponents(
        new SectionBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder()
              .setContent('Clique no botão ao lado para criar um anúncio.')
          )
          .setButtonAccessory(button)
      );

    await interaction.reply({
      components: [container],
      flags: MessageFlags.IsComponentsV2
    });
  }
};