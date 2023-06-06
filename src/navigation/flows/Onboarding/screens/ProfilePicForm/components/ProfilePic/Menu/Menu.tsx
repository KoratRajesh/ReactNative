import { useEffect, useRef } from 'react';
import Animated, { Easing, FadeIn, withTiming } from 'react-native-reanimated';

import {
  Experimental_Button as ExperimentalButton,
  StyledText,
  UploadIcon,
} from '@components';

import styles from './styles';

import type { Props } from './types';

const Menu = ({ picState, onProcessComplete, buttonHandler }: Props) => {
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
    <>
      <Animated.View
        key={picState}
        entering={FadeIn.delay(enteringAnimationDelay)}
        exiting={FadeOutDownShort}
        style={styles.bottomSheetIndicatorTextWrapper}
      >
        <StyledText variant="b2-m">{message}</StyledText>
      </Animated.View>
      <ExperimentalButton
        icon={<UploadIcon />}
        isDisabled={isDisabled}
        label={buttonLabel}
        onPress={buttonHandler}
      />
    </>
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
