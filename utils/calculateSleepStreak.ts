import { SleepLog } from '../src/store/SleepSlice';
export const calculateStreak = (logs: SleepLog[]): number => {
  if (logs.length === 0) return 0;

  // Sort logs by date descending
  const sorted = [...logs].sort((a, b) => (a.date < b.date ? 1 : -1));

  let streak = 0;
  let today = new Date();
  today.setHours(0, 0, 0, 0); // start of today

  for (let i = 0; i < sorted.length; i++) {
    const logDate = new Date(sorted[i].date);
    logDate.setHours(0, 0, 0, 0);

    const diffDays = Math.round(
      (today.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (diffDays === streak) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};
