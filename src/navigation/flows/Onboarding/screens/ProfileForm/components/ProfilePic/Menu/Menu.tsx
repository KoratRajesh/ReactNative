import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeIn, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  StyledText,
  UploadIcon,
  WavyBottomSheet,
} from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import { getProfilePicFromGallery } from '@utils';
import { Logger } from '@utils';

import styles from './styles';

import { Props } from './types';

const Menu = ({ picState, onImageUpload, onProcessComplete }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const bottomSheetStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  let buttonHandler: () => void = async () => {
    try {
      const profilePic = await getProfilePicFromGallery();
      await onImageUpload(profilePic);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to obtain profile pic', { cause: error }),
      });
    }
  };

  let message = '';
  let buttonLabel = 'Upload a photo';
  let isDisabled = false;
  switch (picState) {
    case 'approved':
      message = 'We are good to go';
      buttonLabel = 'Continue';
      buttonHandler = onProcessComplete;
      break;
    case 'rejected':
      message = 'Please upload a photo with face';
      break;
    case 'uploading':
      message = 'Please wait a while...';
      isDisabled = true;
      break;
  }

  const isFirstRender = useRef(true);
  useEffect(() => {
    isFirstRender.current = false;
  }, []);
  const enteringAnimationDelay = isFirstRender.current ? 0 : 250;

  return (
    <WavyBottomSheet isVisible>
      <View style={[bottomSheetStyle, styles.bottomSheetContentWrapper]}>
        <Animated.View
          key={picState}
          entering={FadeIn.delay(enteringAnimationDelay)}
          exiting={FadeOutDownShort}
          style={styles.bottomSheetIndicatorTextWrapper}
        >
          <StyledText variant="b2-m">{message}</StyledText>
        </Animated.View>

        {/* TODO: Add button icon */}
        <Button
          colorScheme="purple"
          icon={<UploadIcon />}
          isDisabled={isDisabled}
          label={buttonLabel}
          variant="primary"
          onPress={buttonHandler}
        />
      </View>
    </WavyBottomSheet>
  );
};

const FadeOutDownShort = (values: {
  currentOriginY: number;
  currentHeight: number;
}) => {
  'worklet';

  const config = { easing: Easing.bezier(0.33, 1, 0.68, 1) };
  const animations = {
    originY: withTiming(values.currentHeight / 4, config),
    opacity: withTiming(0, config),
  };

  const initialValues = {
    originY: values.currentOriginY,
    opacity: 1,
  };

  return {
    initialValues,
    animations,
  };
};

export default Menu;
