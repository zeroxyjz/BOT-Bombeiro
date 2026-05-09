require('dotenv').config();

const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

client.commands = new Collection();

const commandFiles = fs.readdirSync('./commands');

for (const file of commandFiles) {
  const cmd = require(`./commands/${file}`);
  client.commands.set(cmd.data.name, cmd);
}

client.on('interactionCreate', async (interaction) => {
  try {

    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (command) await command.execute(interaction);
    }

    require('./events/interactionCreate')(interaction);

  } catch (err) {
    console.error(err);
  }
});

const token = process.env.DISCORD_BOT_TOKEN;
if (!token) {
  console.error('Defina DISCORD_BOT_TOKEN no arquivo .env');
  process.exit(1);
}
client.login(token);