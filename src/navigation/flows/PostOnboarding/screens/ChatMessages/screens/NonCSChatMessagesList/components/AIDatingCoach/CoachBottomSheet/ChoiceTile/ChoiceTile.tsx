import { Dimensions, Pressable, View } from 'react-native';
import { IconButton, StyledText } from '@components';

import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';

const ChoiceTile = ({ text, onPress, hasInputOption }) => {
  return (
    <Pressable
      style={{
        borderRadius: 8,
        borderColor: colors.divider.dividerBlueDiv,
        borderWidth: 1.2,
        backgroundColor: colors.common.white,
        flexDirection: 'column',
        width: Dimensions.get('screen').width - 40,
        gap: 8,
        padding: 12,
        marginBottom: 12,
        // alignContent: 'center',
        // alignItems: 'center',
        // justifyContent: 'space-between',
      }}
      onPress={onPress}
    >
      <View
        style={{
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexDirection: 'row',
          width: '100%',
        }}
      >
        <StyledText>{text}</StyledText>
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
      </View>
      {hasInputOption ? (
        <View
          style={{
            padding: 12,
            borderRadius: 12,
            backgroundColor: colors.monoVariants.chillGrey_1,
          }}
        >
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.tDisabled,
            }}
          >
            Type your question here
          </StyledText>
        </View>
      ) : null}
    </Pressable>
  );
};

export default ChoiceTile;
