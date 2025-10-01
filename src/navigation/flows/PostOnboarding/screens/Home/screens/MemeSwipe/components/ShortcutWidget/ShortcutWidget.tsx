import { Pressable, View } from 'react-native';
import { useFetchAvailableItems, usePaginatedShortcutMatchQuery } from '@hooks';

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
  const isShortcutPurchased = useMemo(
    () => availableItems?.itemsAvailable?.shortcutProfile ?? 0 > 0,
    [availableItems?.itemsAvailable?.shortcutProfile]
  );

  if (!isShortcutAvailable || isShortcutPurchased) return null;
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
