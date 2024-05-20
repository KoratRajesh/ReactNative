import { Show, StyledText } from '@components';
import { colors } from '@foundation';

import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const BottomMenuSheetContent = ({
  onPressViewProfile,
  onPressArchive,
  onPressUnmatch,
  onPressReport,
  onPressActivateReadReceipt,
  isArchived,
  readReceiptState,
  onPressWeMet,

  showWeMet,
  showWeMetNewBadge,
}: Props) => {
  const readReceiptText = (() => {
    switch (readReceiptState) {
      case 'purchased':
        return 'Activate Read Receipt';
      case 'enabled':
        return 'Get read receipts';
      case 'activated':
        return 'Read Receipt activated';
      default:
        return 'Read Receipts unavailable';
    }
  })();
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingVertical: 10,
      }}
    >
      <Pressable style={styles.buttonWrapper} onPress={onPressViewProfile}>
        <StyledText variant="b1-m">View Profile</StyledText>
      </Pressable>
      <View style={styles.divider} />
      <Pressable
        style={styles.buttonWrapper}
        onPress={onPressActivateReadReceipt}
      >
        <StyledText
          variant="b1-m"
          style={{
            color:
              readReceiptState === 'enabled' || readReceiptState === 'purchased'
                ? colors._newColors.typography.vampireBlack
                : colors._newColors.typography.tDisabled,
          }}
        >
          {readReceiptText}
        </StyledText>
      </Pressable>

      <Show when={showWeMet}>
        <>
          <View style={styles.divider} />
          <Pressable style={styles.buttonWrapper} onPress={onPressWeMet}>
            <StyledText variant="b1-m">We met</StyledText>
            <Show when={showWeMetNewBadge}>
              <View
                style={{
                  height: 12,
                  width: 26,
                  borderRadius: 20,
                  backgroundColor: colors._newColors.semantics.cinnamonRed,
                  alignContent: 'center',
                  alignItems: 'center',
                }}
              >
                <StyledText
                  variant="c2-m"
                  style={{
                    color: colors._newColors.common.white,
                  }}
                >
                  NEW
                </StyledText>
              </View>
            </Show>
          </Pressable>
        </>
      </Show>
      <View style={styles.divider} />
      <Pressable style={styles.buttonWrapper} onPress={onPressArchive}>
        <StyledText variant="b1-m">
          {isArchived ? 'Restore' : 'Archive'}
        </StyledText>
      </Pressable>

      <View style={styles.divider} />
      <Pressable style={styles.buttonWrapper} onPress={onPressUnmatch}>
        <StyledText variant="b1-m">Unmatch</StyledText>
      </Pressable>
      <View style={styles.divider} />
      <Pressable style={styles.buttonWrapper} onPress={onPressReport}>
        <StyledText
          variant="b1-m"
          style={{
            color: colors._newColors.semantics.cinnamonRed,
          }}
        >
          Report & Unmatch
        </StyledText>
      </Pressable>
    </View>
  );
};

export default BottomMenuSheetContent;
