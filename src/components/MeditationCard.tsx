import React from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { MeditationData } from '../constants/meditation';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Colors } from '../constants/colors';
interface MeditationCardProps {
  data: MeditationData;
  delay?: number;
}

export const MeditationCard: React.FC<MeditationCardProps> = ({
  data,
  delay = 0,
}) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const handlePress = () => {
    navigation.navigate('MeditationPlayer', { trackId: data.id });
  };

  return (
    <Animated.View
      entering={ZoomIn.duration(600).delay(delay)}
      style={styles.card}
    >
      <ImageBackground
        source={data.image}
        style={styles.image}
        imageStyle={{ borderRadius: 18 }}
      >
        <View style={styles.overlay} />
        <TouchableOpacity style={styles.playButton} onPress={handlePress}>
          <Icon name="play" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={styles.info}>
          <Text style={styles.title}>{data.title}</Text>
          <Text style={styles.duration}>{data.duration}</Text>
        </View>
      </ImageBackground>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginRight: 18,
    width: 220,
    borderRadius: 18,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 180,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)', // darker for better text contrast
    borderRadius: 18,
  },
  playButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255,255,255,0.25)', // brighter semi-transparent
    padding: 12,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    padding: 16,
  },
  title: {
    color: '#fff', // pure white for strong readability
    fontSize: 20, // slightly larger
    fontWeight: '800', // bolder weight
    letterSpacing: 0.5,
  },
  duration: {
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
    fontSize: 15,
  },
});
