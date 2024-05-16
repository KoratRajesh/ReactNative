import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { colors } from '@foundation';
const EngagementCard = ({ totalMemes, rightSwipes, badgeUrl }: Props) => {
  return (
    <View style={styles.engagementView}>
      <FastImage
        resizeMode="contain"
        source={{ uri: badgeUrl }}
        style={styles.badge}
      />
      <View style={styles.metricCardView}>
        <>
          <View style={styles.metricCard}>
            <StyledText variant="h4">{totalMemes}</StyledText>
            <StyledText
              style={{ color: colors._newColors.typography.onyx }}
              variant="c1-m"
            >
              Memes
            </StyledText>
          </View>
          <View style={styles.metricCard}>
            <StyledText variant="h4">{rightSwipes}</StyledText>
            <StyledText
              style={{ color: colors._newColors.typography.onyx }}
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
