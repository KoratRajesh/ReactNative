import FastImage from '@d11/react-native-fast-image';
import { Pressable, View } from 'react-native';

import { StyledText } from '@components';
import { borderRadii, colors, dimensions, gradients } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';
import type { Props } from './types';

const MonetizationCard = ({ icon, title, onPress, discountAvailable, discount }: Props) => {
  const discountText = discountAvailable && discount ? `${discount}% OFF` : null;
  return (
    <Pressable style={{ flexDirection: 'row', alignItems: 'center', position: 'relative' }} onPress={onPress}>
      {!!discountText && <LinearGradient
        colors={gradients.premiumGradient}
        style={{
          transform: [{ rotate: `-90deg` }],
          borderWidth: 1,
          position: 'absolute',
          zIndex: -1,
          left: -dimensions[10],
          width: 90,
          paddingVertical: dimensions[1],
          paddingBottom: dimensions[2.5],
          borderTopLeftRadius: borderRadii.md,
          borderTopRightRadius: borderRadii.md,
        }}
      >
        {discountText ? <StyledText style={{ color: colors.common.white, textAlign: "center" }} variant="b2-m">{discountText}</StyledText> : null}
      </LinearGradient>}
      {!!discountText && <View style={{ width: dimensions[3] }} />}
      <View style={styles.wrapper} onPress={onPress}>
        <FastImage resizeMode="contain" source={icon} style={styles.image} />
        <StyledText variant="b2-m">{title}</StyledText>
      </View>
    </Pressable>
  );
};

export default MonetizationCard;
