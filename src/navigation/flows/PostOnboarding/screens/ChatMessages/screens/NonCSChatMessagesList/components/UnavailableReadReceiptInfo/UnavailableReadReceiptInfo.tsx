import { Show, StyledText } from '@components';
import { borderRadii, colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

const UnavailableReadReceiptInfo = ({ onDismiss, totalReadReceipts }) => {
  return (
    <Pressable
      style={{
        flex: 1,
        backgroundColor: colors.common.black + convertBase100ToHex(40),
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onPress={onDismiss}
    >
      <View
        style={{
          backgroundColor: colors.common.white,
          borderRadius: 20,
          padding: 20,
          gap: 16,
          alignContent: 'center',
          alignItems: 'center',
        }}
      >
        <View>
          <FastImage
            source={require('@images/common/read-receipt-icon.webp')}
            style={{
              height: 76,
              width: 76,
            }}
          />
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: colors.primary.blueShadesBlue_10,
              position: 'absolute',
              right: 0,
              bottom: 0,
            }}
          >
            <StyledText
              style={{
                top: 5,
                left: 5,
              }}
            >
              🚫
            </StyledText>
          </View>
        </View>
        <Show when={totalReadReceipts > 0}>
          <View
            style={{
              borderWidth: 0.8,
              borderRadius: borderRadii.full,
              paddingHorizontal: 8,
              paddingVertical: 1,
              borderColor: colors.greenShades.greenDull2,
              backgroundColor: colors.greenShades.gShadesGreen_8,
            }}
          >
            <StyledText
              style={{ color: colors.greenShades.gShadesGreen_3 }}
              variant="b2-m"
            >{`${totalReadReceipts} Left`}</StyledText>
          </View>
        </Show>
        <StyledText
          style={{
            textAlign: 'center',
            color: colors.typography.onyx,
          }}
        >
          Read receipts are not available for this chat, since your match has
          turned it off in their settings.
        </StyledText>
      </View>
    </Pressable>
  );
};

export default UnavailableReadReceiptInfo;
