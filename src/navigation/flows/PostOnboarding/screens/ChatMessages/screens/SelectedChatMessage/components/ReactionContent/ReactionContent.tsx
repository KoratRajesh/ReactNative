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
  useReactToMessageMutation,
  useSendCommunityReactionMutation,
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

  const onPressMore = () => {
    bottomSheetRef.current?.present();
  };
  const { mutate: mutateLike } = useReactToMessageMutation({
    onError: () => {
      console.log('liking');
    },
  });

  const { mutate: communityReact } = useSendCommunityReactionMutation({});

  const onSelectEmoji = (emoji: Emoji) => {
    console.log(emoji);
    bottomSheetRef.current?.dismiss();
    onSendReaction();
    if (isCommunityMessage) {
      communityReact({
        chatroomId,
        messageId,
        reaction: emoji.unified.split('-')[0],
        reactionId: Crypto.randomUUID(),
      });
    } else
      mutateLike({
        chatRoomId: chatroomId,
        messageId: messageId,
        reaction: emoji.unified.split('-')[0],
      });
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
