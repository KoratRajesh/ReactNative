import {
  BackWithShaftIcon,
  Chip,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Dimensions, View } from 'react-native';

import { AIResponseContainer } from '../DatingCoachResponseBottomSheet/Components';
import { colors } from '@foundation';
import { useState } from 'react';

const PickupLineBottomSheet = ({ onPressBack, responses }) => {
  const [selectedTone, setSelectedTone] = useState('FRIENDLY');
  const data = responses[selectedTone];
  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: 20,
          gap: 12,
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <TopNavIconButton icon={<BackWithShaftIcon />} onPress={onPressBack} />
        <StyledText
          variant="h4"
          style={{
            color: colors.typography.vampireBlack,
          }}
        >
          Dating coach
        </StyledText>
      </View>
      <View
        style={{
          borderColor: colors.divider.dividerWhiteDiv,
          borderWidth: 1.2,
          width: Dimensions.get('screen').width - 40,
          left: 20,
          borderRadius: 12,
        }}
      >
        <View
          style={{
            padding: 12,
          }}
        >
          <StyledText
            style={{
              color: colors.primary.yaleBlue,
            }}
          >
            💬 Give me a pickup line
          </StyledText>
        </View>
        <View
          style={{
            height: 1.2,
            width: '100%',
            backgroundColor: colors.divider.dividerBlueDiv,
          }}
        />
        <View
          style={{
            padding: 12,
          }}
        >
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.vampireBlack,
              marginBottom: 8,
            }}
          >
            Select the chat tone:
          </StyledText>
          <View
            style={{
              flexDirection: 'row',
            }}
          >
            <Chip
              colorScheme="green"
              isSelected={false}
              label="Friendly"
              onPress={() => setSelectedTone('FRIENDLY')}
            />
          </View>
        </View>
      </View>
      <AIResponseContainer
        currentIndex={0}
        responses={data}
        onPressUse={() => {}}
      />
    </View>
  );
};

export default PickupLineBottomSheet;
