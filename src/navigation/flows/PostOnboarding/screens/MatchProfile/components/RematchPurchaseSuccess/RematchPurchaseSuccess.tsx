import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { ChatIcon, CrossIcon, PrimaryButton, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';

const RematchPurchaseSuccess = ({
  onDismiss,
  label,
  name,
  onPressRematch,
}: Props) => {
  const title = `${label}. ${`DM💬 ${name} now!`}`;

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
            source={require('@images/common/re-match.webp')}
            style={styles.rematchIcon}
          />
          <StyledText style={styles.infoText}>{title}</StyledText>
          <PrimaryButton
            icon={<ChatIcon color={colors.common.white} size={16} />}
            label={`Rematch ${name}`}
            size="lg"
            onPress={onPressRematch}
          />
        </View>
      </View>
    </View>
  );
};

export default RematchPurchaseSuccess;
