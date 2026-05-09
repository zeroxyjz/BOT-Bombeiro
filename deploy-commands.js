require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('fs');

const TOKEN = process.env.DISCORD_BOT_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;

if (!TOKEN || !CLIENT_ID) {
  console.error('Defina DISCORD_BOT_TOKEN e DISCORD_CLIENT_ID no arquivo .env');
  process.exit(1);
}

const commands = [];
const commandFiles = fs.readdirSync('./commands');

for (const file of commandFiles) {
  const command = require(`./commands/${file}`);
  commands.push(command.data.toJSON());
}

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {

    console.log('Iniciando deploy GLOBAL...');

    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands }
    );

    console.log('Comandos globais registrados!');

  } catch (error) {
    console.error(error);
  }
})();
