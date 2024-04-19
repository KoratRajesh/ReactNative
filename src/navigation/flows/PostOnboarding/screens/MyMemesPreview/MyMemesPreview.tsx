import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';
import { useFetchOtherUserUgcMemes } from '@hooks';

import { Props } from './types';
import styles from './styles';
import { Footer, Header } from './components';
import { UgcMemePreviewList } from '../UGC/components';
import { FooterType } from './components/Footer/types';

const MyMemesPreview = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(route.params.index);
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const footerType: FooterType = `${route.params.flow}_compliment`;

  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    data: memesData,
  } = useFetchOtherUserUgcMemes({ otherUserId: route.params.otherUserId });
  const ugcMemes = useMemo(() => {
    if (!memesData) return [];
    return memesData.pages.flatMap((page) => page.profileUgcMemes.items);
  }, [memesData]);
  const totalMemes = useMemo(() => {
    if (!memesData) return 0;
    return memesData.pages[0].profileUgcMemes.totalCount;
  }, [memesData]);

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  // Function to handle loading more data on reaching the end of the list
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const index = route.params.index;

  return (
    <View style={styles.wrapper}>
      <View style={wrapperStyles}>
        <Header
          navigateToPreviousScreen={navigateToPrevScreen}
          text={`${currentIndex + 1} of ${totalMemes} Memes`}
        />
      </View>
      <View style={styles.innerWrapper}>
        <UgcMemePreviewList
          currentIndex={currentIndex}
          handleLoadMore={handleLoadMore}
          initialIndex={index}
          setCurrentIndex={setCurrentIndex}
          ugcMemes={ugcMemes}
        />
      </View>
      <Footer
        currentIndex={currentIndex}
        footerType={footerType}
        meme={ugcMemes[currentIndex]}
        profileNudgePrompted={route.params.profileNudgePrompted}
      />
    </View>
  );
};

export default MyMemesPreview;
