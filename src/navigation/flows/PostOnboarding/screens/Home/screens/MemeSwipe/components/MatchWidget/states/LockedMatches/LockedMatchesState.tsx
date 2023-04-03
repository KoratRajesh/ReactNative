import { View } from 'react-native';

import AvatarRow from '../../AvatarRow';
import LockedAvatar from '../../LockedAvatar';
import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const LockedMatchesState = ({ profileList }: Props) => {
  const firstMatchUrl =
    profileList.length > 0 ? profileList[0].profilePicUrl : undefined;
  const secondMatchUrl =
    profileList.length > 1 ? profileList[1].profilePicUrl : undefined;

  return (
    <>
      <View style={styles.contentWrapper}>
        <StyledText variant="b2-m">
          Swipe memes to unlock more matchrecs
        </StyledText>
      </View>
      <AvatarRow
        firstAvatar={<LockedAvatar imageUrl={firstMatchUrl} />}
        secondAvatar={<LockedAvatar imageUrl={secondMatchUrl} />}
      />
    </>
  );
};

export default LockedMatchesState;
