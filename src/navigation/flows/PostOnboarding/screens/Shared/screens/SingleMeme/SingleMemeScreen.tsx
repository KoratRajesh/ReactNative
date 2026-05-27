import { View, Dimensions } from 'react-native';
import {
  BottomSheetProvider,
  CrossIcon,
  Divider,
  Show,
  TopNavIconButton,
} from '@components';
import { type Props } from './types';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MemeShareSheetProvider } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';
import { useScreenshotMemeMutation } from '@hooks';
import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';
import { Footer } from './components';
import { useEffect, useRef, useCallback } from 'react';
import { addScreenshotListener } from 'react-native-detector';
import { AnalyticsManager } from '@managers';
import SingleMeme from '../../../UGC/components/SingleMeme';

const SingleMemeScreen = ({ navigation, route }: Props) => {
  const time = useRef(new Date());

  const onNavigateBack = route.params.onNavigateBack;

  const { bookmark, id, shareUrl, type, url, isFromFeed, bookmarkId } =
    route.params.meme;

  useEffect(
    () =>
      navigation.addListener('beforeRemove', () => {
        // Prevent default behavior of leaving the screen

        if (onNavigateBack) {
          onNavigateBack(new Date().getTime() - time.current.getTime());
        }

        // Prompt the user before leaving the screen
      }),
    [navigation, onNavigateBack]
  );
  const { mutate: screenshotMutate } = useScreenshotMemeMutation({});
  const userDidScreenshot = useCallback(() => {
    if (!isFromFeed) return;
    screenshotMutate({
      memeId: id,
      viewType: 'fullScreen',
    });
  }, [id, isFromFeed, screenshotMutate]);

  useEffect(() => {
    const unsubscribe = addScreenshotListener(userDidScreenshot);
    return () => {
      unsubscribe();
    };
  }, [userDidScreenshot]);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const closeModala = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  useEffect(() => {
    AnalyticsManager.registerScreen(`Expand meme-${route.params.meme.screen}`);
  }, [route.params]);
  return (
    <BottomSheetProvider>
      <MemeShareSheetProvider SheetComponent={MemeShareSheet}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <View style={styles.header}>
            <TopNavIconButton
              icon={
                <CrossIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[5]}
                />
              }
              onPress={closeModala}
            />
          </View>
          <View style={{ flex: 1 }}>
            <SingleMeme
              hasAudio
              shouldPlayVideo
              contentBlurhash=""
              itemWidth={Dimensions.get('screen').width}
              mediaType={type}
              url={url}
            />
          </View>
          <View style={{ alignItems: 'center', marginTop: 44 }}>
            <Show when={id !== 0}>
              <>
                <Divider color={colors.typography.onyx} />
                <Footer
                  meme={{
                    bookmark,
                    id,
                    shareUrl,
                    type,
                    ugcMemeId: route.params.meme.ugcMemeId,
                    isFromFeed,
                    bookmarkId,
                    screen: route.params.meme.screen,
                    shareThumbnailUrl: '',
                  }}
                />
              </>
            </Show>
          </View>
        </View>
      </MemeShareSheetProvider>
    </BottomSheetProvider>
  );
};

export default SingleMemeScreen;
