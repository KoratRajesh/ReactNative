import { Modal, View } from 'react-native';
import {
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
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
  UploadModal,
} from '../MemeTagging/components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { setInitialMemeData } from '../MemeTagging/utils';
import { Props } from './types';

const ReTaggingScreen = ({ route }: Props) => {
  const { top } = useSafeAreaInsets();

  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const { scrollPercent, updateScrollPercent } = useScrollPercent({});
  const { mutate: togglePublishSection, isLoading } =
    useTogglePublishSectionMutation({});
  const { data: taggingData } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });

  const [uploadModalVisible, setUploadModalVisible] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const errorSheetRef = useRef<BottomSheetRef>(null);

  const handleMutations = () => {
    setUploadModalVisible(true);
    togglePublishSection({ memeId: 0, publish_sections: [] });
  };

  const crossButtonPress = () => {
    console.log('crossButtonPress');
  };

  const setInitialTaggingData = useCallback(() => {
    const ugcMemes: Map<number, TagMemeItemData> = new Map();
    route.params.images.forEach((image, index) => {
      ugcMemes.set(index, setInitialMemeData(image, index));
    });
    const keysArray = Array.from(ugcMemes.keys());
    const currentMeme = ugcMemes.get(keysArray[0]) as TagMemeItemData;
    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      () => {
        return {
          currentMeme: currentMeme,
          ugcMemes: ugcMemes,
        };
      }
    );
  }, [route.params.images]);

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
        <UploadModal progress={90} />
      </Modal>
    </BottomSheetProvider>
  );
};

export default ReTaggingScreen;
