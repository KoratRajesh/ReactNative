import { BottomSheet, BottomSheetRef, Show } from '@components';
import {
  SearchMatchesBottomSheet,
  ShareMemeSheetContent,
  ShareWithContactsSheetContent,
} from './components';
import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo,
} from 'react';
import {
  sortChatRoomList,
  useFetchInitData,
  useFetchReferralCard,
  // useJoinedCommunitiesQuery,
  useUserDetailsQuery,
} from '@hooks';

import { ChatRoom } from '@types';
import type { Props } from './types';
import { useRealm } from '@realm/react';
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
        onDismiss();
        if (onSubmit) {
          onSubmit();
        }
      }, 600);
    };

    const [chatList, setChatList] = useState<ChatRoom[]>();

    // const { data: joinedCommunities } = useJoinedCommunitiesQuery({});

    const realm = useRealm();
    const { data: userId } = useUserDetailsQuery({
      select: (data) => data.userId,
      notifyOnChangeProps: ['data'],
    });

    useEffect(() => {
      const messageObject = realm.objects('Chatroom');
      const filteredObjects = messageObject.filtered(
        'type IN $0  AND isArchived != true AND isDeleted != true',
        ['MATCH', 'FRIEND']
      );
      const filterMatchNotExpired = (objects) => {
        return objects
          .map((m) => JSON.parse(m.chatroom as string) as ChatRoom)
          .filter((chatroom) => {
            const isVisible =
              !chatroom?.invisibleToUserIds ||
              chatroom.invisibleToUserIds.length === 0;
            if (!isVisible) return false;
            if (chatroom?.type !== 'MATCH') return true;
            const msLeft =
              (chatroom?.expireAfter ??
                (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
              Date.now();
            const isDismissed = chatroom.dismissedUserIds?.includes(userId);
            const hasLastMessage = !!chatroom?.lastMessageDetails;
            if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
            const isActive = hasLastMessage || msLeft > 0;
            return isActive;
          });
      };
      setChatList(sortChatRoomList(filterMatchNotExpired(filteredObjects)));
      filteredObjects.addListener((collection) => {
        setChatList(sortChatRoomList(filterMatchNotExpired(collection)));
      });
      return () => {
        filteredObjects.removeAllListeners();
      };
    }, [realm, userId]);

    const { data: initData } = useFetchInitData();
    const hideReferCard =
      initData?.userAppConfig?.hideReferEarnInShareMeme ?? false;
    const [hasSelectedContacts, setHasSelectedContacts] = useState(false);
    const onHasSelectedContactsChange = useCallback((hasSelected: boolean) => {
      setHasSelectedContacts(hasSelected);
    }, []);

    const chatCount = chatList?.length ?? 0;
    const getBaseSnapPoint = (count: number, hideRefer: boolean) => {
      if (count === 4) return hideRefer ? 60 : 80;
      if (count === 3) return hideRefer ? 52 : 72;
      if (count === 2) return hideRefer ? 44 : 64;
      if (count === 1) return hideRefer ? 36 : 56;
      if (count === 0) return hideRefer ? 27 : 48;
      return 92;
    };
    const baseSnapPoint = `${getBaseSnapPoint(chatCount, hideReferCard)}%`;
    const extendedSnapPoint = `${Math.min(parseInt(baseSnapPoint) + 14, 92)}%`;

    const snapPoints = useMemo(
      () => [baseSnapPoint, extendedSnapPoint],
      [baseSnapPoint, extendedSnapPoint]
    );

    return (
      <>
        <BottomSheet
          ref={ref}
          backdropOpacity={data?.screen == 'relate' ? 0.2 : 0.8}
          elevation={data?.screen == 'relate' ? 3 : undefined}
          index={hasSelectedContacts ? 1 : 0}
          name="MemeShareSheet"
          snapPoints={snapPoints}
          onDismiss={dismissHandler}
        >
          <Show when={!!data}>
            <ShareMemeSheetContent
              data={data!}
              onContactsOpen={showContactSheet}
              onHasSelectedContactsChange={onHasSelectedContactsChange}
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
