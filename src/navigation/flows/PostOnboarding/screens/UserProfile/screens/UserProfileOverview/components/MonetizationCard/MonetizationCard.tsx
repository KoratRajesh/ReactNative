import FastImage from '@d11/react-native-fast-image';
import { Platform, Pressable, View, ViewStyle } from 'react-native';

import { StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';
import type { Props } from './types';

const MonetizationCard = ({
  icon,
  title,
  onPress,
  discountAvailable,
  discount,
  showChip,
}: Props) => {
  const discountText =
    discountAvailable && discount ? `${discount}% OFF` : null;
  const wrapperStyle: ViewStyle =
    Platform.OS === 'ios' && !!discountText && showChip
      ? { marginLeft: 10 }
      : {};
  return (
    <Pressable
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        position: 'relative',
        marginLeft: discountText ? dimensions[3] : 0,
      }}
      onPress={onPress}
    >
      {!!discountText && showChip ? (
        <LinearGradient
          colors={['#0C6267', '#05252C'].reverse()}
          end={{ x: 0.9, y: 1 }}
          locations={[0.053, 0.9579]}
          start={{ x: 0.1, y: 0 }}
          style={{
            transform: [{ rotate: `-90deg` }],
            // borderWidth: 1,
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
          {discountText ? (
            <StyledText
              style={{ color: colors.common.white, textAlign: 'center' }}
              variant="c1-m"
            >
              {discountText}
            </StyledText>
          ) : null}
        </LinearGradient>
      ) : null}
      {!!discountText && Platform.OS == 'android' && (
        <View style={{ width: dimensions[3] }} />
      )}
      <View style={[styles.wrapper, wrapperStyle]}>
        <FastImage resizeMode="contain" source={icon} style={styles.image} />
        <StyledText variant="b2-m">{title}</StyledText>
      </View>
    </Pressable>
  );
};

export default MonetizationCard;
