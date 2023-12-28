import AvatarRow from '../../AvatarRow';
import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const PostMatchReactionState = ({
  profilePicList,
  title,
  showPlusSignAfterPhotos,
}: Props) => {
  // Blur the photos if the user has snoozed the last match
  const isBlurred =
    primitiveStorage.getString(MetaInfoStorageKeys.LatestReactionOnMatchRec) ===
    'snooze';
  return (
    <>
      <StyledText style={styles.title} variant="b2-m">
        {title}
      </StyledText>
      <AvatarRow
        isBlurred={isBlurred}
        profilePicList={profilePicList}
        showPlusSignAfterPhotos={showPlusSignAfterPhotos}
      />
    </>
  );
};

export default PostMatchReactionState;
