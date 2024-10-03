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
        paddingVertical: 2,
        paddingHorizontal: 4,
        borderRadius: borderRadii.full,
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        borderColor: colors.background.arcticBlue,
        borderWidth: 1.2,
      }}
    >
      {trimmedReactions.map((a, index) => {
        return (
          <StyledText
            key={a.reactionId}
            variant="b2-m"
            style={{
              marginRight: index === trimmedReactions.length - 1 ? 0 : 2,
              top: 2,
            }}
          >
            {String.fromCodePoint(
              parseInt(
                a.reaction.includes('0x') ? a.reaction : '0x' + a.reaction
              )
            )}
          </StyledText>
        );
      })}
      {reactions.length > 3 ? (
        <StyledText
          variant="c1-m"
          style={{
            color: colors.typography.onyx,
          }}
        >
          {reactions.length}
        </StyledText>
      ) : null}
    </View>
  );
};

export default BubbleReaction;
