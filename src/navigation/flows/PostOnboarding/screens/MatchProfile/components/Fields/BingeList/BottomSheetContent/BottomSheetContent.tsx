import { useRef } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

import { DescriptionInput, StyledText } from '@components';

import { useSendMessageMutation, useUserDetailsQuery } from '@hooks';
import { useChatRoomId } from '../../../../providers';

import { createIceBreakerMessage } from '../../../../utils';

import styles from './styles';

import type { Props } from './types';

const BottomSheetContent = ({ data, name }: Props) => {
  const title = `${name}'s binge list`;

  /**
   * Based on Bottom sheet keyboard handling guide for custom text inputs.
   * @see {@link https://gorhom.github.io/react-native-bottom-sheet/keyboard-handling}
   */
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  const chatRoomId = useChatRoomId();
  const { data: userId = -1 } = useUserDetailsQuery({
    notifyOnChangeProps: ['data'],
    select: (userData) => userData.userId,
  });

  const { mutate } = useSendMessageMutation();
  const answerRef = useRef('');
  const updateAnswer = (text: string) => {
    answerRef.current = text;
  };

  const submitHandler = () => {
    if (answerRef.current.length > 0) {
      mutate({
        chatRoomId,
        message: createIceBreakerMessage({
          content: answerRef.current,
          iceBreakerData: {
            imageUrl: data.thumbnailUrl,
            section: 'movie',
            label: data.name,
          },
          senderId: userId,
        }),
      });
    }
  };

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="b1-m">
        {title}
      </StyledText>
      <View style={styles.contentWrapper}>
        <Image source={data.thumbnailUrl} style={styles.image} />
        <DescriptionInput
          placeholder="Say something"
          onBlur={blurHandler}
          onChangeText={updateAnswer}
          onFocus={focusHandler}
          onSubmit={submitHandler}
        />
      </View>
    </View>
  );
};

export default BottomSheetContent;
