import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Alert,
  Pressable,
  StyleSheet,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import LottieView from 'lottie-react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import auth from '@react-native-firebase/auth';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { moodTags } from '../constants/moodtags';
import { Colors } from '../constants/colors';
import MoodTrackerAnimation from '../../assets/lottie/moodtracker.json';
import { pickImage } from '../../utils/imageUtils';
import { uploadToCloudinary } from '../../utils/cloudinary';
import { addMoodToFireStore, setLastSelectedMood } from '../store/moodSlice';
import { moodMessages } from '../constants/moodMessage';
import MoodTagButton from '../components/MoodTagButton';
import ActionButton from '../components/ActionButton';
import SuccessMessage from '../components/SuccessMessage';
import DiaryModal from '../components/DiaryModal';

const { width } = Dimensions.get('window');

const MoodTrackScreen: React.FC = () => {
  const [moodTag, setMoodTag] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [selfie, setSelfie] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [diaryVisible, setDiaryVisible] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.mood);
  const [saving, setSaving] = useState(false);

  // Animations
  const sectionAnim = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const selfieScale = useSharedValue(0);
  const moodTagScale = useSharedValue(1);
  const messageAnim = useSharedValue(0);

  const handlePickImage = async () => {
    const uri = await pickImage();
    if (uri) {
      setSelfie(uri);
      selfieScale.value = withSequence(withSpring(0.8), withSpring(1));
    }
  };

  const submitMood = async () => {
    if (saving || loading) return;
    const user = auth().currentUser;
    if (!user || !moodTag) {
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

      let selfieURL = selfie ? await uploadToCloudinary(selfie) : null;
      await dispatch(addMoodToFireStore({ moodTag, note, selfieURL })).unwrap();
      dispatch(setLastSelectedMood(moodTag));
      setSuccessMessage(moodMessages[moodTag] || 'Mood saved successfully!');

      setTimeout(() => {
        messageAnim.value = withSequence(
          withSpring(1),
          withDelay(2500, withSpring(0)),
        );
      }, 50);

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
    sectionAnim.value = moodTag
      ? withDelay(200, withTiming(1, { duration: 600 }))
      : withTiming(0, { duration: 400 });
  }, [moodTag]);

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <View style={styles.container}>
        <LinearGradient colors={[Colors.primary + '20', Colors.background]}>
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
            bounces={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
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

            {/* Mood Tags */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.moodTagsRow}
            >
              {moodTags.map(m => (
                <MoodTagButton
                  key={m.tag}
                  tag={m.tag}
                  emoji={m.emoji}
                  selected={moodTag === m.tag}
                  onPress={() => setMoodTag(m.tag)}
                  animatedStyle={moodTagAnimatedStyle}
                />
              ))}
            </ScrollView>

            {/* Note + Selfie */}
            <Animated.View style={[styles.formSection, sectionAnimatedStyle]}>
              <View style={styles.inputContainer}>
                <Icon
                  name="pencil-outline"
                  size={20}
                  color={Colors.primary}
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder={
                    moodTag
                      ? `What's making you feel ${moodTag}?`
                      : 'Share your thoughts...'
                  }
                  placeholderTextColor={Colors.textSecondary}
                  value={note}
                  onChangeText={setNote}
                  style={styles.noteInput}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              {selfie && (
                <Animated.View
                  style={[styles.selfieContainer, selfieAnimatedStyle]}
                >
                  <Image source={{ uri: selfie }} style={styles.selfie} />
                  <Pressable
                    style={styles.removeSelfieButton}
                    onPress={() => setSelfie(null)}
                  >
                    <Icon
                      name="close-circle"
                      size={24}
                      color={Colors.surface}
                    />
                  </Pressable>
                </Animated.View>
              )}

              <View style={styles.btnContainer}>
                <ActionButton
                  onPress={handlePickImage}
                  text={selfie ? 'Retake' : 'Add Selfie'}
                  iconName="camera"
                  animatedStyle={buttonAnimatedStyle}
                />
                <ActionButton
                  onPress={submitMood}
                  text={
                    saving
                      ? 'Uploading...'
                      : loading
                      ? 'Saving...'
                      : 'Save Mood'
                  }
                  iconName={
                    saving
                      ? 'cloud-upload'
                      : loading
                      ? 'time'
                      : 'checkmark-circle'
                  }
                  animatedStyle={buttonAnimatedStyle}
                  disabled={loading || saving}
                />
              </View>
            </Animated.View>

            {/* Diary Button */}
            <View style={styles.diaryWrapper}>
              <Pressable
                onPress={() => setDiaryVisible(true)}
                style={styles.diaryButton}
              >
                <Icon name="journal-outline" size={24} color={Colors.primary} />
                <Text style={styles.diaryButtonText}>View Mood Diary</Text>
                <Icon name="chevron-forward" size={20} color={Colors.primary} />
              </Pressable>
            </View>
          </ScrollView>
        </LinearGradient>

        {successMessage && (
          <SuccessMessage
            message={successMessage}
            animatedStyle={messageAnimatedStyle}
          />
        )}

        <DiaryModal
          visible={diaryVisible}
          onClose={() => setDiaryVisible(false)}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 25,
    paddingBottom: 180,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  animation: {
    width: 180,
    height: 180,
    marginBottom: 20,
  },
  heading: {
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
    color: Colors.textPrimary,
  },
  subHeading: {
    fontSize: 16,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  moodTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  formSection: {
    marginTop: 20,
  },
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
    color: Colors.textSecondary,
    minHeight: 80,
    borderColor: Colors.primary + '80',
    backgroundColor: Colors.surface + '20',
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
    borderColor: Colors.surface + '120',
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
  diaryWrapper: {
    marginTop: 70,
  },
  diaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 25,
  },
  diaryButtonText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 16,
    marginHorizontal: 15,
  },
});

export default MoodTrackScreen;
