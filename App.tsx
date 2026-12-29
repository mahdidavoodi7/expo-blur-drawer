import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BlurDrawer } from './modules/blur-drawer';

import { ChatScreen } from './src/ChatScreen';
import { Menu, MenuBar } from './src/Menu';

export default function App() {
  const [open, setOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  return (
    <SafeAreaProvider>
      <KeyboardProvider>
        <BlurDrawer
          open={open}
          onOpenChange={setOpen}
          drawer={<Menu isSearching={isSearching} onSearchChange={setIsSearching} />}
          footer={<MenuBar onSearchChange={setIsSearching} />}
          bottomFade={84}
        >
          <ChatScreen />
        </BlurDrawer>
        <StatusBar style="auto" />
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}
