import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Animated,
  Image,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../constants/colors';
import { getGeminiResponse } from '../../utils/getGeminiResponse';
import { JournalEntry } from '../store/JournalSlice';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
};

const ChatBotScreen: React.FC = () => {
  const latestMood = useSelector(
    (state: RootState) =>
      state.mood.lastSelectedMood ?? state.mood.moods[0]?.moodTag,
  );

  const latestJournal: JournalEntry | null = useSelector((state: RootState) =>
    state.journal.entries.length > 0 ? state.journal.entries[0] : null,
  );

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const moodText = latestMood
      ? `Hey, I heard you are feeling ${latestMood}. Wanna talk about it?`
      : "Hi, I'm your MindTrack companion. How are you feeling today?";
    setMessages([{ id: Date.now().toString(), text: moodText, sender: 'bot' }]);
    fadeIn();
  }, [latestMood]);

  const fadeIn = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input.trim(),
      sender: 'user',
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const botReply = await getGeminiResponse(
        input.trim(),
        latestMood,
        latestJournal?.entryText,
        messages,
      );
      setMessages(prev => [
        ...prev,
        { id: Date.now().toString(), text: botReply, sender: 'bot' },
      ]);
      fadeIn();
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          text: 'Oops! Something went wrong ',
          sender: 'bot',
        },
      ]);
      console.error('Error fetching Gemini response:', err);
    } finally {
      setLoading(false);
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  };

  const renderItem = ({ item }: { item: Message }) => (
    <Animated.View
      style={[
        styles.messageContainer,
        item.sender === 'user' ? styles.userBubble : styles.botBubble,
        { opacity: fadeAnim },
      ]}
    >
      <Text style={styles.messageText}>{item.text}</Text>
    </Animated.View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      {/* Background Image */}
      <Image
        source={require('../../assets/chat.png')}
        style={styles.backgroundImage}
        resizeMode="contain"
      />

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
      />

      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator size="small" color={Colors.primary} />
        </View>
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          placeholder="Type your message..."
          onChangeText={setInput}
        />
        <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
          <Icon name="send" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  backgroundImage: {
    position: 'absolute',
    top: '30%', // adjust vertical placement
    left: 0,
    right: 0,
    width: 150,
    height: 150,
    opacity: 0.08, // subtle blend
    alignSelf: 'center',
  },
  messageContainer: {
    padding: 14,
    borderRadius: 18,
    marginBottom: 10,
    maxWidth: '80%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    alignSelf: 'flex-end',
  },
  botBubble: {
    backgroundColor: Colors.surface,
    alignSelf: 'flex-start',
  },
  messageText: { color: Colors.textPrimary, fontSize: 16 },
  inputRow: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    borderColor: '#ddd',
    backgroundColor: Colors.surfaceElevated,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
  },
  sendBtn: {
    marginLeft: 8,
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    position: 'absolute',
    bottom: 70,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});

export default ChatBotScreen;
