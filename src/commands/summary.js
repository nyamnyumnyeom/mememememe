const { SlashCommandBuilder } = require("discord.js");
const { db } = require("../db");

function fmtWon(n) {
  return `${Number(n).toLocaleString("ko-KR")}원`;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("정산")
    .setDescription("내 누적 처리 건수/금액을 확인합니다."),

  async execute(interaction) {
    const row = db().prepare(
      `SELECT COUNT(*) AS cnt, COALESCE(SUM(amount), 0) AS sum
       FROM transactions
       WHERE guild_id = ? AND user_id = ?`
    ).get(String(interaction.guildId), String(interaction.user.id));

    const cnt = Number(row?.cnt || 0);
    const sum = Number(row?.sum || 0);

    await interaction.reply({
      content: `📌 ${interaction.user.displayName} 정산\n- 처리 건수: ${cnt}건\n- 총 금액: ${fmtWon(sum)}`,
      ephemeral: true
    });
  }
};
