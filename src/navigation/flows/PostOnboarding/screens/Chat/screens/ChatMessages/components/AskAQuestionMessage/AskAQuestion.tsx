import { View, Pressable } from 'react-native';

import { Image } from 'expo-image';

import { StyledText, Show, BottomSheet, BottomSheetRef } from '@components';
import styles from './styles';
import { Props } from './types';
import { Bubble } from '../../../../components';
import { useBothUserDetails } from '../../hooks';
import BottomSheetContent from './BottomSheetContent';
import { useRef } from 'react';

import useSendAnswerMutation from '@hooks/chatData/useSendAnswerMutation';

const AskAQuestion = ({ data, chatroomId, messageId }: Props) => {
  const { mutate } = useSendAnswerMutation();
  const { selfData, otherUserData } = useBothUserDetails(chatroomId);
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const saveAnswer = async (answer) => {
    bottomSheetRef.current?.dismiss();
    try {
      mutate({ answer, chatroomId, messageId });
    } catch (e) {
      console.log(e);
    }
  };

  const tapHandler = () => {
    if (selfAnswer) {
      return;
    }
    bottomSheetRef.current?.present();
  };

  const selfAnswer = data.answer.find((a) => {
    return a.senderId === selfData?.userId;
  });
  const otherAnswer = data.answer.find(
    (a) => a.senderId === otherUserData?.userId
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <StyledText style={styles.headingText} variant="b2-m">
          Get to know
        </StyledText>
        <StyledText style={styles.questionText} variant="b1-m">
          {data.question}
        </StyledText>
        <View style={styles.otherUserWrapper}>
          <Show fallback={<View />} when={!!otherUserData}>
            <Image
              contentFit="contain"
              source={otherUserData?.profilePicUrl}
              style={styles.avatar}
            />
          </Show>

          <Bubble isSentBySelf={false} style={styles.otherUserAnswer}>
            <Show
              when={!!otherAnswer && !!selfAnswer}
              fallback={
                <View>
                  <Image
                    blurRadius={8}
                    contentFit="fill"
                    source={require('@images/chat-screen/blur-text.png')}
                    style={styles.blurText}
                  />
                  <Image
                    source={require('@images/chat-screen/lock.png')}
                    style={styles.lockIcon}
                  />
                </View>
              }
            >
              <StyledText>{otherAnswer?.text}</StyledText>
            </Show>
          </Bubble>
        </View>

        <View style={styles.selfUserWrapper}>
          <Pressable onPress={tapHandler}>
            <Bubble isSentBySelf style={styles.otherUserAnswer}>
              <Show
                fallback={<StyledText>+ Add yours</StyledText>}
                when={!!selfAnswer}
              >
                <StyledText>{selfAnswer?.text}</StyledText>
              </Show>
            </Bubble>
          </Pressable>
          <Show when={!!selfData}>
            <Image
              contentFit="contain"
              source={selfData?.profilePicUrl}
              style={styles.avatar}
            />
          </Show>
        </View>
      </View>
      <StyledText style={styles.descriptionText} variant="b2-m">
        Answers are shown when you both respond
      </StyledText>
      <BottomSheet ref={bottomSheetRef} name="answerSheet">
        <BottomSheetContent question={data.question} onSave={saveAnswer} />
      </BottomSheet>
    </View>
  );
};

export default AskAQuestion;
