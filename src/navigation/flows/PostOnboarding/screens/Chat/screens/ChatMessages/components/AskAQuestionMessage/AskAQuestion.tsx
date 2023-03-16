import { View, TouchableOpacity } from 'react-native';

import { Image } from 'expo-image';

import { StyledText, Show, BottomSheet, BottomSheetRef } from '@components';
import styles from './styles';
import { Props } from './types';
import { Bubble } from '../../../../components';
import { useBothUserDetails } from '../../hooks';
import BottomSheetContent from './BottomSheetContent';
import { useRef } from 'react';

import { useAuth } from '@hooks';
import { sendAnswer } from '@api';

const AskAQuestion = ({ data, chatroomId, messageId }: Props) => {
  const { selfData, otherUserData } = useBothUserDetails(chatroomId);

  const tapHandler = () => {
    console.log('');
    bottomSheetRef.current?.present();
  };

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const selfAnswer = {
    sender: 81410,
    text: 'hello',
    ts: 1222222123,
  };
  const otherAnswer = { sender: 81410, text: 'hello', ts: 1222222123 };

  const saveAnswer = async (answer) => {
    bottomSheetRef.current?.close();
    try {
      const authToken = useAuth.getState().token;
      if (!authToken) {
        throw new Error('User not authenticated');
      }

      sendAnswer({
        authToken: authToken,
        chatroomId: chatroomId,
        answer: answer,
        messageId: messageId,
      });
    } catch (e) {
      console.log(e);
    }
  };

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
              fallback={<StyledText>Hi</StyledText>}
              when={!!otherAnswer && !!selfAnswer}
            >
              <StyledText>{otherAnswer?.text}</StyledText>
            </Show>
          </Bubble>
        </View>

        <View style={styles.selfUserWrapper}>
          <TouchableOpacity onPress={tapHandler}>
            <Bubble isSentBySelf style={styles.otherUserAnswer}>
              <Show
                fallback={<StyledText>+ Add yours</StyledText>}
                when={!!selfAnswer}
              >
                <StyledText>{selfAnswer?.text}</StyledText>
              </Show>
            </Bubble>
          </TouchableOpacity>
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
        <BottomSheetContent
          question={data.question}
          onSave={saveAnswer}
         />
      </BottomSheet>
    </View>
  );
};

export default AskAQuestion;
