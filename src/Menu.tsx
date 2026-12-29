import { useState } from 'react';
import { useBlurDrawer } from '../modules/blur-drawer';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from './Glass';
import { Icon } from './Icon';
import { Pip } from './Pip';
import { useTheme } from './theme';

const PAGES = ['Home', 'Pip', 'Saved'] as const;

const CHATS = [
  'Lisbon trip',
  'Packing for six days',
  'Train from Porto',
  'Bread that rises overnight',
  'Birthday ideas for Sam',
  'What to plant in January',
  'Fix a dripping tap',
  'Short stories to read aloud',
  'Learning to swim at forty',
  'A name for the boat',
  'Soup for a cold week',
  'Paint colours for the hall',
  'Walks near the coast',
  'Letter to the landlord',
];

type SearchProps = {
  isSearching: boolean;
  onSearchChange: (isSearching: boolean) => void;
};

export function Menu({ isSearching, onSearchChange }: SearchProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const drawer = useBlurDrawer();
  const [query, setQuery] = useState('');
  const chats = CHATS.filter((title) => title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <ScrollView
      testID="menu-list"
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: insets.top + 34, paddingBottom: insets.bottom + 96 }}
    >
      {PAGES.map((name) => (
        <Pressable
          key={name}
          accessibilityRole="button"
          onPress={() => {
            console.log('[example] page', name);
            drawer.close();
          }}
          style={({ pressed }) => [styles.page, pressed && styles.pressed]}
        >
          <View style={styles.pageIcon}>
            {name === 'Pip' ? (
              <Pip size={30} />
            ) : (
              <Icon name={name === 'Home' ? 'home' : 'saved'} color={theme.text} size={24} />
            )}
          </View>
          <Text style={[styles.pageText, { color: theme.text }]}>{name}</Text>
        </Pressable>
      ))}

      {isSearching ? (
        <TextInput
          autoFocus
          testID="search"
          placeholder="Search chats"
          placeholderTextColor={theme.secondary}
          value={query}
          onChangeText={setQuery}
          onBlur={() => {
            setQuery('');
            onSearchChange(false);
          }}
          style={[styles.search, { color: theme.text, borderColor: theme.text }]}
        />
      ) : (
        <Text style={[styles.section, { color: theme.text }]}>Chats</Text>
      )}

      {chats.map((title) => (
        <Pressable
          key={title}
          accessibilityRole="button"
          onPress={() => {
            console.log('[example] chat', title);
            drawer.close();
          }}
          style={({ pressed }) => [styles.chat, pressed && styles.pressed]}
        >
          <Text numberOfLines={1} style={[styles.chatText, { color: theme.text }]}>
            {title}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

/** Keeps its place while the menu slides, and only fades. */
export function MenuBar({ onSearchChange }: Pick<SearchProps, 'onSearchChange'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const drawer = useBlurDrawer();

  return (
    <View style={[styles.bar, { bottom: insets.bottom + 8 }]} pointerEvents="box-none">
      <Pressable testID="new" accessibilityRole="button" onPress={drawer.close}>
        <Glass interactive tint={theme.blue} style={styles.new}>
          <Icon name="compose" color="#FFFFFF" size={20} />
          <Text style={styles.newText}>New</Text>
        </Glass>
      </Pressable>
      <Glass interactive style={styles.tools}>
        <Pressable
          testID="start-search"
          accessibilityRole="button"
          accessibilityLabel="Search chats"
          hitSlop={10}
          onPress={() => onSearchChange(true)}
        >
          <Icon name="search" color={theme.text} />
        </Pressable>
        <Pressable
          testID="settings"
          accessibilityRole="button"
          accessibilityLabel="Settings"
          hitSlop={10}
          onPress={() => Alert.alert('Settings', 'An alert opens over the drawer.')}
        >
          <Icon name="settings" color={theme.text} />
        </Pressable>
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 16, paddingLeft: 24 },
  pageIcon: { width: 28, alignItems: 'center' },
  pageText: { fontSize: 22, fontWeight: '500' },
  section: {
    fontSize: 16,
    fontWeight: '600',
    paddingLeft: 24,
    paddingTop: 34,
    paddingBottom: 12,
  },
  search: {
    fontSize: 16,
    marginLeft: 24,
    marginTop: 24,
    marginBottom: 4,
    height: 42,
    borderBottomWidth: 1,
  },
  chat: { height: 48, justifyContent: 'center', paddingLeft: 24 },
  chatText: { fontSize: 17 },
  pressed: { opacity: 0.4 },
  bar: {
    position: 'absolute',
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  new: {
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  newText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  tools: {
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
});
