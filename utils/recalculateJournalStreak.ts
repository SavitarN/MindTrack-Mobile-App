// src/utils/recalculateJournalStreak.ts
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

export const recalcJournalStreak = async () => {
  try {
    const user = auth().currentUser;
    if (!user) throw new Error('No user logged in');

    const journalRef = firestore()
      .collection('users')
      .doc(user.uid)
      .collection('journals');

    const snapshot = await journalRef.orderBy('createdAt', 'desc').get();
    const journals = snapshot.docs.map(doc => doc.data());

    let streakCount = 0;
    let lastJournalDate: any = null;
    let longestStreak = 0;

    if (journals.length > 0) {
      const sorted = journals
        .map(j => j.createdAt.toDate())
        .sort((a, b) => b.getTime() - a.getTime());

      let tempStreak = 1;
      lastJournalDate = sorted[0];
      longestStreak = tempStreak;

      for (let i = 1; i < sorted.length; i++) {
        const diff =
          (sorted[i - 1].setHours(0, 0, 0, 0) -
            sorted[i].setHours(0, 0, 0, 0)) /
          (1000 * 60 * 60 * 24);

        if (diff === 1) {
          tempStreak += 1;
          longestStreak = Math.max(longestStreak, tempStreak);
        } else {
          tempStreak = 1;
        }
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const lastEntryDate = new Date(lastJournalDate);
      lastEntryDate.setHours(0, 0, 0, 0);
      streakCount =
        lastEntryDate.getTime() === today.getTime() ? tempStreak : 0;
    }

    // Update Firestore streak
    const streakRef = firestore()
      .collection('users')
      .doc(user.uid)
      .collection('stats')
      .doc('journalStreak');

    await streakRef.set(
      {
        streakCount,
        lastJournalDate: lastJournalDate
          ? firestore.Timestamp.fromDate(lastJournalDate)
          : null,
        longestStreak,
      },
      { merge: true },
    );

    console.log('Journal streak recalculated:', {
      streakCount,
      lastJournalDate,
      longestStreak,
    });
  } catch (err) {
    console.error('Failed to recalc journal streak:', err);
  }
};
