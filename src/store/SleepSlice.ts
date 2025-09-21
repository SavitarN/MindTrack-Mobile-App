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

// Add a new sleep log
export const addSleepLogToFirestore = createAsyncThunk(
  'sleep/addLog',
  async (log: Omit<SleepLog, 'id'>, { rejectWithValue }) => {
    try {
      const user = auth().currentUser;
      if (!user) throw new Error('No user logged in');

      const docRef = await firestore()
        .collection('users')
        .doc(user.uid)
        .collection('sleepLogs')
        .add({
          ...log,
          createdAt: firestore.FieldValue.serverTimestamp(),
        });

      return { ...log, id: docRef.id };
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
      });
  },
});

export const { clearSleep } = sleepSlice.actions;
export default sleepSlice.reducer;
