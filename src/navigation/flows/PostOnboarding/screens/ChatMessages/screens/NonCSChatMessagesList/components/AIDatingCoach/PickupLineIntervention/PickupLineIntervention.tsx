import { Dimensions, Pressable, View } from 'react-native';

import { BotIcon, StyledText, TopNavIconButton } from '@components';
import { colors } from '@foundation';
import React from 'react';

const PickupLineIntervention = ({ onPress }) => {
  return (
    <View style={{ width: '100%', marginTop: 4 }}>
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
        <TopNavIconButton
          hideBorder
          withBackground
          colorScheme="blue"
          icon={<BotIcon size={20} />}
          onPress={onPress}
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
            {` Ask Dating coach for a pickup line!`}
          </StyledText>
        </StyledText>
      </Pressable>
    </View>
  );
};

export default React.memo(PickupLineIntervention);
