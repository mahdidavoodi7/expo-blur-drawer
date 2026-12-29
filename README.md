# expo-blur-drawer

> A side menu for Expo and React Native that blurs the app behind it and opens over the keyboard. iOS and Android.

A free drop from **Motionary**: [Expo Blur Drawer](https://motionary.dev/animations/expo-blur-drawer). The whole flock lives at **https://motionary.dev**.

<p align="center"><img src="docs/demo.webp" width="320" alt="A chat with the keyboard open. The menu closes, is dragged open again, and then opens over the keyboard from the button."></p>

A side menu that opens over the whole app, keyboard included. Drag from anywhere or press the button: the chat behind it stays in place and blurs, strongest at the menu's side and lighter towards the far edge. The blur, the slide and the fade all follow your finger. If the keyboard is open it stays open under the menu, and it is still there when the menu closes.

The demo is a small chat with Pip, a made-up assistant. The conversation is made up too.

## Run it

```sh
git clone https://github.com/mahdidavoodi7/expo-blur-drawer.git
cd expo-blur-drawer
npm install
npx expo run:ios            # or npx expo run:android
```

It has native code, so it needs a development build and does not run in Expo Go.

## Use it in your app

Copy `modules/blur-drawer` into the `modules` folder of your Expo app and make a new build. Expo finds it by itself. Then put it around the app, as close to the root as you can:

```tsx
import { BlurDrawer, useBlurDrawer } from './modules/blur-drawer';

export default function App() {
  return (
    <BlurDrawer drawer={<Menu />} footer={<MenuBar />} bottomFade={84}>
      <Chat />
    </BlurDrawer>
  );
}

function MenuButton() {
  const drawer = useBlurDrawer();
  return <Button title="Menu" onPress={drawer.open} />;
}
```

`useBlurDrawer()` gives `isOpen`, `open`, `close` and `toggle`, in the app and in the menu. A `ref` has `open`, `close` and `toggle`. To keep the state yourself, pass `open` and `onOpenChange`.

## Make it yours

| Prop | Default | |
| --- | --- | --- |
| `drawer` | | The part that slides in with the finger. |
| `footer` | | A part that keeps its place and only fades in, like a bar with buttons. It lets presses through where it is empty. |
| `open`, `defaultOpen`, `onOpenChange` | | Your own state, or a start value. |
| `onTransitionEnd`, `onProgress` | | When it comes to rest, and every frame while it moves (0 closed, 1 open). |
| `side` | `'left'` | `'left'` or `'right'`. |
| `drawerWidth` | `'80%'` | A press beside it closes the menu. |
| `slideDistance` | 40% of the width, at most 172 | How far it slides, which is also how far you drag. |
| `gestureEnabled`, `edgeWidth` | `true`, `'full'` | Whether it follows the finger, and how far from the side a drag may start. |
| `blurRadius`, `blurFalloff` | `24`, `0.3` | The blur at the menu's side, and the share of it left at the far side. |
| `tint` | `'auto'` | `'auto'`, `'light'`, `'dark'`, or `{ near, far }` with your own colours. |
| `bottomFade` | `0` | The height over which a long list fades out above the footer. |
| `overKeyboard` | `true` | Whether it covers an open keyboard. |
| `closeOnPressOutside` | `true` | Whether a press beside it closes it. |
| `iosBlurMethod` | `'variable'` | See "Good to know". |

## Files

```
App.tsx                       the drawer around the chat
src/ChatScreen.tsx            the chat: header, messages, message field
src/Menu.tsx                  the menu, its search and the bar at the bottom
src/useConversation.ts        the scripted conversation
src/Pip.tsx, TypingBubble.tsx the character and the typing dots
src/Glass.tsx                 Liquid Glass, and a plain look where there is none
src/theme.ts                  colours, light and dark
modules/blur-drawer/src       the component, the hook and their types
modules/blur-drawer/ios       Swift: the gesture, the spring, the blur, the keyboard
modules/blur-drawer/android   Kotlin: the same for Android
```

## How it works

**Native from finger to frame.** The drag, the spring and the blur run in Swift and Kotlin. JavaScript only hears where the menu ends up, so a busy JavaScript thread does not slow it down. The spring starts with the speed of your finger, and you can catch the menu again while it moves.

**A progressive blur.** On iOS one filter changes its radius across the screen. On Android, a few blurs of different strength are laid over each other through gradients.

**Over the keyboard.** The keyboard lives in a window of its own, above the app. On iOS the menu moves into that window while it is open. On Android it gets a window above the keyboard. The text field keeps its focus either way. When you type in the menu itself, the menu goes under the keyboard, as you would expect.

**Plays along with scrolling.** A vertical list scrolls. A sideways list scrolls first, and gives the drag to the menu when it is at its start.

The motion's numbers are in `DrawerMotion.swift` and `DrawerMotion.kt`. Both hold the same ones, so change them together.

## Good to know

- Built with Expo SDK 59 (beta when this was made), React Native 0.89 and the New Architecture. The example also uses Reanimated 4.8, expo-glass-effect, expo-symbols and react-native-keyboard-controller. The drawer itself needs none of those.
- `expo-font` is in `package.json` on purpose. Without it, npm can put version 58 next to Expo 59, and the app closes at launch.
- An app or target called `BlurDrawer` clashes with the module of the same name on iOS. Rename one of them.
- The project uses Swift Package Manager on iOS (`useCocoaPods: false` in `app.json`). A podspec is there for apps on CocoaPods, but that build has not been tried.
- **iOS, private API:** the default blur uses a Core Animation filter that is not public. Apple can change it or object to it in review. `iosBlurMethod="system"` uses public API only and looks close, not the same.
- **iOS, keyboard:** there is no public way to show something over the keyboard, so the menu goes into the keyboard's own window. `overKeyboard={false}` leaves that window alone.
- **Android:** the blur needs Android 12. Older versions are meant to show the tint without a blur. The keyboard is another app, so Android can only blur it evenly, and only where window blurs are on (battery saver turns them off).
- **Android:** with gesture navigation, a swipe from the very edge is the system's back gesture. A drag that starts anywhere else opens the menu.
- With Reduce Motion on, the menu fades in without sliding.
- Checked on iOS 26.5 and 27.2 simulators and an Android 16 emulator, light and dark. Not checked on a real phone or on Android 11 and older.

## Want the rest?

The paid catalog is at
[motionary.dev](https://motionary.dev?utm_source=github&utm_medium=readme&utm_campaign=free_drop).
Single drops, or the Lifetime All-Access pass: one payment, every drop, every future drop.

## Want a drop that doesn't exist yet?

Open an issue and describe the interaction.

## License

MIT. Use it in anything, ship it, sell your app. If it saves you a day, a star helps other devs find this. 🐦‍⬛

Built by [@mehdi_made](https://x.com/mehdi_made)
