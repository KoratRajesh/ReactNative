import { View } from 'react-native';

import AvatarRow from '../../AvatarRow';
import LockedAvatar from '../../LockedAvatar';
import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const PostMatchReactionState = ({ profilePicList, title }: Props) => {
  const firstMatchUrl =
    profilePicList.length > 0 ? profilePicList[0] : undefined;
  const secondMatchUrl =
    profilePicList.length > 1 ? profilePicList[1] : undefined;

  return (
    <>
      <StyledText style={styles.title} variant="b2-m">
        {title}
      </StyledText>
      <Show
        when={!!secondMatchUrl}
        fallback={
          <View style={styles.circle}>
            <LockedAvatar imageUrl={firstMatchUrl} />
          </View>
        }
      >
        <AvatarRow
          firstAvatar={<LockedAvatar imageUrl={firstMatchUrl} />}
          secondAvatar={<LockedAvatar imageUrl={secondMatchUrl} />}
        />
      </Show>
    </>
  );
};

export default PostMatchReactionState;
