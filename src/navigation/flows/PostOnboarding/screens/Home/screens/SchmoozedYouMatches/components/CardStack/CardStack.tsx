import { useCallback, useRef, useState } from 'react';
import { Dimensions, View, ViewStyle } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { PendingMatchCard } from '../../../../../../components';
import {
  MatchSuggestionsQueryData,
  useFetchInitData,
  useInitDataMutation,
  useMatchSuggestionsQuery,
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
import { Show } from '@components';
import AnimatedLottieView from 'lottie-react-native';

type TAnimationStyle = (value: number) => AnimatedStyleProp<ViewStyle>;
const CardStack = ({ list, openUgcSheet, onReportPress }: Props) => {
  const stackRef = useRef<ICarouselInstance>(null);
  const { height } = Dimensions.get('window');
  const PAGE_HEIGHT = height;
  const [loading, setLoading] = useState(false);
  const { mutate: initMutate } = useInitDataMutation();
  const actionRef = useRef<string>('');
  const queryClient = useQueryClient();
  const { data: totalSchmoozedYouMatchesCount, refetch } =
    useMatchSuggestionsQuery({
      select: (data) => data.totalSchmoozedYouMatchesCount,
    });

  const [localCount, setLocalCount] = useState(totalSchmoozedYouMatchesCount);

  const { mutate } = useReactToMatchMutation({
    onMutate: () => {
      initMutate({
        firstSchmoozedYouShown: true,
      });
      setLoading(true);
      if (list.length == 3) {
        refetch();
      }
    },
    onSuccess: () => {
      setLocalCount((prev) => {
        if ((prev as number) > 0) {
          return (prev as number) - 1;
        } else {
          return 0;
        }
      });
      setLoading(false);
    },
  });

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

  const fireReactMutation = () => {
    console.log('fire react mutation called');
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
      type: 'schmoozedYou',
    });
    if (!config?.schmoozedYouChatroomId && actionRef.current !== 'snooze')
      mutateAsync({ schmoozedYouChatroomId: item.matchDetails.chatroomId });
  };

  const onAction = (action: string) => {
    actionRef.current = action;
    fireReactMutation();
    // console.log(list);
    // if (list.length === 1) {
    //   fireReactMutation();
    // } else {
    //   stackRef.current?.next({  animated: true });
    // }
    // if (onSwipe) {
    //   onSwipe();
    // }
  };

  const onScrollEnd = () => {
    console.log('scroll end called');
    fireReactMutation();
  };

  const { data } = useMatchSuggestionsQuery();

  return (
    <View style={styles.wrapper}>
      <Show
        when={!loading}
        fallback={
          <View
            style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
          >
            <AnimatedLottieView
              autoPlay
              loop
              source={require('@lottie/common/loader.json')}
              style={{
                height: 80,
                width: 80,
                alignSelf: 'center',
              }}
            />
          </View>
        }
      >
        <Carousel
          ref={stackRef}
          vertical
          customAnimation={animationStyle}
          data={data?.schmoozedYouMatchList ?? []}
          enabled={false}
          height={height - 180} // TODO
          loop={false}
          renderItem={({ item, index }) => {
            return (
              <SwipeableCard
                count={localCount}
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
      </Show>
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
        action: type,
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
