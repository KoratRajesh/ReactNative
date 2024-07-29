import {
  BottomSheet,
  BottomSheetRef,
  IconButton,
  PlusIcon,
  StyledText,
} from '@components';
import { borderRadii, colors } from '@foundation';

import { Emoji } from 'rn-emoji-picker/dist/interfaces';
import EmojiPicker from 'rn-emoji-picker';
import { View } from 'react-native';
import { emojis } from 'rn-emoji-picker/dist/data';
import { useReactToMessageMutation } from '@hooks';
import { useRef } from 'react';

const ReactionContent = ({ chatroomId, messageId }) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const defaultEmojis = ['❤️', '😂', '😭', '🤌🏼', '💀'];

  const onPressMore = () => {
    bottomSheetRef.current?.present();
  };
  const { mutate: mutateLike } = useReactToMessageMutation({
    onError: () => {
      console.log('liking');
    },
  });
  const onSelectEmoji = (emoji: Emoji) => {
    console.log(emoji);
    bottomSheetRef.current?.dismiss();
    mutateLike({
      chatRoomId: chatroomId,
      messageId: messageId,
      reaction: emoji.unified,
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

          gap: 4,
        }}
      >
        {defaultEmojis.map((a) => {
          return (
            <StyledText key={a} variant="h1">
              {a}
            </StyledText>
          );
        })}
        <IconButton
          colorScheme="blue"
          icon={<PlusIcon />}
          onPress={onPressMore}
        />
      </View>
      <BottomSheet ref={bottomSheetRef} snapPoints={['60%']}>
        <EmojiPicker
          autoFocus={false} // autofocus search input
          darkMode={false} // to be or not to be, that is the question
          // defaultCategory={'food'} // optional default category key
          emojis={emojis} // emojis data source see data/emojis
          loading={false} // spinner for if your emoji data or recent store is async // callback when user selects emoji - returns emoji obj
          //   onChangeRecent={setRecent} // callback to update recent storage - arr of emoji objs
          // backgroundColor={'#000'} // optional custom bg color

          perLine={7} // # of emoji's per line
          //   recent={recent} // store of recently used emojis
          onSelect={(emoji) => onSelectEmoji(emoji)}
        />
      </BottomSheet>
    </>
  );
};

export default ReactionContent;
