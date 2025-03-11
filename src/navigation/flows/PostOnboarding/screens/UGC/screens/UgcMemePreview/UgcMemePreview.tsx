import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';
import {
  useDeleteMemeMutation,
  useFetchMemesQuery,
  useFetchUgcProfile,
} from '@hooks';
import { AnalyticsManager } from '@managers';

import { Props } from './types';
import styles from './styles';
import { Footer, Header } from './components';
import { UgcMemePreviewList } from '../../components';
import { NewUgcMeme } from '@types';
import { MemeShareSheetProvider } from '../../../Home/screens/MemeSwipe/providers';
import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';
import { DeleteMemeModal, LoadingModal } from '@components';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';
import { ICarouselInstance } from 'react-native-reanimated-carousel';

const UgcMemePreview = ({ navigation, route }: Props) => {
  const flatlistRef = useRef<ICarouselInstance>(null);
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
  const { refetch } = useFetchUgcProfile({});
  const { refetch: refetchMemeverseMemes } = useFetchMemesQuery({
    publishSection: 2,
  });
  const { refetch: refetchProfileMemes } = useFetchMemesQuery({
    publishSection: 1,
  });
  const navigateToTagingScreen = () => {
    navigation.navigate('MemeTagging', {
      images: [],
      meme: ugcMemes[currentIndex],
      initialTabCallback: (index) => {
        console.log(index);
        refetchProfileMemes();
        refetchMemeverseMemes();
        refetch();
        navigateToPreviousScreen();
      },
    });
  };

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
  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    data: memesData,
  } = useFetchMemesQuery({ publishSection: route.params.publishSection ?? 1 });
  const ugcMemes = useMemo(() => {
    if (!memesData) return [];
    const ugcData = memesData.pages
      .map((page) => page.items as NewUgcMeme[])
      .flat();
    return ugcData;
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

  // Function to handle loading more data on reaching the end of the list
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const index = route.params.index;

  const deleteMeme = () => {
    mutate({ ugc_meme_ids: [ugcMemes[currentIndex]['ugcMemeId']] });
    setIsLoading(false);
    navigateToPreviousScreen();
  };

  useEffect(() => {
    if (index > 0) {
      setTimeout(() => {
        flatlistRef.current?.scrollTo({
          animated: false,
          index: index,
        });
      }, 0);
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
            showMenu
            meme={ugcMemes[currentIndex]}
            navigateToPreviousScreen={navigateToPreviousScreen}
            navigateToTagingScreen={navigateToTagingScreen}
            text={`${currentIndex + 1} of ${totalCount} Memes`}
            onDeletePress={openDeleteModal}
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
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
      >
        <LoadingModal />
      </Modal>
    </MemeShareSheetProvider>
  );
};

export default UgcMemePreview;
