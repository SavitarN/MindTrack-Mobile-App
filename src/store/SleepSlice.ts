import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { calculateStreak } from '../../utils/calculateSleepStreak';
export interface SleepLog {
  id: string;
  date: string;
  bed: string;
  wake: string;
  hours: number;
}

interface SleepState {
  logs: SleepLog[];
  streak: number;
  loading: boolean;
  error: string | null;
}

const initialState: SleepState = {
  logs: [],
  streak: 0,
  loading: false,
  error: null,
};
// Fetch sleep logs
export const fetchSleepLogs = createAsyncThunk(
  'sleep/fetchLogs',
  async (_, { rejectWithValue }) => {
    try {
      const user = auth().currentUser;
      if (!user) throw new Error('No user logged in');

      const snapshot = await firestore()
        .collection('users')
        .doc(user.uid)
        .collection('sleepLogs')
        .orderBy('date', 'desc')
        .get();

      const logs: SleepLog[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as SleepLog[];

      return logs;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  },
);
export const fetchSleepStreak = createAsyncThunk(
  'sleep/fetchStreak',
  async () => {
    const user = auth().currentUser;
    if (!user) throw new Error('No user logged in');

    const streakRef = firestore()
      .collection('users')
      .doc(user.uid)
      .collection('stats')
      .doc('streak'); // or 'sleepStreak' if you prefer a separate doc

    const doc = await streakRef.get();

    if (!doc.exists) {
      // Default streak object
      const defaultStreak = {
        sleepStreak: {
          lastSleepDate: null,
          sleepStreakCount: 0,
          longestSleepStreak: 0,
        },
      };
      await streakRef.set(defaultStreak);
      return 0; // streak is 0 days
    }

    // You might want to recalc streakCount if logs exist:
    const data = doc.data();
    const count = data?.sleepStreak?.sleepStreakCount ?? 0;
    return count;
  },
);

// Add a new sleep log
export const addSleepLogToFirestore = createAsyncThunk(
  'sleep/addLog',
  async (log: Omit<SleepLog, 'id'>, { rejectWithValue }) => {
    try {
      const user = auth().currentUser;
      if (!user) throw new Error('No user logged in');

      const docRef = firestore()
        .collection('users')
        .doc(user.uid)
        .collection('sleepLogs')
        .doc(log.date);

      await docRef.set({
        ...log,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      // Update sleep streak in stats
      const statsRef = firestore()
        .collection('users')
        .doc(user.uid)
        .collection('stats')
        .doc('streak');
      const statsDoc = await statsRef.get();
      const statsData = statsDoc.exists ? statsDoc.data() : {};

      const lastSleepDate = statsData?.streak?.sleepStreak?.lastSleepDate
        ? statsData.streak.sleepStreak.lastSleepDate.toDate()
        : null;
      const today = new Date(log.date);

      let sleepStreakCount = 1;
      let longestSleepStreak =
        statsData?.streak?.sleepStreak?.longestSleepStreak || 1;

      if (lastSleepDate) {
        const diff =
          (today.getTime() - lastSleepDate.getTime()) / (1000 * 60 * 60 * 24);

        if (diff === 1) {
          sleepStreakCount =
            (statsData.streak.sleepStreak.sleepStreakCount || 1) + 1;
        } else if (diff > 1) {
          sleepStreakCount = 1;
        }

        if (sleepStreakCount > longestSleepStreak) {
          longestSleepStreak = sleepStreakCount;
        }
      }
      await statsRef.set(
        {
          sleepStreak: {
            lastSleepDate: firestore.Timestamp.fromDate(today),
            sleepStreakCount,
            longestSleepStreak,
          },
        },
        { merge: true },
      );

      return { ...log, id: log.date };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  },
);

const sleepSlice = createSlice({
  name: 'sleep',
  initialState,
  reducers: {
    clearSleep(state) {
      state.logs = [];
      state.streak = 0;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(addSleepLogToFirestore.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addSleepLogToFirestore.fulfilled, (state, action) => {
        state.logs.unshift(action.payload);
        state.streak = calculateStreak(state.logs);
        state.loading = false;
      })
      .addCase(addSleepLogToFirestore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchSleepLogs.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSleepLogs.fulfilled, (state, action) => {
        state.logs = action.payload;
        state.streak = calculateStreak(state.logs);
        state.loading = false;
      })
      .addCase(fetchSleepLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchSleepStreak.fulfilled, (state, action) => {
        state.streak = action.payload;
      });
  },
});

export const { clearSleep } = sleepSlice.actions;
export default sleepSlice.reducer;
