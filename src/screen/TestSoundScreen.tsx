// src/screens/TestSoundScreen.tsx
import React from 'react';
import { View, Button, Alert } from 'react-native';
import Sound from 'react-native-sound';

Sound.setCategory('Playback'); // Important for Android/iOS

export default function TestSoundScreen() {
  const playSound = () => {
    const sound = new Sound('test_audio.mp3', Sound.MAIN_BUNDLE, error => {
      if (error) {
        Alert.alert('Error', 'Failed to load sound: ' + error.message);
        return;
      }
      sound.play(success => {
        if (!success) {
          Alert.alert('Playback failed due to audio decoding errors');
        }
        sound.release();
      });
    });
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Button title="Play Test Sound" onPress={playSound} />
    </View>
  );
}
