import { RefObject, useEffect } from 'react';

import { constants } from '@foundation';
import { useFetchInitData } from '../misc';
import useInitDataMutation from '../misc/useInitDataMutation';
import firestore from '@react-native-firebase/firestore';
import { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';

const MALE_MAX_LIFETIME = 2;
const FEMALE_MAX_LIFETIME = 3;
const MALE_TWO_WAY_CHAT_THRESHOLD = 1; // first 2-way chat
const FEMALE_TWO_WAY_CHAT_THRESHOLD = 2; // second 2-way chat
const MALE_MESSAGE_THRESHOLD = 30;
const FEMALE_MESSAGE_THRESHOLD = 60;

const MATCH_CHATROOM_TYPES = ['MATCH', 'GOLDEN_MATCH'] as const;

export interface UseReferralNudgeTriggerParams {
  sheetRef: RefObject<BottomSheetModalMethods | null>;
  userId: number | undefined;
  gender: string | undefined;
  isActive: boolean;
}

interface TwoWayChatStats {
  twoWayChatCount: number;
  twoWayMessageCount: number;
}

/**
 * Fetches all MATCH/GOLDEN_MATCH chatrooms for the user directly from Firestore,
 * then for each chatroom queries its messages to detect two-way conversations.
 *
 * Returns:
 * - twoWayChatCount: chatrooms where both the user and another person have sent messages
 * - twoWayMessageCount: total non-deleted messages across those chatrooms
 */
const fetchTwoWayChatStats = async (
  userId: number
): Promise<TwoWayChatStats> => {
  const chatroomsSnapshot = await firestore()
    .collection('chatrooms_v2')
    .where('user_ids', 'array-contains', userId)
    .where('doc_type', 'in', MATCH_CHATROOM_TYPES)
    .get();

  let twoWayChatCount = 0;
  let twoWayMessageCount = 0;

  await Promise.all(
    chatroomsSnapshot.docs.map(async (chatroomDoc) => {
      const messagesSnapshot = await firestore()
        .collection('chatrooms_v2')
        .doc(chatroomDoc.id)
        .collection('chats')
        .where('is_deleted', '==', false)
        .get();

      const messages = messagesSnapshot.docs.map((doc) => doc.data());
      const hasUserSent = messages.some((m) => m.sender === userId);
      const hasOtherSent = messages.some(
        (m) => m.sender !== userId && (m.sender ?? 0) > 0
      );

      if (hasUserSent && hasOtherSent) {
        twoWayChatCount++;
        twoWayMessageCount += messages.length;
      }
    })
  );

  return { twoWayChatCount, twoWayMessageCount };
};
const isEligibleToTrigger = (
  gender: string,
  twoWayChatCount: number,
  twoWayMessageCount: number
): boolean => {
  const isMale = gender === 'Male';
  const chatThreshold = isMale
    ? MALE_TWO_WAY_CHAT_THRESHOLD
    : FEMALE_TWO_WAY_CHAT_THRESHOLD;
  const messageThreshold = isMale
    ? MALE_MESSAGE_THRESHOLD
    : FEMALE_MESSAGE_THRESHOLD;

  return (
    twoWayChatCount >= chatThreshold && twoWayMessageCount >= messageThreshold
  );
};

const useReferralNudgeTrigger = ({
  sheetRef,
  userId,
  gender,
  isActive,
}: UseReferralNudgeTriggerParams) => {
  const { mutate: mutateInitData } = useInitDataMutation();
  const { data: initData, isSuccess: isInitDataLoaded } = useFetchInitData({
    select: (data) => data.userAppConfig?.referralNudge,
  });

  useEffect(() => {
    if (!isActive || !userId || !gender || !isInitDataLoaded) {
      return;
    }

    let cancelled = false;

    const timeout = setTimeout(async () => {
      const now = Date.now();
      const lifetimeShowCount = initData?.lifetimeShowCount ?? 0;
      const lastShownTs = initData?.lastShownTs ?? 0;

      // Once per day
      if (now - lastShownTs < constants.MS_IN_DAY) {
        return;
      }

      // Max lifetime cap
      const maxLifetime =
        gender === 'Male' ? MALE_MAX_LIFETIME : FEMALE_MAX_LIFETIME;
      if (lifetimeShowCount >= maxLifetime) {
        return;
      }

      const { twoWayChatCount, twoWayMessageCount } =
        await fetchTwoWayChatStats(userId as number);

      if (cancelled) {
        return;
      }

      if (!isEligibleToTrigger(gender, twoWayChatCount, twoWayMessageCount)) {
        return;
      }

      sheetRef.current?.present();

      mutateInitData({
        referralNudge: {
          lifetimeShowCount: lifetimeShowCount + 1,
          lastShownTs: now,
        },
      });
    }, 1000);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [
    gender,
    initData,
    isActive,
    isInitDataLoaded,
    mutateInitData,
    sheetRef,
    userId,
  ]);
};

export default useReferralNudgeTrigger;
