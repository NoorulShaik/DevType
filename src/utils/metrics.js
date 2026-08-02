export function calculateNetWPM(correctChars, elapsedSeconds) {
  if (elapsedSeconds <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  const wpm = (correctChars / 5) / minutes;
  return Math.max(0, Math.round(wpm));
}

export function calculateRawWPM(totalKeystrokes, elapsedSeconds) {
  if (elapsedSeconds <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  const rawWpm = (totalKeystrokes / 5) / minutes;
  return Math.max(0, Math.round(rawWpm));
}

export function calculateAccuracy(correctChars, totalKeystrokes) {
  if (totalKeystrokes <= 0) return 100;
  const accuracy = (correctChars / totalKeystrokes) * 100;
  return Math.min(100, Math.max(0, Math.round(accuracy * 10) / 10));
}

export function calculateConsistency(keystrokeTimes) {
  if (keystrokeTimes.length < 3) return 100;

  // Calculate intervals between consecutive keystrokes
  const intervals = [];
  for (let i = 1; i < keystrokeTimes.length; i++) {
    intervals.push(keystrokeTimes[i] - keystrokeTimes[i - 1]);
  }

  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  if (mean <= 0) return 100;

  const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
  const stdDev = Math.sqrt(variance);

  // Coefficient of variation (CV)
  const cv = stdDev / mean;
  
  // Convert CV to a 0-100% consistency score where lower variance = higher consistency
  const consistencyScore = Math.max(0, Math.min(100, 100 - cv * 50));
  return Math.round(consistencyScore);
}

export function getKeyAnalysis(keystrokeLogs) {
  // Aggregate error counts and response times by key character
  const charStats = {};

  keystrokeLogs.forEach((log) => {
    const char = log.expectedChar;
    if (!charStats[char]) {
      charStats[char] = { char, total: 0, errors: 0, totalTime: 0 };
    }
    charStats[char].total += 1;
    if (log.isError) {
      charStats[char].errors += 1;
    }
    if (log.duration) {
      charStats[char].totalTime += log.duration;
    }
  });

  const array = Object.values(charStats).map((item) => ({
    char: item.char === ' ' ? 'Space' : item.char === '\n' ? 'Enter' : item.char,
    accuracy: Math.round(((item.total - item.errors) / item.total) * 100),
    errors: item.errors,
    total: item.total,
    avgTime: item.total > 0 ? Math.round(item.totalTime / item.total) : 0
  }));

  // Sort by errors descending, then avgTime descending
  const slowestKeys = [...array].sort((a, b) => b.errors - a.errors || b.avgTime - a.avgTime).slice(0, 5);

  return { charStats: array, slowestKeys };
}
