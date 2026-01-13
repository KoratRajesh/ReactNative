import { AnalyticsManager, EventEnum } from '@managers';
import { ArrowIcon, Show, StyledText } from '@components';
import { useEffect, useMemo } from 'react';

import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';

const FreePremiumCard = () => {
  const { data } = useUserDetailsQuery();
  const hasPhoto =
    (data?.userMedia.filter(
      (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
    ).length ?? 0) > 0;

  const copies = {
    Male: hasPhoto
      ? `Complete your profile and get more likes than usual`
      : `Complete your profile to start being visible to others`,
    Female: hasPhoto
      ? `Complete your profile so the perfect match doesn’t slip away`
      : `Complete your profile to start being visible to others`,
    'Non-Binary': hasPhoto
      ? `Complete your profile so the perfect match doesn’t slip away`
      : `Complete your profile to start being visible to others`,
  };

  const { data: profileCreatedAt } = useUserDetailsQuery({
    select: (data) => data.profileCreatedAt,
  });
  const { data: prev_belief } = useUserDetailsQuery({
    select: (data) => data.religiousBelief,
  });
  const user_type = useMemo(() => {
    if (!profileCreatedAt) return 'new';
    const createdTimestamp = Date.parse(profileCreatedAt);
    if (isNaN(createdTimestamp)) return 'new';
    const isCreatedBeforeDec5 = createdTimestamp < Date.UTC(2025, 11, 5);
    return isCreatedBeforeDec5 ? 'old' : 'new';
  }, [profileCreatedAt]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfile,
      eventName: 'Complete Profile Nudge Appeared',
      properties: {
        user_type,
        prev_belief,
      },
    });
  }, [prev_belief, user_type]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.title}>
        <Show when={!!data?.userMedia}>
          <HeaderProfileButton />
        </Show>
        <StyledText style={styles.titleText} variant="b2-m">
          {copies[data?.gender ?? 'Male']}
        </StyledText>
      </View>
      <View>
        <ArrowIcon color={colors.primary.yaleBlue} />
      </View>
    </View>
  );
};

export default FreePremiumCard;
