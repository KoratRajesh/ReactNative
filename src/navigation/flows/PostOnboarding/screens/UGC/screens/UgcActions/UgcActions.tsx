import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedLottieView from 'lottie-react-native';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';

import { ScreenFrame } from '@components';
import { dimensions } from '@foundation';
import { useFetchMemesQuery } from '@hooks';
import { NewUgcMeme } from '@types';

import { Header } from './components';
import styles from './styles';
import { Props } from './types';
import { UgcGrid } from '../MemeProfile/components';

const MAX_SELECTABLE_UGC_MEMES =
  Constants.expoConfig?.extra?.maxSelectableUgcMemes || 8;

const UgcActions = ({ navigation, route }: Props) => {
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = useFetchMemesQuery(
    { publishSection: 1 }
  );

  const [tabIndex, setTabIndex] = useState(0);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(dimensions[12], top) };

  const [selectedMemes, setSelectedMemes] = useState<Set<number>>(new Set());

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };

  const renderFooter = () => {
    if (!hasNextPage) return null;
    return (
      <View style={{ padding: 16 }}>
        {isFetchingNextPage ? (
          <AnimatedLottieView
            autoPlay
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.loader}
          />
        ) : null}
      </View>
    );
  };
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const onPressMeme = (item: NewUgcMeme, index: number) => {
    const id = item.ugcMemeId;
    if (
      selectedMemes.size >= MAX_SELECTABLE_UGC_MEMES &&
      !selectedMemes.has(id)
    ) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }
    console.log(index);
    if (selectedMemes.has(id)) {
      selectedMemes.delete(id);
    } else {
      selectedMemes.add(id);
    }
    setSelectedMemes(new Set(selectedMemes));
  };

  useEffect(() => {
    setSelectedMemes((prev) => {
      const setCopy = new Set(prev);
      setCopy.add(route.params.ugcMemeId);
      return setCopy;
    });
  }, [route.params.ugcMemeId]);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={wrapperStyles}>
          <Header
            navigateToPrevScreen={navigateToPrevScreen}
            selectedMemes={selectedMemes}
          />
        </View>
        <UgcGrid
          handleLoadMore={handleLoadMore}
          renderFooter={renderFooter}
          selectedMemes={selectedMemes}
          setTabIndex={setTabIndex}
          tabIndex={tabIndex}
          onPressItem={onPressMeme}
        />
      </View>
    </ScreenFrame>
  );
};

export default UgcActions;
