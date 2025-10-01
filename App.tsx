import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import { Provider, useDispatch } from 'react-redux';
import { store, AppDispatch } from './src/store';
import auth from '@react-native-firebase/auth';
import { setUser } from './src/store/AuthSlice';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { setupTrackPlayer } from './utils/trackPlayerSetup';
import {
  fetchJournalStreak,
  fetchJournalEntries,
} from './src/store/JournalSlice';
import { recalcJournalStreak } from './utils/recalculateJournalStreak';

const AuthListener: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(currentUser => {
      dispatch(setUser(currentUser));
      if (currentUser) {
        dispatch(fetchJournalStreak());
        dispatch(fetchJournalEntries());
      }
    });
    return unsubscribe;
  }, [dispatch]);

  return <AppNavigator />;
};

export default function App() {
  useEffect(() => {
    setupTrackPlayer().catch(e => console.log('TrackPlayer init error', e));
  }, []);

  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainer>
          <AuthListener />
        </NavigationContainer>
      </GestureHandlerRootView>
    </Provider>
  );
}
