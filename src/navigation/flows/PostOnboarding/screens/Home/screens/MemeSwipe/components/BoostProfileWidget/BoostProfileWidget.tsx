import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, View } from 'react-native';
import { useEffect, useMemo, useRef } from 'react';
import {
  useFetchAvailableItems,
  usePaginatedMemeInsightsQuery,
  usePaginatedShortcutMatchQuery,
  usePendingMatches,
  useProfileBoostQuery,
  useUserDetailsQuery,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { colors } from '@foundation';

const BoostProfileWidget = ({
  onPressBoostProfileWidget,
}: {
  onPressBoostProfileWidget: () => void;
}) => {
  const { data: widgetDetails } = usePendingMatches({
    select: (data) => data.matchWidget,
  });

  const { data: userDetails } = useUserDetailsQuery({});
  const isFemale = userDetails?.gender === 'Female';
  const ref = useRef(false);
  const { data } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });

  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const isShortcutAvailable = useMemo(
    () => profilesList?.pages?.at(-1)?.shortcutScreen !== undefined,
    [profilesList?.pages]
  );
  const { data: availableItems } = useFetchAvailableItems();
  const isShortcutPurchased = useMemo(
    () => availableItems?.itemsAvailable?.shortcutProfile ?? 0 > 0,
    [availableItems?.itemsAvailable?.shortcutProfile]
  );

  const { data: profileBoostData } = useProfileBoostQuery();

  const isProfileBoostActive =
    profileBoostData && profileBoostData.profileBoostEndTs > Date.now();

  const lastPage = data?.pages?.length
    ? data.pages[data.pages.length - 1]
    : undefined;

  const isNotVisible =
    (lastPage?.remainingSwipeCount ?? 0) > 0 ||
    isProfileBoostActive ||
    widgetDetails?.showWidget ||
    isFemale ||
    (isShortcutAvailable && !isShortcutPurchased);

  useEffect(() => {
    if (!ref.current && !isNotVisible) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ProfileBoostWidget,
        eventName: 'Appeared',
      });
      ref.current = true;
    }
  }, [isNotVisible]);

  if (isNotVisible) return null;

  return (
    <Pressable
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: colors.common.white,
        borderRadius: 16,
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
        marginBottom: 8,
      }}
      onPress={() => {
        onPressBoostProfileWidget();
      }}
    >
      <View style={{ gap: 4, flexDirection: 'column', flexShrink: 1 }}>
        <StyledText
          variant="b2-m"
          style={{
            color: colors.divider.dividerDark,
          }}
        >
          {'🚀 PROFILE BOOST'}
        </StyledText>
        <StyledText
          style={{ flexShrink: 1, color: colors.primary.blueShadesBlue_1 }}
          variant="b2-m"
        >
          Boost to increase your chances of getting more likes
        </StyledText>
      </View>
      <FastImage
        source={require('@images/profile-boost/profile-boost-icon.webp')}
        style={{
          height: 40,
          width: 40,
        }}
      />
    </Pressable>
  );
};

export default BoostProfileWidget;
