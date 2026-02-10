import * as Crypto from 'expo-crypto';

import {
  BottomSheet,
  BottomSheetRef,
  IconButton,
  PlusIcon,
  StyledText,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import {
  useCommunityMessageReactionQuery,
  useReactToMessageMutation,
  useSendCommunityReactionMutation,
  useUpdateCommunityReactionMutation,
  useUpdateReactionMutation,
  useUserDetailsQuery,
} from '@hooks';
import { Image, Platform, Pressable, View } from 'react-native';

import { Reaction } from '@types';
import { getSafeEmoji } from '@utils';
import { BlurView } from 'expo-blur';
import { useRef } from 'react';
import { EmojiPopup } from 'react-native-emoji-popup';
import EmojiPicker from 'rn-emoji-picker';
import { emojis } from 'rn-emoji-picker/dist/data';
import { Emoji } from 'rn-emoji-picker/dist/interfaces';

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
          alignContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
          gap: 4,
          alignSelf: 'flex-start',
        }}
      >
        <BlurView
          intensity={100}
          tint="dark"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: -1,
          }}
        />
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
                {getSafeEmoji(a)}
              </StyledText>
            </Pressable>
          );
        })}
        {Platform.OS === 'ios' ? (
          <IconButton
            colorScheme="white"
            icon={<PlusIcon color={colors.primary.yaleBlue} size={16} />}
            onPress={onPressMore}
          />
        ) : (
          <View
            style={{
              width: dimensions[6],
              height: dimensions[6],
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <EmojiPopup
              closeButton={({ close }) => (
                <Pressable
                  hitSlop={10}
                  style={{
                    width: '100%',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    position: 'absolute',
                    top: dimensions[4],
                    right: dimensions[4],
                  }}
                  onPress={close}
                >
                  <View style={{ flex: 1 }} />
                  <Image
                    source={require('@assets/images/common/cross-circle.webp')}
                    style={{ width: 20, height: 20 }}
                  />
                </Pressable>
              )}
              onEmojiSelected={(emoji) =>
                onSelectEmoji({ unified: emoji } as Emoji)
              }
            >
              <View
                collapsable={false}
                style={{
                  height: dimensions[6],
                  aspectRatio: 1,
                  borderRadius: borderRadii.full,
                  backgroundColor: colors.common.white,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <PlusIcon color={colors.primary.yaleBlue} size={16} />
              </View>
            </EmojiPopup>
          </View>
        )}
        <BlurView
          intensity={100}
          tint="dark"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: -1,
            borderRadius: borderRadii.full,
          }}
        />
      </View>
      {Platform.OS === 'ios' && (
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
      )}
    </>
  );
};

export default ReactionContent;
