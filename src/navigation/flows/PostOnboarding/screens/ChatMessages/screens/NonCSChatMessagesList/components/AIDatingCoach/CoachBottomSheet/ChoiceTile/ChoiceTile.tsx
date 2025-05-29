import { Dimensions, Pressable, View } from 'react-native';
import { IconButton, StyledText } from '@components';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';

const ChoiceTile = ({
  text,
  onPress,
  hasInputOption,
  extraText,
}: {
  text: string;
  onPress: () => void;
  hasInputOption: boolean;
  extraText?: string;
}) => {
  return (
    <Pressable
      style={{
        borderRadius: 12,
        borderColor: colors.divider.dividerWhiteDiv,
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
        <View
          style={{
            gap: 4,
          }}
        >
          <StyledText
            style={{
              color: colors.primary.yaleBlue,
            }}
          >
            {text}
          </StyledText>
          {extraText ? (
            <StyledText
              variant="c1-m"
              style={{
                color: colors.typography.tDisabled,
              }}
            >
              {extraText}
            </StyledText>
          ) : null}
        </View>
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
