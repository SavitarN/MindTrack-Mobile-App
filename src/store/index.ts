import { configureStore } from '@reduxjs/toolkit';
import authReducer from './AuthSlice';
import moodReducer from './moodSlice';
import journalReducer from './JournalSlice';
import sleepReducer from './SleepSlice';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    mood: moodReducer,
    journal: journalReducer,
    sleep: sleepReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// Types for useSelector and useDispatch
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
