import { BaseButton, IconButton, PlusIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppAssets, useFetchInitData, useUserDetailsQuery } from '@hooks';
import { AnswerFormProps } from '../../types';
import * as Haptics from 'expo-haptics';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { AnalyticsManager, EventEnum } from '@managers';

const PickPromptRandomly = ({ onSelectPrompt }: AnswerFormProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);
  const blueShimmerRef = useRef<AnimatedLottieView>(null);
  const randomDiceRef = useRef<AnimatedLottieView>(null);
  const [blueShimmerCount, setBlueShimmerCount] = useState(0);
  const [randomDiceCount, setRandomDiceCount] = useState(0);

  const { data: lotties } = useAppAssets({
    select: (data) => ({
      blueShimmer: data.lotties['blue-shimmer'],
      randomDice: data.lotties['random-dice'],
    }),
  });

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
    setIsLoading(true);
    if (filteredPrompts) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const nextCategoryIndex =
        (currentCategoryIndex + 1) % filteredPrompts.length;
      setCurrentCategoryIndex(nextCategoryIndex);
      const newPrompt = getRandomPromptForCategory(nextCategoryIndex);
      setCurrentPrompt(newPrompt);
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Shuffle Prompt',
    });
    setTimeout(() => {
      setIsLoading(false);
    }, 800);
  };

  const onBlueShimmerAnimationFinish = useCallback(() => {
    if (blueShimmerCount == 1) return;
    setBlueShimmerCount((count) => count + 1);
    blueShimmerRef.current?.play();
  }, [blueShimmerCount]);

  const onRandomDiceAnimationFinish = useCallback(() => {
    if (randomDiceCount == 1) return;
    setRandomDiceCount((count) => count + 1);
    randomDiceRef.current?.play();
  }, [randomDiceCount]);

  const onTapAddAnswer = () => {
    onSelectPrompt && onSelectPrompt(currentPrompt);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.wrapperContainer}>
      <Pressable style={styles.container} onPress={onTapAddAnswer}>
        <View style={{ paddingVertical: 20 }}>
          <ShimmerPlaceholder
            stopAutoRun
            shimmerColors={['#F7F7F7', '#E9ECEE', '#F7F7F7']}
            shimmerStyle={styles.headingShimmerStyle}
            visible={!isLoading}
          >
            <StyledText style={styles.heading} variant="b1-m">
              {prompts ? prompts[currentCategoryIndex].category : ''}
            </StyledText>
          </ShimmerPlaceholder>
        </View>
        <ShimmerPlaceholder
          stopAutoRun
          shimmerColors={['#F7F7F7', '#E9ECEE', '#F7F7F7']}
          shimmerStyle={styles.promtTextShimmerStyle}
          visible={!isLoading}
        >
          <StyledText style={styles.promtText} variant="h3">
            {currentPrompt}
          </StyledText>
        </ShimmerPlaceholder>
        <View style={styles.dashButtonWrap}>
          <AnimatedLottieView
            ref={blueShimmerRef}
            autoPlay
            loop={false}
            resizeMode="cover"
            source={{ uri: lotties?.blueShimmer ?? '' }}
            speed={0.75}
            style={styles.lottie}
            onAnimationFinish={onBlueShimmerAnimationFinish}
          />
          <View style={{ paddingLeft: 0 }} />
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
          label="Shuffle the prompt"
          icon={
            <AnimatedLottieView
              ref={randomDiceRef}
              autoPlay
              loop={false}
              resizeMode="cover"
              source={{ uri: lotties?.randomDice ?? '' }}
              speed={0.75}
              style={styles.lottieDice}
              onAnimationFinish={onRandomDiceAnimationFinish}
            />
          }
          onPress={handleShufflePromptPress}
        />
      </View>
    </View>
  );
};

export default PickPromptRandomly;
