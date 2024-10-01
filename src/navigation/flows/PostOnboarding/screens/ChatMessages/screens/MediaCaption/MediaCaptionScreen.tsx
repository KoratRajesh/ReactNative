import { IconButton, ScreenFrame, SendIcon } from '@components';
import { View, ViewStyle } from 'react-native';
import { colors, dimensions, gradients } from '@foundation';

import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import FastImage from 'react-native-fast-image';
import { Header } from './components';
import { KeyboardAdjustableFrame } from '../../components';
import type { Props } from './types';
import styles from './styles';
import { useRef } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MediaCaptionScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const textInputRef = useRef<ChatInputboxRef>(null);

  const { onSubmitCaption } = route.params;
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
                onSend={(message) => {
                  onSubmitCaption(message);
                  navigateToPrevScreen();
                }}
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
