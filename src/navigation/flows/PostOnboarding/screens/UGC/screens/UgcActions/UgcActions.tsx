import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedLottieView from 'lottie-react-native';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';

import { ScreenFrame } from '@components';
import { dimensions } from '@foundation';
import { useFetchUgcMemes } from '@hooks';
import { UgcMeme } from '@types';

import { Header } from './components';
import styles from './styles';
import { Props } from './types';
import { UgcGrid } from '../MemeProfile/components';

const MAX_SELECTABLE_UGC_MEMES =
  Constants.expoConfig?.extra?.maxSelectableUgcMemes || 6;

const UgcActions = ({ navigation, route }: Props) => {
  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    data: memesData,
  } = useFetchUgcMemes();
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(dimensions[12], top) };

  const [selectedMemes, setSelectedMemes] = useState<Set<number>>(new Set());
  const ugcMemes = useMemo(() => {
    if (!memesData) return [];
    return memesData.pages.flatMap((page) => page.memes);
  }, [memesData]);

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

  const onPressMeme = (item: UgcMeme, index: number) => {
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
      setCopy.add(ugcMemes[route.params.index].ugcMemeId);
      return setCopy;
    });
  }, [route.params.index, ugcMemes]);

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
          data={ugcMemes}
          handleLoadMore={handleLoadMore}
          renderFooter={renderFooter}
          selectedMemes={selectedMemes}
          onPressItem={onPressMeme}
        />
      </View>
    </ScreenFrame>
  );
};

export default UgcActions;
