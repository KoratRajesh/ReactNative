import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';
import { useDeleteMemeMutation, useFetchMemesQuery } from '@hooks';
import { AnalyticsManager } from '@managers';

import { Props } from './types';
import styles from './styles';
import { Footer, Header } from './components';
import { calculateItemWitdh, gutter } from './gridCalculator';
import { UgcMemePreviewList } from '../../components';
import { NewUgcMeme } from '@types';
import { MemeShareSheetProvider } from '../../../Home/screens/MemeSwipe/providers';
import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';
import { DeleteMemeModal, LoadingModal } from '@components';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';

const itemWidth = calculateItemWitdh(20, 8);
const UgcMemePreview = ({ navigation, route }: Props) => {
  const flatlistRef = useRef<FlatList>(null);
  const { top } = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(route.params.index);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deleteTextKey, setDeleteTextKey] = useState('');
  const { mutate } = useDeleteMemeMutation({
    publishSection: route.params.publishSection,
    onMutate: () => setIsLoading(true),
  });

  const closeDeleteModal = () => setIsDeleteModalVisible(false);
  const openDeleteModal = (textKey: string) => {
    setDeleteTextKey(textKey);
    queryClient.setQueryData(
      QueryKeyGenerator.MemeVideoPlay(),
      (prev: VideoPlayQueryData) => ({
        ...prev,
        isMuted: true,
      })
    );
    setIsDeleteModalVisible(true);
  };

  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  console.log(route.params);
  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    data: memesData,
  } = useFetchMemesQuery({ publishSection: route.params.publishSection ?? 1 });
  const ugcMemes = useMemo(() => {
    if (!memesData) return [];
    return memesData.pages.flatMap((page) => page.items as NewUgcMeme[]);
  }, [memesData]);
  const totalCount = useMemo(() => {
    if (!memesData) return 0;
    return memesData.pages[0].totalCount;
  }, [memesData]);

  const navigateToPreviousScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onScroll = (event) => {
    const totalWidth = event.nativeEvent.layoutMeasurement.width;
    const xPosition = event.nativeEvent.contentOffset.x;
    const newIndex = Math.ceil(xPosition / totalWidth);
    if (newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
    }
  };

  // Function to handle loading more data on reaching the end of the list
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const index = route.params.index;

  const showMenu = useMemo(() => {
    const states = ['LIVE', 'IN_CONTENT_MODERATION', 'ACCEPTED'];
    const isMemeLive = states.includes(ugcMemes[currentIndex]['state']);
    return isMemeLive;
  }, [currentIndex, ugcMemes]);
  const deleteMeme = () => {
    mutate({ ugc_meme_ids: [ugcMemes[currentIndex]['ugcMemeId']] });
    setIsLoading(false);
    navigateToPreviousScreen();
  };
  console.log({ currentIndex });

  useEffect(() => {
    if (index > 0) {
      setTimeout(() => {
        flatlistRef.current?.scrollToOffset({
          animated: false,
          offset: (itemWidth + gutter) * index,
        });
      }, 10);
    }
  }, [index]);
  useEffect(() => {
    AnalyticsManager.registerScreen(`Expand meme-${'ugc'}`);
  }, [route.params]);
  return (
    <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
      <View style={styles.wrapper}>
        <View style={wrapperStyles}>
          <Header
            meme={ugcMemes[currentIndex]}
            navigateToPreviousScreen={navigateToPreviousScreen}
            showMenu={showMenu}
            text={`${currentIndex + 1} of ${totalCount} Memes`}
            onDeletePress={openDeleteModal}
          />
        </View>
        <View style={styles.innerWrapper}>
          <UgcMemePreviewList
            ref={flatlistRef}
            currentIndex={currentIndex}
            handleLoadMore={handleLoadMore}
            ugcMemes={ugcMemes}
            onScroll={onScroll}
          />
        </View>
        <Footer meme={ugcMemes[currentIndex]} onDeletePress={openDeleteModal} />
      </View>
      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[ugcMemes[currentIndex].ugcMemeId]}
        isLoading={isLoading}
        isVisible={isDeleteModalVisible ? !isLoading : false}
        textKey={deleteTextKey}
        onClose={closeDeleteModal}
      />
      <Modal transparent animationType="fade" visible={isLoading}>
        <LoadingModal />
      </Modal>
    </MemeShareSheetProvider>
  );
};

export default UgcMemePreview;
