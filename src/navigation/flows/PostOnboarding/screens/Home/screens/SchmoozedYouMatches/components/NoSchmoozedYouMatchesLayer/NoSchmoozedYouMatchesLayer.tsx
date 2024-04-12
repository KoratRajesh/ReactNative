import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Show, StyledText } from '@components';

import IncognitoCard from '../IncognitoCard';
import styles from './styles';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import TipsCard from '../TipsCard';
import { useContext } from 'react';
import { IncognitoModalSetterContext } from '../../providers';
import { AnalyticsManager, EventEnum } from '@managers';

const NoSchmoozedYouMatchesLayer = () => {
  const { mutateAsync } = useUserDetailsMutation({});
  const setIncognitoModalState = useContext(IncognitoModalSetterContext);

  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const onPressOffIncognito = async () => {
    await mutateAsync({ incognitoStatus: false });
    if (setIncognitoModalState) setIncognitoModalState(true);
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Turn Off Incognito',
      properties: { selected_from: 'button in no matches card' },
    });
  };
  return (
    <View style={styles.noMatchesWrapper}>
      <View style={styles.topSection}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/blue-heart.webp')}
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
        <Show
          fallback={<IncognitoCard onPressOffIncognito={onPressOffIncognito} />}
          when={!incognitoStatus}
        >
          <TipsCard />
        </Show>
      </View>
    </View>
  );
};

export default NoSchmoozedYouMatchesLayer;
