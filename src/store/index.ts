import { configureStore } from '@reduxjs/toolkit';
import authReducer from './AuthSlice';
import moodReducer from './moodSlice';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    mood: moodReducer,
  },
});

// Types for useSelector and useDispatch
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
