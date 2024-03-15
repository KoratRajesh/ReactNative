import { Modal, View } from 'react-native';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  LoadingModal,
  ScreenFrame,
  ScrollIndicator,
  Show,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  MemeTaggingData,
  TagMemeItemData,
  useMemeTaggingData,
  useScrollPercent,
  useTogglePublishSectionMutation,
} from '@hooks';
import styles from '../MemeTagging/styles';
import {
  Header,
  TaggingFlow,
  Footer,
  ExtraMemes,
  MemeFailBottomSheet,
} from '../MemeTagging/components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { setInitialMemeData, usePrepareUploadData } from '../MemeTagging/utils';
import { Props } from './types';
import { useToggleUgcSections } from '../../utils';

const ReTaggingScreen = ({ route, navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { getSelectedTags } = usePrepareUploadData();

  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const { scrollPercent, updateScrollPercent } = useScrollPercent({});
  const { handleToggle } = useToggleUgcSections({
    memeId: route.params.memeId,
  });
  const { mutate: togglePublishSection, isLoading } =
    useTogglePublishSectionMutation({
      onMutate: () => {
        setUploadModalVisible(true);
      },
      onSuccess: () => {
        setUploadModalVisible(false);
        navigation.goBack();
        const { prevState, updatedState } = route.params;
        handleToggle(prevState, updatedState);
      },
    });
  const { data: taggingData } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });

  const [uploadModalVisible, setUploadModalVisible] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const errorSheetRef = useRef<BottomSheetRef>(null);

  const handleMutations = () => {
    // setUploadModalVisible(true);
    const meme = taggingData as TagMemeItemData;
    const { external_tags, publish_sections, tags } = getSelectedTags(meme);

    togglePublishSection({
      memeId: route.params.memeId,
      publish_sections,
      external_tags,
      tags,
    });
  };

  const crossButtonPress = () => {
    console.log('crossButtonPress');
  };

  const setInitialTaggingData = useCallback(() => {
    const ugcMemes: Map<number, TagMemeItemData> = new Map();
    route.params.images.forEach((image, index) => {
      ugcMemes.set(
        index,
        setInitialMemeData(image, index, Array.from(route.params.updatedState))
      );
    });
    const keysArray = Array.from(ugcMemes.keys());
    const currentMeme = ugcMemes.get(keysArray[0]) as TagMemeItemData;
    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      () => {
        return {
          currentMeme,
          ugcMemes: ugcMemes,
        };
      }
    );
  }, [route.params]);

  const memeDetails = useMemo(() => {
    if (!taggingData)
      return {
        identifier: 0,
        meme: {},
      };
    return {
      identifier: taggingData.identifier,
      meme: taggingData,
    };
  }, [taggingData]);

  useEffect(() => {
    setInitialTaggingData();
  }, [setInitialTaggingData]);

  return (
    <BottomSheetProvider>
      <ScreenFrame
        colors={[colors.white, colors.white]}
        screenName="UGC Tagging"
      >
        <View style={styles.scroll}>
          <ScrollIndicator
            height={dimensions[20]}
            scrollPercentProgress={scrollPercent}
          />
        </View>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header />
          <Show when={!!taggingData}>
            <View
              style={[styles.carousel, { paddingHorizontal: dimensions[5] }]}
            >
              <TaggingFlow
                ref={scrollRef}
                crossButtonPress={crossButtonPress}
                identifier={memeDetails.identifier}
                meme={memeDetails.meme as TagMemeItemData}
                updateScrollPercent={updateScrollPercent}
              />
            </View>
          </Show>
        </View>
        <View style={styles.footerWrapper}>
          <ExtraMemes showPlusSign={false} />
          <Footer isLoading={isLoading} onPressUpload={handleMutations} />
        </View>
      </ScreenFrame>
      <BottomSheet ref={errorSheetRef}>
        <MemeFailBottomSheet
          onPressRetry={() => {
            errorSheetRef.current?.dismiss();
            handleMutations();
          }}
        />
      </BottomSheet>
      <Modal transparent visible={uploadModalVisible}>
        <LoadingModal />
      </Modal>
    </BottomSheetProvider>
  );
};

export default ReTaggingScreen;
