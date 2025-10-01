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
export const fetchJournalStreak = createAsyncThunk(
  'journal/fetchJournalStreak',
  async () => {
    const user = auth().currentUser;
    if (!user) throw new Error('No user logged in');

    const doc = await firestore()
      .collection('users')
      .doc(user.uid)
      .collection('stats')
      .doc('journalStreak')
      .get();

    return doc.exists ? normalizeStreak(doc.data()) : normalizeStreak(null);
  },
);

// Thunk: add journal entry & update streak
// Thunk: add journal entry & update journal streak
export const addJournalEntry = createAsyncThunk(
  'journal/add',
  async (
    entry: Omit<JournalEntry, 'id' | 'createdAt'>,
    { rejectWithValue, getState },
  ) => {
    try {
      const user = auth().currentUser;
      if (!user) throw new Error('No user logged in');

      // Get last selected mood from redux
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

      // Update journal streak
      const streakRef = firestore()
        .collection('users')
        .doc(user.uid)
        .collection('stats')
        .doc('journalStreak'); // separate doc

      const streakDoc = await streakRef.get();
      let journalStreak: Streak = streakDoc.exists
        ? normalizeStreak(streakDoc.data())
        : normalizeStreak(null);

      const today = new Date();
      const lastDate =
        journalStreak.lastJournalDate && journalStreak.lastJournalDate.toDate
          ? journalStreak.lastJournalDate.toDate()
          : null;

      // Normalize dates to ignore time
      const todayDate = new Date(today);
      todayDate.setHours(0, 0, 0, 0);

      if (lastDate) {
        const lastDateOnly = new Date(lastDate);
        lastDateOnly.setHours(0, 0, 0, 0);

        const diffDays =
          (todayDate.getTime() - lastDateOnly.getTime()) /
          (1000 * 60 * 60 * 24);

        if (diffDays === 1) {
          journalStreak.streakCount += 1; // consecutive day
        } else if (diffDays > 1) {
          journalStreak.streakCount = 1; // streak broken
        }
        // diffDays === 0 → same day, do not increment
      } else {
        journalStreak.streakCount = 1; // first entry
      }

      journalStreak.lastJournalDate = firestore.Timestamp.fromDate(today);
      journalStreak.longestStreak = Math.max(
        journalStreak.longestStreak,
        journalStreak.streakCount,
      );

      // Save updated journal streak
      await streakRef.set(journalStreak);

      const createdAt = data?.createdAt?.toDate?.() ?? new Date();

      return {
        entry: {
          id: docRef.id,
          entryText: data?.entryText ?? entry.entryText,
          createdAt,
          mood: lastMood,
        } as JournalEntry,
        streak: journalStreak,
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

export const editJournalEntry = createAsyncThunk(
  'journal/edit',
  async (
    { id, newText }: { id: string; newText: string },
    { rejectWithValue },
  ) => {
    try {
      const user = auth().currentUser;
      if (!user) throw new Error('No user logged in');

      const docRef = firestore()
        .collection('users')
        .doc(user.uid)
        .collection('journals')
        .doc(id);

      await docRef.update({ entryText: newText });

      return { id, newText };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  },
);

export const deleteJournalEntry = createAsyncThunk(
  'journal/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      const user = auth().currentUser;
      if (!user) throw new Error('No user logged in');

      const journalRef = firestore()
        .collection('users')
        .doc(user.uid)
        .collection('journals');

      // Delete the journal entry
      await journalRef.doc(id).delete();

      // Fetch remaining journals to recalc streak
      const snapshot = await journalRef.orderBy('createdAt', 'desc').get();
      const remainingJournals: { createdAt: any }[] = snapshot.docs.map(doc =>
        doc.data(),
      );

      let streakCount = 0;
      let lastJournalDate: any = null;
      let longestStreak = 0;

      if (remainingJournals.length > 0) {
        // Sort by date descending
        const sorted = remainingJournals
          .map(j => j.createdAt.toDate())
          .sort((a, b) => b.getTime() - a.getTime());

        // Calculate streak starting from the most recent entry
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
            tempStreak = 1; // streak broken
          }
        }

        // If the latest entry is today, streakCount = tempStreak, else streakCount = 0
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const lastEntryDate = new Date(lastJournalDate);
        lastEntryDate.setHours(0, 0, 0, 0);
        streakCount =
          lastEntryDate.getTime() === today.getTime() ? tempStreak : 0;
      }

      // Update streak in Firestore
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

      return { id, streak: { streakCount, lastJournalDate, longestStreak } };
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
      .addCase(fetchJournalStreak.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchJournalStreak.fulfilled,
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
      .addCase(fetchJournalStreak.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch journal streak';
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
      })
      .addCase(
        editJournalEntry.fulfilled,
        (state, action: PayloadAction<{ id: string; newText: string }>) => {
          const index = state.entries.findIndex(
            e => e.id === action.payload.id,
          );
          if (index !== -1)
            state.entries[index].entryText = action.payload.newText;
        },
      )

      .addCase(
        deleteJournalEntry.fulfilled,
        (state, action: PayloadAction<{ id: string; streak: Streak }>) => {
          // Remove deleted journal from entries
          state.entries = state.entries.filter(e => e.id !== action.payload.id);

          // Update streak
          state.streak = action.payload.streak;
        },
      );
  },
});

// Exports
export const { clearJournal } = journalSlice.actions;
export default journalSlice.reducer;
