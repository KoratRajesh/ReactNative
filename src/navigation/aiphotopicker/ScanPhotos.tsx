import * as Crypto from 'expo-crypto';
import * as Haptics from 'expo-haptics';

import AiPhotoPickerModule, {
  EventResponse,
  ModuleWithEvents,
} from '../../../modules/ai-photo-picker/src/AiPhotoPickerModule';
import {
  Animated,
  FlatList,
  Image,
  Platform,
  Pressable,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowIcon,
  BackWithShaftIcon,
  BaseButton,
  BottomModal,
  BottomModalRef,
  CrossIcon,
  OutlinedText,
  RefreshIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  StackActions,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { borderRadii, colors, dimensions } from '@foundation';

import AnimatedLottieView from 'lottie-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackToPreviousModal2 } from '.';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { POP_PAGES } from './AiPhotoPickerInstructions';
import { ProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import SelectDropdown from 'react-native-select-dropdown';
import { StorageKeys } from '@storage';
import Tip from '@components/oasis/Tooltip/Tip';
import Toast from 'react-native-toast-message';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { getPhotosWithFilters } from '@utils/utility';
import { uploadImageToS3 } from '@api/external/cloudinary';
import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserDetailsQuery } from '@hooks';

// Constants
const TOTAL_IMAGES = 6;
const OVERLAY = [
  'rgba(256, 256, 256, 0)',
  'rgba(256, 256, 256, 0.32)',
  'rgba(256, 256, 256, 0.84)',
  'rgba(256, 256, 256, 1)',
  'rgba(256, 256, 256, 1)',
] as const;

// Types
type RouteParams = {
  referenceImage: string;
  maxLimit: number;
  openMediaPicker: ({ isUpdate }: { isUpdate: boolean }) => void;
  isOnboarding?: boolean;
};

export type PhotoData = {
  matchedFacePath: string;
  matchedImagePath: string;
  photoQuality: unknown;
  photoTimestamp: string;
  providedFacePath: string;
  providedImagePath: string;
  score: string;
  timeTakenToProcessEachImageInSec: string;
};

type ProcessedPhotosType = Record<string, Record<string, PhotoData[]>>;

// FlatList data structure types
type FlatListItemType =
  | { type: 'year'; year: string; data: null }
  | { type: 'quarter'; year: string; quarter: string; data: null }
  | {
      type: 'photoRow';
      year: string;
      quarter: string;
      photos: PhotoData[];
      data: null;
    }
  | { type: 'loading'; data: null };

// Styles
const styles = {
  container: {
    flex: 1,
    backgroundColor: colors.background.arcticBlue,
  },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  headerLeft: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginLeft: dimensions[2],
  },
  progressContainer: {
    width: dimensions[17],
    height: dimensions[17],
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  progressRing: {
    width: dimensions[8],
    height: dimensions[8],
    position: 'absolute' as const,
    transform: [{ rotate: '260deg' }],
  },
  progressText: {
    textAlign: 'center' as const,
    color: colors.primary.yaleBlue,
  },
  referencePhotoButton: {
    width: dimensions[10],
    height: dimensions[10],
    borderRadius: borderRadii.lg,
    backgroundColor: colors.background.white,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginRight: dimensions[4],
  },
  referencePhotoImage: {
    width: dimensions[7.5],
    height: dimensions[7.5],
    borderRadius: borderRadii.md,
  },
  refreshIconContainer: {
    position: 'absolute' as const,
    bottom: 0,
    padding: dimensions[0.5],
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.md,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  loadingText: {
    textAlign: 'center' as const,
  },
  loadingSpacer: {
    height: dimensions[10],
  },
  loadingImagesContainer: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    flexDirection: 'row' as const,
  },
  referenceImage: {
    width: 157.5,
    height: 157.5,
    borderRadius: borderRadii.sm,
    borderWidth: 1,
    borderColor: colors.divider.dividerBlueDiv,
  } as const,
  relationImage: {
    height: 140,
    width: 19,
  },
  loadingAnimationContainer: {
    width: 157.5,
    height: 157.5,
    borderRadius: borderRadii.sm,
    borderWidth: 1,
    borderColor: colors.divider.dividerBlueDiv,
    overflow: 'hidden' as const,
  },
  progressBarContainer: {
    marginHorizontal: dimensions[4],
    height: 6,
    width: '85%' as const,
    borderRadius: borderRadii.md,
    backgroundColor: colors.divider.dividerBlueDiv,
    marginTop: dimensions[10],
  },
  progressBar: {
    height: '100%' as const,
    borderRadius: borderRadii.md,
    backgroundColor: colors.primary.yaleBlue,
  },
  privacyContainer: {
    left: dimensions[4],
    right: dimensions[4],
    alignItems: 'center' as const,
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row' as const,
    position: 'absolute' as const,
    padding: dimensions[4],
    bottom: dimensions[10],
  },
  privacyIcon: {
    width: dimensions[4],
    height: dimensions[4],
  },
  privacySpacer: {
    width: dimensions[2],
  },
  privacyText: {
    color: colors.typography.onyx,
    flex: 1,
    flexShrink: 1,
  },
  nudgeOverlay: {
    position: 'absolute' as const,
    left: 0,
    right: 0,
    backgroundColor: colors.background.lightBlack,
    top: 0,
    bottom: 0,
  },
  nudgeContainer: {
    padding: dimensions[4],
    backgroundColor: colors.greenShades.gShadesGreen_10,
    position: 'absolute' as const,
    left: dimensions[4],
    right: dimensions[4],
    top: dimensions[30],
    borderRadius: borderRadii.md,
  },
  nudgeTip: {
    position: 'absolute' as const,
    top: dimensions[3] * -1,
    right: dimensions[3],
  },
};

// Custom hooks
const usePhotoProcessing = (referenceImage: string) => {
  const [processedPhotos, setProcessedPhotos] =
    useState<ProcessedPhotosType | null>(null);
  const [firstEventReceived, setFirstEventReceived] = useState(false);
  const [showLoadingFooter, setShowLoadingFooter] = useState(false);
  const getPhotosLoading = useRef(false);
  const previouslySavedImages = useRef<PhotoData[]>([]);

  useEffect(() => {
    const subscriptions: Array<{ remove?: () => void }> = [];

    try {
      const moduleWithEvents = AiPhotoPickerModule as ModuleWithEvents;

      if (moduleWithEvents.addListener) {
        const progressSub = moduleWithEvents.addListener(
          'FaceComparisonProgress',
          (data: EventResponse) => {
            if (
              Array.isArray(data?.data?.results) &&
              data.data.results.length > 0
            ) {
              if (previouslySavedImages.current.length === 0) {
                previouslySavedImages.current = data.data!.results;
              } else {
                previouslySavedImages.current = [
                  ...previouslySavedImages.current,
                  ...data.data!.results,
                ];
                data.data!.results = previouslySavedImages.current;
              }
              if (Platform.OS === 'ios') {
                data.data!.results = data.data!.results.map((item) => {
                  if (item.matchedImagePath.startsWith('ph://')) {
                    const hash = item.matchedImagePath
                      .replace('ph://', '')
                      .split('/')[0];
                    const ext = 'jpg';
                    const changedUri = `assets-library://asset/asset.${ext}?id=${hash}&ext=${ext}`;
                    return { ...item, matchedImagePath: changedUri };
                  }
                  return item;
                });
              }
              const photoWithFilters = getPhotosWithFilters(data.data!.results);
              setProcessedPhotos(photoWithFilters);
              if (!firstEventReceived && data.data!.results.length > 0) {
                setFirstEventReceived(true);
              }
            }
          }
        );

        subscriptions.push(progressSub);
      }
    } catch (error) {
      console.log('Event listeners not available:', error);
    }

    return () => {
      subscriptions.forEach((sub) => {
        try {
          sub?.remove?.();
        } catch (e) {
          console.log('Error removing subscription:', e);
        }
      });
    };
  }, [firstEventReceived]);

  useEffect(() => {
    const getPhotos = async () => {
      if (!referenceImage || getPhotosLoading.current) {
        return;
      }
      setShowLoadingFooter(true);
      getPhotosLoading.current = true;
      try {
        const startTime = Date.now();
        const res = await AiPhotoPickerModule.getPhotos(referenceImage);
        const endTime = Date.now();
        console.log('getPhotos time:', endTime - startTime);
        if (Array.isArray(res?.data)) {
          if (Platform.OS === 'ios') {
            res.data = res.data.map((item) => {
              if (item.matchedImagePath.startsWith('ph://')) {
                const hash = item.matchedImagePath
                  .replace('ph://', '')
                  .split('/')[0];
                const ext = 'jpg';
                const changedUri = `assets-library://asset/asset.${ext}?id=${hash}&ext=${ext}`;
                return { ...item, matchedImagePath: changedUri };
              }
              return item;
            });
          }
          const photoWithFilters = getPhotosWithFilters(res.data);
          setProcessedPhotos(photoWithFilters);
        }
      } catch (error) {
        console.error(error);
      } finally {
        getPhotosLoading.current = false;
        if (!firstEventReceived) {
          setFirstEventReceived(true);
        }
        setShowLoadingFooter(false);
      }
    };
    getPhotos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [referenceImage]);

  return {
    processedPhotos,
    firstEventReceived,
    showLoadingFooter,
  };
};

const useProgressAnimation = (
  firstEventReceived: boolean,
  isOnboarding: boolean
) => {
  const progressValue = useRef(new Animated.Value(0)).current;
  const [viewType, setViewType] = useState<'first' | 'final'>('first');

  useEffect(() => {
    Animated.timing(progressValue, {
      toValue: 90,
      duration: 5000 * 2,
      useNativeDriver: false,
    }).start();
  }, [progressValue]);

  useEffect(() => {
    if (!firstEventReceived) return;

    progressValue.stopAnimation();
    Animated.timing(progressValue, {
      toValue: 100,
      duration: 1000,
      useNativeDriver: false,
    }).start(async () => {
      setViewType('final');
      if (isOnboarding) {
        return;
      }
      const userViewedAiPhotoPickerSelectPhotoScreen =
        await AsyncStorage.getItem(
          StorageKeys.UserViewedAiPhotoPickerSelectPhotoScreen
        );
      if (!userViewedAiPhotoPickerSelectPhotoScreen) {
        // This will be handled by the parent component
        return true; // Signal to show nudge
      }
      return false;
    });
  }, [firstEventReceived, progressValue, isOnboarding]);

  return { progressValue, viewType };
};

// Components
const LoadingView = React.memo(
  ({
    referenceImage,
    progressValue,
  }: {
    referenceImage: string;
    progressValue: Animated.Value;
  }) => (
    <View style={styles.loadingContainer}>
      <StyledText style={styles.loadingText} variant="b-ultra">
        Hold on while we search through your recent photos
      </StyledText>
      <View style={styles.loadingSpacer} />
      <View style={styles.loadingImagesContainer}>
        <Image
          style={styles.referenceImage}
          source={{
            uri: referenceImage.startsWith('file://')
              ? referenceImage
              : 'file://' + referenceImage,
          }}
        />
        <Image
          resizeMode="cover"
          source={require('@assets/images/aiphotopicker/relation.webp')}
          style={styles.relationImage}
        />
        <View style={styles.loadingAnimationContainer}>
          <AnimatedLottieView
            autoPlay
            loop
            style={{ width: '100%', height: '100%' }}
            source={{
              uri: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/lotties/photo-loader-square.json',
            }}
          />
        </View>
      </View>
      <View style={styles.progressBarContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressValue.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <View style={styles.privacyContainer}>
        <Image
          source={require('@assets/images/aiphotopicker/Lock.png')}
          style={styles.privacyIcon}
        />
        <View style={styles.privacySpacer} />
        <StyledText style={styles.privacyText} variant="b2-m">
          We only store photos you choose to post. We never collect photos from
          your device.
        </StyledText>
      </View>
    </View>
  )
);

const Header = React.memo(
  ({
    viewType,
    isOnboarding,
    referenceImage,
    onBackPress,
    onChangeReferencePress,
  }: {
    viewType: 'first' | 'final';
    isOnboarding: boolean;
    referenceImage: string;
    onBackPress: () => void;
    onChangeReferencePress: () => void;
  }) => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          onPress={onBackPress}
        />
        <OutlinedText variant="h1">
          {viewType === 'first' ? 'Picking your photos' : 'Pick one photo'}
        </OutlinedText>
      </View>
      {isOnboarding ? (
        <View style={styles.progressContainer}>
          <ProgressRing completePercent={100} style={styles.progressRing} />
          <StyledText style={styles.progressText} variant="b2-m">
            3/3
          </StyledText>
        </View>
      ) : (
        <View style={styles.progressContainer}>
          <TouchableOpacity
            style={styles.referencePhotoButton}
            onPress={onChangeReferencePress}
          >
            <Image
              source={{
                uri: referenceImage?.startsWith('file://')
                  ? referenceImage
                  : 'file://' + referenceImage,
              }}
              style={styles.referencePhotoImage}
            />
            <View style={styles.refreshIconContainer}>
              <RefreshIcon
                color={colors.primary.yaleBlue}
                size={dimensions[2]}
              />
            </View>
          </TouchableOpacity>
        </View>
      )}
    </View>
  )
);

const NudgeOverlay = React.memo(({ onDismiss }: { onDismiss: () => void }) => (
  <TouchableOpacity style={styles.nudgeOverlay} onPress={onDismiss}>
    <View style={styles.nudgeContainer}>
      <View style={styles.nudgeTip}>
        <Tip color={colors.greenShades.gShadesGreen_10} />
      </View>
      <StyledText>
        You can change the reference image from this button
      </StyledText>
    </View>
  </TouchableOpacity>
));

// Main component
const ScanPhotos = () => {
  const backToPreviousModalRef = useRef<BottomModalRef>(null);
  const changeReferencePhotoModalRef = useRef<BottomModalRef>(null);
  const [nudgeUserToChangePhoto, setNudgeUserToChangePhoto] = useState(false);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userMedia: data.userMedia,
    }),
  });

  const { addMultiplePhotos } = usePhotoQuery({
    initialData: userData?.userMedia ?? [],
  });

  const route = useRoute();
  const {
    referenceImage = '',
    maxLimit = TOTAL_IMAGES,
    openMediaPicker,
    isOnboarding = false,
  } = route.params as RouteParams;

  const { processedPhotos, firstEventReceived, showLoadingFooter } =
    usePhotoProcessing(referenceImage);
  const { progressValue, viewType } = useProgressAnimation(
    firstEventReceived,
    isOnboarding
  );

  const { top } = useSafeAreaInsets();
  const navigation = useNavigation();

  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);

  // Handlers
  const handleBackPress = useCallback(() => {
    backToPreviousModalRef.current?.present();
  }, []);

  const exitAiPicker = useCallback(() => {
    navigation.dispatch(StackActions.pop(POP_PAGES - 1));
  }, [navigation]);

  const removePhotos = useCallback((path: string) => {
    setSelectedPhotos((prev) => prev.filter((p) => p !== path));
  }, []);

  const showLimitToast = useCallback(() => {
    Toast.show({
      type: 'limitToast',
      position: 'bottom',
      autoHide: true,
      visibilityTime: 2000,
      props: {
        text: `You can select maximum ${maxLimit} photos`,
      },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, [maxLimit]);

  const addPhotos = useCallback(
    (path: string) => {
      setSelectedPhotos((prev) => {
        if (prev.includes(path)) {
          return prev.filter((p) => p !== path);
        } else {
          if (prev.length >= maxLimit) {
            showLimitToast();
            return prev;
          }
          return [...prev, path];
        }
      });
    },
    [maxLimit, showLimitToast]
  );

  const onSelectPhotos = useCallback(
    async (photos: string[]) => {
      const idMap: Record<string, string> = {};

      addMultiplePhotos(
        photos.map((item) => {
          const uuid = Crypto.randomUUID();
          idMap[item] = uuid;
          return {
            local: item,
            status: 'loading',
            cloudinary: '',
            uuid,
          };
        })
      );

      const requests = photos.map((item) =>
        uploadImageToS3({
          filePath: item,
          type: 'USER_PIC',
        })
      );

      const results = await Promise.all(requests);
      const data = results.map(
        (item) =>
          ({
            local: item?.url,
            status: 'success',
            cloudinary: item?.url,
            uuid: idMap[item?.filePath ?? ''],
          } as TransformedData)
      );

      addMultiplePhotos(data);
    },
    [addMultiplePhotos]
  );

  const expireCacheAndGoToRoot = useCallback(async () => {
    await AsyncStorage.removeItem(StorageKeys.CachedReferenceImagePath);
    navigation.dispatch(StackActions.pop(POP_PAGES - 2));
    AiPhotoPickerModule.expirePhotoPickerCache();
  }, [navigation]);

  const handleNudgeDismiss = useCallback(async () => {
    await AsyncStorage.setItem(
      StorageKeys.UserViewedAiPhotoPickerSelectPhotoScreen,
      'true'
    );
    setNudgeUserToChangePhoto(false);
  }, []);

  const handleChangeReferencePress = useCallback(() => {
    changeReferencePhotoModalRef.current?.present();
  }, []);

  const handleSecondaryCtaPress = useCallback(() => {
    exitAiPicker();
    setTimeout(() => {
      openMediaPicker({ isUpdate: false });
    }, 500);
  }, [exitAiPicker, openMediaPicker]);

  const handleTertiaryCtaPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const hasProcessedPhotos = useMemo(() => {
    return processedPhotos && Object.keys(processedPhotos).length > 0;
  }, [processedPhotos]);
  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <Header
        isOnboarding={isOnboarding}
        referenceImage={referenceImage}
        viewType={viewType}
        onBackPress={handleBackPress}
        onChangeReferencePress={handleChangeReferencePress}
      />

      {viewType === 'first' ? (
        <LoadingView
          progressValue={progressValue}
          referenceImage={referenceImage}
        />
      ) : (
        hasProcessedPhotos && (
          <GridComponent
            addPhotos={addPhotos}
            maxLimit={maxLimit}
            processedPhotos={processedPhotos}
            removePhotos={removePhotos}
            selectedPhotos={selectedPhotos}
            showLoadingFooter={showLoadingFooter}
            onSelectPhotos={onSelectPhotos}
          />
        )
      )}

      {/* Modals */}
      <BottomModal ref={backToPreviousModalRef}>
        <BackToPreviousModal2
          primaryCtaLabel="Reselect sample photo"
          secondaryCtaLabel="Pick photos manually"
          tertiaryCtaLabel="Exit AI picker"
          title="Are you sure you want to leave this page?"
          primaryCtaIcon={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: borderRadii.sm,
                backgroundColor: colors.monoVariants.chillGrey_1,
                marginRight: dimensions[2],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={{
                  uri: referenceImage?.startsWith('file://')
                    ? referenceImage
                    : 'file://' + referenceImage,
                }}
                style={{
                  width: dimensions[5],
                  height: dimensions[5],
                  borderRadius: borderRadii.md,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  bottom: 2,
                  padding: dimensions[0.5],
                  backgroundColor: colors.background.white,
                  borderRadius: borderRadii.md,
                }}
              >
                <RefreshIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[2]}
                />
              </View>
            </View>
          }
          secondaryCtaIcon={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: borderRadii.sm,
                backgroundColor: colors.monoVariants.chillGrey_1,
                marginRight: dimensions[2],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={require('@images/common/gallery.webp')}
                style={{ width: dimensions[5], height: dimensions[5] }}
              />
            </View>
          }
          onClose={() => backToPreviousModalRef.current?.dismiss()}
          onPrimaryCtaPress={expireCacheAndGoToRoot}
          onSecondaryCtaPress={handleSecondaryCtaPress}
          onTertiaryCtaPress={exitAiPicker}
        />
      </BottomModal>

      <BottomModal ref={changeReferencePhotoModalRef}>
        <BackToPreviousModal2
          primaryCtaLabel="Reselect sample photo"
          tertiaryCtaLabel="No, go back"
          tertiaryCtaLabelColor={colors.primary.yaleBlue}
          title="Are you sure you want to reselect sample photo?"
          primaryCtaIcon={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: borderRadii.sm,
                backgroundColor: colors.monoVariants.chillGrey_1,
                marginRight: dimensions[2],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={{
                  uri: referenceImage?.startsWith('file://')
                    ? referenceImage
                    : 'file://' + referenceImage,
                }}
                style={{
                  width: dimensions[5],
                  height: dimensions[5],
                  borderRadius: borderRadii.md,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  bottom: 2,
                  padding: dimensions[0.5],
                  backgroundColor: colors.background.white,
                  borderRadius: borderRadii.md,
                }}
              >
                <RefreshIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[2]}
                />
              </View>
            </View>
          }
          tertiaryCtaIcon={
            <View style={{ marginRight: dimensions[2] }}>
              <BackWithShaftIcon size={dimensions[3]} />
            </View>
          }
          onClose={() => changeReferencePhotoModalRef.current?.dismiss()}
          onPrimaryCtaPress={expireCacheAndGoToRoot}
          onTertiaryCtaPress={handleTertiaryCtaPress}
        />
      </BottomModal>

      {/* Nudge overlay */}
      {nudgeUserToChangePhoto && !isOnboarding ? (
        <NudgeOverlay onDismiss={handleNudgeDismiss} />
      ) : null}
    </View>
  );
};

export default React.memo(ScanPhotos);

// Grid Component
const GridComponent = React.memo(
  ({
    processedPhotos,
    showLoadingFooter,
    selectedPhotos,
    addPhotos,
    removePhotos,
    onSelectPhotos,
    maxLimit,
  }: {
    processedPhotos: ProcessedPhotosType | null;
    showLoadingFooter: boolean;
    selectedPhotos: string[];
    addPhotos?: (path: string) => void;
    removePhotos?: (path: string) => void;
    onSelectPhotos?: (photos: string[]) => void;
    maxLimit: number;
  }) => {
    const [selectedYear, setSelectedYear] = useState<string | null>(
      processedPhotos ? Object.keys(processedPhotos)[0] || null : null
    );
    const photoOverlayRef = useRef<BottomModalRef>(null);
    const [selectedPhotoForOverlay, setSelectedPhotoForOverlay] =
      useState<PhotoData | null>(null);
    const navigation = useNavigation();
    const years = Object.keys(processedPhotos || {});
    const [selectedQuarter, setSelectedQuarter] = useState<string | null>(
      processedPhotos && selectedYear
        ? Object.keys(processedPhotos[selectedYear] || {})[0] || null
        : null
    );
    const scrollViewRef = useRef<FlatList<FlatListItemType>>(null);

    useEffect(() => {
      if (!selectedYear || !processedPhotos || !processedPhotos[selectedYear]) {
        return;
      }
      const quartersOfThisYear = processedPhotos[selectedYear];
      if (quartersOfThisYear) {
        const allQuarters = Object.keys(quartersOfThisYear);
        if (
          allQuarters.length > 0 &&
          !allQuarters.includes(selectedQuarter || '')
        ) {
          setSelectedQuarter(allQuarters[0]);
        }
      }
    }, [selectedYear, processedPhotos, selectedQuarter]);

    const groupedPhotos = useMemo(() => {
      if (!processedPhotos) return [];

      const groups: {
        year: string;
        quarters: { quarter: string; photos: PhotoData[] }[];
      }[] = [];

      Object.entries(processedPhotos).forEach(([year, quarters]) => {
        if (quarters && typeof quarters === 'object') {
          const quarterGroups: { quarter: string; photos: PhotoData[] }[] = [];
          Object.entries(quarters).forEach(([quarter, photos]) => {
            if (Array.isArray(photos) && photos.length > 0) {
              quarterGroups.push({ quarter, photos });
            }
          });
          if (quarterGroups.length > 0) {
            groups.push({ year, quarters: quarterGroups });
          }
        }
      });

      return groups;
    }, [processedPhotos]);

    const flatListData = useMemo(() => {
      const data: FlatListItemType[] = [];

      groupedPhotos.forEach((yearGroup) => {
        data.push({ type: 'year', year: yearGroup.year, data: null });

        yearGroup.quarters.forEach((quarterGroup) => {
          data.push({
            type: 'quarter',
            year: yearGroup.year,
            quarter: quarterGroup.quarter,
            data: null,
          });

          const photos = quarterGroup.photos;
          for (let i = 0; i < photos.length; i += 3) {
            const photoRow = photos.slice(i, i + 3);
            data.push({
              type: 'photoRow',
              year: yearGroup.year,
              quarter: quarterGroup.quarter,
              photos: photoRow,
              data: null,
            });
          }
        });
      });

      if (showLoadingFooter) {
        data.push({ type: 'loading', data: null });
      }

      return data;
    }, [groupedPhotos, showLoadingFooter]);

    const findYearIndex = useCallback(
      (year: string) => {
        return flatListData.findIndex(
          (item) => item.type === 'year' && item.year === year
        );
      },
      [flatListData]
    );

    const findQuarterIndex = useCallback(
      (year: string, quarter: string) => {
        return flatListData.findIndex(
          (item) =>
            item.type === 'quarter' &&
            item.year === year &&
            item.quarter === quarter
        );
      },
      [flatListData]
    );

    const scrollToYear = useCallback(
      (year: string) => {
        const yearIndex = findYearIndex(year);

        if (
          yearIndex !== -1 &&
          yearIndex < flatListData.length &&
          scrollViewRef.current
        ) {
          try {
            scrollViewRef.current.scrollToIndex({
              index: yearIndex,
              animated: true,
              viewPosition: 0,
            });
          } catch (error) {
            console.warn('Failed to scroll to year index:', error);
          }
        } else {
          console.warn(
            'Invalid year index or scrollView not ready:',
            yearIndex,
            'total items:',
            flatListData.length
          );
        }
      },
      [findYearIndex, flatListData.length]
    );

    const scrollToQuarter = useCallback(
      (year: string, quarter: string) => {
        const quarterIndex = findQuarterIndex(year, quarter);
        if (
          quarterIndex !== -1 &&
          quarterIndex < flatListData.length &&
          scrollViewRef.current
        ) {
          try {
            scrollViewRef.current.scrollToIndex({
              index: quarterIndex,
              animated: true,
              viewPosition: 0,
            });
          } catch (error) {
            console.warn('Failed to scroll to quarter index:', error);
          }
        } else {
          console.warn(
            'Invalid quarter index or scrollView not ready:',
            quarterIndex,
            'total items:',
            flatListData.length
          );
        }
      },
      [findQuarterIndex, flatListData.length]
    );

    const handleLongPress = useCallback((photo: PhotoData) => {
      setSelectedPhotoForOverlay(photo);
      photoOverlayRef.current?.present();
    }, []);

    const handlePhotoPress = useCallback(
      (photo: PhotoData) => {
        if (!photo) return;
        if (selectedPhotos.includes(photo.matchedImagePath)) {
          removePhotos?.(photo.matchedImagePath);
        } else {
          addPhotos?.(photo.matchedImagePath);
        }
      },
      [selectedPhotos, addPhotos, removePhotos]
    );

    // Render item for FlatList
    const renderItem = useCallback(
      ({ item }: { item: FlatListItemType }) => {
        switch (item.type) {
          case 'year':
            return <YearHeader year={item.year} />;

          case 'quarter':
            return <QuarterHeader quarter={item.quarter} />;

          case 'photoRow':
            return (
              <PhotoRow
                photos={item.photos}
                selectedPhotos={selectedPhotos}
                onPhotoLongPress={handleLongPress}
                onPhotoPress={handlePhotoPress}
              />
            );

          case 'loading':
            return <LoadingRow />;

          default:
            return null;
        }
      },
      [selectedPhotos, handlePhotoPress, handleLongPress]
    );

    const renderFilters = useCallback(
      (photos: ProcessedPhotosType | null) => {
        if (!photos) {
          return null;
        }
        const quarters =
          selectedYear && photos[selectedYear]
            ? Object.keys(photos[selectedYear])
            : [];

        return (
          <View
            style={{
              width: '100%',
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: colors.background.white,
            }}
          >
            {years.length > 1 ? (
              <SelectDropdown
                data={years}
                defaultValue={selectedYear || 'Select Year'}
                dropdownStyle={{
                  backgroundColor: colors.background.white,
                  borderRadius: borderRadii.md,
                  shadowColor: colors.common.black,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.15,
                  shadowRadius: 4,
                  elevation: 4,
                  marginTop: dimensions[13] * -1,
                }}
                renderButton={(selectedItem, isOpened) => (
                  <View
                    style={{
                      padding: dimensions[4],
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: colors.background.arcticBlue,
                      position: 'relative',
                    }}
                  >
                    <Image
                      resizeMode="contain"
                      source={require('@assets/images/user-profile/Calendar.webp')}
                      style={{
                        width: dimensions[4],
                        height: dimensions[4],
                        marginRight: dimensions[2],
                      }}
                    />
                    <StyledText
                      style={{ color: colors.primary.yaleBlue }}
                      variant="b2-m"
                    >
                      {selectedItem}
                    </StyledText>
                    {years.length > 1 && (
                      <View
                        style={{
                          transform: [
                            { rotate: isOpened ? '-90deg' : '90deg' },
                          ],
                          marginLeft: dimensions[2],
                        }}
                      >
                        <ArrowIcon color={colors.primary.yaleBlue} size={12} />
                      </View>
                    )}
                  </View>
                )}
                renderItem={(item, index, isSelected) => (
                  <>
                    <View
                      style={{
                        paddingHorizontal: dimensions[3],
                        paddingVertical: dimensions[2],
                        backgroundColor: isSelected
                          ? colors.background.tidalGreen
                          : colors.background.white,
                      }}
                    >
                      <StyledText
                        variant="b2-m"
                        style={{
                          color: isSelected
                            ? colors.primary.yaleBlue
                            : colors.typography.onyx,
                          fontWeight: isSelected ? '500' : '400',
                        }}
                      >
                        {item}
                      </StyledText>
                    </View>
                    <View
                      style={{
                        width: '100%',
                        height: 1,
                        backgroundColor: colors.divider.dividerBlueDiv,
                      }}
                    />
                  </>
                )}
                onSelect={(selectedItem) => {
                  setSelectedYear(selectedItem);
                  setTimeout(() => {
                    scrollToYear(selectedItem);
                  }, 1000);
                }}
              />
            ) : (
              <View
                style={{
                  padding: dimensions[4],
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: colors.background.arcticBlue,
                  position: 'relative',
                }}
              >
                <Image
                  resizeMode="contain"
                  source={require('@assets/images/user-profile/Calendar.webp')}
                  style={{
                    width: dimensions[4],
                    height: dimensions[4],
                    marginRight: dimensions[2],
                  }}
                />
                <StyledText
                  style={{ color: colors.primary.yaleBlue }}
                  variant="b2-m"
                >
                  {selectedYear}
                </StyledText>
              </View>
            )}
            {quarters.length > 0 && (
              <ScrollView
                horizontal
                contentContainerStyle={{ paddingLeft: dimensions[4] }}
                showsHorizontalScrollIndicator={false}
              >
                {quarters.map((quarter, index) => (
                  <TouchableOpacity
                    key={quarter + index}
                    style={{
                      paddingHorizontal: dimensions[4],
                      paddingVertical: dimensions[1],
                      marginRight: dimensions[4],
                      backgroundColor:
                        selectedQuarter === quarter
                          ? colors.background.tidalGreen
                          : colors.background.white,
                      borderWidth: 1,
                      borderColor:
                        selectedQuarter === quarter
                          ? colors.greenShades.greenDull1
                          : colors.divider.dividerBlueDiv,
                      borderRadius: borderRadii.lg,
                    }}
                    onPress={() => {
                      setSelectedQuarter(quarter);
                      setTimeout(() => {
                        scrollToQuarter(selectedYear || '', quarter);
                      }, 1000);
                    }}
                  >
                    <StyledText
                      variant="b2-m"
                      style={{
                        color:
                          selectedQuarter === quarter
                            ? colors.common.black
                            : colors.typography.onyx,
                      }}
                    >
                      {quarter}
                    </StyledText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        );
      },
      [selectedYear, selectedQuarter, years, scrollToYear, scrollToQuarter]
    );

    const navigateToMediaPicker = useCallback(async () => {
      try {
        const assets = await Promise.all(
          selectedPhotos.map(async (photo) => {
            const dimensions = await Image.getSize(photo);
            const filePath =
              Platform.OS === 'ios'
                ? photo
                : await AiPhotoPickerModule.getFilePath(photo);
            return {
              height: dimensions.height,
              width: dimensions.width,
              uri:
                Platform.OS == 'android'
                  ? filePath?.includes('file://')
                    ? filePath
                    : `file://${filePath}`
                  : filePath,
              fileName: '',
              id: Math.random().toString() + Date.now(),
            };
          })
        );
        if (!assets.length) {
          Toast.show({
            type: 'limitToast',
            position: 'bottom',
            autoHide: true,
            visibilityTime: 2000,
            props: {
              text: `select at least one photo`,
            },
          });
          return;
        }
        (navigation as any).navigate('MediaPicker', {
          // eslint-disable-line @typescript-eslint/no-explicit-any
          photos: selectedPhotos,
          isOnboarding: false,
          selectedPhotos: assets,
          onSelectPhotos: onSelectPhotos,
          maxLimit: maxLimit,
          flow: 'aiphotopicker',
        });
      } catch (error) {
        console.log('>>error', error);
      }
    }, [selectedPhotos, navigation, onSelectPhotos, maxLimit]);
    const scrollToIndexFailed = useCallback((info) => {
      console.warn('>>ScrollToIndex failed:', info);
      if (scrollViewRef.current) {
        const estimatedOffset = info.index * 200;
        scrollViewRef.current.scrollToOffset({
          offset: estimatedOffset,
          animated: true,
        });

        setTimeout(() => {
          if (scrollViewRef.current) {
            scrollViewRef.current.scrollToIndex({
              index: info.index,
              animated: true,
              viewPosition: 0,
            });
          }
        }, 300);
      }
    }, []);
    const keyExtractor = useCallback((item, index) => {
      switch (item.type) {
        case 'year':
          return `year-${item.year}`;
        case 'quarter':
          return `quarter-${item.year}-${item.quarter}`;
        case 'photoRow':
          return `photoRow-${item.year}-${item.quarter}-${index}`;
        case 'loading':
          return `loading-${index}`;
        default:
          return `item-${index}`;
      }
    }, []);
    const onViewableItemsChanged = useCallback(({ viewableItems }) => {
      if (!viewableItems?.length) {
        return;
      }
      const firstViewableItem = viewableItems[0];
      if (firstViewableItem) {
        const { year, quarter } = firstViewableItem.item;
        if (year && year !== selectedYear) {
          setSelectedYear(year);
        }
        if (quarter && quarter !== selectedQuarter) {
          setSelectedQuarter(quarter);
        }
      }

      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
      <View style={{ flex: 1 }}>
        {renderFilters(processedPhotos)}
        <StyledText
          variant="b1-m"
          style={{
            marginHorizontal: dimensions[4],
            marginTop: dimensions[4],
            marginBottom: dimensions[4],
            color: colors.typography.onyx,
          }}
        >
          Select up to {maxLimit} photos
        </StyledText>

        <FlatList
          ref={scrollViewRef}
          removeClippedSubviews
          data={flatListData}
          initialNumToRender={5}
          keyExtractor={keyExtractor}
          maxToRenderPerBatch={10}
          renderItem={renderItem}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          updateCellsBatchingPeriod={50}
          windowSize={10}
          contentContainerStyle={{
            padding: dimensions[4],
            paddingTop: 0,
            paddingBottom: dimensions[20],
          }}
          onScrollToIndexFailed={scrollToIndexFailed}
          onViewableItemsChanged={onViewableItemsChanged}
        />

        <View
          style={{
            position: 'absolute',
            bottom: dimensions[0],
            backgroundColor: colors.background.white,
            padding: dimensions[4],
            shadowColor: colors.common.black,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 4,
            overflow: 'visible',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <ScrollView
            horizontal
            contentContainerStyle={{ overflow: 'visible' }}
            showsHorizontalScrollIndicator={false}
          >
            {Array(6)
              .fill(null)
              .map((_, index) => {
                const photoPath = selectedPhotos[index];
                return (
                  <React.Fragment key={photoPath || `empty-${index}`}>
                    {photoPath ? (
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          marginRight: dimensions[2],
                          overflow: 'visible',
                        }}
                      >
                        <TouchableOpacity
                          style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            zIndex: 1,
                            backgroundColor: colors.primary.yaleBlue,
                            borderRadius: borderRadii.lg,
                            padding: dimensions[0.5],
                          }}
                          onPress={() => removePhotos?.(photoPath)}
                        >
                          <CrossIcon
                            color={colors.background.white}
                            size={dimensions[2]}
                          />
                        </TouchableOpacity>
                        {Platform.OS === 'ios' ? (
                          <Image
                            source={{ uri: photoPath }}
                            style={{
                              width: 52,
                              height: 52,
                              borderRadius: borderRadii.sm,
                            }}
                          />
                        ) : (
                          <FastImage
                            source={{ uri: photoPath }}
                            style={{
                              width: 52,
                              height: 52,
                              borderRadius: borderRadii.sm,
                            }}
                          />
                        )}
                      </View>
                    ) : (
                      <View
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: borderRadii.sm,
                          marginRight: dimensions[2],
                          backgroundColor: colors.primary.blueShadesBlue_10,
                          borderWidth: 1,
                          borderColor: colors.divider.dividerBlueDiv,
                          borderStyle: 'dashed',
                        }}
                      />
                    )}
                  </React.Fragment>
                );
              })}
          </ScrollView>

          <LinearGradient
            colors={OVERLAY}
            end={{ x: 1, y: 0 }}
            locations={[0, 0.15, 0.3, 0.5, 1]}
            start={{ x: 0, y: 0 }}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              right: 100,
              width: dimensions[10],
            }}
          />

          <View style={{ alignItems: 'flex-end', justifyContent: 'flex-end' }}>
            <BaseButton
              icon={
                <ArrowIcon
                  color={colors.background.white}
                  size={dimensions[3]}
                />
              }
              iconPosition="right"
              isDisabled={false}
              label={`${selectedPhotos.length}/${maxLimit}`}
              size="md"
              onPress={navigateToMediaPicker}
            />
          </View>
        </View>

        <BottomModal
          ref={photoOverlayRef}
          innerWrapperStyle={{ backgroundColor: 'transparent' }} // eslint-disable-line react-native/no-color-literals
          wrapperStyle={{ justifyContent: 'center' }}
        >
          {selectedPhotoForOverlay ? (
            <PhotoOverlay photo={selectedPhotoForOverlay} />
          ) : null}
        </BottomModal>
      </View>
    );
  }
);

export const PhotoOverlay = React.memo(({ photo }: { photo: PhotoData }) => (
  <FastImage
    resizeMode="cover"
    source={{ uri: photo.matchedImagePath }}
    style={{ width: '100%', height: 437, borderRadius: borderRadii.sm }}
  />
));

// Memoized components for better performance
const YearHeader = React.memo(({ year }: { year: string }) => (
  <View
    style={{
      paddingHorizontal: dimensions[2],
      backgroundColor: colors.background.arcticBlue,
      marginBottom: dimensions[2],
      borderRadius: borderRadii.sm,
    }}
  >
    <StyledText
      style={{ color: colors.primary.yaleBlue, fontWeight: '600' }}
      variant="h3"
    >
      {year}
    </StyledText>
  </View>
));

const QuarterHeader = React.memo(({ quarter }: { quarter: string }) => (
  <View
    style={{
      paddingVertical: dimensions[2],
      paddingHorizontal: dimensions[2],
      backgroundColor: colors.background.white,
      marginBottom: dimensions[2],
      borderLeftWidth: 3,
      borderLeftColor: colors.primary.yaleBlue,
    }}
  >
    <StyledText style={{ color: colors.typography.onyx }} variant="b1-m">
      {quarter}
    </StyledText>
  </View>
));

const PhotoItem = React.memo(
  ({
    photo,
    index,
    isSelected,
    selectionIndex,
    onPress,
    onLongPress,
  }: {
    photo: PhotoData;
    index: number;
    isSelected: boolean;
    selectionIndex: number;
    onPress: () => void;
    onLongPress: () => void;
  }) => (
    <Pressable
      style={{
        width: `32%`,
        aspectRatio: 0.8,
        marginRight: (index + 1) % 3 === 0 ? 0 : '2%',
        marginBottom: dimensions[4],
        borderRadius: borderRadii.sm,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.divider.dividerBlueDiv,
        backgroundColor: colors.background.white,
      }}
      onLongPress={onLongPress}
      onPress={onPress}
    >
      {isSelected ? (
        <View
          style={{
            position: 'absolute',
            top: dimensions[2],
            right: dimensions[2],
            backgroundColor: colors.background.tidalGreen,
            alignItems: 'center',
            justifyContent: 'center',
            width: 20,
            height: 20,
            borderRadius: borderRadii.lg,
            zIndex: 1,
          }}
        >
          <StyledText style={{ color: colors.primary.yaleBlue }}>
            {selectionIndex + 1}
          </StyledText>
        </View>
      ) : null}
      {Platform.OS === 'ios' ? (
        <Image
          resizeMode="cover"
          source={{ uri: photo.matchedImagePath }}
          style={{ width: '100%', height: '100%' }}
        />
      ) : (
        <FastImage
          resizeMode="cover"
          source={{ uri: photo.matchedImagePath }}
          style={{ width: '100%', height: '100%' }}
        />
      )}
    </Pressable>
  )
);

const PhotoRow = React.memo(
  ({
    photos,
    selectedPhotos,
    onPhotoPress,
    onPhotoLongPress,
  }: {
    photos: PhotoData[];
    selectedPhotos: string[];
    onPhotoPress: (photo: PhotoData) => void;
    onPhotoLongPress: (photo: PhotoData) => void;
  }) => (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        marginBottom: dimensions[4],
      }}
    >
      {photos.map((photo, index) => (
        <PhotoItem
          key={photo.matchedImagePath}
          index={index}
          isSelected={selectedPhotos.includes(photo.matchedImagePath)}
          photo={photo}
          selectionIndex={selectedPhotos.indexOf(photo.matchedImagePath)}
          onLongPress={() => onPhotoLongPress(photo)}
          onPress={() => onPhotoPress(photo)}
        />
      ))}
    </View>
  ),
  (prevProps, nextProps) => {
    // Custom comparison to prevent unnecessary re-renders
    if (prevProps.photos.length !== nextProps.photos.length) return false;
    if (prevProps.selectedPhotos.length !== nextProps.selectedPhotos.length)
      return false;

    // Check if any photos changed
    for (let i = 0; i < prevProps.photos.length; i++) {
      if (
        prevProps.photos[i].matchedImagePath !==
        nextProps.photos[i].matchedImagePath
      ) {
        return false;
      }
    }

    // Check if selection changed for any photo in this row
    const prevPhotoPaths = prevProps.photos.map((p) => p.matchedImagePath);

    for (const path of prevPhotoPaths) {
      if (
        prevProps.selectedPhotos.includes(path) !==
        nextProps.selectedPhotos.includes(path)
      ) {
        return false;
      }
    }

    return true;
  }
);

const LoadingRow = React.memo(() => (
  <View
    style={{
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-start',
      width: '100%',
    }}
  >
    {Array(3)
      .fill(null)
      .map((_, index) => (
        <View
          key={index}
          style={{
            width: `32%`,
            aspectRatio: 0.8,
            marginRight: index < 2 ? '2%' : 0,
            marginBottom: dimensions[4],
            borderRadius: borderRadii.sm,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.divider.dividerBlueDiv,
            backgroundColor: colors.background.white,
          }}
        >
          <AnimatedLottieView
            autoPlay
            loop
            style={{ width: '100%', height: '100%' }}
            source={{
              uri: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/lotties/photo-loader-vertical.json',
            }}
          />
        </View>
      ))}
  </View>
));
