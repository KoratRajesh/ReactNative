import { borderRadii, colors } from '@foundation';

import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { Reaction } from '@types';
import { getSafeEmoji } from '@utils';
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
  if (!reactions || reactions.length === 0) {
    return null;
  }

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

  const uniqueReactions: Set<string> = new Set();

  // Iterate through reactions and add them to the Set
  for (const reaction of reactions.values()) {
    uniqueReactions.add(reaction.reaction);
  }

  // Convert Set to array and limit to 3
  const result = Array.from(uniqueReactions).slice(0, 3);

  return (
    <View
      style={{
        backgroundColor: colors.background.white,
        paddingBottom: 3,
        paddingHorizontal: 4,
        borderRadius: borderRadii.full,
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        borderColor: colors.background.arcticBlue,
        borderWidth: 1.2,
        top: 4,
      }}
    >
      {result.map((a, index) => {
        return (
          <StyledText
            key={a}
            variant="b2-m"
            style={{
              marginRight: index === result.length - 1 ? 0 : 2,
              top: 2,
            }}
          >
            {getSafeEmoji(a)}
          </StyledText>
        );
      })}
      {reactions.length > 2 ? (
        <StyledText
          variant="c1-m"
          style={{
            marginLeft: 4,
            color: colors.typography.onyx,
            top: 2,
          }}
        >
          {reactions.length}
        </StyledText>
      ) : null}
    </View>
  );
};

export default BubbleReaction;
