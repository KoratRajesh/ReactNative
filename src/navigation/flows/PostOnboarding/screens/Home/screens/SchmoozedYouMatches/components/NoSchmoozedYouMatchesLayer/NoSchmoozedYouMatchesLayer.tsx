import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Show, StyledText } from '@components';

import IncognitoCard from '../IncognitoCard';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import TipsCard from '../TipsCard';

const NoSchmoozedYouMatchesLayer = () => {
  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  return (
    <View style={styles.noMatchesWrapper}>
      <View style={styles.topSection}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/likes-you.webp')}
          style={styles.likesYouImage}
        />
        <View style={styles.topSectionContent}>
          <StyledText variant="h3">Likes you</StyledText>
          <StyledText style={styles.topSectionDescription} variant="b2-m">
            When someone Schmooze-es your profile, you’ll find them here
          </StyledText>
        </View>
      </View>

      <View style={styles.cardWrapper}>
        <Show fallback={<IncognitoCard />} when={!incognitoStatus}>
          <TipsCard />
        </Show>
      </View>
    </View>
  );
};

export default NoSchmoozedYouMatchesLayer;
