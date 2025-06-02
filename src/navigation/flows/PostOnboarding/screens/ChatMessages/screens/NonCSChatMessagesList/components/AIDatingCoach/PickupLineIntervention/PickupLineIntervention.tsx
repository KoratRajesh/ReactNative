import { Dimensions, Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { colors } from '@foundation';

const PickupLineIntervention = ({ onPress }) => {
  return (
    <View style={{ width: '100%', gap: 12, marginTop: 4 }}>
      <FastImage
        source={require('@images/ai-chat-assistant/pickupcard-divider.webp')}
        style={{
          width: 120,

          height: 5,
          alignSelf: 'center',
        }}
      />
      <Pressable
        style={{
          flexDirection: 'row',
          padding: 8,
          borderRadius: 12,
          gap: 8,
          backgroundColor: colors.common.white,
          width: Dimensions.get('screen').width - 40,
          left: 20,
        }}
        onPress={onPress}
      >
        <FastImage
          source={require('@images/ai-chat-assistant/genie-girl.webp')}
          style={{
            width: 33,
            height: 35,
          }}
        />
        <StyledText
          variant="b2-m"
          style={{
            flex: 1,
            color: colors.typography.onyx,
          }}
        >
          Not sure how to initiate a conversation?
          <StyledText
            variant="b2-m"
            style={{
              color: colors.primary.yaleBlue,
            }}
          >
            {` Ask Genie for a pickup line!`}
          </StyledText>
        </StyledText>
      </Pressable>
    </View>
  );
};

export default PickupLineIntervention;
