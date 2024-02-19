import { Pressable, View, Animated as Anim } from 'react-native';
import {
  BottomSheetProvider,
  CrossIcon,
  Divider,
  MuteIcon,
  Show,
  StyledText,
  TopNavIconButton,
  UnMuteIcon,
  type RNVideoRef,
  RNVideo,
} from '@components';
import { type Props } from './types';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import { MemeShareSheetProvider } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';
import {
  useDeleteMemeMutation,
  useFetchUgcProfile,
  useModalDisclosure,
  useScreenshotMemeMutation,
} from '@hooks';
import { MemeShareSheet } from '../../../Home/screens/MemeSwipe/components';
import { Footer } from './components';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Easing } from 'react-native-reanimated';
import { addScreenshotListener } from 'react-native-detector';
import DeleteMemeModal from '@components/oasis/Modal/DeleteMemeModal';
import { ReactNativeZoomableView } from '@openspacelabs/react-native-zoomable-view';
import { AnalyticsManager } from '@managers';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import useVideoPlayQuery, {
  VideoPlayQueryData,
} from '@hooks/useVideoPlayQuery';

const SingleMemeScreen = ({ navigation, route }: Props) => {
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });
  const queryClient = useQueryClient();
  const toggleMute = () => {
    queryClient.setQueryData(
      QueryKeyGenerator.MemeVideoPlay(),
      (prev: VideoPlayQueryData) => {
        return { ...prev, isMuted: !isMuted };
      }
    );
  };
  const rnvideoRef = useRef<RNVideoRef>(null);
  const time = useRef(new Date());
  const AnimatedPressable = Anim.createAnimatedComponent(Pressable);
  const playValueHolder = useMemo(() => new Anim.Value(0), []);
  const [isPlaying, setIsPlaying] = useState(true);

  const onNavigateBack = route.params.onNavigateBack;

  const handleOnPress = () => {
    if (isPlaying) {
      pauseVideo();
    } else {
      playVideo();
    }
    setIsPlaying(!isPlaying);
  };

  const pauseVideo = async () => {
    if (rnvideoRef.current) {
      Anim.timing(playValueHolder, {
        toValue: 1,
        duration: 400,
        easing: Easing.ease,
        useNativeDriver: false,
      }).start((res) => {
        if (res.finished) {
          rnvideoRef.current?.onPause();
        }
      });
    }
  };
  const playVideo = () => {
    Anim.timing(playValueHolder, {
      toValue: 0,
      duration: 400,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start((res) => {
      if (res.finished) {
        rnvideoRef.current?.onPlay();
      }
    });
  };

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

  const { bookmark, id, shareUrl, type, url, isFromFeed, bookmarkId } =
    route.params.meme;
  const { mutate: screenshotMutate } = useScreenshotMemeMutation({});
  useEffect(() => {
    const userDidScreenshot = () => {
      if (!isFromFeed) return;
      screenshotMutate({
        memeId: id,
        viewType: 'fullScreen',
      });
    };
    const unsubscribe = addScreenshotListener(userDidScreenshot);
    return () => {
      unsubscribe();
    };
  }, [id, isFromFeed, screenshotMutate]);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const closeModala = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const { refetch } = useFetchUgcProfile({});

  const { mutateAsync, isLoading } = useDeleteMemeMutation({
    onSuccess: () => {
      closeModala();

      refetch();
    },
  });
  const { closeModal, isModalOpen, openModal } = useModalDisclosure();
  const deleteMeme = async () => {
    await mutateAsync({
      ugc_meme_ids: [route.params.meme.ugcMemeId] as number[],
    });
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
              icon={<CrossIcon color={colors.steelBlue} size={dimensions[5]} />}
              onPress={closeModala}
            />
            <Show when={!!true}>
              <StyledText variant="h2">Your Memes</StyledText>
            </Show>
          </View>
          <Show
            when={type === 'image'}
            fallback={
              <Pressable style={{ flex: 1 }} onPress={handleOnPress}>
                <RNVideo
                  ref={rnvideoRef}
                  pictureInPicture
                  repeat
                  muted={isMuted}
                  resizeMode="contain"
                  source={{ uri: url }}
                  videoStyles={{ flex: 1 }}
                />
                <AnimatedPressable
                  style={[styles.pressablePlay, { opacity: playValueHolder }]}
                  onPress={handleOnPress}
                >
                  <FastImage
                    source={require('@images/UGCFlow/MemePreview.webp')}
                    style={{
                      flex: 1,
                    }}
                  />
                </AnimatedPressable>
                {isPlaying ? (
                  <View
                    style={{
                      position: 'absolute',
                      right: 6,
                      bottom: 12,
                    }}
                  >
                    <TopNavIconButton
                      size="md"
                      icon={
                        isMuted ? (
                          <UnMuteIcon
                            color={colors.steelBlue}
                            size={dimensions[4.5]}
                          />
                        ) : (
                          <MuteIcon
                            color={colors.steelBlue}
                            size={dimensions[4.5]}
                          />
                        )
                      }
                      onPress={() => {
                        rnvideoRef.current?.onMute();
                        toggleMute();
                      }}
                    />
                  </View>
                ) : null}
              </Pressable>
            }
          >
            <ReactNativeZoomableView
              contentHeight={300}
              contentWidth={400}
              maxZoom={30}
              minZoom={1}
            >
              <FastImage
                resizeMode="contain"
                source={{ uri: url }}
                style={{ width: '100%', height: '100%' }}
              />
            </ReactNativeZoomableView>
          </Show>
          <View style={{ alignItems: 'center', marginTop: 44 }}>
            <Show when={id !== 0}>
              <>
                <Divider color={colors.onyx} />
                <Footer
                  deleteMeme={openModal}
                  meme={{
                    bookmark,
                    id,
                    shareUrl,
                    type,
                    ugcMemeId: route.params.meme.ugcMemeId,
                    isFromFeed,
                    bookmarkId,
                    screen: route.params.meme.screen,
                  }}
                />
              </>
            </Show>
          </View>
        </View>
      </MemeShareSheetProvider>
      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[route.params.meme.ugcMemeId] as number[]}
        isLoading={isLoading}
        isVisible={isModalOpen}
        onClose={closeModal}
      />
    </BottomSheetProvider>
  );
};

export default SingleMemeScreen;
