import { View, TouchableOpacity } from 'react-native';

import { Image } from 'expo-image';

import { StyledText, Show } from '@components';
import styles from './styles';
import { Props } from './types';
import { Bubble } from '../../../../components';

const AskAQuestion = ({ data, otherUserData, selfUserData }: Props) => {
  const tapHandler = () => {
    // if (selfAnswer === null) {
    // }
  };
  if (data.answer === undefined || data.answer === null) {
    data.answer = [];
  }
  const selfAnswer = data.answer.find((a) => a.sender === selfUserData?.userId);
  const otherAnswer = data.answer.find(
    (a) => a.sender === otherUserData?.userId
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <StyledText style={styles.headingText} variant="b2-m">
          {'Get to know'}
        </StyledText>
        <StyledText style={styles.questionText} variant="b1-m">
          {data.question}
        </StyledText>
        <View style={styles.otherUserWrapper}>
          <Image
            contentFit="contain"
            source={otherUserData?.profilePicUrl ?? ''}
            style={styles.avatar}
          />
          <Bubble isSentBySelf={false} style={styles.otherUserAnswer}>
            <Show
              fallback={<StyledText>Hi</StyledText>}
              when={otherAnswer != null && selfAnswer != null}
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
                when={selfAnswer != null}
              >
                <StyledText>{selfAnswer?.text}</StyledText>
              </Show>
            </Bubble>
          </TouchableOpacity>
          <Image
            contentFit="contain"
            source={otherUserData?.profilePicUrl ?? ''}
            style={styles.avatar}
          />
        </View>
      </View>
      <StyledText style={styles.descriptionText} variant="b2-m">
        Answers are shown when you both respond
      </StyledText>
    </View>
  );
};

export default AskAQuestion;
