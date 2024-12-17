import { Pressable } from 'react-native';

import { ExpandIcon } from '@components';
import ImageTile from '../ImageTile';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

// import { AnalyticsManager, EventEnum } from '@managers';

const MatchTile = ({
  profilePicUrl,
  // matchId,
  navigateToMatchProfile,
  variant,
}: Props) => {
  const navigateToMatchProfileScreen = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MatchSuccessScreen,
    //   eventName: 'Expand profile',
    //   properties: {
    //     matchId,
    //   },
    // });
    navigateToMatchProfile();
  };

  return (
    <Pressable style={styles.wrapper} onPress={navigateToMatchProfileScreen}>
      <ImageTile url={profilePicUrl} variant={variant} />
      <Pressable
        style={styles.iconButton}
        onPress={navigateToMatchProfileScreen}
      >
        <ExpandIcon color={colors.common.white} />
      </Pressable>
    </Pressable>
  );
};

export default MatchTile;
