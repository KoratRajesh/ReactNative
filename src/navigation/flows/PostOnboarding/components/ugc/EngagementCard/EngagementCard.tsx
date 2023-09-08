import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { colors } from '@foundation';
const BG_COLOR = '#C8E6F9';
const LIGHT_BG_COLOR = '#EDF6FD';
const EngagementCard = ({
  totalMemes,
  rightSwipes,
  badgeUrl,
  parent = 'user profile',
}: Props) => {
  const backgroundStyles = {
    backgroundColor: parent === 'meme swipe' ? LIGHT_BG_COLOR : BG_COLOR,
  };
  return (
    <View style={styles.engagementView}>
      <FastImage
        resizeMode="contain"
        source={{ uri: badgeUrl }}
        style={styles.badge}
      />
      <View style={styles.metricCardView}>
        <>
          <View style={[styles.metricCard, backgroundStyles]}>
            <StyledText variant="h4">{totalMemes}</StyledText>
            <StyledText style={{ color: colors.onyx }} variant="c1-m">
              Live Memes
            </StyledText>
          </View>
          <View style={[styles.metricCard, backgroundStyles]}>
            <StyledText variant="h4">{rightSwipes}</StyledText>
            <StyledText style={{ color: colors.onyx }} variant="c1-m">
              Right Swipes
            </StyledText>
          </View>
        </>
      </View>
    </View>
  );
};

export default EngagementCard;
