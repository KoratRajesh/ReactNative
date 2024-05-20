import { StyledText } from '@components';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

const UnavailableReadReceiptInfo = ({ onDismiss }) => {
  return (
    <Pressable
      style={{
        flex: 1,
        backgroundColor:
          colors._newColors.common.black + convertBase100ToHex(40),
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onPress={onDismiss}
    >
      <View
        style={{
          backgroundColor: colors._newColors.common.white,
          borderRadius: 20,
          padding: 20,
          gap: 12,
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
              backgroundColor: colors._newColors.others.blueL5,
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
        <StyledText
          style={{
            textAlign: 'center',
            color: colors._newColors.typography.onyx,
          }}
        >
          Read receipts are not available for this conversation. They have
          turned this setting off in preference
        </StyledText>
      </View>
    </Pressable>
  );
};

export default UnavailableReadReceiptInfo;
