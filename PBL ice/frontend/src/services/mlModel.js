// Simple client-side "ML" model for sea-level prediction.
// Uses linear regression over historical data and extrapolates to target years.

// Example historical data (year vs. relative sea level rise index).
const HISTORICAL_SERIES = [
  { year: 1993, sea_level_rise: 0 },
  { year: 2000, sea_level_rise: 6 },
  { year: 2005, sea_level_rise: 11 },
  { year: 2010, sea_level_rise: 18 },
  { year: 2015, sea_level_rise: 26 },
  { year: 2020, sea_level_rise: 36 },
  { year: 2024, sea_level_rise: 44 },
];

// Ordinary least squares line fit: y = a + b*x
function fitLinearRegression(points) {
  const n = points.length;
  if (n < 2) return { a: 0, b: 0 };

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;

  for (const p of points) {
    sumX += p.year;
    sumY += p.sea_level_rise;
    sumXY += p.year * p.sea_level_rise;
    sumX2 += p.year * p.year;
  }

  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return { a: 0, b: 0 };

  const b = (n * sumXY - sumX * sumY) / denom;
  const a = (sumY - b * sumX) / n;
  return { a, b };
}

function predictForYear(model, year) {
  return model.a + model.b * year;
}

// Public API: emulate backend payload structure so UI can stay unchanged.
export function runSeaLevelModel(targetYears = [2030, 2040, 2050]) {
  const model = fitLinearRegression(HISTORICAL_SERIES);

  const historical = HISTORICAL_SERIES;
  const predictions = targetYears.map((year) => ({
    year,
    predicted_sea_level_rise: predictForYear(model, year),
  }));

  return {
    historical,
    predictions,
    metadata: {
      modelType: 'LinearRegression (client-side)',
      trainedOnYears: [historical[0].year, historical[historical.length - 1].year],
    },
  };
}

