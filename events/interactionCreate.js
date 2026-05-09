const {
  ContainerBuilder,
  SectionBuilder,
  TextDisplayBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField,
  MessageFlags
} = require('discord.js');

module.exports = async (interaction) => {

  try {

    if (interaction.isButton() && interaction.customId === 'abrir_anuncio') {

      return interaction.client.rest.post(
        `/interactions/${interaction.id}/${interaction.token}/callback`,
        {
          body: {
            type: 9,
            data: {
              custom_id: 'modal_anuncio',
              title: 'Criar Anúncio',
              components: [
                {
                  type: 18,
                  label: "Tipo de envio",
                  component: {
                    type: 3,
                    custom_id: "tipo_envio",
                    options: [
                      { label: "Privado", value: "dm" },
                      { label: "Canal", value: "canal" }
                    ],
                    required: true
                  }
                },
                {
                  type: 18,
                  label: "Mensagem",
                  component: {
                    type: 4,
                    custom_id: "mensagem",
                    style: 2,
                    required: true
                  }
                }
              ]
            }
          }
        }
      );
    }

    if (interaction.isModalSubmit() && interaction.customId === 'modal_anuncio') {

      let tipo, mensagem;

      for (const row of interaction.components ?? []) {
        const comp = row.components?.[0] || row.component;
        if (!comp) continue;

        if (comp.customId === 'tipo_envio') tipo = comp.values?.[0];
        if (comp.customId === 'mensagem') mensagem = comp.value;
      }

      interaction.client.anuncios ||= new Map();

      interaction.client.anuncios.set(interaction.user.id, {
        tipo,
        mensagem,
        publico: null,
        canal: null,
        role: null,
        users: null
      });

      let mensagemAtual = '## Configurar Anúncio\n\n';
      
      if (tipo === 'canal') {
        mensagemAtual += 'Selecione o canal para enviar o anúncio.';
        
        const container = new ContainerBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(mensagemAtual)
          )
          .addSectionComponents(
            new SectionBuilder()
              .addTextDisplayComponents(
                new TextDisplayBuilder().setContent('Selecionar canal')
              )
              .setButtonAccessory(
                new ButtonBuilder()
                  .setCustomId('config_canal')
                  .setLabel('Escolher Canal')
                  .setStyle(ButtonStyle.Secondary)
              )
          );

        return interaction.reply({
          components: [container],
          flags: MessageFlags.IsComponentsV2,
          ephemeral: true
        });
      }

      mensagemAtual += 'Escolha o público antes de enviar.';

      const container = new ContainerBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `## Configurar Anúncio\n\nEscolha o público antes de enviar.`
          )
        )
        .addSectionComponents(
          new SectionBuilder()
            .addTextDisplayComponents(
              new TextDisplayBuilder().setContent('Selecionar público')
            )
            .setButtonAccessory(
              new ButtonBuilder()
                .setCustomId('config_publico')
                .setLabel('Configurar')
                .setStyle(ButtonStyle.Secondary)
            )
        )
        .addSectionComponents(
        new SectionBuilder()
          .addTextDisplayComponents(
            new TextDisplayBuilder()
              .setContent('Enviar anúncio')
          )
          .setButtonAccessory(
            new ButtonBuilder()
              .setCustomId('enviar_anuncio')
              .setLabel('Enviar')
              .setStyle(ButtonStyle.Success)
          )
      );

      return interaction.reply({
        components: [container],
        flags: MessageFlags.IsComponentsV2,
        ephemeral: true
      });
    }

    if (interaction.isButton() && interaction.customId === 'config_canal') {

      return interaction.reply({
        components: [
          {
            type: 1,
            components: [
              {
                type: 8,
                custom_id: 'select_canal',
                placeholder: 'Selecione um canal',
                min_values: 1,
                max_values: 1
              }
            ]
          }
        ],
        ephemeral: true
      });
    }

    if (interaction.isChannelSelectMenu() && interaction.customId === 'select_canal') {

      if (!interaction.values || interaction.values.length === 0) {
        return interaction.reply({
          content: 'Por favor, selecione um canal.',
          ephemeral: true
        });
      }

      const canalId = interaction.values[0];
      const data = interaction.client.anuncios.get(interaction.user.id);
      if (!data) {
        return interaction.reply({
          content: 'Sessão expirada. Comece novamente.',
          ephemeral: true
        });
      }

      data.canal = canalId;
      data.publico = 'todos';

      const container = new ContainerBuilder()
        .addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `Canal definido: <#${canalId}>`
          )
        )
        .addSectionComponents(
          new SectionBuilder()
            .addTextDisplayComponents(
              new TextDisplayBuilder()
                .setContent('Enviar anúncio')
            )
            .setButtonAccessory(
              new ButtonBuilder()
                .setCustomId('enviar_anuncio')
                .setLabel('Enviar')
                .setStyle(ButtonStyle.Success)
            )
        );

      return interaction.update({
        components: [container],
        flags: MessageFlags.IsComponentsV2
      });
    }

    if (interaction.isButton() && interaction.customId === 'config_publico') {

      return interaction.reply({
        components: [
          {
            type: 1,
            components: [
              {
                type: 3,
                custom_id: 'select_publico',
                placeholder: 'Escolha o tipo de público',
                options: [
                  { label: 'Todos', value: 'todos' },
                  { label: 'Cargo', value: 'cargo' },
                  { label: 'Usuários', value: 'users' }
                ]
              }
            ]
          }
        ],
        ephemeral: true
      });
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'select_publico') {

      const escolha = interaction.values[0];
      const data = interaction.client.anuncios.get(interaction.user.id);
      if (!data) return;

      data.publico = escolha;

      if (escolha === 'todos') {
        data.role = null;
        data.users = null;
        data.canal = null;
        return interaction.update({
          content: 'Público definido: TODOS',
          components: []
        });
      }

      if (escolha === 'cargo') {
        return interaction.update({
          components: [
            {
              type: 1,
              components: [
                {
                  type: 6,
                  custom_id: 'select_role',
                  placeholder: 'Selecione o cargo',
                  min_values: 1,
                  max_values: 1
                }
              ]
            }
          ]
        });
      }

      if (escolha === 'users') {
        return interaction.update({
          content: 'Selecione os usuários:',
          components: [
            {
              type: 1,
              components: [
                {
                  type: 5,
                  custom_id: 'select_users',
                  placeholder: 'Selecione usuários',
                  min_values: 1,
                  max_values: 10
                }
              ]
            }
          ]
        });
      }
    }

    if (interaction.isRoleSelectMenu() && interaction.customId === 'select_role') {

      if (!interaction.values || interaction.values.length === 0) {
        return interaction.reply({
          content: 'Por favor, selecione um cargo.',
          ephemeral: true
        });
      }

      const roleId = interaction.values[0];
      const data = interaction.client.anuncios.get(interaction.user.id);
      if (!data) {
        return interaction.reply({
          content: 'Sessão expirada. Comece novamente.',
          ephemeral: true
        });
      }

      data.role = roleId;

      return interaction.update({
        content: `Cargo definido: <@&${roleId}>`,
        components: []
      });
    }

    if (interaction.isUserSelectMenu() && interaction.customId === 'select_users') {

      if (!interaction.values || interaction.values.length === 0) {
        return interaction.reply({
          content: 'Por favor, selecione usuários.',
          ephemeral: true
        });
      }

      const users = interaction.values;
      const data = interaction.client.anuncios.get(interaction.user.id);
      if (!data) {
        return interaction.reply({
          content: 'Sessão expirada. Comece novamente.',
          ephemeral: true
        });
      }

      data.users = users;

      return interaction.update({
        content: `Usuários definidos: ${users.map(u => `<@${u}>`).join(', ')}`,
        components: []
      });
    }

    if (interaction.isButton() && interaction.customId === 'enviar_anuncio') {

      const data = interaction.client.anuncios.get(interaction.user.id);

      if (!data || !data.publico) {
        return interaction.reply({
          content: 'Configure o público primeiro.',
          ephemeral: true
        });
      }

      let membros = [];

      if (data.publico === 'todos') {
        membros = interaction.guild.members.cache.filter(m => !m.user.bot);
      }

      if (data.publico === 'cargo') {
        membros = interaction.guild.members.cache.filter(m => m.roles.cache.has(data.role));
      }

      if (data.publico === 'users') {
        membros = data.users.map(id => interaction.guild.members.cache.get(id)).filter(Boolean);
      }

      if (data.tipo === 'dm') {

        let enviados = 0;

        const membrosArray = Array.from(membros.values());

        for (const m of membrosArray) {
          if (!m) continue;
          try {
            await m.send(`📢**Anuncio - Bombeiro**\n ${data.mensagem}`);
            enviados++;
          } catch (e) {
            console.error(`Erro ao enviar DM para ${m.user.tag}:`, e);
          }
        }

        interaction.client.anuncios.delete(interaction.user.id);

        return interaction.reply({
          content: `Enviado para ${enviados} membros.`,
          ephemeral: true
        });
      }

      if (data.tipo === 'canal') {

        if (!data.canal) {
          return interaction.reply({
            content: 'Selecione o canal para enviar.',
            ephemeral: true
          });
        }

        try {
          const canal = await interaction.client.channels.fetch(data.canal);
          if (canal && canal.isSendable?.()) {
            await canal.send(`**Anuncio - Bombeiro**\n ${data.mensagem}`);
          }
        } catch (e) {
          console.error('Erro ao enviar mensagem:', e);
          return interaction.reply({
            content: 'Erro ao enviar mensagem no canal.',
            ephemeral: true
          });
        }

        interaction.client.anuncios.delete(interaction.user.id);

        return interaction.reply({
          content: 'Anúncio enviado no canal.',
          ephemeral: true
        });
      }
    }

  } catch (err) {

    console.error('[ERRO]', err);

    if (!interaction.replied && !interaction.deferred) {
      try {
        await interaction.reply({
          content: 'Erro interno.',
          ephemeral: true
        });
      } catch {}
    }
  }
};