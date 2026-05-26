import {
  FlatList,
  Image,
  Platform,
  Pressable,
  View,
  ViewStyle,
  Modal,
} from 'react-native';
import { colors, gradients } from '@foundation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CaptionFooterView,
  DeleteIcon,
  LoadingModal,
  ScreenFrame,
  TopNavIconButton,
  ViewOnceIcon,
  ViewOnceNudge,
} from '@components';

import { ChatInputBox } from '@navigation/flows/PostOnboarding/components';
import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import FastImage from '@d11/react-native-fast-image';
import { Header } from './components';
import { KeyboardAdjustableFrame } from '../../components';
import type { Props } from './types';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ImageCropPicker from 'react-native-image-crop-picker';
import compressImageToMaxSize from '@utils/media/compressImageToMaxSize';
import { useFetchInitData, useInitDataMutation } from '@hooks';

const MediaCaptionScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const textInputRef = useRef<ChatInputboxRef>(null);
  const [localImages, setLocalImages] = useState<string[]>(
    route.params.localImages || [route.params.localImage]
  );
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [captions, setCaptions] = useState<Record<number, string>>({});
  const viewOnceEnabled = route.params?.viewOnceEnabled ?? false;
  const [isViewOnce, setIsViewOnce] = useState(
    route.params.isViewOnce || false
  );
  const [isCompressing, setIsCompressing] = useState(false);

  const { onSubmitCaption } = route.params;
  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(48, top),
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onRemovePhoto = (index: number) => {
    const newPhotos = localImages.filter((_, i) => i !== index);
    if (newPhotos.length === 0) {
      navigateToPrevScreen();
      return;
    }

    // Shift captions
    const updatedCaptions: Record<number, string> = {};
    newPhotos.forEach((_, i) => {
      const oldIndex = i >= index ? i + 1 : i;
      if (captions[oldIndex]) {
        updatedCaptions[i] = captions[oldIndex];
      }
    });
    setCaptions(updatedCaptions);

    setLocalImages(newPhotos);
    const nextFocusedIndex =
      focusedIndex >= newPhotos.length ? newPhotos.length - 1 : focusedIndex;
    setFocusedIndex(nextFocusedIndex);

    const newText = updatedCaptions[nextFocusedIndex] || '';
    textInputRef.current?.setText(newText);
  };

  const toCropper = useCallback(async () => {
    const croppedImage = await ImageCropPicker.openCropper({
      cropping: true,
      freeStyleCropEnabled: true,
      mediaType: 'photo',
      path: localImages[focusedIndex],
    });
    setLocalImages((prev) => {
      const updated = [...prev];
      updated[focusedIndex] = croppedImage.path;
      return updated;
    });
  }, [localImages, focusedIndex]);

  const renderThumbnail = ({
    item,
    index,
  }: {
    item: string;
    index: number;
  }) => {
    const isFocused = index === focusedIndex;
    return (
      <Pressable
        style={[
          styles.thumbnailWrapper,
          isFocused && { borderColor: colors.typography.tDisabled },
        ]}
        onPress={() => {
          setFocusedIndex(index);
          const newText = captions[index] || '';
          textInputRef.current?.setText(newText);
        }}
      >
        <Image source={{ uri: item }} style={styles.fullSize} />
        {isFocused ? (
          <>
            <View style={styles.deleteOverlay} />
            <Pressable
              style={styles.deleteBadgeWrapper}
              onPress={() => onRemovePhoto(index)}
            >
              <DeleteIcon
                color={colors.common.white}
                fillColor={colors.common.transparent}
                size={20}
              />
            </Pressable>
          </>
        ) : null}
      </Pressable>
    );
  };
  const [showViewOnceModal, setShowViewOnceModal] = useState(false);
  const { data: initData } = useFetchInitData();
  const { mutate } = useInitDataMutation();
  const hasShownNudgeRef = useRef(false);

  useEffect(() => {
    const hasShownNudgeServer = initData?.userAppConfig?.viewOnceNudgeShown;
    if (
      viewOnceEnabled &&
      hasShownNudgeServer === false &&
      localImages.length > 0 &&
      !hasShownNudgeRef.current
    ) {
      hasShownNudgeRef.current = true;
      setShowViewOnceModal(true);
    }
  }, [
    viewOnceEnabled,
    initData?.userAppConfig?.viewOnceNudgeShown,
    localImages.length,
  ]);

  const handleCloseViewOnceModal = useCallback(() => {
    setShowViewOnceModal(false);
    mutate({ viewOnceNudgeShown: true });
  }, [mutate]);

  return (
    <ScreenFrame colors={gradients.primaryBlack}>
      <KeyboardAdjustableFrame keyboardGap={8}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header
            navigateToPrevScreen={navigateToPrevScreen}
            toCropper={toCropper}
          />
          {localImages.length > 1 && (
            <View style={styles.flatListWrapper}>
              <FlatList
                horizontal
                data={localImages}
                keyExtractor={(item, index) => `${item}-${index}`}
                renderItem={renderThumbnail}
                showsHorizontalScrollIndicator={false}
              />
            </View>
          )}
          <Image
            resizeMode="contain"
            source={{ uri: localImages[focusedIndex] }}
            style={styles.mainImage}
          />
          <View
            style={[
              styles.chatInputWrapper,
              { paddingBottom: bottom + (Platform.OS == 'ios' ? 0 : 4) },
            ]}
          >
            <View style={styles.inputRow}>
              <ChatInputBox
                ref={textInputRef}
                hideBorder
                hideSendButton
                autoFocus={route.params.isViewOnce}
                placeholder="Add a caption..."
                value={captions[focusedIndex] || ''}
                otherRenderedMessageOptions={
                  viewOnceEnabled ? (
                    <Pressable
                      disabled={localImages.length > 1}
                      style={styles.viewOnceButton}
                      onPress={() => setIsViewOnce(!isViewOnce)}
                    >
                      <ViewOnceIcon
                        isActive={isViewOnce}
                        isDisabled={localImages.length > 1}
                        size={24}
                      />
                    </Pressable>
                  ) : undefined
                }
                onSend={() => {}}
                onChangeText={(newText) => {
                  const cleanedText = newText.replace(/^\s+/, '');
                  setCaptions((prev) => ({
                    ...prev,
                    [focusedIndex]: cleanedText,
                  }));
                }}
              />
              <TopNavIconButton
                showShadow
                withBackground
                colorScheme="blue"
                size="xl"
                icon={
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/chat-screen/send-white.webp')}
                    style={styles.sendIcon}
                  />
                }
                onPress={async () => {
                  if (isCompressing) return;
                  setIsCompressing(true);
                  try {
                    const compressedImages = await Promise.all(
                      localImages.map((img) =>
                        compressImageToMaxSize({ imagePath: img })
                      )
                    );
                    onSubmitCaption(
                      compressedImages.length === 1
                        ? compressedImages[0]
                        : compressedImages,
                      compressedImages.length === 1
                        ? captions[0] || ''
                        : compressedImages.map(
                            (_, index) => captions[index] || ''
                          ),
                      isViewOnce
                    );
                    navigateToPrevScreen();
                  } catch (e) {
                    console.log('Error compressing images:', e);
                    setIsCompressing(false);
                  }
                }}
              />
            </View>
          </View>
        </View>
      </KeyboardAdjustableFrame>
      <ViewOnceNudge
        isVisible={showViewOnceModal}
        footerComponent={
          <CaptionFooterView
            handleSavePress={handleCloseViewOnceModal}
            setIsViewOnce={handleCloseViewOnceModal}
          />
        }
        onClose={handleCloseViewOnceModal}
      />
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isCompressing}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

export default MediaCaptionScreen;
