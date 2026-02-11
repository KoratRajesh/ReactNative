import { LinearGradient } from 'expo-linear-gradient';
import { ArrowIcon, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions, PREMIUM_ICON_MAP } from '@foundation';

interface Props {
  onPress?: () => void;
  type: 'SY_ADVANCED_FILTER' | 'SY_UNLIMITED_LIKES';
}

const PremiumProUpsell = ({ onPress, type }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <LinearGradient
        colors={['#E0F0FF', '#BDD5E5']}
        style={styles.borderGradient}
      />
      <View style={styles.insideWrap}>
        <FastImage
          source={PREMIUM_ICON_MAP.SUBSCRIPTION_PLUS}
          style={styles.icon}
        />
        <View style={styles.infoWrap}>
          <StyledText variant="b2-m">Upgrade to Premium PRO</StyledText>
          <StyledText>
            <StyledText style={styles.highlightedText} variant="b2-m">
              {`Get ${
                type === 'SY_ADVANCED_FILTER'
                  ? 'Advanced filters'
                  : 'Unlimited likes'
              }`}
            </StyledText>
            <StyledText variant="b2-m"> and a lot more</StyledText>
          </StyledText>
        </View>
        <ArrowIcon color={colors.primary.yaleBlue} size={16} />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  borderGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.full,
  },
  highlightedText: {
    alignSelf: 'flex-start',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    color: colors.typography.onyx,
  },
  icon: { aspectRatio: 1, height: dimensions[7] },
  infoWrap: {
    flex: 1,
    gap: dimensions[1],
    paddingRight: dimensions[6],
  },
  insideWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: 8,
    paddingVertical: dimensions[1.5],
  },
  wrapper: {
    marginHorizontal: dimensions[5],
    padding: 1.2,
  },
});

export default PremiumProUpsell;
