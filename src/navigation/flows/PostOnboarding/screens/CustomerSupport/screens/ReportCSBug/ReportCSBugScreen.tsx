import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BaseButton,
  CrossIcon,
  IconButton,
  OutlinedText,
  PlusIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { Props } from './types';
import TextArea from '../../../UserProfile/screens/UserProfileEdit/components/TextArea';
import { getImageFromGallery } from '@utils';
import { uploadImageToS3 } from '@api';
import FastImage from 'react-native-fast-image';

const CsFaqAnswerScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const [queryFormData, setQueryFormData] = useState({
    imageUri: '',
    reportText: '',
  });

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onPressAddScreenshot = async () => {
    try {
      const image = await getImageFromGallery({
        cropperOptions: {},
      });
      if (!image) return;
      const localPath = image.path;
      const type = 'CHAT_IMAGE';
      const data = await uploadImageToS3({
        type,
        filePath: localPath,
      });
      setQueryFormData({
        ...queryFormData,
        imageUri: data?.url ?? '',
      });
    } catch (error) {
      console.log('error', error);
    }
  };

  const onPressSend = () => {
    const query = queryFormData.reportText.trim();
    console.log('query', query);
    navigation.navigate('ChatMessages', { screen: 'CSChatMessagesList' });
  };

  const onPressRemoveImage = () => {
    setQueryFormData({
      ...queryFormData,
      imageUri: '',
    });
  };

  const hasImage = queryFormData.imageUri.length > 0;

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <TopNavIconButton
            size="md"
            icon={
              <CrossIcon
                color={colors.primary.yaleBlue}
                size={dimensions[4.5]}
              />
            }
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText variant="h2-pro">Schmooze Support</OutlinedText>
        </View>
        <View style={styles.innerWrapper}>
          <View style={styles.inputContainer}>
            <StyledText variant="h4">What went wrong?</StyledText>
            <TextArea
              multiline
              blurOnSubmit={false}
              numberOfLines={3}
              placeholder={`Share more details...`}
              onChangeText={(text) =>
                setQueryFormData({ ...queryFormData, reportText: text })
              }
            />
          </View>
          <View style={styles.inputContainer}>
            <StyledText variant="h4">Add screenshot (optional)</StyledText>
            <Pressable
              style={[
                styles.screenshotWrapper,
                !hasImage && styles.plusWrapper,
              ]}
              onPress={onPressAddScreenshot}
            >
              <Show
                when={hasImage}
                fallback={
                  <IconButton
                    icon={<PlusIcon color={colors.common.white} />}
                    onPress={onPressAddScreenshot}
                  />
                }
              >
                <>
                  <FastImage
                    source={{ uri: queryFormData.imageUri }}
                    style={styles.image}
                  />
                  <View style={styles.crossWrapper}>
                    <IconButton
                      icon={<CrossIcon color={colors.common.white} size={12} />}
                      size="sm"
                      onPress={onPressRemoveImage}
                    />
                  </View>
                </>
              </Show>
            </Pressable>
          </View>
        </View>
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton
          isDisabled={queryFormData.reportText.length === 0}
          label="Send"
          onPress={onPressSend}
        />
      </View>
    </ScreenFrame>
  );
};

export default CsFaqAnswerScreen;
