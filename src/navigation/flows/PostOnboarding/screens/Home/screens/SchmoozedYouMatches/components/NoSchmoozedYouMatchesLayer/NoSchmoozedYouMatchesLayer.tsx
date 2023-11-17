import { Modal, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Show, StyledText } from '@components';

import IncognitoCard from '../IncognitoCard';
import styles from './styles';
import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import TipsCard from '../TipsCard';
import { IncognitoOffModal } from '@navigation/flows/PostOnboarding/components';
import { useState } from 'react';

const NoSchmoozedYouMatchesLayer = () => {
  const [isOffModalVisible, setIsOffModalVisible] = useState(false);
  const { mutateAsync } = useUserDetailsMutation({});
  const { data: incognitoStatus } = useUserDetailsQuery({
    select: (data) => data.incognitoStatus,
  });
  const onPressOffIncognito = async () => {
    await mutateAsync({ incognitoStatus: false });
    setIsOffModalVisible(true);
  };
  return (
    <>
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
          <Show
            when={!incognitoStatus}
            fallback={
              <IncognitoCard onPressOffIncognito={onPressOffIncognito} />
            }
          >
            <TipsCard />
          </Show>
        </View>
      </View>
      <Modal transparent animationType="fade" visible={isOffModalVisible}>
        <IncognitoOffModal onClose={() => setIsOffModalVisible(false)} />
      </Modal>
    </>
  );
};

export default NoSchmoozedYouMatchesLayer;
