import { useEffect, useRef, useState } from 'react';
import { DeviceEventEmitter } from 'react-native';
import { useUserDetailsQuery } from '@hooks';
import { BottomSheetRef } from '@components';
import { OtherUserProfileData } from '@api/v3/matches/types';

let profilerecReactionCount = 0;

export const useGlobalProfileNudge = () => {
  const { data: user } = useUserDetailsQuery({});
  const nudgeBottomSheetRef = useRef<BottomSheetRef>(null);

  const [nudgeType, setNudgeType] = useState<
    'verification' | 'lifestyle' | 'language'
  >('verification');
  const [nudgeUserInfo, setNudgeUserInfo] = useState({
    name: '',
    gender: '',
    photoUrl: '',
  });

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      'onProfileSchmoozed',
      ({
        flow,
        otherUserProfile,
      }: {
        flow: string;
        otherUserProfile: OtherUserProfileData;
      }) => {
        if (!user) return;
        // 1. Evaluate missing field logic
        let type: 'verification' | 'lifestyle' | 'language' | null = null;
        const isUserMissingLanguages =
          !user.languages || user.languages.length === 0;
        const otherHasLanguages =
          (otherUserProfile?.languages?.length ?? 0) > 0;

        const isUserMissingLifestyle =
          !user.smokingHabit || !user.drinkingHabit;
        const otherHasLifestyle = !!(
          otherUserProfile?.smokingHabit || otherUserProfile?.drinkingHabit
        );

        const isUserUnverified = user?.verificationState !== 'VERIFIED';
        const otherIsVerified = !!otherUserProfile?.isProfileVerified;

        if (isUserMissingLanguages && otherHasLanguages) {
          type = 'language';
        } else if (isUserMissingLifestyle && otherHasLifestyle) {
          type = 'lifestyle';
        } else if (isUserUnverified && otherIsVerified) {
          type = 'verification';
        }
        if (!type) return; // User has filled everything!
        // 2. Evaluate flow logic
        if (flow === 'profilerec') {
          profilerecReactionCount += 1;
          if (profilerecReactionCount < 3) {
            // return; // Skip if less than 3 reactions
          }
        }
        // 3. Trigger Nudge
        setNudgeType(type);
        setNudgeUserInfo({
          name: otherUserProfile?.firstName ?? '',
          gender: otherUserProfile?.gender ?? '',
          photoUrl: otherUserProfile?.userMedia?.[0]?.photoUrl ?? '',
        });
        setTimeout(() => {
          nudgeBottomSheetRef.current?.present();
        }, 500); // slight delay to allow swipe animation to complete
      }
    );
    return () => {
      subscription.remove();
    };
  }, [user]);

  return {
    nudgeBottomSheetRef,
    nudgeType,
    nudgeUserInfo,
  };
};
