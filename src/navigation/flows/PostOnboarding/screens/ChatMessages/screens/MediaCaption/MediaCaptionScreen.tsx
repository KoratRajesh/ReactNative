import { View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';

import { IconButton, ScreenFrame, SendIcon } from '@components';
import { colors, dimensions, gradients } from '@foundation';

import type { Props } from './types';
import styles from './styles';
import { Header } from './components';
import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import { useRef } from 'react';
import { KeyboardAdjustableFrame } from '../../components';

const MediaCaptionScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const textInputRef = useRef<ChatInputboxRef>(null);

  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(48, top),
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAdjustableFrame>
      <ScreenFrame colors={gradients.primaryBlack}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header navigateToPrevScreen={navigateToPrevScreen} />
          <FastImage
            resizeMode="contain"
            source={{ uri: route.params.localImage }}
            style={{ flex: 1 }}
          />
          <View style={styles.chatInputWrapper}>
            <View style={styles.inputRow}>
              <ChatInputBox
                ref={textInputRef}
                placeholder="Add a caption..."
                onSend={(message) => console.log({ message })}
              />
              <IconButton
                size="xl"
                icon={
                  <SendIcon
                    color={colors.common.white}
                    fillColor={colors.common.white}
                    size={dimensions[6]}
                  />
                }
              />
            </View>
          </View>
        </View>
      </ScreenFrame>
    </KeyboardAdjustableFrame>
  );
};

export default MediaCaptionScreen;
