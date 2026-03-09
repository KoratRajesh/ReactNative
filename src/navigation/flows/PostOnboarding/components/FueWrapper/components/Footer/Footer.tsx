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
  const hasMultipleSteps = totalSteps > 1;
  return (
    <>
      <Show when={hasMultipleSteps}>
        <IconButton
          isDisabled={currentStep == 1}
          size="xl"
          icon={
            <View style={styles.leftIcon}>
              <ArrowIcon color={colors.common.white} size={ICON_SIZE} />
            </View>
          }
          onPress={() => changeStep('decrease')}
        />
      </Show>
      <Show when={hasMultipleSteps}>
        <View style={styles.progressBarWrapper}>
          <StyledText variant="c1-m">
            {currentStep}/{totalSteps}
          </StyledText>
          <View style={{ flex: 1, width: '100%' }}>
            <ProgressBar
              backgroundColor={colors.others.paleBlue}
              borderColor={colors.common.transparent}
              color={colors.primary.yaleBlue}
              progress={(currentStep * 100) / totalSteps}
              variant="md"
            />
          </View>
        </View>
      </Show>
      <View style={styles.rightIcon}>
        <IconButton
          isLoading={isLoading}
          size="xl"
          icon={
            currentStep == totalSteps ? (
              <TickIcon size={ICON_SIZE} />
            ) : (
              <ArrowIcon size={ICON_SIZE} />
            )
          }
          onPress={() => changeStep('increase')}
        />
      </View>
    </>
  );
};

export default Footer;
