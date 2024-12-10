import {
  BaseButton,
  DiesIcon,
  IconButton,
  PlusIcon,
  StyledText,
} from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { colors, dimensions } from '@foundation';
import { useMemo, useState } from 'react';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import { AnswerFormProps } from '../../types';
import * as Haptics from 'expo-haptics';

const PickPromptRandomly = ({ onSelectPrompt }: AnswerFormProps) => {
  const { data: prompts } = useFetchInitData({
    select: (data) => data.promptsWithCategories,
  });

  const { data: userPrompts } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const filteredPrompts = useMemo(() => {
    const userPromptList = userPrompts?.map((prompt) => prompt.prompt) ?? [];
    return (
      prompts?.map((category) => ({
        ...category,
        prompts: category.prompts.filter(
          (prompt) => !userPromptList.includes(prompt)
        ),
      })) ?? []
    );
  }, [prompts, userPrompts]);

  const getRandomPromptForCategory = (categoryIndex) => {
    if (filteredPrompts) {
      const category = filteredPrompts[categoryIndex];
      const randomPromptIndex = Math.floor(
        Math.random() * category.prompts.length
      );
      return category.prompts[randomPromptIndex];
    }
    return '';
  };

  const initialCategoryIndex = 0;
  const initialPrompt = getRandomPromptForCategory(initialCategoryIndex);

  const [currentCategoryIndex, setCurrentCategoryIndex] =
    useState(initialCategoryIndex);
  const [currentPrompt, setCurrentPrompt] = useState(initialPrompt);

  const handleShufflePromptPress = () => {
    if (filteredPrompts) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const nextCategoryIndex =
        (currentCategoryIndex + 1) % filteredPrompts.length;
      setCurrentCategoryIndex(nextCategoryIndex);
      const newPrompt = getRandomPromptForCategory(nextCategoryIndex);
      setCurrentPrompt(newPrompt);
    }
  };

  const onTapAddAnswer = () => {
    onSelectPrompt && onSelectPrompt(currentPrompt);
  };

  return (
    <View style={styles.wrapperContainer}>
      <Pressable style={styles.container} onPress={onTapAddAnswer}>
        <StyledText style={styles.heading} variant="b1-m">
          {prompts ? prompts[currentCategoryIndex].category : ''}
        </StyledText>
        <StyledText style={styles.quetionText} variant="h3">
          {currentPrompt}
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
      <View style={styles.shuffleButtonWrap}>
        <BaseButton
          icon={<DiesIcon color={colors.common.white} />}
          label="Shuffle the prompt"
          onPress={handleShufflePromptPress}
        />
      </View>
    </View>
  );
};

export default PickPromptRandomly;

// const [randomData, setRandomData] = useState<{ category: string; prompt: string } | null>(null);

// const handlePress = () => {
//   const result = getRandomPrompt();
//   setRandomData(result);
// };

// const getRandomPrompt = () => {
//   const randomCategoryIndex = Math.floor(Math.random() * prompts_with_categories.length);
//   const randomCategory = prompts_with_categories[randomCategoryIndex];
//   const randomPromptIndex = Math.floor(Math.random() * randomCategory.prompts.length);
//   return {
//     category: randomCategory.category,
//     prompt: randomCategory.prompts[randomPromptIndex],
//   };
// };

{
  /* <Text style={styles.category}>Category: {randomData.category}</Text>
<Text style={styles.prompt}>Prompt: {randomData.prompt}</Text> */
}
