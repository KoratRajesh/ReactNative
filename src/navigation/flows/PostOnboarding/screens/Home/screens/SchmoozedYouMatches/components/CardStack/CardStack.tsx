import { ReactNode, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { useNavigation } from '@react-navigation/native';

import AutoSwipeable, { AutoSwipeableRef } from '../AutoSwipeable';
import { PendingMatchCard } from '../../../../../../components';

import { useReactToMatchMutation } from '@hooks';

import styles from './styles';

import type { Props, SwipeableCardProps } from './types';
import type { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import type { MatchReaction } from '@types';

const MAX_CARD_COUNT: number = Constants.expoConfig?.extra?.matchCardsMaxCount;

const CardStack = ({ list, onSwipe, openUgcSheet }: Props) => {
  const renderedCards: ReactNode[] = [];
  for (let index = 0; index < Math.min(MAX_CARD_COUNT, list.length); index++) {
    const matchData = list[index];

    renderedCards.push(
      <View
        key={matchData.otherUserProfile.userId}
        style={{
          zIndex: MAX_CARD_COUNT - index,
          ...StyleSheet.absoluteFillObject,
        }}
      >
        <SwipeableCard
          data={matchData}
          openUgcSheet={openUgcSheet}
          position={index}
          onSwipe={onSwipe}
        />
      </View>
    );
  }

  return <View style={styles.wrapper}>{renderedCards}</View>;
};
// <CountBadge count={matchList?.length ?? 0} />

const SwipeableCard = ({
  data,
  position,
  onSwipe,
  openUgcSheet,
}: SwipeableCardProps) => {
  const swipeableRef = useRef<AutoSwipeableRef>(null);
  const { mutate } = useReactToMatchMutation({
    onMutate: ({ status }) => {
      if (status === 'schmooze') {
        swipeableRef.current?.swipe('right');
      } else {
        swipeableRef.current?.swipe('left');
      }

      if (onSwipe) {
        onSwipe();
      }
    },
  });

  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const reactToMatch = (type: MatchReaction) => {
    mutate({
      matchId: data.otherUserProfile.userId,
      status: type,
      // TODO: Add note
    });

    if (!!data.otherUserProfile && type === 'schmooze') {
      navigation.navigate('MatchSuccess', {
        chatRoomId: data.matchDetails.chatroomId ?? '',
        matchId: data.otherUserProfile.userId,
        matchName: data.otherUserProfile.firstName,
        matchProfilePicUrl:
          data?.otherUserProfile.userMedia?.[0]?.photoUrl ?? '',
      });
    }
  };

  return (
    <AutoSwipeable ref={swipeableRef}>
      <PendingMatchCard
        data={data}
        isOnTop={position === 0}
        openUgcSheet={openUgcSheet}
        variant="blue"
        onAction={reactToMatch}
      />
    </AutoSwipeable>
  );
};

export default CardStack;
