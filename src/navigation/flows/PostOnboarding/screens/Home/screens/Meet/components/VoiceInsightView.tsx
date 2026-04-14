import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@foundation';
import { memo } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { ArrowDivider, ArrowIcon, StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import { MatchmakerInsight } from '@api/v3/matches/types';

interface Props {
  insight: MatchmakerInsight;
  onPress: () => void;
}
const VoiceInsightView = ({ insight, onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <View style={{ width: '100%' }}>
        <View style={styles.topBgCard} />
        <View style={styles.contentCard}>
          <View style={styles.yourType}>
            <StyledText style={styles.yourTypeText} variant="b2">
              YOUR TYPE
            </StyledText>
            <ArrowIcon color={colors.greenShades.gShadesGreen_8} size={8} />
          </View>
          <StyledText
            numberOfLines={2}
            style={{ color: colors.typography.tDisabled }}
            variant="b2"
          >
            {insight.insightText}
          </StyledText>
          <View style={styles.iconWrapper}>
            <LinearGradient
              colors={['#273A47', '#736E64']}
              style={styles.bgOverlay}
            />
            <FastImage
              resizeMode="contain"
              source={require('@images/common/GreenTick.webp')}
              style={styles.image}
            />
          </View>
        </View>
      </View>
      <View style={styles.divider}>
        <ArrowDivider width={120} />
      </View>
    </Pressable>
  );
};

const border = '#061724';
const styles = StyleSheet.create({
  bgOverlay: StyleSheet.absoluteFillObject,
  contentCard: {
    backgroundColor: colors.typography.vampireBlack,
    borderColor: border,
    borderRadius: 20,
    borderWidth: 2,
    marginTop: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  divider: { opacity: 0.5 },
  iconWrapper: {
    borderRadius: 13,
    overflow: 'hidden',
    padding: 4,
    position: 'absolute',
    right: 16,
    top: -20,
  },
  image: { aspectRatio: 1, height: 32 },
  topBgCard: {
    backgroundColor: colors.common.white_8,
    borderRadius: 20,
    height: 50,
    left: 18,
    position: 'absolute',
    right: 18,
    top: 12,
  },
  wrapper: { alignItems: 'center', gap: 28, paddingHorizontal: 20 },
  yourType: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  yourTypeText: {
    color: colors.greenShades.gShadesGreen_8,
    fontSize: 10,
    letterSpacing: 2,
  },
});

export default memo(VoiceInsightView);
