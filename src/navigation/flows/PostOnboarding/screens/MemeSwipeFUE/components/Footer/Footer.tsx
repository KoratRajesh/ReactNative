import { View } from 'react-native';

import {
  ArrowIcon,
  IconButton,
  ProgressBar,
  StyledText,
  TickIcon,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { Props } from './types';

const ICON_SIZE = dimensions[5];

const Footer = ({ currentStep, changeStep, isLoading }: Props) => {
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
      <View style={styles.progressBarWrapper}>
        <View style={{ flex: 1 }}>
          <ProgressBar
            backgroundColor={colors.paleBlue}
            borderColor={colors.transparent}
            color={colors.steelBlue}
            progress={(currentStep * 100) / 3}
            variant="sm"
          />
        </View>
        <StyledText>{currentStep}/3</StyledText>
      </View>
      <IconButton
        colorScheme="whiteBg"
        isLoading={isLoading}
        size="lg"
        icon={
          currentStep == 3 ? (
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
