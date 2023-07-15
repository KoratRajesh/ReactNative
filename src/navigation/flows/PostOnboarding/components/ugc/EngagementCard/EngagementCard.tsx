import { View } from 'react-native';
import { Image } from 'expo-image';
import { Show, StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
const BG_COLOR = '#C8E6F9';
const LIGHT_BG_COLOR = '#EDF6FD';
const EngagementCard = ({
  totalMemes,
  rightSwipes,
  badgeUrl,
  type,
  parent = 'user profile',
}: Props) => {
  const backgroundStyles = {
    backgroundColor: parent === 'meme swipe' ? LIGHT_BG_COLOR : BG_COLOR,
  };
  return (
    <View style={styles.engagementView}>
      <Image source={badgeUrl} style={styles.badge} />
      <View style={styles.metricCardView}>
        <Show
          when={!(totalMemes < 1 && type === 'UGC_NORMAL_CREATOR')}
          fallback={
            <StyledText>
              Join our Schmoozers uploading memes into our home feed ;{`)`}
            </StyledText>
          }
        >
          <>
            <View style={[styles.metricCard, backgroundStyles]}>
              <StyledText variant="h4">{totalMemes}</StyledText>
              <StyledText variant="c1-m">Live Memes</StyledText>
            </View>
            <View style={[styles.metricCard, backgroundStyles]}>
              <StyledText variant="h4">{rightSwipes}</StyledText>
              <StyledText variant="c1-m">Right Swipes</StyledText>
            </View>
          </>
        </Show>
      </View>
    </View>
  );
};

export default EngagementCard;
