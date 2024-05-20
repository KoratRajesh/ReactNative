import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

const ReadReceiptPurchaseSuccessModal = ({
  onDismiss,
  onPressActivateReadReceipt,
}) => {
  return (
    <Pressable
      style={{
        flex: 1,
        backgroundColor:
          colors._newColors.common.black + convertBase100ToHex(40),
        width: Dimensions.get('screen').width - 40,
      }}
      onPress={onDismiss}
    >
      <View
        style={{
          backgroundColor: colors._newColors.common.white,
          borderRadius: 20,
          position: 'absolute',
          bottom: 40,
          gap: 12,
        }}
      >
        <FastImage
          source={require('@images/common/read-receipt-icon.webp')}
          style={{
            height: 120,
            width: 120,
          }}
        />
        <StyledText variant="h3">You bought 5 Read receipts</StyledText>
        <StyledText>
          Know when your messages have been read with Read Receipts.
        </StyledText>
        <BaseButton
          label="Get read receipt"
          onPress={onPressActivateReadReceipt}
        />
      </View>
    </Pressable>
  );
};

export default ReadReceiptPurchaseSuccessModal;
