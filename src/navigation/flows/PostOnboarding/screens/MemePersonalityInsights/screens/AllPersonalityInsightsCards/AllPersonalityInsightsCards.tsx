import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  LoadingModal,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Modal, View } from 'react-native';
import styles from './styles';
import { dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Props } from './types';
import { InsiteLimitSheet } from '../../components';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CardRender } from './components';
import {
  useFetchMyProfileMemeInsightsQuery,
  useInsightAddtToProfileMutation,
} from '@hooks';
import { debounce } from '@utils';

const AllPersonalityInsightsCards = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const { mutateAsync: reorderInsights, isLoading } =
    useInsightAddtToProfileMutation({});
  const { data: myInsights = [] } = useFetchMyProfileMemeInsightsQuery({
    select: (data) => data.insights ?? [],
  });
  const wrapperStyle = {
    paddingBottom: 0,
    paddingTop: Math.max(top, dimensions[12]),
  };
  const insiteLimitSheetRef = useRef<BottomSheetRef>(null);

  const navigateToPreviousScreen = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // insiteLimitSheetRef.current?.present();
    navigation.goBack();
  };
  const [isRearranging, setIsRearranging] = useState(false);
  const onShuffleInsights = useCallback(
    async (newPositions: Record<string, number>) => {
      setIsRearranging(true);
      const positionMap: { [id: number]: number } = {};

      // Build a map of insight IDs to new positions
      for (const key in newPositions) {
        if (key.startsWith('placeholder')) continue; // Skip placeholder if not needed
        const id = parseInt(key.split('-')[0], 10);
        positionMap[id] = newPositions[key];
      }

      // Reorder the insightsData array
      const reorderedData = [...myInsights]
        .filter((item) => positionMap[item.id] !== undefined)
        .sort((a, b) => positionMap[a.id] - positionMap[b.id]);
      await reorderInsights({ myInsights: reorderedData });
      setIsRearranging(false);
    },
    [myInsights, reorderInsights]
  );

  const debouncedShuffle = debounce(
    'rearrange-meme-insights',
    onShuffleInsights,
    500
  );

  const onTapAddInsights = () => {
    navigation.navigate('MemePersonalityInsights', {
      screen: 'PersonalityInsightsHome',
    });
  };

  const onTapRemoveInsite = (insightId: number) => {
    const filteredInsights = myInsights.filter(
      (insight) => insight.id !== insightId
    );
    reorderInsights({ myInsights: filteredInsights });
  };

  useEffect(() => {
    if (route.params?.openLimitModal) {
      insiteLimitSheetRef.current?.present();
    }
  }, [route.params?.openLimitModal]);

  return (
    <ScreenFrame screenName="Edit profile screen">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <View style={styles.titleWrapper}>
            <TopNavIconButton
              icon={<BackWithShaftIcon size={dimensions[5]} />}
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">My personality</OutlinedText>
          </View>
        </View>
        <View style={styles.innerWrapper}>
          <StyledText style={styles.subtitleWrap}>
            Hold and drag to reorder your insights
          </StyledText>
          <CardRender
            insights={myInsights}
            isLoading={isLoading || isRearranging}
            onShuffleInsights={debouncedShuffle}
            onTapAddInsights={onTapAddInsights}
            onTapRemoveInsite={onTapRemoveInsite}
          />
        </View>
      </View>
      <BottomSheet ref={insiteLimitSheetRef}>
        <InsiteLimitSheet />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </ScreenFrame>
  );
};

export default AllPersonalityInsightsCards;
