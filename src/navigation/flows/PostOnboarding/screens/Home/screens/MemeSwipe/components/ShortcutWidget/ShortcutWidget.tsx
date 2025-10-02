import { Pressable, View } from 'react-native';
import {
  useFetchAvailableItems,
  usePaginatedMemeInsightsQuery,
  usePaginatedShortcutMatchQuery,
  usePendingMatches,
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
  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const isShortcutAvailable = useMemo(
    () => profilesList?.pages?.at(-1)?.shortcutScreen !== undefined,
    [profilesList?.pages]
  );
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
    (lastPage?.remainingSwipeCount ?? 0) > 0 || widgetDetails?.showWidget;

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
          {'⏩ SHORTCUT'}
        </StyledText>
        <StyledText
          style={{ flexShrink: 1, color: colors.primary.blueShadesBlue_1 }}
          variant="b2-m"
        >
          Skip the meme swiping, directly see profiles with Shortcut
        </StyledText>
      </View>
      <FastImage
        resizeMode="contain"
        source={require('@images/shortcut/shortcut-widget.webp')}
        style={{
          height: 60,
          width: 80,
        }}
      />
    </Pressable>
  );
};

export default ShortcutWidget;
