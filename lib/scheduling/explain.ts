import { RISK_LABEL } from "./risk";
import type { RankedLot, TurnExplanation } from "./types";

function lowerFirst(text: string): string {
  return text.length === 0 ? text : text[0].toLocaleLowerCase("id") + text.slice(1);
}

/**
 * "Mengapa giliran saya?" — satu sampai dua kalimat tanpa istilah teknis.
 *
 * Alasan penilaian (kadar air / lama sejak panen) diambil dari hasil `assessRisk`
 * agar petani melihat dasar keputusan yang sama dengan operator.
 */
export function explainTurn(
  targetId: string,
  ranked: RankedLot[],
  options: { newEstimate?: string } = {},
): TurnExplanation | null {
  const target = ranked.find((item) => item.lot.id === targetId);
  if (!target) return null;

  const primaryReason = target.reasons[0];
  const sentences: string[] = [
    `Gabah Anda berisiko ${RISK_LABEL[target.risk]} karena ${lowerFirst(primaryReason)}.`,
  ];

  const sameRisk = ranked.filter(
    (item) => item.lot.id !== target.lot.id && item.risk === target.risk,
  );

  if (options.newEstimate) {
    sentences.push(`Perkiraan giliran baru: ${options.newEstimate}.`);
  } else if (
    target.lot.isSmallFarmer &&
    sameRisk.some((item) => !item.lot.isSmallFarmer)
  ) {
    sentences.push(
      "Pada risiko yang sama, petani kecil didahulukan sesuai aturan yang disepakati.",
    );
  } else if (
    !target.lot.isSmallFarmer &&
    sameRisk.some((item) => item.lot.isSmallFarmer && item.rank < target.rank)
  ) {
    sentences.push(
      "Pada risiko yang sama, petani kecil terverifikasi didahulukan sesuai aturan yang disepakati.",
    );
  } else if (
    sameRisk.some(
      (item) =>
        item.rank < target.rank &&
        item.lot.isSmallFarmer === target.lot.isSmallFarmer &&
        item.lot.harvestDoneAt.getTime() < target.lot.harvestDoneAt.getTime(),
    )
  ) {
    sentences.push(
      "Di antara risiko yang sama, gabah yang lebih lama menunggu sejak panen didahulukan.",
    );
  } else if (
    sameRisk.some(
      (item) =>
        item.rank < target.rank &&
        item.lot.isSmallFarmer === target.lot.isSmallFarmer &&
        item.lot.harvestDoneAt.getTime() === target.lot.harvestDoneAt.getTime() &&
        item.lot.arrivedAt.getTime() < target.lot.arrivedAt.getTime(),
    )
  ) {
    sentences.push(
      "Pada risiko dan waktu tunggu yang sama, gabah yang tiba lebih dulu didahulukan.",
    );
  } else if (target.rank === 1) {
    sentences.push(
      "Giliran Anda berada di depan sesuai aturan risiko dan waktu tunggu yang disepakati.",
    );
  } else if (ranked.some((item) => item.rank < target.rank && item.risk !== target.risk)) {
    sentences.push("Gabah dengan risiko lebih tinggi didahulukan agar mutunya terjaga.");
  } else {
    sentences.push("Urutan mengikuti aturan prioritas yang disepakati.");
  }

  return {
    rank: target.rank,
    total: ranked.length,
    sentences,
    text: sentences.join(" "),
  };
}
