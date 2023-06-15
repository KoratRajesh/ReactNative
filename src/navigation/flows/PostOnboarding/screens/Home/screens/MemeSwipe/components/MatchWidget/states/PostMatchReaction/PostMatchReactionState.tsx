import { View } from 'react-native';

import Avatar from '../../Avatar';
import AvatarRow from '../../AvatarRow';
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
            <Avatar imageUrl={firstMatchUrl} />
          </View>
        }
      >
        <AvatarRow
          firstAvatar={<Avatar imageUrl={firstMatchUrl} />}
          secondAvatar={<Avatar imageUrl={secondMatchUrl} />}
        />
      </Show>
    </>
  );
};

export default PostMatchReactionState;
