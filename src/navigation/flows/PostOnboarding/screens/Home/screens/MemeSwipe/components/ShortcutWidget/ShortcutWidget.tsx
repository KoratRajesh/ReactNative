import { Pressable, View } from 'react-native';
import {
  useFetchAvailableItems,
  usePaginatedMemeInsightsQuery,
  usePendingMatches,
  useShortcutConfigInfo,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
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
        paddingRight: 8,
        paddingVertical: 8,
        backgroundColor: colors.primary.blueShadesBlue_11,
        borderRadius: 12,
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
      }}
      onPress={() => {
        onPressShortcutWidget();
      }}
    >
      <View
        style={{
          gap: 4,
          flex: 1,
          flexShrink: 1,
        }}
      >
        <StyledText
          style={{ letterSpacing: 1, color: colors.divider.dividerDark }}
          variant="c1-m"
        >
          {'⏩ SHORTCUT'}
        </StyledText>
        <StyledText
          style={{ flexShrink: 1, color: colors.primary.blueShadesBlue_1 }}
          variant="b2-m"
        >
          Skip memes. See profiles directly with Shortcut
        </StyledText>
      </View>
      <FastImage
        resizeMode="contain"
        source={require('@images/shortcut/shortcut-widget.webp')}
        style={{
          height: 54,
          width: 48,
        }}
      />
    </Pressable>
  );
};

export default ShortcutWidget;
