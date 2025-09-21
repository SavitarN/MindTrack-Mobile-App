import { SleepLog } from '../src/store/SleepSlice';
export const calculateStreak = (logs: SleepLog[]): number => {
  if (!logs.length) return 0;

  const sorted = [...logs].sort((a, b) => (a.date < b.date ? 1 : -1));
  let streak = 1;
  let prevDate = new Date(sorted[0].date);

  for (let i = 1; i < sorted.length; i++) {
    const currentDate = new Date(sorted[i].date);
    const diffDays =
      (prevDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      streak++;
      prevDate = currentDate;
    } else {
      break;
    }
  }

  return streak;
};
