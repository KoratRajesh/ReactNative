import { Show, StyledText } from '@components';
import { borderRadii, colors } from '@foundation';

import FastImage from 'react-native-fast-image';
import { Reaction } from '@types';
import { View } from 'react-native';

const ReactionListBottomSheet = ({
  reactions,
  selfUserId,
}: {
  reactions: Reaction[];
  selfUserId: number;
}) => {
  const reactedByUser =
    reactions.filter((a) => a.sender === selfUserId).length > 0;
  const countReactions = (reactions: Reaction[]): Record<string, number> => {
    const reactionCount: Record<string, number> = {};

    for (const item of reactions) {
      const reaction = item.reaction;
      if (reactionCount[reaction]) {
        reactionCount[reaction]++;
      } else {
        reactionCount[reaction] = 1;
      }
    }

    return reactionCount;
  };

  const reactionMap = countReactions(reactions);

  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          padding: 4,
          borderRadius: borderRadii.full,
          borderWidth: 1.2,
          borderColor: colors.primary.blueShadesBlue_9,
        }}
      >
        <StyledText variant="b2-m">
          {String.fromCodePoint(('0x' + item) as number)} {reactionMap[item]}
        </StyledText>
      </View>
    );
  };

  return (
    <View>
      <Show when={reactedByUser}>
        <View
          style={{
            flexDirection: 'row',
          }}
        >
          <FastImage
            style={{
              width: 40,
              height: 40,
              borderRadius: borderRadii.full,
            }}
          />
          <View>
            <StyledText variant="h4">You</StyledText>
            <StyledText
              variant="c1-m"
              style={{
                color: colors.typography.onyx,
              }}
            >
              Tap to remove
            </StyledText>
          </View>
        </View>
      </Show>
      <Show when={reactions.length > 0}>
        <StyledText variant="h4">Reactions</StyledText>
      </Show>
      <Show when={reactions.length > 0}>
        <View
          style={{
            flexWrap: 'wrap',
            flexDirection: 'row',
            gap: 12,
          }}
        >
          {Object.entries(reactionMap).map((a) => {
            return renderItem({ item: a });
          })}
        </View>
      </Show>
    </View>
  );
};

export default ReactionListBottomSheet;
