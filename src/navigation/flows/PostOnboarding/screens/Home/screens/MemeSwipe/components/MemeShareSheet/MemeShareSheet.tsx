import { BottomSheet, BottomSheetRef, Show } from '@components';
import {
  SearchMatchesBottomSheet,
  ShareMemeSheetContent,
  ShareWithContactsSheetContent,
} from './components';
import { forwardRef, useMemo, useRef } from 'react';
import {
  sortChatRoomList,
  useChatListQuery,
  useFetchInitData,
  useFetchReferralCard,
  useJoinedCommunitiesQuery,
  useUserDetailsQuery,
} from '@hooks';

import type { Props } from './types';
import { constants } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { ReferralBottomSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';

const MemeShareSheet = forwardRef<BottomSheetRef, Props>(
  ({ data, onDismiss, onSubmit }, ref) => {
    const dismissHandler = () => {
      onDismiss();
    };

    const contactSheetRef = useRef<BottomSheetRef>(null);
    const showContactSheet = () => contactSheetRef.current?.present();

    const searchMatchesRef = useRef<BottomSheetRef>(null);

    const showMatchesSearch = () => {
      searchMatchesRef.current?.present();
    };

    const referralSheetRef = useRef<BottomSheetRef>(null);
    const { data: referralCardData } = useFetchReferralCard();
    const onTapReferEarn = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ShareBottomSheet,
        eventName: 'Invite friends',
        properties: {
          invited_count:
            referralCardData?.progressBarDetails?.invitedCount ?? 0,
          max_count: referralCardData?.progressBarDetails?.maxCount ?? 0,
          referral_ab_exp_variant: referralCardData?.userVariant ?? '',
          referral_reward_eligible: referralCardData?.isEligible ?? false,
        },
      });

      referralSheetRef.current?.present();
    };

    const closeAllSheets = () => {
      searchMatchesRef.current?.dismiss();
      setTimeout(() => {
        if (ref && typeof ref !== 'function') {
          ref.current?.dismiss();
        }
        onDismiss();
        if (onSubmit) {
          onSubmit();
        }
      }, 600);
    };

    const { data: joinedCommunities } = useJoinedCommunitiesQuery({});

    const { data: userId } = useUserDetailsQuery({
      select: (data) => data.userId,
      notifyOnChangeProps: ['data'],
    });

    const { data: rawChatrooms = [] } = useChatListQuery({
      chatListType: 'matchesAndOutreach',
      chatRoomType: 'nonEmpty',
    });
    const { data: friendChatrooms = [] } = useChatListQuery({
      chatListType: 'friends',
      chatRoomType: 'nonEmpty',
    });

    const chatList = useMemo(
      () =>
        sortChatRoomList(
          [...rawChatrooms, ...friendChatrooms].filter((chatroom) => {
            const isVisible =
              !chatroom?.invisibleToUserIds ||
              chatroom.invisibleToUserIds.length === 0;
            if (!isVisible) return false;
            if (chatroom?.type !== 'MATCH') return true;
            const msLeft =
              ((chatroom as { expireAfter?: number })?.expireAfter ??
                (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
              Date.now();
            const isDismissed = chatroom.dismissedUserIds?.includes(userId);
            const hasLastMessage = !!chatroom?.lastMessageDetails;
            if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
            return hasLastMessage || msLeft > 0;
          })
        ),
      [rawChatrooms, friendChatrooms, userId]
    );

    const { data: initData } = useFetchInitData();
    const hideReferCard =
      initData?.userAppConfig?.hideReferEarnInShareMeme ?? false;

    return (
      <>
        <BottomSheet
          ref={ref}
          backdropOpacity={data?.screen == 'relate' ? 0.2 : 0.8}
          elevation={data?.screen == 'relate' ? 3 : undefined}
          name="MemeShareSheet"
          snapPoints={[
            (chatList?.length ?? 0) === 0 &&
            (Object.keys(joinedCommunities ?? {}).length ?? 0) === 0
              ? hideReferCard
                ? '25'
                : '45'
              : (chatList?.length ?? 0) < 4
              ? '70%'
              : '90%',
          ]}
          onDismiss={dismissHandler}
        >
          <Show when={!!data}>
            <ShareMemeSheetContent
              data={data!}
              onContactsOpen={showContactSheet}
              onSearchOpen={showMatchesSearch}
              onSubmit={closeAllSheets}
              onTapReferEarn={onTapReferEarn}
            />
          </Show>
        </BottomSheet>
        <BottomSheet
          ref={contactSheetRef}
          elevation={data?.screen == 'relate' ? 3 : undefined}
          name="MemeShareContactSheet"
          snapPoints={['90%']}
        >
          <Show when={!!data}>
            <ShareWithContactsSheetContent
              data={data!}
              onSubmit={closeAllSheets}
            />
          </Show>
        </BottomSheet>
        <BottomSheet
          ref={searchMatchesRef}
          elevation={data?.screen == 'relate' ? 3 : undefined}
          name="SearchMatchesBottomSheet"
          snapPoints={['90%']}
        >
          <Show when={!!data}>
            <SearchMatchesBottomSheet data={data!} onSubmit={closeAllSheets} />
          </Show>
        </BottomSheet>
        <BottomSheet ref={referralSheetRef} paddingBottom={0}>
          <ReferralBottomSheet source="Meme Screen" />
        </BottomSheet>
      </>
    );
  }
);

export default MemeShareSheet;
