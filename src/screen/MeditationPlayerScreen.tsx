// src/screens/MeditationPlayerScreen.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import Video from 'react-native-video';
import { meditationData } from '../constants/meditation';
import Sound from 'react-native-sound';
import Icon from 'react-native-vector-icons/Feather';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { RootStackParamList } from '../navigation/AppNavigator';
import { moodMessages } from '../constants/moodMessage';

type RouteProps = RouteProp<RootStackParamList, 'MeditationPlayer'>;

export default function MeditationPlayerScreen() {
  const route = useRoute<RouteProps>();
  const { trackId } = route.params;
  const track = meditationData.find(t => t.id === trackId);
  const { moods } = useSelector((state: RootState) => state.mood);

  // Get the latest mood entry if it exists
  const latestMood = moods.length > 0 ? moods[0] : null;
  // Normalize mood key to lowercase
  const moodKey = latestMood?.moodTag?.toLowerCase() || 'neutral';

  // Get the message
  const messageToShow = moodMessages[moodKey] || moodMessages['neutral'];
  const [isPlaying, setIsPlaying] = useState(false);
  const soundRef = useRef<Sound | null>(null);

  const circleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    soundRef.current = new Sound(
      track?.audioFile || '',
      Sound.MAIN_BUNDLE,
      error => {
        if (error) console.log('Failed to load sound', error);
      },
    );

    return () => {
      soundRef.current?.release();
      console.log('Loaded track:', track?.audioFile);
    };
  }, [track]);

  const startAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(circleAnim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(circleAnim, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };

  const handlePlayPause = () => {
    if (!isPlaying) {
      soundRef.current?.play();
      startAnimation();
      setIsPlaying(true);
    } else {
      soundRef.current?.pause();
      setIsPlaying(false);
    }
  };

  const scale = circleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.5],
  });

  return (
    <View style={styles.background}>
      <Video
        source={
          track?.id === '1'
            ? require('../../assets/videos/breathing.mp4')
            : track?.id === '2'
            ? require('../../assets/videos/bodyscan.mp4')
            : require('../../assets/videos/night.mp4')
        }
        style={StyleSheet.absoluteFill}
        repeat
        resizeMode="cover"
        muted
      />
      <View style={styles.overlay} />

      <View style={styles.container}>
        <Text style={styles.title}>{track?.title}</Text>
        <View style={{ marginBottom: 20, paddingHorizontal: 20 }}>
          <Text style={styles.moodText}>{messageToShow}</Text>
        </View>
        <Animated.View style={[styles.circle, { transform: [{ scale }] }]} />
        <TouchableOpacity style={styles.playButton} onPress={handlePlayPause}>
          <Icon name={isPlaying ? 'pause' : 'play'} size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 40,
  },
  circle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  playButton: {
    marginTop: 50,
    backgroundColor: '#6a5acd',
    padding: 20,
    borderRadius: 50,
  },
  moodText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
});
