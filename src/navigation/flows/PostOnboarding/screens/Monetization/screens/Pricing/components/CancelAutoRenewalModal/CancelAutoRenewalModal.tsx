import { View, Pressable } from 'react-native';
import type { Props } from './types';
import { CrossIcon, HighlightedText, PrimaryButton } from '@components';
import { colors, ICON_MAP } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';

const CancelAutoRenewalModal = ({
  onClose,
  onPressCancelAutoRenewal,
}: Props) => {
  const infoText =
    'You already have a montly Premium subscription, cancel it before 30th jan, 2025 to avoid auto-renewal';

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <Pressable style={styles.closeButton} onPress={onClose}>
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={24}
            strokeWidth={1.4}
          />
        </Pressable>
        <FastImage source={ICON_MAP['SUBSCRIPTION']} style={styles.image} />
        <HighlightedText
          color={colors.primary.yaleBlue}
          coloredWords={['before 30th jan, 2025']}
          normalColor={colors.typography.onyx}
          style={styles.message}
          text={infoText}
        />
        <PrimaryButton
          label={'Cancel auto-renewal'}
          onPress={onPressCancelAutoRenewal}
        />
      </View>
    </View>
  );
};

export default CancelAutoRenewalModal;
