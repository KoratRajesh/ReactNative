import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { colors } from '@foundation';
const EngagementCard = ({ totalMemes, rightSwipes, type }: Props) => {
  const avtar =
    type === 'UGC_FEATURED_CREATOR'
      ? require('@images/UGCFlow/featured-avtar.webp')
      : require('@images/UGCFlow/normal-avtar.webp');

  return (
    <View style={styles.engagementView}>
      <FastImage resizeMode="contain" source={avtar} style={styles.badge} />
      <View style={styles.metricCardView}>
        <>
          <View style={styles.metricCard}>
            <StyledText variant="h4">{totalMemes}</StyledText>
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="c1-m"
            >
              Memes
            </StyledText>
          </View>
          <View style={styles.metricCard}>
            <StyledText variant="h4">{rightSwipes}</StyledText>
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="c1-m"
            >
              Right Swipes
            </StyledText>
          </View>
        </>
      </View>
    </View>
  );
};

export default EngagementCard;
