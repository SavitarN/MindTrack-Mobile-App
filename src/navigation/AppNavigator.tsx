import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from '../screen/OnBoardingScreen';
import SignupScreen from '../screen/SignUpScreen';
import LoginScreen from '../screen/LoginScreen';
import HomeScreen from '../screen/HomeScreen';

import { ActivityIndicator } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MoodTrackScreen from '../screen/MoodTrackScreen';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import JournalScreen from '../screen/JournalScreen';
import InsightScreen from '../screen/InsightScreen';
import SleepTrackerScreen from '../screen/SleepTrackerScreen';
import TestSoundScreen from '../screen/TestSoundScreen';
import MeditationPlayerScreen from '../screen/MeditationPlayerScreen';
import ChatBotScreen from '../screen/ChatBotScreen';
export type RootStackParamList = {
  Onboarding: undefined;
  Signup: undefined;
  Login: undefined;

  Diary: undefined;
  Insight: undefined;
  Tabs: undefined;
  MoodTrack: undefined;
  MeditationPlayer: { trackId: string };

  Home: undefined;
  Mood: undefined;
  Journal: undefined;
  Sleep: undefined;
  Meditation: undefined;
  Chat: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: '#777',
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home-outline';

          switch (route.name) {
            case 'Home':
              iconName = 'home-outline';
              break;
            case 'MoodTrack':
              iconName = 'emoticon-outline'; // happy face icon
              break;
            case 'Journal':
              iconName = 'book-outline';
              break;
            case 'Sleep':
              iconName = 'weather-night'; // moon icon
              break;
            case 'Chat':
              iconName = 'chat-outline'; // chat bubble
              break;
          }

          return <Icon name={iconName} color={color} size={size} />;
        },
      })}
    >
      {/* Reorder tabs so Home is in the middle */}
      <Tab.Screen name="MoodTrack" component={MoodTrackScreen} />
      <Tab.Screen name="Journal" component={JournalScreen} />
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Sleep" component={SleepTrackerScreen} />
      <Tab.Screen name="Chat" component={ChatBotScreen} />
    </Tab.Navigator>
  );
}

const AppNavigator: React.FC = () => {
  const { user, loading } = useSelector((state: RootState) => state.auth);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  if (!user) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
      </Stack.Navigator>
    );
  }
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={AppTabs} />
      <Stack.Screen name="Insight" component={InsightScreen} />
      <Stack.Screen
        name="MeditationPlayer"
        component={MeditationPlayerScreen}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
