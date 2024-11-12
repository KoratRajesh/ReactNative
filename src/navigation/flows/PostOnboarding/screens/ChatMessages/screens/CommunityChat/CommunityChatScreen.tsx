import { Animated, Keyboard, View } from 'react-native';
import { useEffect, useMemo, useRef } from 'react';
import {
  BottomSheet,
  BottomSheetRef,
  GestureSheetRef,
  ScreenFrame,
} from '@components';
import { gradients } from '@foundation';

import styles from './styles';
import { Props } from './types';
import {
  Header,
  MoreOptionsSheets,
  UserHandleSheets,
  ChatInterface,
  VerificationSheet,
} from './components';
import { type MoreOptionsRef } from './components/MoreOptionsSheets';
import { type EditHandleRef } from './components/UserHandleSheets';

import { ReactionListBottomSheet } from '../../components';
import {
  useAvailableCommunitiesQuery,
  useGetCommunityInfo,
  useReactionSheetQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { CommunityHeaderRef } from './components/Header/types';
import { AnalyticsManager, EventEnum } from '@managers';

const CommunityChatScreen = ({ navigation, route }: Props) => {
  const moreOptionsRef = useRef<MoreOptionsRef>(null);
  const gestureSheetRef = useRef<GestureSheetRef>(null);
  const userHandleSheetRef = useRef<EditHandleRef>(null);
  const verificationSheetRef = useRef<BottomSheetRef>(null);
  const headerRef = useRef<CommunityHeaderRef>(null);

  const sheetRef = useRef(new Animated.Value(0)).current;
  const firstTimeRef = useRef(true);

  const {
    chatroomId,
    chatroomIdentifier,
    openVerificationSheet,
    initialMessageId,
  } = route.params;
  const queryClient = useQueryClient();

  const { data: reactionData } = useReactionSheetQuery();
  const { data: availableCommunities } = useAvailableCommunitiesQuery({});
  const { data: communities } = useGetCommunityInfo({
    communityIdentifiers: availableCommunities
      ? availableCommunities?.data.map((a) => {
          return a.community_identifier;
        })
      : [],
  });
  const communityData = useMemo(() => {
    const communityData = communities?.find(
      (item) => item.chatroomId === chatroomId
    );
    return communityData;
  }, [chatroomId, communities]);

  const { data } = useUserDetailsQuery({
    select: (data) => ({
      userId: data.userId,
      profilePhoto: data.userMedia[0].photoUrl,
    }),
  });

  const reactionBottomSheetRef = useRef<BottomSheetRef>(null);

  // const collapseSheet = () => {
  //   gestureSheetRef.current?.collapse();
  // };

  const expandSheet = () => {
    gestureSheetRef.current?.expand();
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const onPressVerify = () => {
    verificationSheetRef.current?.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.CommunityChat,
      eventName: 'Verification Button Pressed',
      properties: {
        flow: 'Bottom sheet',
      },
    });
    setTimeout(() => {
      navigation.navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          scrollToSection: 'verify',
        },
      });
    }, 10);
  };
  // const onHeightChange = (height: number) => {
  //   const range = [-162, 0];
  //   if (height < range[0]) {
  //     sheetRef.setValue(range[0]);
  //   } else if (height > range[1]) {
  //     sheetRef.setValue(range[1]);
  //   } else {
  //     sheetRef.setValue(height);
  //   }
  // };

  const presentHandleInfoSheet = () => {
    userHandleSheetRef.current?.presentHandleInfoSheet();
  };

  const openEditHandleSheet = () => {
    userHandleSheetRef.current?.presentEditHandleSheet();
  };

  const onDismissInfoSheet = () => {
    headerRef.current?.openEditModal();
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (firstTimeRef.current) {
        expandSheet();
        firstTimeRef.current = false;
      }
    }, 0);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (reactionData && reactionData?.reactions.length > 0) {
      reactionBottomSheetRef.current?.present();
    } else {
      reactionBottomSheetRef.current?.dismiss();
    }
  }, [reactionData]);

  useEffect(() => {
    if (openVerificationSheet) {
      verificationSheetRef.current?.present();
    }
  }, [openVerificationSheet]);

  return (
    <ScreenFrame colors={gradients.extraDarkBlue}>
      <View style={styles.wrapper}>
        <Header
          ref={headerRef}
          communityData={communityData}
          height={sheetRef}
          navigateToPrevScreen={navigateToPrevScreen}
          onPressHeader={() => {
            Keyboard.dismiss();
            verificationSheetRef.current?.present();
          }}
          onPressMoreOptions={() => {
            Keyboard.dismiss();
            expandSheet();

            moreOptionsRef.current?.presentMoreOptions();
          }}
        />
        <ChatInterface
          chatroomId={chatroomId}
          chatroomIdentifier={chatroomIdentifier}
          expandGestureSheet={expandSheet}
          initialMessageId={initialMessageId}
          presentEditSheet={presentHandleInfoSheet}
        />
      </View>
      <MoreOptionsSheets
        ref={moreOptionsRef}
        openEditHandleSheet={openEditHandleSheet}
        presentDetailsSheet={() => verificationSheetRef.current?.present()}
      />
      <UserHandleSheets
        ref={userHandleSheetRef}
        onDismissInfoSheet={onDismissInfoSheet}
      />
      <BottomSheet
        ref={reactionBottomSheetRef}
        onDismiss={() => {
          queryClient.setQueryData(QueryKeyGenerator.ReactionSheet(), () => {
            return {
              reactions: [],
            };
          });
        }}
      >
        <ReactionListBottomSheet
          chatroomId={chatroomId}
          messageId={reactionData?.messageId ?? ''}
          profilePhoto={data?.profilePhoto ?? ''}
          reactions={reactionData?.reactions ?? []}
          selfUserId={data?.userId ?? 0}
          onDismiss={() => {
            reactionBottomSheetRef.current?.dismiss();
          }}
        />
      </BottomSheet>
      <BottomSheet
        ref={verificationSheetRef}
        handleComponent={null}
        handleHeight={0}
        name="community-verification"
      >
        <VerificationSheet
          description={communityData?.description ?? ''}
          title={communityData?.title ?? ''}
          uri={communityData?.guidelineImage ?? ''}
          onPressVerify={onPressVerify}
        />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default CommunityChatScreen;
