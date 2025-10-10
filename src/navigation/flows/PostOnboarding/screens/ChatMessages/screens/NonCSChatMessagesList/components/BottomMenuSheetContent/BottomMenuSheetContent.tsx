import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';

import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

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

  const getReadReceiptsView = () => {
    return readReceiptState === 'enabled' ? (
      <Pressable
        style={styles.getReadReceiptsView}
        onPress={onPressActivateReadReceipt}
      >
        <LinearGradient
          colors={['#093B5D', '#03253A']}
          style={styles.gradient}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/chat-screen/read-receipt-green.webp')}
          style={styles.readReceiptIcon}
        />
        <StyledText style={styles.getReadReceipts} variant="h4">
          Get Read Receipts
        </StyledText>
      </Pressable>
    ) : (
      <>
        <Pressable
          style={styles.buttonWrapper}
          onPress={onPressActivateReadReceipt}
        >
          <StyledText
            variant="b1-m"
            style={{
              color:
                readReceiptState === 'purchased'
                  ? colors.primary.yaleBlue
                  : colors.typography.tDisabled,
            }}
          >
            {readReceiptText}
          </StyledText>
          <Show when={readReceiptState === 'purchased'}>
            <ArrowIcon color={colors.primary.yaleBlue} size={16} />
          </Show>
        </Pressable>
        <View style={styles.divider} />
      </>
    );
  };

  return (
    <View
      style={{
        paddingHorizontal: 12,
        paddingVertical: 10,
      }}
    >
      {getReadReceiptsView()}
      <Pressable style={styles.buttonWrapper} onPress={onPressViewProfile}>
        <StyledText variant="b1-m">View Profile</StyledText>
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
                  backgroundColor: colors.semantics.cinnamonRed,
                  alignContent: 'center',
                  alignItems: 'center',
                }}
              >
                <StyledText
                  variant="c2-m"
                  style={{
                    color: colors.common.white,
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
          {isArchived ? 'Unarchive' : 'Archive'}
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
            color: colors.semantics.cinnamonRed,
          }}
        >
          Report & Unmatch
        </StyledText>
      </Pressable>
    </View>
  );
};

export default BottomMenuSheetContent;
