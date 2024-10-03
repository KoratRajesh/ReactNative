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
  useUserDetailsQuery,
} from '@hooks';

import { Emoji } from 'rn-emoji-picker/dist/interfaces';
import EmojiPicker from 'rn-emoji-picker';
import { emojis } from 'rn-emoji-picker/dist/data';
import { useRef } from 'react';

const ReactionContent = ({
  chatroomId,
  messageId,
  onSendReaction,
  isCommunityMessage,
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

  const { data: reactions } = useCommunityMessageReactionQuery({
    chatroomId,
    messageId,
    isCommunityChat: isCommunityMessage,
  });

  console.log('reactions', reactions);

  const isReactedByUser =
    reactions && reactions.filter((a) => a.sender === userId).length > 0;

  console.log('isReacted', isReactedByUser);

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

  const onSelectEmoji = (emoji: Emoji) => {
    bottomSheetRef.current?.dismiss();
    onSendReaction();
    if (isCommunityMessage) {
      if (isReactedByUser) {
        console.log('updating');
        communityMessageEditReaction({
          chatroomId,
          messageId,
          reaction: emoji.unified.split('-')[0],
          reactionId: reactions?.filter((a) => a.sender === userId)[0]
            .reactionId,
        });
      } else {
        communityReact({
          chatroomId,
          messageId,
          reaction: emoji.unified.split('-')[0],
          reactionId: Crypto.randomUUID(),
        });
      }
    } else {
      mutateLike({
        chatRoomId: chatroomId,
        messageId: messageId,
        reaction: emoji.unified.split('-')[0],
      });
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
                      reactionId: reactions?.filter(
                        (a) => a.sender === userId
                      )[0].reactionId,
                    });
                  } else
                    communityReact({
                      chatroomId,
                      messageId,
                      reaction: a,
                      reactionId: Crypto.randomUUID(),
                    });
                } else {
                  mutateLike({
                    chatRoomId: chatroomId,
                    messageId,
                    reaction: a,
                  });
                }
                onSendReaction();
              }}
            >
              <StyledText variant="h1">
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
          autoFocus={false} // autofocus search input
          darkMode={false} // to be or not to be, that is the question
          // defaultCategory={'food'} // optional default category key
          emojis={emojis} // emojis data source see data/emojis
          loading={false} // spinner for if your emoji data or recent store is async // callback when user selects emoji - returns emoji obj
          //   onChangeRecent={setRecent} // callback to update recent storage - arr of emoji objs
          // backgroundColor={'#000'} // optional custom bg color

          perLine={8} // # of emoji's per line
          //   recent={recent} // store of recently used emojis
          onSelect={(emoji) => onSelectEmoji(emoji)}
        />
      </BottomSheet>
    </>
  );
};

export default ReactionContent;
