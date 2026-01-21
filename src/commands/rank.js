const { SlashCommandBuilder } = require("discord.js");
const { db } = require("../db");

function fmtWon(n) {
  return `${Number(n).toLocaleString("ko-KR")}원`;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("순위")
    .setDescription("전체 유저 순위를 표시합니다.")
    .addIntegerOption(o =>
      o.setName("top")
        .setDescription("표시할 인원 수 (기본 10, 최대 30)")
        .setRequired(false)
        .setMinValue(1)
        .setMaxValue(30)
    ),

  async execute(interaction) {
    const top = interaction.options.getInteger("top") ?? 10;

    const rows = db().prepare(
      `SELECT user_id, COUNT(*) AS cnt, COALESCE(SUM(amount), 0) AS sum
       FROM transactions
       WHERE guild_id = ?
       GROUP BY user_id
       ORDER BY cnt DESC, sum DESC
       LIMIT ?`
    ).all(String(interaction.guildId), top);

    if (!rows.length) {
      return interaction.reply({ content: "아직 기록된 장부가 없어요.", ephemeral: true });
    }

    const lines = rows.map((r, i) => {
      return `${i + 1}위) <@${r.user_id}> — ${Number(r.cnt)}건 / ${fmtWon(r.sum)}`;
    });

    await interaction.reply(`🏆 순위 TOP ${top}\n` + lines.join("\n"));
  }
};
