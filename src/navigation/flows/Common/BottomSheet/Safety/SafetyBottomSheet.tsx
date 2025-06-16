import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  StyledText,
} from '@components';
import { dimensions } from '@foundation';
import { forwardRef } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

type Props = {
  onClose: () => void;
  title: string;
  body: string;
};

const SafetyBottomSheet = forwardRef<BottomSheetRef, Props>(
  ({ onClose, title, body }, ref) => {
    return (
      <BottomSheet ref={ref}>
        <View
          style={{
            gap: dimensions[3],
            padding: dimensions[4],
            alignItems: 'center',
          }}
        >
          <FastImage
            source={require('@images/common/safety-badge.webp')}
            style={{
              height: 96,
              width: 80,
            }}
          />
          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
            }}
          >
            {title}
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
            }}
          >
            {body}
          </StyledText>
          <View
            style={{
              width: '100%',
              marginTop: dimensions[3],
            }}
          >
            <BaseButton label="Ok, Got it" size="lg" onPress={onClose} />
          </View>
        </View>
      </BottomSheet>
    );
  }
);

export default SafetyBottomSheet;
