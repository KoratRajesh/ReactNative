import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { ExpandIcon } from '@components';
import ImageTile from '../ImageTile';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';
import type { MatchSuccessNavigationProp } from '../../types';
// import { AnalyticsManager, EventEnum } from '@managers';

const MatchTile = ({ chatRoomId, profilePicUrl, userId }: Props) => {
  const navigation = useNavigation<MatchSuccessNavigationProp>();
  const navigateToMatchProfileScreen = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MatchSuccessScreen,
    //   eventName: 'Expand profile',
    //   properties: {
    //     matchId,
    //   },
    // });
    navigation.navigate('MatchProfile', {
      chatRoomId,
      userId,
    });
  };

  return (
    <View style={styles.wrapper}>
      <ImageTile url={profilePicUrl} />
      <Pressable
        style={styles.iconButton}
        onPress={navigateToMatchProfileScreen}
      >
        <ExpandIcon color={colors.white} />
      </Pressable>
    </View>
  );
};

export default MatchTile;
