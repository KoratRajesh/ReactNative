import AvatarRow from '../../AvatarRow';
import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const PostMatchReactionState = ({
  profilePicList,
  title,
  showPlusSignAfterPhotos,
}: Props) => {
  return (
    <>
      <StyledText style={styles.title} variant="b2-m">
        {title}
      </StyledText>
      <AvatarRow
        profilePicList={profilePicList}
        showPlusSignAfterPhotos={showPlusSignAfterPhotos}
      />
    </>
  );
};

export default PostMatchReactionState;
