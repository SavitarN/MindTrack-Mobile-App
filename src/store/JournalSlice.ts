// src/store/JournalSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { stickers } from '../constants/stickers';
// Journal entry type
export type JournalEntry = {
  id?: string;
  entryText: string;
  createdAt: any;
  mood?: string;
};

// Streak type
export type Streak = {
  streakCount: number;
  lastJournalDate: any; // Firestore Timestamp
  longestStreak: number;
};

// Slice state
type JournalState = {
  entries: JournalEntry[];
  streak: Streak;
  stickersUnlocked: string[];
  loading: boolean;
  error: string | null;
};

const initialState: JournalState = {
  entries: [],
  streak: { streakCount: 0, lastJournalDate: null, longestStreak: 0 },
  stickersUnlocked: [],
  loading: false,
  error: null,
};

const normalizeStreak = (data: any): Streak => ({
  streakCount: data?.streakCount ?? 0,
  lastJournalDate: data?.lastJournalDate ?? null,
  longestStreak: data?.longestStreak ?? 0,
});

// Thunk: fetch user streak
export const fetchUserStreak = createAsyncThunk(
  'journal/fetchStreak',
  async () => {
    const user = auth().currentUser;
    if (!user) throw new Error('No user logged in');

    const doc = await firestore()
      .collection('users')
      .doc(user.uid)
      .collection('stats')
      .doc('streak')
      .get();

    return doc.exists ? normalizeStreak(doc.data()) : normalizeStreak(null);
  },
);

// Thunk: add journal entry & update streak
export const addJournalEntry = createAsyncThunk(
  'journal/add',
  async (
    entry: Omit<JournalEntry, 'id' | 'createdAt'>,
    { rejectWithValue, getState },
  ) => {
    try {
      const user = auth().currentUser;
      if (!user) throw new Error('No user logged in');

      // get last selected mood from redux
      const state: any = getState();
      const lastMood = state.mood.lastSelectedMood ?? 'neutral';
      // Add journal entry
      const docRef = await firestore()
        .collection('users')
        .doc(user.uid)
        .collection('journals')
        .add({
          ...entry,
          mood: lastMood,
          createdAt: firestore.FieldValue.serverTimestamp(),
        });

      const newDoc = await docRef.get();
      const data = newDoc.data();

      // Update streak
      const streakRef = firestore()
        .collection('users')
        .doc(user.uid)
        .collection('stats')
        .doc('streak');

      const streakDoc = await streakRef.get();
      let streak: Streak = streakDoc.exists
        ? normalizeStreak(streakDoc.data())
        : normalizeStreak(null);

      const today = new Date();
      const lastDate =
        streak.lastJournalDate && streak.lastJournalDate.toDate
          ? streak.lastJournalDate.toDate()
          : null;

      if (lastDate) {
        const diffDays = Math.floor(
          (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24),
        );
        if (diffDays === 1) {
          streak.streakCount += 1; // consecutive day
        } else if (diffDays > 1) {
          streak.streakCount = 1; // streak broken
        }
      } else {
        streak.streakCount = 1; // first entry
      }

      streak.lastJournalDate = firestore.Timestamp.fromDate(today);
      streak.longestStreak = Math.max(streak.longestStreak, streak.streakCount);

      await streakRef.set(streak);

      const createdAt = data?.createdAt?.toDate?.() ?? new Date();

      return {
        entry: {
          id: docRef.id,
          entryText: data?.entryText ?? entry.entryText,
          createdAt,
          mood: lastMood,
        } as JournalEntry,
        streak,
      };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  },
);
// Thunk: fetch journal entries
export const fetchJournalEntries = createAsyncThunk(
  'journal/fetchEntries',
  async (_, { rejectWithValue }) => {
    try {
      const user = auth().currentUser;
      if (!user) throw new Error('No user logged in');

      const snapshot = await firestore()
        .collection('users')
        .doc(user.uid)
        .collection('journals')
        .orderBy('createdAt', 'desc')
        .get();

      const entries: JournalEntry[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          entryText: data.entryText,
          createdAt: data.createdAt?.toDate() ?? new Date(),
          mood: data.mood,
        };
      });

      return entries;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  },
);

// Slice
const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {
    clearJournal(state) {
      state.entries = [];
      state.streak = {
        streakCount: 0,
        lastJournalDate: null,
        longestStreak: 0,
      };
    },
  },
  extraReducers: builder => {
    builder
      // Add Journal Entry
      .addCase(addJournalEntry.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        addJournalEntry.fulfilled,
        (
          state,
          action: PayloadAction<{ entry: JournalEntry; streak: Streak }>,
        ) => {
          state.entries.unshift(action.payload.entry);
          state.streak = action.payload.streak;
          stickers.forEach(sticker => {
            if (
              action.payload.streak.streakCount >= sticker.requiredStreak &&
              !state.stickersUnlocked.includes(sticker.id)
            ) {
              state.stickersUnlocked.push(sticker.id);
            }
          });
          state.loading = false;
        },
      )
      .addCase(addJournalEntry.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Fetch Streak
      .addCase(fetchUserStreak.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchUserStreak.fulfilled,
        (state, action: PayloadAction<Streak>) => {
          state.streak = action.payload;
          state.loading = false;

          stickers.forEach(sticker => {
            if (
              action.payload.streakCount >= sticker.requiredStreak &&
              !state.stickersUnlocked.includes(sticker.id)
            ) {
              state.stickersUnlocked.push(sticker.id);
            }
          });

          state.loading = false;
        },
      )
      .addCase(fetchUserStreak.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch streak';
      })

      .addCase(fetchJournalEntries.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchJournalEntries.fulfilled,
        (state, action: PayloadAction<JournalEntry[]>) => {
          state.entries = action.payload;
          state.loading = false;
        },
      )
      .addCase(fetchJournalEntries.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// Exports
export const { clearJournal } = journalSlice.actions;
export default journalSlice.reducer;
