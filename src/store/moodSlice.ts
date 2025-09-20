import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

export type Mood = {
  id?: string;
  moodTag: string;
  note?: string;
  selfieURL?: string | null;
  createdAt: any;
};

type MoodState = {
  moods: Mood[];
  lastSelectedMood: string | null;
  loading: boolean;
  error: string | null;
};

const initialState: MoodState = {
  moods: [],
  lastSelectedMood: null,
  loading: false,
  error: null,
};

//fetch moods//
export const fetchMoods = createAsyncThunk('moods/fetch', async () => {
  const user = auth().currentUser;

  if (!user) throw new Error('No user logged in');

  const snapshot = await firestore()
    .collection('users')
    .doc(user.uid)
    .collection('moods')
    .orderBy('createdAt', 'desc')
    .get();

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Mood[];
});
//Add mood to firestore

export const addMoodToFireStore = createAsyncThunk(
  'moods/add',
  async (mood: Omit<Mood, 'id' | 'createdAt'>, { rejectWithValue }) => {
    try {
      const user = auth().currentUser;
      if (!user) throw new Error('No user logged in');

      const docRef = await firestore()
        .collection('users')
        .doc(user.uid)
        .collection('moods')
        .add({
          ...mood,
          createdAt: firestore.FieldValue.serverTimestamp(),
        });

      const newDoc = await docRef.get();
      const data = newDoc.data();

      return {
        id: docRef.id,
        moodTag: data?.moodTag,
        note: data?.note,
        selfieURL: data?.selfieURL,
        createdAt: data?.createdAt.toDate?.() ?? new Date(),
      } as Mood;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  },
);
console.log('moods ', initialState.moods);
const moodSlice = createSlice({
  name: 'mood',
  initialState,
  reducers: {
    clearMoods(state) {
      state.moods = [];
      state.lastSelectedMood = null;
    },
    setLastSelectedMood(state, action: PayloadAction<string>) {
      state.lastSelectedMood = action.payload;
    },
  },
  extraReducers: builder => {
    // fetch moods
    builder
      .addCase(fetchMoods.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMoods.fulfilled, (state, action: PayloadAction<Mood[]>) => {
        state.loading = false;
        state.moods = action.payload;
      })
      .addCase(fetchMoods.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch moods';
      });

    // add mood
    builder
      .addCase(addMoodToFireStore.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        addMoodToFireStore.fulfilled,
        (state, action: PayloadAction<Mood>) => {
          state.loading = false;
          state.moods.unshift(action.payload); // insert new mood at top
        },
      )
      .addCase(addMoodToFireStore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearMoods, setLastSelectedMood } = moodSlice.actions;
export default moodSlice.reducer;
