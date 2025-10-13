import { IconButton, ScreenFrame } from '@components';
import { View, ViewStyle } from 'react-native';
import { dimensions, gradients } from '@foundation';
import { useCallback, useRef, useState } from 'react';

import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import FastImage from '@d11/react-native-fast-image';
import { Header } from './components';
import { KeyboardAdjustableFrame } from '../../components';
import type { Props } from './types';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'react-native';
import ImageCropPicker from 'react-native-image-crop-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

const MediaCaptionScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const textInputRef = useRef<ChatInputboxRef>(null);
  const [localImage, setLocalImage] = useState(route.params.localImage);
  const [text, setText] = useState('');

  const { onSubmitCaption } = route.params;
  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(48, top),
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const toCropper = useCallback(async () => {
    const croppedImage = await ImageCropPicker.openCropper({
      cropping: true,
      freeStyleCropEnabled: true,
      mediaType: 'photo',
      path: localImage,
    });
    console.log(croppedImage);
    setLocalImage(croppedImage.path);
  }, [localImage]);
  return (
    <KeyboardAdjustableFrame>
      <ScreenFrame colors={gradients.primaryBlack}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header
            navigateToPrevScreen={navigateToPrevScreen}
            toCropper={toCropper}
          />
          <Image
            resizeMode="contain"
            source={{ uri: localImage }}
            style={{ flex: 1 }}
          />
          <View style={styles.chatInputWrapper}>
            <View style={styles.inputRow}>
              <ChatInputBox
                ref={textInputRef}
                hideSendButton
                otherRenderedMessageOptions={<View />}
                placeholder="Add caption..."
                onSend={() => {}}
                onChangeText={(newText) => {
                  setText(newText);
                }}
              />
              <IconButton
                size="xl"
                icon={
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/chat-screen/send-white.webp')}
                    style={{ aspectRatio: 1, height: dimensions[6] }}
                  />
                }
                onPress={async () => {
                  const res = await manipulateAsync(localImage, [], {
                    format: SaveFormat.JPEG,
                  });
                  onSubmitCaption(res.uri, text);
                  navigateToPrevScreen();
                }}
              />
            </View>
          </View>
        </View>
      </ScreenFrame>
    </KeyboardAdjustableFrame>
  );
};

export default MediaCaptionScreen;
