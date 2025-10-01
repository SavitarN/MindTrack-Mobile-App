import TrackPlayer, { Capability } from 'react-native-track-player';

export async function setupTrackPlayer() {
  try {
    console.log('Setting up TrackPlayer...');
    await TrackPlayer.setupPlayer();
    await TrackPlayer.updateOptions({
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.Stop,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
      ],
      compactCapabilities: [Capability.Play, Capability.Pause],
    });
    console.log('TrackPlayer setup complete');
  } catch (error) {
    console.error('TrackPlayer setup failed:', error);
  }
}
