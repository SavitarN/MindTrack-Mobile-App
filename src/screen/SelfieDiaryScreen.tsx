// src/screens/SelfieDiaryScreen.tsx
import React, { useEffect } from 'react';
import {
  View,
  Text,
  Image,
  Dimensions,
  StyleSheet,
  FlatList,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchMoods } from '../store/moodSlice';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  withSpring,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

const { width, height } = Dimensions.get('window');

const DiaryPage: React.FC<{ item: any }> = ({ item }) => {
  const translateX = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onUpdate(e => {
      translateX.value = e.translationX;
    })
    .onEnd(() => {
      translateX.value = withSpring(0);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 }, // adds 3D depth
      {
        rotateY: `${interpolate(
          translateX.value,
          [-width, 0, width],
          [45, 0, -45],
        )}deg`,
      },
    ],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.page, animatedStyle]}>
        <Image
          source={
            item.selfieURL
              ? { uri: item.selfieURL }
              : require('../../assets/camera.jpg')
          }
          style={styles.selfie}
        />
        <View
          style={[
            styles.moodTag,
            { backgroundColor: getMoodColor(item.moodTag) },
          ]}
        >
          <Text style={styles.moodText}>{item.moodTag}</Text>
        </View>
        {item.note && <Text style={styles.note}>{item.note}</Text>}
        <Text style={styles.date}>
          {item.createdAt?.toDate
            ? item.createdAt.toDate().toLocaleDateString()
            : new Date().toLocaleDateString()}
        </Text>
      </Animated.View>
    </GestureDetector>
  );
};

//  Main Screen
const SelfieDiaryScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { moods } = useSelector((state: RootState) => state.mood);

  // Fetch moods on mount
  useEffect(() => {
    dispatch(fetchMoods());
  }, [dispatch]);

  return (
    <FlatList
      data={moods}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      keyExtractor={item => item.id || Math.random().toString()}
      renderItem={({ item }) => <DiaryPage item={item} />}
      contentContainerStyle={{ paddingVertical: 20 }}
      ListEmptyComponent={
        <Text style={{ textAlign: 'center', marginTop: 50 }}>
          No moods logged yet.
        </Text>
      }
    />
  );
};

const getMoodColor = (mood: string) => {
  switch (mood?.toLowerCase()) {
    case 'happy':
      return '#FFD700';
    case 'sad':
      return '#1E90FF';
    case 'angry':
      return '#FF4500';
    case 'neutral':
      return '#A9A9A9';
    default:
      return '#C0C0C0';
  }
};

const styles = StyleSheet.create({
  page: {
    width: width * 0.85,
    height: height * 0.75,
    marginHorizontal: width * 0.075,
    backgroundColor: '#FFFDF5',
    borderRadius: 12,
    padding: 16,
    justifyContent: 'flex-start',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  selfie: {
    width: '100%',
    height: '55%', // take top half
    borderRadius: 12,
    marginBottom: 12,
  },
  moodTag: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 10,
  },
  moodText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  note: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  date: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
  },
});

export default SelfieDiaryScreen;
