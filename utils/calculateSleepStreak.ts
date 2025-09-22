import { SleepLog } from '../src/store/SleepSlice';
export const calculateStreak = (logs: SleepLog[]): number => {
  if (logs.length === 0) return 0;

  // Sort logs descending by date
  const sorted = [...logs].sort((a, b) => (a.date < b.date ? 1 : -1));

  let streak = 1;

  for (let i = 1; i < sorted.length; i++) {
    const prevDate = new Date(sorted[i - 1].date);
    const currDate = new Date(sorted[i].date);

    prevDate.setHours(0, 0, 0, 0);
    currDate.setHours(0, 0, 0, 0);

    const diffDays =
      (prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};
