import { borderRadii, colors } from '@foundation';

import FastImage from 'react-native-fast-image';
import { Pressable } from 'react-native';
import { StyledText } from '@components';

const BubbleReaction = ({ userSent, reaction }) => {
  const onPressReaction = () => {};
  return (
    // <View
    //   style={[
    //     styles.wrapper,
    //     userSent
    //       ? { borderColor: colors.typography.tDisabled }
    //       : { borderColor: COLOR },
    //   ]}
    // >

    reaction !== '+1' ? (
      <Pressable
        style={{
          padding: 2,
          borderRadius: borderRadii.full,
          backgroundColor: colors.common.white,
        }}
        onPress={onPressReaction}
      >
        <StyledText variant="b2-b">
          {String.fromCodePoint('0x' + reaction)}
        </StyledText>
      </Pressable>
    ) : (
      <FastImage
        resizeMode="contain"
        source={
          !userSent
            ? require('@images/chat-screen/greenheart.webp')
            : require('@images/chat-screen/greyheart.webp')
        }
        style={{
          height: 20,
          width: 20,
        }}
      />
    )

    // </View>
  );
};

export default BubbleReaction;
