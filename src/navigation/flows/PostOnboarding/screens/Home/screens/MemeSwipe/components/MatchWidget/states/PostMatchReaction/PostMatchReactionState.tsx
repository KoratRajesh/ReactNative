import AvatarRow from '../../AvatarRow';
import { StyledText } from '@components';

import styles from './styles';
import { View } from 'react-native';
import type { Props } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const PostMatchReactionState = ({
  profilePicList,
  title,
  showPlusSignAfterPhotos,
  shouldBlurPics,
}: Props) => {
  // Blur the photos if the user has snoozed the last match
  const isBlurred =
    primitiveStorage.getString(MetaInfoStorageKeys.LatestReactionOnMatchRec) ===
    'snooze';
  const shouldBlur = isBlurred || shouldBlurPics;
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="b2-m">
        {title}
      </StyledText>
      <AvatarRow
        isBlurred={shouldBlur}
        profilePicList={profilePicList}
        showPlusSignAfterPhotos={showPlusSignAfterPhotos}
      />
    </View>
  );
};

export default PostMatchReactionState;
