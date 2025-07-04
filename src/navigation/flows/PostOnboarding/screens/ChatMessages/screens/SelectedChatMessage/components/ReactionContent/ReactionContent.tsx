import * as Crypto from 'expo-crypto';

import {
  BottomSheet,
  BottomSheetRef,
  IconButton,
  PlusIcon,
  StyledText,
} from '@components';
import { Pressable, View } from 'react-native';
import { borderRadii, colors } from '@foundation';
import {
  useCommunityMessageReactionQuery,
  useReactToMessageMutation,
  useSendCommunityReactionMutation,
  useUpdateCommunityReactionMutation,
  useUpdateReactionMutation,
  useUserDetailsQuery,
} from '@hooks';

import { Emoji } from 'rn-emoji-picker/dist/interfaces';
import EmojiPicker from 'rn-emoji-picker';
import { Reaction } from '@types';
import { emojis } from 'rn-emoji-picker/dist/data';
import { useRef } from 'react';

const ReactionContent = ({
  chatroomId,
  messageId,
  onSendReaction,
  chatroomIdentifier,
  isCommunityMessage,
  reactions,
}: {
  chatroomId: string;
  messageId: string;
  isCommunityMessage: boolean;
  reactions: Reaction[];
  chatroomIdentifier?: string;
  onSendReaction: () => void;
}) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const defaultEmojis = [
    '0x2764',
    '0x1f602',
    '0x1f62d',
    '0x1f90c',
    '0x1f480',
    '0x1f975',
  ];

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const { data: communityReactions } = useCommunityMessageReactionQuery({
    chatroomId,
    messageId,
    isCommunityChat: isCommunityMessage,
  });

  const isReactedByUser = isCommunityMessage
    ? communityReactions &&
      communityReactions.filter((a) => a.sender === userId).length > 0
    : reactions.filter((a) => a.sender === userId).length > 0;

  const onPressMore = () => {
    bottomSheetRef.current?.present();
  };
  const { mutate: mutateLike } = useReactToMessageMutation({
    onError: () => {
      console.log('liking');
    },
  });

  const { mutate: communityReact } = useSendCommunityReactionMutation({});

  const { mutate: communityMessageEditReaction } =
    useUpdateCommunityReactionMutation();

  const { mutate: updateReaction } = useUpdateReactionMutation({});

  const onSelectEmoji = (emoji: Emoji) => {
    bottomSheetRef.current?.dismiss();
    onSendReaction();
    if (isCommunityMessage) {
      if (isReactedByUser) {
        console.log('updating');
        communityMessageEditReaction({
          chatroomId,
          messageId,
          chatroomIdentifier: chatroomIdentifier ?? '',
          reaction: emoji.unified.split('-')[0],
          reactionId: isCommunityMessage
            ? communityReactions?.filter((a) => a.sender === userId)[0]
                .reactionId
            : reactions.filter((a) => a.sender === userId)[0].reactionId,
        });
      } else {
        communityReact({
          chatroomId,
          messageId,
          reaction: emoji.unified.split('-')[0],
          reactionId: Crypto.randomUUID(),
          chatroomIdentifier,
        });
      }
    } else {
      if (!isReactedByUser) {
        mutateLike({
          chatRoomId: chatroomId,
          messageId: messageId,
          reaction: emoji.unified.split('-')[0],
        });
      } else {
        updateReaction({
          chatroomId,
          messageId,
          reaction: emoji.unified.split('-')[0],
          reactionId: isCommunityMessage
            ? communityReactions?.filter((a) => a.sender === userId)[0]
                .reactionId
            : reactions.filter((a) => a.sender === userId)[0].reactionId,
        });
      }
    }
  };
  return (
    <>
      <View
        style={{
          padding: 10,
          borderRadius: borderRadii.full,
          flexDirection: 'row',
          backgroundColor: colors.common.white,
          alignContent: 'center',
          alignItems: 'center',

          gap: 4,
        }}
      >
        {defaultEmojis.map((a) => {
          return (
            <Pressable
              key={a}
              onPress={() => {
                if (isCommunityMessage) {
                  if (isReactedByUser) {
                    communityMessageEditReaction({
                      chatroomId,
                      messageId,
                      reaction: a,
                      chatroomIdentifier: chatroomIdentifier ?? '',
                      reactionId: isCommunityMessage
                        ? communityReactions?.filter(
                            (a) => a.sender === userId
                          )[0].reactionId
                        : reactions.filter((a) => a.sender === userId)[0]
                            .reactionId,
                    });
                  } else
                    communityReact({
                      chatroomId,
                      messageId,
                      reaction: a,
                      reactionId: Crypto.randomUUID(),
                      chatroomIdentifier,
                    });
                } else {
                  if (!isReactedByUser) {
                    mutateLike({
                      chatRoomId: chatroomId,
                      messageId: messageId,
                      reaction: a,
                    });
                  } else {
                    updateReaction({
                      chatroomId,
                      messageId,
                      reaction: a,
                      reactionId: isCommunityMessage
                        ? communityReactions?.filter(
                            (a) => a.sender === userId
                          )[0].reactionId
                        : reactions.filter((a) => a.sender === userId)[0]
                            .reactionId,
                    });
                  }
                }
                onSendReaction();
              }}
            >
              <StyledText
                variant="h1"
                style={{
                  marginRight: 4,
                }}
              >
                {String.fromCodePoint(parseInt(a, 16))}
              </StyledText>
            </Pressable>
          );
        })}
        <IconButton
          colorScheme="blue"
          icon={<PlusIcon />}
          onPress={onPressMore}
        />
      </View>
      <BottomSheet ref={bottomSheetRef} snapPoints={['90%']}>
        <EmojiPicker
          autoFocus={false}
          darkMode={false}
          emojis={emojis}
          loading={false}
          perLine={8}
          enabledCategories={[
            'emojis',
            'activities',
            'emotion',
            'flags',
            'nature',
            'objects',
            'people',
            'places',
            'food',
          ]}
          onSelect={(emoji) => onSelectEmoji(emoji)}
        />
      </BottomSheet>
    </>
  );
};

export default ReactionContent;
