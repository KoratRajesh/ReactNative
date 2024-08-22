import { IconButton, StyledText } from '@components';

import FastImage from 'react-native-fast-image';
import { Pressable } from 'react-native';
import { colors } from '@foundation';

const ChoiceTile = ({ text, onPress }) => {
  return (
    <Pressable
      style={{
        borderRadius: 8,
        borderColor: colors.divider.dividerBlueDiv,
        borderWidth: 1.2,
        backgroundColor: colors.common.white,
        flexDirection: 'row',
        width: '100%',
        padding: 12,
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
      onPress={onPress}
    >
      <StyledText
        style={{
          color: colors.primary.yaleBlue,
        }}
      >
        {text}
      </StyledText>
      <IconButton
        colorScheme="blue"
        icon={
          <FastImage
            source={require('@images/ai-chat-assistant/ai-spark.webp')}
            style={{
              height: 12,
              width: 12,
            }}
          />
        }
      />
    </Pressable>
  );
};

export default ChoiceTile;
