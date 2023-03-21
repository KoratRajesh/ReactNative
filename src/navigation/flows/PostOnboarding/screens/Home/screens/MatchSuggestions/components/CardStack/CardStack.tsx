import { ReactNode, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';

import AutoSwipeable, { AutoSwipeableRef } from '../AutoSwipeable';
import { ContentCard } from '../Card';

import { useMatchSuggestionListQuery, useReactToMatchMutation } from '@hooks';

import styles from './styles';

import type { SwipeableCardProps } from './types';

const MAX_CARD_COUNT: number = Constants.expoConfig?.extra?.matchCardsMaxCount;

const CardStack = () => {
  const { data } = useMatchSuggestionListQuery();

  const renderedCards: ReactNode[] = [];
  const matchDataList = data ? Array.from(data.matchMap) : [];

  for (
    let index = 0;
    index < Math.min(MAX_CARD_COUNT, data?.matchMap?.size ?? 0);
    index++
  ) {
    const [matchId, matchData] = matchDataList[index];

    if (data?.matchMap && matchId) {
      renderedCards.push(
        <View
          key={matchId}
          style={{
            zIndex: MAX_CARD_COUNT - index,
            ...StyleSheet.absoluteFillObject,
          }}
        >
          <SwipeableCard data={matchData} position={index} />
        </View>
      );
    }
  }

  return <View style={styles.wrapper}>{renderedCards}</View>;
};

const SwipeableCard = ({ data, position }: SwipeableCardProps) => {
  const swipeableRef = useRef<AutoSwipeableRef>(null);
  const { mutate } = useReactToMatchMutation({
    onMutate: ({ status }) => {
      if (status === 'schmooze') {
        swipeableRef.current?.swipe('right');
      } else {
        swipeableRef.current?.swipe('left');
      }
    },
  });

  const reactToMatch = (type: 'schmooze' | 'snooze') => {
    mutate({
      matchId: data.userId,
      status: type,
      // TODO: Add note
    });
  };

  return (
    <AutoSwipeable ref={swipeableRef}>
      <ContentCard
        data={data}
        isOnTop={position === 0}
        onAction={reactToMatch}
      />
    </AutoSwipeable>
  );
};

export default CardStack;
