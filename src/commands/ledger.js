const { SlashCommandBuilder } = require("discord.js");
const { db } = require("../db");

function fmtWon(n) {
  return `${Number(n).toLocaleString("ko-KR")}원`;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("장부")
    .setDescription("장부에 항목/금액을 기록합니다.")
    .addStringOption(o =>
      o.setName("항목")
        .setDescription("업무 항목")
        .setRequired(true)
        .addChoices(
          { name: "차량압류", value: "차량압류" },
          { name: "방탄타이어", value: "방탄타이어" },
          { name: "기타", value: "기타" }
        )
    )
    .addIntegerOption(o =>
      o.setName("금액")
        .setDescription("정수 금액")
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction) {
    const item = interaction.options.getString("항목", true);
    const amount = interaction.options.getInteger("금액", true);

    db().prepare(
      "INSERT INTO transactions (guild_id, user_id, item, amount) VALUES (?, ?, ?, ?)"
    ).run(String(interaction.guildId), String(interaction.user.id), item, amount);

    await interaction.reply({
      content: `✅ 기록 완료\n- 항목: ${item}\n- 금액: ${fmtWon(amount)}`,
      ephemeral: true
    });
  }
};
