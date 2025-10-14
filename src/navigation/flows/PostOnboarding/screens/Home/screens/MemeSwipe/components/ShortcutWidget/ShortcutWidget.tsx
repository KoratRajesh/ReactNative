import { Pressable, View } from 'react-native';
import {
  useFetchAvailableItems,
  usePaginatedMemeInsightsQuery,
  usePendingMatches,
  useShortcutConfigInfo,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { PlusWithBgIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { useMemo } from 'react';

const ShortcutWidget = ({
  onPressShortcutWidget,
}: {
  onPressShortcutWidget: () => void;
}) => {
  const { eligiblePlans } = useShortcutConfigInfo();
  const isShortcutAvailable = useMemo(() => {
    return eligiblePlans.length > 0;
  }, [eligiblePlans.length]);
  const { data: availableItems } = useFetchAvailableItems();
  const { data: widgetDetails } = usePendingMatches({
    select: (data) => data.matchWidget,
  });
  const { data } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const lastPage = data?.pages?.length
    ? data.pages[data.pages.length - 1]
    : undefined;

  const isNotVisible =
    (lastPage?.remainingSwipeCount != null &&
      lastPage.remainingSwipeCount >= 0) ||
    widgetDetails?.showWidget;

  const isShortcutPurchased = useMemo(
    () => availableItems?.itemsAvailable?.shortcutProfile ?? 0 > 0,
    [availableItems?.itemsAvailable?.shortcutProfile]
  );

  if (!isShortcutAvailable || isShortcutPurchased || isNotVisible) return null;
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
        onPressShortcutWidget();
      }}
    >
      <View style={{ gap: 4, flexDirection: 'column', flexShrink: 1 }}>
        <StyledText
          variant="b2-m"
          style={{
            color: colors.divider.dividerDark,
          }}
        >
          {'🚀 ROCKET PACKAGE'}
        </StyledText>
        <StyledText
          style={{ flexShrink: 1, color: colors.primary.blueShadesBlue_1 }}
          variant="b2-m"
        >
          Get Boost and Shortcut together at a special combo offer!
        </StyledText>
      </View>
      <View style={{ flexDirection: 'row' }}>
        <FastImage
          source={require('@images/common/shortcut.webp')}
          style={{ aspectRatio: 1, height: 36 }}
        />
        <View style={{ bottom: 10, left: 28, position: 'absolute', zIndex: 2 }}>
          <PlusWithBgIcon size={16} />
        </View>
        <FastImage
          source={require('@images/common/boost.webp')}
          style={{ aspectRatio: 1, height: 36 }}
        />
      </View>
    </Pressable>
  );
};

export default ShortcutWidget;
