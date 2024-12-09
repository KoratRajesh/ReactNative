import { IconButton, PlusIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { colors, dimensions } from '@foundation';

const PickPromptRandomly = () => {
  const title = 'Daily Vibes';
  const que = 'My friends would describe me as the person who...';

  // const onTapShufflPrompt = () => {
  //   console.log('onTapShufflPrompt');
  // };

  const onTapAddAnswer = () => {
    console.log('onTapAddAnswer');
  };

  return (
    <View style={styles.wrapperContainer}>
      <Pressable style={styles.container} onPress={onTapAddAnswer}>
        <StyledText style={styles.heading} variant="b1-m">
          {title}
        </StyledText>
        <StyledText style={styles.quetionText} variant="h3">
          {que}
        </StyledText>
        <View style={styles.dashButtonWrap}>
          <IconButton
            icon={<PlusIcon color={colors.common.white} size={dimensions[3]} />}
            size="sm"
          />
          <StyledText style={styles.answerButtonWrap} variant="b2-m">
            Add your answer
          </StyledText>
        </View>
      </Pressable>
    </View>
  );
};

export default PickPromptRandomly;
