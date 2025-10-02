const calculateGainLoss = (closes: any) => {
  const gainLoss = [];
  for (let i = 1; i < closes?.length; i++) {
    gainLoss.push(closes[i] - closes[i - 1]);
  }

  return gainLoss;
};

const calculateAverageGain = (gainLoss: any, period: any) => {
  let totalGain = 0;

  for (let i = 0; i < period; i++) {
    if (gainLoss[i] > 0) {
      totalGain += gainLoss[i];
    }
  }

  const averageGain = totalGain / period;

  return averageGain;
};

const calculateAverageLoss = (gainLoss: any, period: any) => {
  let totalLoss = 0;

  for (let i = 0; i < period; i++) {
    if (gainLoss[i] < 0) {
      totalLoss += Math.abs(gainLoss[i]);
    }
  }

  const averageLoss = totalLoss / period;

  return averageLoss;
};

export const calculateRSI = (closes: any, period = 14) => {
  const gainLoss = calculateGainLoss(closes);
  const avgGain = calculateAverageGain(gainLoss, period);
  const avgLoss = calculateAverageLoss(gainLoss, period);
  const relativeStrength = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + relativeStrength);
  return rsi;
};
