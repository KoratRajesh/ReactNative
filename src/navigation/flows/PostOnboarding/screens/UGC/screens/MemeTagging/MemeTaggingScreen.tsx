import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';
import {
  BottomMenuSheet,
  BottomMenuSheetRef,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  Divider,
  ScreenFrame,
} from '@components';
import { QueryKeyGenerator } from '@utils';
import { useQueryClient } from '@providers';

import { Props } from './types';

import styles from './styles';
import { View } from 'react-native';
import {
  CategoryTags,
  ExtraMemes,
  Footer,
  Header,
  MemeFailBottomSheet,
  MenuSheetContent,
  SelectableTags,
  TopMeme,
} from './components';
import { ScrollView } from 'react-native-gesture-handler';
import { setInitialMemeData } from './utils';
import { useFetchAllUgcTags, type MemeTaggingData } from '@hooks';
import { CommonTags } from '@api/v3/ugc/types';

const emptyTag = {
  header: '',
  sectionType: '',
  seeds: [],
  selectMax: 0,
  selectMin: 0,
};

const MemeTaggingScreen = ({ route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const queryClient = useQueryClient();
  const menuSheetRef = useRef<BottomMenuSheetRef>(null);
  const errorSheetRef = useRef<BottomSheetRef>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { data: tagsData } = useFetchAllUgcTags();

  const miscTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.miscTags;
    }
  }, [tagsData]);

  const langTagsToRender: CommonTags = useMemo(() => {
    if (!tagsData)
      // TODO: this case should ideally never come but need to handle in a better way
      return emptyTag;
    else {
      return tagsData.languages;
    }
  }, [tagsData]);

  const setInitialTaggingData = useCallback(() => {
    if (route.params.images) {
      const initialMemes = setInitialMemeData(route.params.images);
      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData) => {
          if (!previousData) {
            return {
              currentMeme: initialMemes[0],
              ugcMemes: initialMemes,
            };
          }
          return {
            ...previousData,
            currentMeme: initialMemes[0],
            ugcMemes: initialMemes,
          };
        }
      );
    }
  }, [queryClient, route.params.images]);

  const onPressUpload = useCallback(async () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    setInitialTaggingData();
  }, [setInitialTaggingData]);

  return (
    <BottomSheetProvider>
      <ScreenFrame colors={[colors.white, colors.white]}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header />
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            <TopMeme />
            <View style={styles.tagsWrapper}>
              <SelectableTags tags={miscTagsToRender as CommonTags} />
              <Divider />
              <SelectableTags tags={langTagsToRender as CommonTags} />
              <Divider />
              <CategoryTags />
            </View>
          </ScrollView>
        </View>
        <View style={styles.footerWrapper}>
          <ExtraMemes onAddPress={() => console.log('on add press')} />
          <Footer isLoading={isLoading} onPressUpload={onPressUpload} />
        </View>
      </ScreenFrame>
      <BottomMenuSheet ref={menuSheetRef}>
        <MenuSheetContent
          onPressRemovePhoto={() => console.log('onPressRemovePhoto')}
          onPressUpdatePhoto={() => console.log('onPressUpdatePhoto')}
        />
      </BottomMenuSheet>
      <BottomSheet ref={errorSheetRef} snapPoints={['100%']}>
        <MemeFailBottomSheet onPressRetry={() => console.log('on retry')} />
      </BottomSheet>
    </BottomSheetProvider>
  );
};

export default MemeTaggingScreen;
