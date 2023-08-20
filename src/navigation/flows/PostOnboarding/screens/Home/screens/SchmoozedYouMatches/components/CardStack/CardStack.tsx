import { useCallback, useRef } from 'react';
import { ActivityIndicator, Dimensions, View, ViewStyle } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { PendingMatchCard } from '../../../../../../components';
import {
  MatchSuggestionsQueryData,
  useFetchInitData,
  useInitDataMutation,
  useReactToMatchMutation,
} from '@hooks';

import styles from './styles';

import type { Props, ScrollToComponent, SwipeableCardProps } from './types';
import type { SchmoozedYouMatchesScreenNavigationProp } from '../../types';
import type { MatchReaction } from '@types';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import { AnimatedStyleProp, interpolate } from 'react-native-reanimated';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

type TAnimationStyle = (value: number) => AnimatedStyleProp<ViewStyle>;
const CardStack = ({ list, onSwipe, openUgcSheet, onReportPress }: Props) => {
  const stackRef = useRef<ICarouselInstance>(null);
  const { height } = Dimensions.get('window');
  const PAGE_HEIGHT = height;

  const actionRef = useRef<string>('');
  const queryClient = useQueryClient();
  const { mutate } = useReactToMatchMutation({});

  const { mutateAsync } = useInitDataMutation();
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
    notifyOnChangeProps: ['data'],
  });

  const animationStyle: TAnimationStyle = useCallback(
    (value: number) => {
      'worklet';
      const translateY = interpolate(value, [-1, 0, 1], [-PAGE_HEIGHT, 0, 0]);

      const zIndex = interpolate(value, [-1, 0, 1], [300, 0, -300]);

      const scale = interpolate(value, [-1, 0, 1], [1, 1, 0.85]);

      return {
        transform: [{ translateY }, { scale }],
        zIndex,
      };
    },
    [PAGE_HEIGHT]
  );

  const onAction = (action: string) => {
    actionRef.current = action;
    stackRef.current?.next({ count: 1, animated: true });
    if (onSwipe) {
      onSwipe();
    }
  };

  const onScrollEnd = () => {
    const data = queryClient.getQueryData<MatchSuggestionsQueryData>(
      QueryKeyGenerator.MatchUsers()
    );
    const list = data?.schmoozedYouMatchList;
    if (!list) {
      return;
    }
    const item = list[0];
    mutate({
      matchId: item.otherUserProfile.userId,
      status: actionRef.current as MatchReaction,
      userActions: { isSuperliked: actionRef.current === 'superlike' },
    });
    if (!config?.schmoozedYouChatroomId)
      mutateAsync({ schmoozedYouChatroomId: item.matchDetails.chatroomId });
  };

  return (
    <View style={styles.wrapper}>
      <Carousel
        ref={stackRef}
        vertical
        customAnimation={animationStyle}
        data={[...list, {}]}
        enabled={false}
        height={height - 180} // TODO
        loop={false}
        renderItem={({ item, index }) => {
          if (index === list.length) {
            return <ActivityIndicator />;
          }
          return (
            <SwipeableCard
              // TODO: correct it later
              count={list.length}
              data={item}
              openUgcSheet={openUgcSheet}
              position={index}
              onReportPress={onReportPress}
              onSwipe={onAction}
            />
          );
        }}
        onScrollEnd={onScrollEnd}
      />
    </View>
  );
};

export const SwipeableCard = ({
  data,
  position,
  onSwipe,
  count,
  openUgcSheet,
  onReportPress,
}: SwipeableCardProps) => {
  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const reactToMatch = async (type: MatchReaction) => {
    if (onSwipe) {
      onSwipe(type);
    }
    if (
      !!data.otherUserProfile &&
      (type === 'schmooze' || type === 'superlike')
    ) {
      navigation.navigate('MatchSuccess', {
        chatRoomId: data.matchDetails.chatroomId ?? '',
        matchId: data.otherUserProfile.userId,
        matchName: data.otherUserProfile.firstName,
        matchProfilePicUrl:
          data?.otherUserProfile.userMedia?.[0]?.photoUrl ?? '',
        variant: 'blue',
      });
    }
  };

  return (
    <PendingMatchCard
      count={count}
      data={data}
      isOnTop={position === 0}
      openUgcSheet={openUgcSheet}
      variant="blue"
      navigateToRizz={(component: ScrollToComponent) => {
        navigation.navigate('MatchRizz', {
          rizzedFrom: 'schmoozedYou',
          component: component,
          // index: 2,
        });
      }}
      openVerifiedSheet={() => {
        //TODO ADD VERIFIED SHEET
      }}
      onAction={reactToMatch}
      onReportPress={onReportPress}
    />
  );
};

export default CardStack;
