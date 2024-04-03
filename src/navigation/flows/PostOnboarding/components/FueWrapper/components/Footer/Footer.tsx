import { View } from 'react-native';

import {
  ArrowIcon,
  IconButton,
  ProgressBar,
  Show,
  StyledText,
  TickIcon,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { Props } from './types';

const ICON_SIZE = dimensions[5];

const Footer = ({ currentStep, changeStep, isLoading, totalSteps }: Props) => {
  return (
    <>
      <IconButton
        colorScheme="whiteBg"
        isDisabled={currentStep == 1}
        size="lg"
        icon={
          <View style={styles.leftIcon}>
            <ArrowIcon size={ICON_SIZE} />
          </View>
        }
        onPress={() => changeStep('decrease')}
      />
      <Show when={totalSteps > 1}>
        <View style={styles.progressBarWrapper}>
          <View style={{ flex: 1 }}>
            <ProgressBar
              backgroundColor={colors.paleBlue}
              borderColor={colors.transparent}
              color={colors.steelBlue}
              progress={(currentStep * 100) / totalSteps}
              variant="sm"
            />
          </View>
          <StyledText>
            {currentStep}/{totalSteps}
          </StyledText>
        </View>
      </Show>
      <IconButton
        colorScheme="whiteBg"
        isLoading={isLoading}
        size="lg"
        icon={
          currentStep == totalSteps ? (
            <TickIcon size={ICON_SIZE} />
          ) : (
            <ArrowIcon size={ICON_SIZE} />
          )
        }
        onPress={() => changeStep('increase')}
      />
    </>
  );
};

export default Footer;
