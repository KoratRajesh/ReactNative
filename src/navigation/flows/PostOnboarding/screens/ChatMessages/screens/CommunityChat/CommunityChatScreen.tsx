import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Animated, View, ViewStyle } from 'react-native';
import { useEffect, useRef } from 'react';
import { GestureSheet, GestureSheetRef, ScreenFrame } from '@components';
import { colors, dimensions, gradients } from '@foundation';

import styles from './styles';
import { Props } from './types';
import {
  Header,
  MoreOptionsSheets,
  UserHandleSheets,
  ChatInterface,
} from './components';
import { type MoreOptionsRef } from './components/MoreOptionsSheets';
import { type EditHandleRef } from './components/UserHandleSheets';

// const screenHeight = Dimensions.get('window').height;
// const sheetMaxHeight = screenHeight * 0.93;
// const sheetMinHeight = screenHeight * 0.75;

const CommunityChatScreen = ({ navigation, route }: Props) => {
  const moreOptionsRef = useRef<MoreOptionsRef>(null);
  const gestureSheetRef = useRef<GestureSheetRef>(null);
  const userHandleSheetRef = useRef<EditHandleRef>(null);

  const sheetRef = useRef(new Animated.Value(0)).current;
  const firstTimeRef = useRef(true);

  const { chatroomId } = route.params;

  const { top } = useSafeAreaInsets();
  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(dimensions[12], top),
  };

  const collapseSheet = () => {
    gestureSheetRef.current?.collapse();
  };

  const expandSheet = () => {
    gestureSheetRef.current?.expand();
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const onHeightChange = (height: number) => {
    const range = [-172, 0];
    if (height < range[0]) {
      sheetRef.setValue(range[0]);
    } else if (height > range[1]) {
      sheetRef.setValue(range[1]);
    } else {
      sheetRef.setValue(height);
    }
  };

  // const presentEditSheet = () => {
  //   userHandleSheetRef.current?.presentHandleInfoSheet();
  // };

  const openEditHandleSheet = () => {
    userHandleSheetRef.current?.presentEditHandleSheet();
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (firstTimeRef.current) {
        expandSheet();
        firstTimeRef.current = false;
      }
    }, 0);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  return (
    <ScreenFrame colors={gradients.extraDarkBlue}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Header
          height={sheetRef}
          navigateToPrevScreen={navigateToPrevScreen}
          onPressMoreOptions={() => {
            moreOptionsRef.current?.presentMoreOptions();
            // userHandleSheetRef.current?.presentHandleInfoSheet();
          }}
        />
        <GestureSheet
          ref={gestureSheetRef}
          handlerBackgroundColor={colors.divider.dividerBlueDiv}
          handlerContainerBackgroundColor={colors.background.arcticBlue}
          onHeightChange={onHeightChange}
        >
          <ScreenFrame>
            <ChatInterface chatroomId={chatroomId} navigation={navigation} />
          </ScreenFrame>
        </GestureSheet>
      </View>
      <MoreOptionsSheets
        ref={moreOptionsRef}
        collapseSheet={collapseSheet}
        openEditHandleSheet={openEditHandleSheet}
      />
      <UserHandleSheets ref={userHandleSheetRef} />
    </ScreenFrame>
  );
};

export default CommunityChatScreen;
