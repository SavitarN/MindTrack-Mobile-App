import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Button,
  Image,
  Alert,
  ScrollView,
  StyleSheet,
  Pressable,
  Modal,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import { moodTags } from '../constants/moodtags';
import LottieView from 'lottie-react-native';
import MoodTrackerAnimation from '../../assets/lottie/moodtracker.json';
import { Colors } from '../constants/colors';
import { pickImage } from '../../utils/imageUtils';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { addMoodToFireStore } from '../store/moodSlice';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { moodBackgrounds } from '../constants/moodBackground';
import { moodMessages } from '../constants/moodMessage';
import { setLastSelectedMood } from '../store/moodSlice';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import SelfieDiaryScreen from './SelfieDiaryScreen';
const MoodTrackScreen: React.FC = () => {
  const [moodTag, setMoodTag] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [selfie, setSelfie] = useState<string | null>(null);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [diaryVisible, setDiaryVisible] = useState(false);
  const [prevColors, setPrevColors] = useState(moodBackgrounds.default);
  const [nextColors, setNextColors] = useState(moodBackgrounds.default);
  const fadeAnim = useSharedValue(1);
  const messageAnim = useSharedValue(0);
  const sectionAnim = useSharedValue(0);

  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.mood);

  const gradientIndex = useSharedValue(0);
  const handlePickImage = async () => {
    const uri = await pickImage();
    if (uri) setSelfie(uri);
  };

  const submitMood = async () => {
    const user = auth().currentUser;
    if (!user || !moodTag) {
      Alert.alert('Please select a mood');
      return;
    }
    try {
      let selfieURL = null;
      if (selfie) selfieURL = await uploadToCloudinary(selfie);

      await dispatch(
        addMoodToFireStore({
          moodTag,
          note,
          selfieURL,
        }),
      ).unwrap();
      dispatch(setLastSelectedMood(moodTag));
      setMoodTag(null);
      setNote('');
      setSelfie(null);
      setSuccessMessage(moodMessages[moodTag ?? 'default']);

      messageAnim.value = 1;

      setTimeout(() => {
        messageAnim.value = 0;
        setSuccessMessage(null);
      }, 3000);
    } catch (err) {
      console.log(err);
      Alert.alert('Error Saving Mood');
    }
  };
  const backgroundColors =
    moodTag && moodBackgrounds[moodTag]
      ? moodBackgrounds[moodTag]
      : moodBackgrounds.default;

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
  }));
  const messageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: withTiming(messageAnim.value ? 0 : 50, { duration: 400 }),
      },
    ],
    opacity: withTiming(messageAnim.value, { duration: 400 }),
  }));
  const borderColor = moodTag
    ? moodBackgrounds[moodTag]?.[0] ?? moodBackgrounds.default[0]
    : '#ccc';

  const sectionAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: withTiming((1 - sectionAnim.value) * 100, {
          duration: 500,
        }),
      },
    ],
    opacity: sectionAnim.value,
  }));

  useEffect(() => {
    if (moodTag) {
      const newColors = moodBackgrounds[moodTag] || moodBackgrounds.default;
      setPrevColors(nextColors);
      setNextColors(newColors);

      // trigger fade animation
      fadeAnim.value = 0;
      fadeAnim.value = withTiming(1, { duration: 800 });
    }

    sectionAnim.value = moodTag
      ? withTiming(1, { duration: 500 })
      : withTiming(0, { duration: 500 });
  }, [moodTag]);

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={prevColors} style={StyleSheet.absoluteFill}>
        <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
          <LinearGradient colors={nextColors} style={StyleSheet.absoluteFill} />
        </Animated.View>

        <ScrollView contentContainerStyle={styles.container}>
          {/* Lottie Animation */}
          <LottieView
            source={MoodTrackerAnimation}
            autoPlay
            loop
            style={styles.animation}
          />

          <Text style={styles.heading}>How are you feeling?</Text>

          {/* Mood Tags */}
          <View style={styles.moodTagsContainer}>
            {moodTags.map(m => (
              <TouchableOpacity
                key={m.tag}
                onPress={() => {
                  setMoodTag(m.tag);
                }}
                style={[
                  styles.moodTag,
                  moodTag === m.tag && styles.moodTagSelected,
                ]}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Optional Note */}
          <Animated.View style={[sectionAnimatedStyle]}>
            <TextInput
              placeholder={
                moodTag ? `Why do you feel ${moodTag} ?` : 'Write a note...'
              }
              placeholderTextColor={Colors.textSecondary}
              value={note}
              onChangeText={setNote}
              style={[
                styles.noteInput,
                { borderColor }, // use safe borderColor
              ]}
            />

            {/* Selfie Preview */}
            {selfie && <Image source={{ uri: selfie }} style={styles.selfie} />}

            <View style={styles.btnContainer}>
              <Pressable onPress={handlePickImage} style={styles.button}>
                <Icon
                  name="camera-outline"
                  size={30}
                  color="white"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.buttonText}>Take Selfie</Text>
              </Pressable>

              <Pressable
                onPress={submitMood}
                disabled={loading}
                style={styles.button}
              >
                <Icon
                  name="save-outline"
                  size={30}
                  color="white"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.buttonText}>
                  {' '}
                  {loading ? 'Saving...' : 'Save Mood'}
                </Text>
              </Pressable>
            </View>
          </Animated.View>
          {successMessage && (
            <Animated.View
              style={[styles.successMessage, messageAnimatedStyle]}
            >
              <Text style={styles.successMessageText}>{successMessage}</Text>
            </Animated.View>
          )}
          <View style={styles.moodDiaryContainer}>
            <Pressable
              disabled={loading}
              style={styles.button}
              onPress={() => setDiaryVisible(true)}
            >
              <Icon
                name="book-outline"
                size={30}
                color="white"
                style={{ marginRight: 8 }}
              />
              <Text style={styles.buttonText}>View Mood Diary</Text>
            </Pressable>
          </View>
          {/* Popup Modal */}
          <Modal
            visible={diaryVisible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setDiaryVisible(false)}
          >
            <View style={{ flex: 1, backgroundColor: 'white' }}>
              {/* Close Button */}
              <Pressable
                onPress={() => setDiaryVisible(false)}
                style={{ padding: 15 }}
              >
                <Icon name="close" size={28} color="black" />
              </Pressable>

              {/* Your Diary */}
              <SelfieDiaryScreen />
            </View>
          </Modal>
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    padding: 25,
  },
  animation: {
    width: 200,
    height: 300,
    alignSelf: 'center',
    marginBottom: 20,
  },
  heading: {
    fontSize: 20,
    marginBottom: 25,
    textAlign: 'center',
  },
  moodTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
    // borderWidth: 2,
    // borderColor: 'white',
    // borderRadius: 20,
  },
  moodTag: {
    padding: 15,
    margin: 5,
    borderRadius: 30, // full circle
    backgroundColor: 'rgba(255,255,255,0.3)', // subtle transparent background
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },

  moodTagSelected: {
    backgroundColor: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
    transform: [{ scale: 1.4 }],
    shadowOpacity: 0.5,
  },
  moodEmoji: {
    fontSize: 25,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 10,
    borderColor: '#ccc',
    padding: 20,
    marginBottom: 15,
  },
  selfie: {
    width: 120,
    height: 120,
    marginBottom: 15,
    borderRadius: 12,
  },
  saveButton: {
    marginTop: 10,
  },
  btnContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    paddingVertical: 12,
    paddingHorizontal: 20,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  successMessage: {
    position: 'absolute',
    bottom: 50, // move it near the bottom
    alignSelf: 'center',
    backgroundColor: '#FFD700', // golden/yellow
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    zIndex: 100,
    elevation: 5,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  successMessageText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  moodDiaryContainer: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 20,
  },
});

export default MoodTrackScreen;
