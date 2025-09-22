import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useSelector } from 'react-redux';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { RootState } from '../store';
import { Colors } from '../constants/colors';
import { generateInsightText } from '../../utils/textAnalysis';
import LottieView from 'lottie-react-native';
import popupAnimation from '../../assets/lottie/bird.json';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { moodTags } from '../constants/moodtags';
import LinearGradient from 'react-native-linear-gradient';
import { getGeminiInsight } from '../../utils/gminiInsight';
const InsightScreen: React.FC = () => {
  const { entries } = useSelector((state: RootState) => state.journal);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [insightText, setInsightText] = useState<string | null>(null);
  const [showAnimation, setShowAnimation] = useState(false);

  // Floating card animation
  const cardOpacity = useSharedValue(0);
  const cardScale = useSharedValue(0.5);
  const animatedCardStyle = useAnimatedStyle(() => ({
    opacity: withTiming(cardOpacity.value, { duration: 400 }),
    transform: [
      { scale: withSpring(cardScale.value, { damping: 12, stiffness: 120 }) },
      { translateY: withSpring(cardScale.value === 1 ? 0 : -20) },
    ],
  }));

  // Rocket button pulse
  const rocketScale = useSharedValue(1);
  const animatedRocket = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(rocketScale.value) }],
  }));

  const generateInsight = async () => {
    if (!selectedMood) {
      setInsightText('Please select a mood to generate insight.');
      setShowAnimation(true);
      cardOpacity.value = 1;
      cardScale.value = 1;
      return;
    }

    const filtered = entries.filter(e => e.mood === selectedMood);
    if (!filtered.length) {
      setInsightText(`No entries for mood "${selectedMood}"`);
      setShowAnimation(true);
      cardOpacity.value = 1;
      cardScale.value = 1;
      return;
    }

    // Combine all entries into one text block
    const combinedText = filtered.map(e => e.entryText).join('\n');

    setInsightText('Generating insight...'); // show loading message
    setShowAnimation(true);
    cardOpacity.value = 1;
    cardScale.value = 1;

    try {
      const aiInsight = await getGeminiInsight(selectedMood, combinedText);
      setInsightText(aiInsight);
    } catch (err) {
      console.error(err);
      setInsightText('Could not generate insight. Try again later.');
    }

    // Animate rocket
    rocketScale.value = 1.2;
    setTimeout(() => (rocketScale.value = 1), 200);
  };

  useEffect(() => {
    // Reset card when mood changes
    cardOpacity.value = 0;
    cardScale.value = 0.5;
  }, [selectedMood]);

  return (
    <View style={styles.container}>
      {/* Background gradient */}
      {/* <LinearGradient
        colors={['#a1c4fd', '#c2e9fb', '#fbc2eb']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      /> */}

      <Text style={styles.heading}>View Insight For ?</Text>

      {/* Mood Buttons */}
      <View style={styles.moodOptions}>
        {moodTags.map(m => (
          <Pressable
            key={m.tag}
            onPress={() => setSelectedMood(m.tag)}
            style={[
              styles.moodButton,
              selectedMood === m.tag && styles.moodButtonSelected,
            ]}
          >
            <Text style={styles.moodEmoji}>{m.emoji}</Text>
            <Text
              style={[
                styles.moodText,
                selectedMood === m.tag && { color: '#fff', fontWeight: '700' },
              ]}
            >
              {m.tag.charAt(0).toUpperCase() + m.tag.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Rocket Generate Button */}
      <Pressable onPress={generateInsight}>
        <Animated.View style={[styles.generateButton, animatedRocket]}>
          <Icon name="rocket-outline" size={32} color="#fff" />
        </Animated.View>
      </Pressable>

      {/* Insight Card + Bird */}
      {insightText && showAnimation && (
        <View style={styles.animationContainer}>
          <Animated.View style={[styles.insightCard, animatedCardStyle]}>
            <ScrollView style={{ maxHeight: 280 }}>
              <Text
                style={[
                  styles.insightText,
                  selectedMood === 'sad' && { fontWeight: 'bold' },
                ]}
              >
                {insightText}
              </Text>
            </ScrollView>
            {/* Mood Icon */}
            <Text style={styles.cardMoodIcon}>
              {moodTags.find(m => m.tag === selectedMood)?.emoji}
            </Text>
          </Animated.View>

          {/* Bird Lottie */}
          <LottieView
            source={popupAnimation}
            autoPlay
            loop={false}
            style={styles.birdAnimation}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'flex-start',
    backgroundColor: Colors.background,
  },
  gradientBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#89f7fe',
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: 'black',
    textAlign: 'center',
    marginTop: 16,
  },
  moodOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: 10,
    marginTop: 10,
  },
  moodButton: {
    backgroundColor: '#ccc',
    padding: 12,
    margin: 5,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
  },
  moodButtonSelected: {
    backgroundColor: '#6A82FB',
    shadowColor: '#6A82FB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodText: {
    color: '#000',
    fontWeight: '600',
    textAlign: 'center',
  },
  generateButton: {
    backgroundColor: '#FF6F61',
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#FF6F61',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  animationContainer: {
    alignItems: 'center',
    marginTop: 20,
    position: 'relative',
  },
  insightCard: {
    backgroundColor: '#e0f7fa',
    borderRadius: 20,
    padding: 25,
    minWidth: 300,
    maxWidth: 350,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#a0d8f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightText: {
    fontSize: 16,
    color: '#333',
  },
  cardMoodIcon: {
    fontSize: 40,
    position: 'absolute',
    top: -20,
    right: -20,
  },
  birdAnimation: {
    width: 180,
    height: 150,
    marginTop: 10,
    zIndex: 1,
  },
});

export default InsightScreen;
