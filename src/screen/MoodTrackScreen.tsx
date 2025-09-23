import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ScrollView,
  StyleSheet,
  Pressable,
  Modal,
  Dimensions,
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
import { addMoodToFireStore, setLastSelectedMood } from '../store/moodSlice';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { moodBackgrounds } from '../constants/moodBackground';
import { moodMessages } from '../constants/moodMessage';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import SelfieDiaryScreen from './SelfieDiaryScreen';

const { width, height } = Dimensions.get('window');

const MoodTrackScreen: React.FC = () => {
  const [moodTag, setMoodTag] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [selfie, setSelfie] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [diaryVisible, setDiaryVisible] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.mood);
  const [saving, setSaving] = useState(false);

  // Animation values
  const sectionAnim = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const selfieScale = useSharedValue(0);
  const moodTagScale = useSharedValue(1);
  const messageAnim = useSharedValue(0);

  const currentColors =
    moodTag && moodBackgrounds[moodTag]
      ? moodBackgrounds[moodTag]
      : moodBackgrounds.default;

  // Pick selfie
  const handlePickImage = async () => {
    const uri = await pickImage();
    if (uri) {
      setSelfie(uri);
      selfieScale.value = withSequence(withSpring(0.8), withSpring(1));
    }
  };

  // Submit mood
  const submitMood = async () => {
    if (saving || loading) return;

    const user = auth().currentUser;
    if (!user || !moodTag) {
      // Shake animation for mood selection
      moodTagScale.value = withSequence(
        withTiming(0.95, { duration: 100 }),
        withSpring(1),
      );
      Alert.alert('Please select a mood');
      return;
    }

    try {
      setSaving(true);
      buttonScale.value = withSpring(0.95);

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

      // Set success message first
      setSuccessMessage(moodMessages[moodTag] || 'Mood saved successfully!');

      // Trigger animation after message is rendered
      setTimeout(() => {
        messageAnim.value = withSequence(
          withSpring(1),
          withDelay(2500, withSpring(0)),
        );
      }, 50);

      // Reset form after success
      setTimeout(() => {
        setMoodTag(null);
        setNote('');
        setSelfie(null);
        setSuccessMessage(null);
        sectionAnim.value = withTiming(0, { duration: 500 });
      }, 3000);

      buttonScale.value = withSpring(1);
    } catch (err) {
      console.log(err);
      Alert.alert('Error Saving Mood');
      buttonScale.value = withSpring(1);
    } finally {
      setSaving(false);
    }
  };

  // Animated styles
  const sectionAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: withSpring(sectionAnim.value * 50) }],
    opacity: sectionAnim.value,
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const selfieAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: selfieScale.value }],
  }));

  const moodTagAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: moodTagScale.value }],
  }));

  const messageAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: withSpring(messageAnim.value * 100 - 150) }],
    opacity: messageAnim.value,
  }));

  useEffect(() => {
    if (moodTag) {
      sectionAnim.value = withDelay(200, withTiming(1, { duration: 600 }));
    } else {
      sectionAnim.value = withTiming(0, { duration: 400 });
    }
  }, [moodTag]);

  const borderColor = moodTag
    ? moodBackgrounds[moodTag]?.[0] ?? Colors.primary
    : Colors.textSecondary + '40';

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={currentColors}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Floating Background Circles */}
      <View style={styles.backgroundElements}>
        {[...Array(5)].map((_, i) => (
          <View
            key={i}
            style={[
              styles.floatingCircle,
              {
                top: Math.random() * height,
                left: Math.random() * width,
                backgroundColor: Colors.surface + '20',
              },
            ]}
          />
        ))}
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 25, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <LottieView
            source={MoodTrackerAnimation}
            autoPlay
            loop
            style={styles.animation}
          />
          <Text style={styles.heading}>How are you feeling today?</Text>
          <Text style={styles.subHeading}>Select your current mood</Text>
        </View>

        {/* Mood Tags Grid */}
        <View style={styles.moodTagsContainer}>
          {moodTags.map((m, index) => (
            <Animated.View
              key={m.tag}
              style={[
                moodTagAnimatedStyle,
                { animationDelay: `${index * 100}ms` },
              ]}
            >
              <TouchableOpacity
                onPress={() => setMoodTag(m.tag)}
                style={[
                  styles.moodTag,
                  moodTag === m.tag && [
                    styles.moodTagSelected,
                    {
                      shadowColor: currentColors[0],
                      backgroundColor: currentColors[0] + '20',
                    },
                  ],
                ]}
              >
                <Text style={styles.moodEmoji}>{m.emoji}</Text>
              </TouchableOpacity>
              <Text style={styles.moodLabel}>{m.tag}</Text>
            </Animated.View>
          ))}
        </View>

        {/* Form Section */}
        <Animated.View style={[styles.formSection, sectionAnimatedStyle]}>
          <View style={styles.inputContainer}>
            <Icon
              name="pencil-outline"
              size={20}
              color={borderColor}
              style={styles.inputIcon}
            />
            <TextInput
              placeholder={
                moodTag
                  ? `What's making you feel ${moodTag}?`
                  : 'Share your thoughts...'
              }
              placeholderTextColor={Colors.textSecondary + '80'}
              value={note}
              onChangeText={setNote}
              style={[
                styles.noteInput,
                { borderColor, backgroundColor: Colors.surface + '30' },
              ]}
              multiline
              textAlignVertical="top"
            />
          </View>

          {selfie && (
            <Animated.View
              style={[styles.selfieContainer, selfieAnimatedStyle]}
            >
              <Image source={{ uri: selfie }} style={styles.selfie} />
              <TouchableOpacity
                style={styles.removeSelfieButton}
                onPress={() => setSelfie(null)}
              >
                <Icon name="close-circle" size={24} color={Colors.surface} />
              </TouchableOpacity>
            </Animated.View>
          )}

          <View style={styles.btnContainer}>
            <Animated.View style={buttonAnimatedStyle}>
              <Pressable
                onPress={handlePickImage}
                style={[styles.button, styles.secondaryButton]}
                android_ripple={{ color: Colors.surface + '40' }}
              >
                <Icon name="camera" size={22} color={Colors.surface} />
                <Text style={styles.buttonText}>
                  {selfie ? 'Retake' : 'Add Selfie'}
                </Text>
              </Pressable>
            </Animated.View>

            <Animated.View style={buttonAnimatedStyle}>
              <Pressable
                onPress={submitMood}
                disabled={loading || saving}
                style={[
                  styles.button,
                  styles.primaryButton,
                  (loading || saving) && styles.buttonDisabled,
                ]}
                android_ripple={{ color: Colors.surface + '40' }}
              >
                <Icon
                  name={
                    saving
                      ? 'cloud-upload'
                      : loading
                      ? 'time'
                      : 'checkmark-circle'
                  }
                  size={22}
                  color={Colors.surface}
                />
                <Text style={styles.buttonText}>
                  {saving
                    ? 'Uploading...'
                    : loading
                    ? 'Saving...'
                    : 'Save Mood'}
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Diary Button (Always visible) */}
      <View style={styles.diarySection}>
        <Pressable
          onPress={() => setDiaryVisible(true)}
          style={styles.diaryButton}
          android_ripple={{ color: Colors.primary + '20' }}
        >
          <Icon name="journal-outline" size={24} color={Colors.primary} />
          <Text style={styles.diaryButtonText}>View Mood Diary</Text>
          <Icon name="chevron-forward" size={20} color={Colors.primary} />
        </Pressable>
      </View>

      {/* Success Message */}
      {successMessage && (
        <Animated.View style={[styles.successMessage, messageAnimatedStyle]}>
          <Icon name="checkmark-circle" size={28} color={Colors.surface} />
          <Text style={styles.successMessageText}>{successMessage}</Text>
        </Animated.View>
      )}

      {/* Diary Modal */}
      <Modal
        visible={diaryVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setDiaryVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Mood Diary</Text>
            <Pressable
              onPress={() => setDiaryVisible(false)}
              style={styles.closeButton}
            >
              <Icon name="close" size={28} color={Colors.textPrimary} />
            </Pressable>
          </View>
          <SelfieDiaryScreen />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundElements: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  floatingCircle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    opacity: 0.1,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  animation: {
    width: 180,
    height: 180,
    marginBottom: 20,
  },
  heading: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.surface,
    textAlign: 'center',
    marginBottom: 8,
  },
  subHeading: {
    fontSize: 16,
    color: Colors.surface + 'CC',
    textAlign: 'center',
  },
  moodTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 30,
  },
  moodTag: {
    width: 70,
    height: 70,
    margin: 8,
    borderRadius: 35,
    backgroundColor: Colors.surface + '30',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodTagSelected: {
    transform: [{ scale: 1.15 }],
    borderColor: Colors.surface + '60',
  },
  moodEmoji: { fontSize: 28 },
  moodLabel: {
    color: Colors.surface,
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '500',
  },
  formSection: { marginBottom: 30 },
  inputContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  inputIcon: {
    position: 'absolute',
    left: 15,
    top: 18,

    zIndex: 1,
  },
  noteInput: {
    borderWidth: 2,
    borderRadius: 20,
    padding: 16,
    paddingLeft: 45,
    fontSize: 16,
    color: Colors.surface,
    minHeight: 80,
  },
  selfieContainer: {
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  selfie: {
    width: 140,
    height: 140,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: Colors.surface + '60',
  },
  removeSelfieButton: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: Colors.primary,
    borderRadius: 15,
    padding: 4,
  },
  btnContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  primaryButton: { backgroundColor: Colors.primary },
  secondaryButton: {
    backgroundColor: Colors.surface + '40',
    borderWidth: 2,
    borderColor: Colors.surface + '60',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: {
    color: Colors.surface,
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  diarySection: {
    position: 'absolute',
    bottom: 20,
    left: 25,
    right: 25,
    zIndex: 10,
  },
  diaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 25,
  },
  diaryButtonText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 16,
    marginHorizontal: 12,
  },
  successMessage: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 25,
    zIndex: 1000,
  },
  successMessageText: {
    color: Colors.surface,
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 10,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.textSecondary + '20',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeButton: {
    padding: 5,
  },
});

export default MoodTrackScreen;
