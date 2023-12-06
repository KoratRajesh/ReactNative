import { Dimensions, View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlatList } from 'react-native-gesture-handler';

import { OutlinedText, ScreenFrame, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { Footer, FueItem } from './components';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { Props } from './types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

const gradientColors = ['#C8E6FA', '#E8F4FD'];
const screenWidth = Dimensions.get('screen').width;

const assetMapping = [
  {
    metaText:
      'After every few swipes, you’ll see a profile compatible with your humor',
    lottie: require('@lottie/match-fue/match-fue-one.json'),
    title: (
      <StyledText style={styles.text} variant="h3">
        Swipe memes to see profiles
      </StyledText>
    ),
  },
  {
    metaText: '',
    lottie: require('@lottie/match-fue/match-fue-two.json'),
    title: (
      <StyledText style={styles.text} variant="h3">
        Swipe
        <StyledText style={{ color: colors.emeraldGreen }} variant="h3">
          {` right `}
        </StyledText>
        on the meme if you like it, and
        <StyledText style={{ color: colors.cinnabarRed }} variant="h3">
          {` left `}
        </StyledText>
        if you don’t
      </StyledText>
    ),
  },
  {
    metaText: '',
    lottie: require('@lottie/match-fue/match-fue-three.json'),
    title: (
      <StyledText style={styles.text} variant="h3">
        Swipe up on the meme if you
        <StyledText style={{ color: colors.trexPurple }} variant="h3">
          {` left `}
        </StyledText>
        to it
      </StyledText>
    ),
  },
];

const MemeSwipeFUE = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const lottieRef = useRef<AnimatedLottieView>(null);
  const flatlistRef = useRef<FlatList>(null);
  const wrapStyles = { paddingTop: Math.max(dimensions[12], top) };
  const [currentStep, setCurrentStep] = useState(1);
  const queryClient = useQueryClient();
  const { mutateAsync, isLoading } = useInitDataMutation({
    onSuccess: () => navigation.navigate('Home', { screen: 'MemeSwipe' }),
  });
  const { data: userConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const onScroll = (event) => {
    const totalWidth = event.nativeEvent.layoutMeasurement.width;
    const xPosition = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(xPosition / totalWidth);
    if (newIndex + 1 === currentStep) return;
    setCurrentStep(newIndex + 1);
  };

  const fireMutation = async () => {
    mutateAsync({ memeFUEShown: true });
    if (!userConfig) return;
    queryClient.setQueryData(
      QueryKeyGenerator.InitData(),
      (prev: InitData) => ({
        ...prev,
        userAppConfig: { ...prev.userAppConfig, memeFUEShown: true },
      })
    );
  };

  const changeStep = (action: 'increase' | 'decrease') => {
    if (action === 'increase') {
      if (currentStep === 3) {
        fireMutation();
        return;
      }
      lottieRef.current?.pause();
      flatlistRef.current?.scrollToIndex({
        index: currentStep,
        animated: true,
      });
      setTimeout(() => {
        lottieRef.current?.play();
      }, 100);
    } else {
      if (currentStep === 1) {
        return;
      }
      lottieRef.current?.pause();
      flatlistRef.current?.scrollToIndex({
        index: currentStep - 2,
        animated: true,
      });
      setTimeout(() => {
        lottieRef.current?.play();
      }, 100);
    }
  };

  return (
    <ScreenFrame colors={gradientColors}>
      <View style={wrapStyles}>
        <OutlinedText style={styles.welcomeText} variant="h2-pro">
          Welcome
        </OutlinedText>
      </View>
      <View style={{ flex: 1 }}>
        <FlatList
          ref={flatlistRef}
          disableIntervalMomentum
          horizontal
          pagingEnabled
          data={assetMapping}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={{ width: screenWidth }}>
              <FueItem
                ref={lottieRef}
                lottie={item.lottie}
                metaText={item.metaText}
                title={item.title}
              />
            </View>
          )}
          onScroll={onScroll}
        />
      </View>
      <View style={styles.bottomWrapper}>
        <Footer
          changeStep={changeStep}
          currentStep={currentStep}
          isLoading={isLoading}
        />
      </View>
    </ScreenFrame>
  );
};

export default MemeSwipeFUE;
