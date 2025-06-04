import { Pressable, View } from 'react-native';
import { Show, StyledText } from '@components';
import { borderRadii, colors } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { Reaction } from '@types';
import { useDeleteCommunityReactionMutation } from '@hooks';

const ReactionListBottomSheet = ({
  reactions,
  selfUserId,
  profilePhoto,
  chatroomId,
  messageId,
  onDismiss,
}: {
  reactions: Reaction[];
  selfUserId: number;
  profilePhoto: string;
  chatroomId: string;
  messageId: string;
  onDismiss: () => void;
}) => {
  const reactedByUser = reactions.filter((a) => a.sender === selfUserId);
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

  const { mutateAsync } = useDeleteCommunityReactionMutation({});

  const renderItem = ({ item }) => {
    return (
      <View
        key={item}
        style={{
          padding: 4,
          borderRadius: borderRadii.full,
          borderWidth: 1.2,
          borderColor: colors.primary.blueShadesBlue_9,
        }}
      >
        <StyledText
          variant="b2-m"
          style={{
            color: colors.common.black,
          }}
        >
          {!item.includes('0x')
            ? String.fromCodePoint(parseInt('0x' + item))
            : String.fromCodePoint(parseInt(item))}
          {' ' + reactionMap[item]}
        </StyledText>
      </View>
    );
  };

  return (
    <View
      style={{
        paddingHorizontal: 20,
        gap: 8,
      }}
    >
      {reactedByUser.length > 0 ? (
        <Show when={reactedByUser.length > 0}>
          <Pressable
            style={{
              flexDirection: 'row',
              gap: 12,
              alignItems: 'center',
            }}
            onPress={() => {
              mutateAsync({
                chatroomId,
                messageId,
                reactionId: reactedByUser[0].reactionId,
              });
              onDismiss();
            }}
          >
            <FastImage
              source={{
                uri: profilePhoto,
              }}
              style={{
                width: 40,
                height: 40,
                borderRadius: borderRadii.full,
              }}
            />
            <View
              style={{
                gap: 4,
              }}
            >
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
            <View
              style={{
                flex: 1,
              }}
            />
            <StyledText style={{}}>
              {!reactedByUser[0].reaction.includes('0x')
                ? String.fromCodePoint(
                    parseInt('0x' + reactedByUser[0].reaction)
                  )
                : String.fromCodePoint(parseInt(reactedByUser[0].reaction))}
            </StyledText>
          </Pressable>
        </Show>
      ) : null}
      {reactedByUser.length > 0 ? (
        <View
          style={{
            height: 1,
            backgroundColor: colors.divider.dividerWhiteDiv,
            marginVertical: 20,
          }}
        />
      ) : null}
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
            return renderItem({ item: a[0] });
          })}
        </View>
      </Show>
    </View>
  );
};

export default ReactionListBottomSheet;
