import { useBlurDrawer } from '../modules/blur-drawer';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardChatScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import Animated, { FadeInDown, FadeOut, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from './Glass';
import { Icon } from './Icon';
import { Pip } from './Pip';
import { useTheme } from './theme';
import { TypingBubble } from './TypingBubble';
import { useConversation, type Message } from './useConversation';

export function ChatScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { messages, isTyping, send, startCount } = useConversation();
  const list = useRef<Animated.ScrollView>(null);
  const [isPlaced, setIsPlaced] = useState(false);

  const lastOfMine = messages.findLastIndex((message) => message.from === 'me');

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <KeyboardChatScrollView
        ref={list}
        offset={insets.bottom - 8}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + 132,
          paddingBottom: insets.bottom + 76,
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={false}
        style={{ opacity: isPlaced ? 1 : 0 }}
        onContentSizeChange={() => {
          if (isPlaced) {
            list.current?.scrollToEnd({ animated: true });
            return;
          }
          // The list learns its position from scroll events, and it listens to them a frame from now.
          requestAnimationFrame(() => {
            list.current?.scrollToEnd({ animated: false });
            setIsPlaced(true);
          });
        }}
      >
        <Text style={[styles.note, styles.day, { color: theme.secondary }]}>Today 9:38</Text>
        {messages.map((message, index) => (
          <Bubble
            key={message.id}
            message={message}
            isNew={index >= startCount}
            follows={messages[index - 1]?.from === message.from}
            isSeen={index === lastOfMine && (isTyping || index < messages.length - 1)}
          />
        ))}
        {isTyping && (
          <View style={styles.gap}>
            <TypingBubble />
          </View>
        )}
      </KeyboardChatScrollView>

      <Header />
      <Composer onSend={send} />
    </View>
  );
}

type BubbleProps = {
  message: Message;
  isNew: boolean;
  /** Comes right after another message from the same side. */
  follows: boolean;
  isSeen: boolean;
};

function Bubble({ message, isNew, follows, isSeen }: BubbleProps) {
  const theme = useTheme();
  const isMine = message.from === 'me';

  return (
    <Animated.View
      entering={isNew ? FadeInDown.duration(260) : undefined}
      style={follows ? styles.follows : styles.gap}
    >
      <View
        style={[
          styles.bubble,
          isMine ? styles.mine : styles.theirs,
          { backgroundColor: isMine ? theme.blue : theme.bubble },
        ]}
      >
        <Text style={[styles.text, { color: isMine ? '#FFFFFF' : theme.text }]}>
          {message.text}
        </Text>
      </View>
      {isSeen && <Text style={[styles.note, styles.seen, { color: theme.secondary }]}>Seen</Text>}
    </Animated.View>
  );
}

function Header() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const drawer = useBlurDrawer();

  return (
    <View style={styles.top} pointerEvents="box-none">
      <Fade height={insets.top + 110} from="top" />
      <View style={[styles.header, { top: insets.top + 2 }]} pointerEvents="box-none">
        <Pressable
          testID="menu"
          accessibilityRole="button"
          accessibilityLabel="Open menu"
          hitSlop={8}
          onPress={drawer.open}
        >
          <Glass interactive style={styles.round}>
            <View style={styles.lines}>
              <View style={[styles.line, { width: 18, backgroundColor: theme.text }]} />
              <View style={[styles.line, { width: 12, backgroundColor: theme.text }]} />
            </View>
          </Glass>
        </Pressable>
        <View style={styles.who}>
          <Pip size={66} alive />
          <Glass style={styles.name}>
            <Text style={[styles.nameText, { color: theme.text }]}>Pip</Text>
          </Glass>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Call Pip" hitSlop={8}>
          <Glass interactive style={styles.round}>
            <Icon name="call" color={theme.text} />
          </Glass>
        </Pressable>
      </View>
    </View>
  );
}

function Composer({ onSend }: { onSend: (text: string) => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0;

  const submit = () => {
    if (canSend) {
      onSend(text.trim());
      setText('');
    }
  };

  return (
    <KeyboardStickyView
      offset={{ closed: 0, opened: insets.bottom - 8 }}
      style={[styles.bottom, { paddingBottom: insets.bottom + 8 }]}
      pointerEvents="box-none"
    >
      <Fade height={insets.bottom + 92} from="bottom" />
      <Glass interactive style={styles.composer}>
        <Pressable accessibilityRole="button" accessibilityLabel="Add a photo" hitSlop={10}>
          <Icon name="add" color={theme.text} />
        </Pressable>
        <TextInput
          testID="composer"
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          submitBehavior="submit"
          returnKeyType="send"
          placeholder="Message Pip"
          placeholderTextColor={theme.secondary}
          style={[styles.input, { color: theme.text }]}
        />
        {canSend ? (
          <Animated.View key="send" entering={ZoomIn.duration(160)} exiting={FadeOut.duration(100)}>
            <Pressable
              testID="send"
              accessibilityRole="button"
              accessibilityLabel="Send"
              hitSlop={8}
              onPress={submit}
              style={[styles.send, { backgroundColor: theme.blue }]}
            >
              <Icon name="send" color="#FFFFFF" size={18} />
            </Pressable>
          </Animated.View>
        ) : (
          <View style={styles.mic}>
            <Icon name="mic" color={theme.text} />
          </View>
        )}
      </Glass>
    </KeyboardStickyView>
  );
}

/** Lets messages fade away below the buttons at the top and the bottom. */
function Fade({ height, from }: { height: number; from: 'top' | 'bottom' }) {
  const theme = useTheme();
  const direction = from === 'top' ? 'to bottom' : 'to top';

  return (
    <View
      pointerEvents="none"
      style={[
        styles.fade,
        { [from]: 0, height },
        {
          backgroundImage: `linear-gradient(${direction}, ${theme.background} ${from === 'top' ? 50 : 35}%, ${theme.backgroundClear})`,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },

  note: { fontSize: 12, fontWeight: '500' },
  day: { alignSelf: 'center' },
  seen: { alignSelf: 'flex-end', marginTop: 6, marginRight: 14 },
  gap: { marginTop: 16 },
  follows: { marginTop: 4 },
  bubble: { maxWidth: '80%', borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10 },
  mine: { alignSelf: 'flex-end' },
  theirs: { alignSelf: 'flex-start' },
  text: { fontSize: 17, lineHeight: 24 },

  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  header: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  round: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lines: { width: 18, gap: 5 },
  line: { height: 2, borderRadius: 1 },
  who: { alignItems: 'center', marginTop: -4 },
  name: {
    height: 34,
    borderRadius: 17,
    paddingHorizontal: 15,
    marginTop: -5,
    justifyContent: 'center',
  },
  nameText: { fontSize: 16, fontWeight: '600' },

  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20 },
  composer: {
    height: 48,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 13,
    paddingRight: 7,
    gap: 10,
  },
  input: { flex: 1, height: 46, fontSize: 17 },
  mic: { width: 34, alignItems: 'center' },
  send: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  fade: { position: 'absolute', left: 0, right: 0 },
});
