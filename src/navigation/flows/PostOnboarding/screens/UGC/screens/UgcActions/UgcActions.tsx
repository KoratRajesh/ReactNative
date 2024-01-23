import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenFrame } from '@components';
import { dimensions } from '@foundation';

import { Header } from './components';
import styles from './styles';
import { Props } from './types';
import { UgcGrid } from '../MemeProfile/components';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFetchUgcMemes } from '@hooks';
import AnimatedLottieView from 'lottie-react-native';
import { UgcMeme } from '@types';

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
    console.log(index);
    const id = item.ugcMemeId;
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
