import { borderRadii, colors } from '@foundation';

import FastImage from 'react-native-fast-image';
import { Reaction } from '@types';
import { StyledText } from '@components';
import { View } from 'react-native';

const BubbleReaction = ({
  userSent,
  reactions,
}: {
  // eslint-disable-next-line react/boolean-prop-naming
  userSent: boolean;
  reactions: Reaction[];
  isCommunityChat?: boolean;
}) => {
  const isOldReaction = reactions[0].reaction === '+1';

  if (isOldReaction) {
    return (
      // <View
      //   style={[
      //     styles.wrapper,
      //     userSent
      //       ? { borderColor: colors.typography.tDisabled }
      //       : { borderColor: COLOR },
      //   ]}
      // >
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
      // </View>
    );
  }

  const trimmedReactions = reactions.slice(0, Math.min(3, reactions.length));

  return (
    <View
      style={{
        backgroundColor: colors.background.white,
        padding: 4,
        borderRadius: borderRadii.full,
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
      }}
    >
      {trimmedReactions.map((a) => {
        return (
          <StyledText key={a.reactionId}>
            {String.fromCodePoint(
              parseInt(
                a.reaction.includes('0x') ? a.reaction : '0x' + a.reaction
              )
            )}
          </StyledText>
        );
      })}
    </View>
  );
};

export default BubbleReaction;
