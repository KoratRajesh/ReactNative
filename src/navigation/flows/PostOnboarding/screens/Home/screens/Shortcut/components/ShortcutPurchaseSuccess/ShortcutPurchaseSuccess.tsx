import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { CrossIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';

const ShortcutPurchaseSuccess = ({ onDismiss }: Props) => {
  // const { data: availableItems } = useFetchAvailableItems();
  // const totalDays = useMemo(() => {
  //   return availableItems?.itemsAvailable?.twoXMemes ?? 0;
  // }, [availableItems?.itemsAvailable?.twoXMemes]);
  const title = `You bought <20> Shortcut profiles. Start exploring now`;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <Pressable style={styles.closeButton} onPress={onDismiss}>
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={24}
            strokeWidth={1.6}
          />
        </Pressable>
        <View style={styles.infoWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/purchase-shortcut.webp')}
            style={styles.shortcutIcon}
          />
          <StyledText style={styles.infoText}>{title}</StyledText>
        </View>
      </View>
    </View>
  );
};

export default ShortcutPurchaseSuccess;
