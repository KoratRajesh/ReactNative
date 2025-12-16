import { View } from 'react-native';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';
import { useEffect, useMemo } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const FreePremiumCard = () => {
  const { data } = useUserDetailsQuery();
  const copies = {
    Male: `Complete your profile and get more likes than usual`,
    Female: `Complete your profile so the perfect match doesn’t slip away`,
    'Non-Binary': `Complete your profile so the perfect match doesn’t slip away`,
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
