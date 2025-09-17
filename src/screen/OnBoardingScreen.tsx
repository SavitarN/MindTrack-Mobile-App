import React from 'react';
import {
  View,
  Text,
  FlatList,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import LottieView from 'lottie-react-native';
import { onboardingData } from '../constants/onborading';
import { RootStackParamList } from '../navigation/AppNavigator';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors } from '../constants/colors';
const { width } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const OnBoardingScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <FlatList
      data={onboardingData}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      keyExtractor={item => item.key}
      renderItem={({ item, index }) => (
        <View style={styles.page}>
          <LottieView
            source={item.animation}
            autoPlay
            loop
            style={styles.lottie}
          />
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.desc}>{item.description}</Text>
          {index === onboardingData.length - 1 && (
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.replace('Login')} // Navigate to Login screen
            >
              <Text style={styles.buttonText}>Get Started</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  page: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: Colors.background,
  },
  lottie: {
    width: 250,
    height: 250,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
    color: Colors.textPrimary,
  },
  desc: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
    color: Colors.textSecondary,
  },
  button: {
    marginTop: 30,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
  },
  buttonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default OnBoardingScreen;
