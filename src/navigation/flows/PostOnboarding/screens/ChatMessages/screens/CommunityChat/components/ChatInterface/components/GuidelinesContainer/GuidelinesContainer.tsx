import { BaseButton, InfoIcon, StyledText } from '@components';

import { View } from 'react-native';
import { colors } from '@foundation';
import { useInitDataMutation } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GuidelinesContainer = () => {
  const { bottom } = useSafeAreaInsets();
  const { mutate } = useInitDataMutation();
  const onPressButton = () => {
    mutate({ communityGuidelinesAccepted: true });
  };

  return (
    <View
      style={{
        backgroundColor: colors.common.white,
        paddingBottom: Math.max(bottom, 30),
        paddingHorizontal: 16,
        paddingTop: 12,
        gap: 12,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
        }}
      >
        <View
          style={{
            transform: [{ scaleY: -1 }],
            height: 16,
            width: 16,
          }}
        >
          <InfoIcon
            color={colors.typography.onyx}
            size={16}
            strokeWidth={1.6}
          />
        </View>
        <StyledText
          variant="b2-m"
          style={{
            flex: 1,
            color: colors.typography.onyx,
          }}
        >
          Ask a question, seek advice or just engage in juicy gossip. For your
          own safety,
          <StyledText
            variant="b2-m"
            style={{
              color: colors.primary.blueShadesBlue_4,
            }}
          >
            {` please don't share your Instagram/ Snap ID or your phone number.`}
          </StyledText>
        </StyledText>
      </View>
      <View
        style={{
          alignSelf: 'flex-end',
        }}
      >
        <BaseButton
          label="Okay"
          size="sm"
          variant="outline"
          onPress={onPressButton}
        />
      </View>
    </View>
  );
};

export default GuidelinesContainer;
