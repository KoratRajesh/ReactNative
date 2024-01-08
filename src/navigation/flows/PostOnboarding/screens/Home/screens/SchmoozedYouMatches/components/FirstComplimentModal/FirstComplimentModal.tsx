import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import {
  BasicUserDetails,
  ProfilePicTile,
} from '@navigation/flows/PostOnboarding/components';
import { getAge } from '@utils';
import { useMemo } from 'react';
import { Show } from '@components';
import { ComplimentCard } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/components';

const FirstComplimentModal = ({ onClose, complimentMatch }: Props) => {
  const otherUserProfile = useMemo(() => {
    if (!complimentMatch) return null;
    return complimentMatch.otherUserProfile;
  }, [complimentMatch]);
  const compliments = complimentMatch?.matchUserActions.compliments ?? [];
  return (
    <Pressable style={styles.wrapper} onPress={onClose}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <ProfilePicTile
          compliment={null}
          isSuperLiked={false}
          variant={'blue'}
          mediaDetails={{
            url: otherUserProfile?.userMedia[0].photoUrl ?? '',
            blurHash: otherUserProfile?.userMedia[0].contentBlurhash ?? '',
          }}
          showUGCBadge={
            otherUserProfile?.ugcUserData.type === 'UGC_FEATURED_CREATOR'
          }
        >
          <BasicUserDetails
            age={getAge(new Date(otherUserProfile?.dob ?? ''))}
            isVerified={otherUserProfile?.isProfileVerified ?? false}
            name={otherUserProfile?.firstName ?? ''}
            pronouns={otherUserProfile?.pronouns}
          />
        </ProfilePicTile>
        <Show when={compliments.length > 0}>
          <Pressable style={{ bottom: 20, zIndex: -1 }}>
            <ComplimentCard compliment={compliments[0]} />
          </Pressable>
        </Show>
      </View>
    </Pressable>
  );
};

export default FirstComplimentModal;
