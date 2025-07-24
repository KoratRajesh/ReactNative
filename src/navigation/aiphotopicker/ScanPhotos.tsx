import { uploadImageToS3 } from '@api/external/cloudinary';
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
  TopNavIconButton
} from '@components';
import Tip from '@components/oasis/Tooltip/Tip';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import usePhotoQuery from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/hooks/useSelectedGalleryPhotos/usePhotosQuery';
import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import { ProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StackActions, useNavigation, useRoute } from '@react-navigation/native';
import { StorageKeys } from '@storage';
import { getPhototWithFilters } from '@utils/utility';
import * as Crypto from 'expo-crypto';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, ScrollView, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SelectDropdown from 'react-native-select-dropdown';
import Toast from 'react-native-toast-message';
import { BackToPreviousModal2 } from '.';
import AiPhotoPickerModule, { EventResponse, ModuleWithEvents } from '../../../modules/ai-photo-picker/src/AiPhotoPickerModule';
import { POP_PAGES } from './AiPhotoPickerInstructions';

const TOTAL_IMAGES = 6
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
}

const OVERLAY = [
  'rgba(256, 256, 256, 0)',
  'rgba(256, 256, 256, 0.32)',
  'rgba(256, 256, 256, 0.84)',
  'rgba(256, 256, 256, 1)',
  'rgba(256, 256, 256, 1)',
] as const;

const ScanPhotos = () => {
  const backToPreviousModalRef = useRef<BottomModalRef>(null);
  const changeReferencePhotoModalRef = useRef<BottomModalRef>(null);
  const [nudgeUserToChangePhoto, setNudgeUserToChangePhoto] = useState<boolean>(false);
  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userMedia: data.userMedia,
    }),
  });

  const {
    addMultiplePhotos,
  } = usePhotoQuery({ initialData: userData?.userMedia ?? [] });
  const [processedPhotos, setProcessedPhotos] = useState<unknown>(null);
  const [firstEventReceived, setFirstEventReceived] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [viewType, setViewType] = useState<'first' | 'final'>(
    'first'
  );
  const progressValue = useRef(new Animated.Value(0)).current;
  const route = useRoute();
  const { referenceImage = '', maxLimit = TOTAL_IMAGES, openMediaPicker, isOnboarding = false } = route.params as RouteParams;
  useEffect(() => {
    Animated.timing(progressValue, {
      toValue: 90,
      duration: 5000,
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
        return
      }
      const userViewedAiPhotoPickerSelectPhotoScreen = await AsyncStorage.getItem(StorageKeys.UserViewedAiPhotoPickerSelectPhotoScreen)
      if (!userViewedAiPhotoPickerSelectPhotoScreen) {
        setNudgeUserToChangePhoto(true)
      }
    });
  }, [firstEventReceived, progressValue, isOnboarding]);

  const { top } = useSafeAreaInsets();
  const navigation = useNavigation();
  const getPhotosLoading = useRef<boolean>(false);
  const [showLoadingFooter, setShowLoadingFooter] = useState<boolean>(false);
  const handleBackPress = useCallback(() => {
    backToPreviousModalRef.current?.present()
  }, []);
  const exitAiPicker = useCallback(() => {
    navigation.dispatch(StackActions.pop(POP_PAGES - 1));
  }, [navigation]);
  useEffect(() => {
    const subscriptions: Array<{ remove?: () => void }> = [];

    try {
      const moduleWithEvents = AiPhotoPickerModule as ModuleWithEvents;

      if (moduleWithEvents.addListener) {
        //not needed
        // const startedSub = moduleWithEvents.addListener(
        //   'FaceComparisonStarted',
        //   (data: EventResponse) => {
        //     console.log('>>Face comparison started:', data);
        //   }
        // );

        const progressSub = moduleWithEvents.addListener(
          'FaceComparisonProgress',
          (data: EventResponse) => {
            if (Array.isArray(data?.data?.results)) {
              const photoWithFilters = getPhototWithFilters(data.data.results)
              setProcessedPhotos(photoWithFilters)
              !firstEventReceived && setFirstEventReceived(data.data.results.length > 0);
            }
          }
        );
        //not needed
        // const errorSub = moduleWithEvents.addListener(
        //   'FaceComparisonError',
        //   (data: ProgressEventData) => {
        //     console.error('Face comparison error:', data.error);
        //   }
        // );

        subscriptions.push(progressSub);
      }
    } catch (error) {
      console.log('Event listeners not available:', error);
    }

    return () => {
      // Clean up subscriptions
      subscriptions.forEach((sub) => {
        try {
          sub?.remove?.();
        } catch (e) {
          console.log('Error removing subscription:', e);
        }
      });
    };
  }, [progressValue, firstEventReceived]);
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
  const addPhotos = useCallback((path: string) => {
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
  }, [showLimitToast]);
  useEffect(() => {
    const getPhotos = async () => {
      if (!referenceImage || getPhotosLoading.current) {
        return;
      }
      setShowLoadingFooter(true);
      getPhotosLoading.current = true;
      try {
        const res = await AiPhotoPickerModule.getPhotos(referenceImage);
        if (Array.isArray(res?.data)) {
          const photoWithFilters = getPhototWithFilters(res.data)
          setProcessedPhotos(photoWithFilters)
        }
      } catch (error) {
        console.error(error);
      } finally {
        getPhotosLoading.current = false;
        !firstEventReceived && setFirstEventReceived(true);
        setShowLoadingFooter(false);
      }
    };
    getPhotos();
  }, [referenceImage]);

  const onSelectPhotos = useCallback(async (photos: string[]) => {
    const idMap = {} as Map<string, string>;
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
    const requests = photos.map((item) => {
      return uploadImageToS3({
        filePath: item,
        type: 'USER_PIC',
      });
    });

    const results = await Promise.all(requests);
    const data = results.map((item) => {
      return {
        local: item?.url,
        status: 'success',
        cloudinary: item?.url,
        uuid: idMap[item?.filePath ?? ''],
      } as TransformedData;
    });

    addMultiplePhotos(data);
  }, [addMultiplePhotos]);
  const expireCacheAndGoToRoot = useCallback(async () => {
    await AsyncStorage.removeItem(StorageKeys.CachedReferenceImagePath);
    navigation.dispatch(StackActions.pop(POP_PAGES - 2));
    AiPhotoPickerModule.expirePhotoPickerCache()
  }, [navigation])

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
        paddingTop: top,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginLeft: dimensions[2],
          }}
        >
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            onPress={handleBackPress}
          />
          <OutlinedText variant="h1">
            {viewType === 'first' ? 'Finding your photos' : 'Select photo'}
          </OutlinedText>
        </View>
        {isOnboarding ? <View
          style={{
            width: dimensions[17],
            height: dimensions[17],
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ProgressRing
            completePercent={100}
            style={{
              width: dimensions[8],
              height: dimensions[8],
              position: 'absolute',
              transform: [{ rotate: '260deg' }],
            }}
          />
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
              color: colors.primary.yaleBlue,
            }}
          >
            3/3
          </StyledText>
        </View> : <View
          style={{
            width: dimensions[17],
            height: dimensions[17],
            alignItems: 'center',
            justifyContent: 'center',
          }}
        ><TouchableOpacity style={{ width: dimensions[10], height: dimensions[10], borderRadius: borderRadii.lg, backgroundColor: colors.background.white, alignItems: "center", justifyContent: "center", marginRight: dimensions[4] }}
          onPress={() => {
            changeReferencePhotoModalRef.current?.present()
          }}
        >
            <Image source={{ uri: referenceImage }} style={{ width: "90%", height: "90%", borderRadius: borderRadii.md }} />
            <View style={{ position: "absolute", bottom: 0, padding: dimensions[0.5], backgroundColor: colors.background.white, borderRadius: borderRadii.md }}>
              <RefreshIcon color={colors.primary.yaleBlue} size={dimensions[2]} />
            </View>
          </TouchableOpacity></View>}
      </View>
      {viewType === 'first' ? (
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <StyledText style={{ textAlign: 'center' }} variant="b-ultra">
            Hold on while we search through your recent photos
          </StyledText>
          <View style={{ height: dimensions[10] }} />
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
            }}
          >
            <Image
              source={{
                uri: referenceImage.startsWith('file://')
                  ? referenceImage
                  : 'file://' + referenceImage,
              }}
              style={{
                width: 157.5,
                height: 157.5,
                borderRadius: borderRadii.sm,
                borderWidth: 1,
                borderColor: colors.divider.dividerBlueDiv,
              }}
            />
            <Image
              resizeMode="cover"
              source={require('@assets/images/aiphotopicker/relation.webp')}
              style={{ height: 140, width: 19 }}
            />
            <View
              style={{
                width: 157.5,
                height: 157.5,
                borderRadius: borderRadii.sm,
                borderWidth: 1,
                borderColor: colors.divider.dividerBlueDiv,
                overflow: 'hidden',
              }}
            >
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
          <View
            style={{
              marginHorizontal: dimensions[4],
              height: 6,
              width: '85%',
              borderRadius: borderRadii.md,
              backgroundColor: colors.divider.dividerBlueDiv,
              marginTop: dimensions[10],
            }}
          >
            <Animated.View
              style={{
                height: '100%',
                borderRadius: borderRadii.md,
                backgroundColor: colors.primary.yaleBlue,
                width: progressValue.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              }}
            />
          </View>
          <View
            style={{
              left: dimensions[4],
              right: dimensions[4],
              alignItems: 'center',
              backgroundColor: colors.background.white,
              borderRadius: borderRadii.sm,
              flexDirection: 'row',
              position: 'absolute',
              padding: dimensions[4],
              bottom: dimensions[10],
            }}
          >
            <Image
              source={require('@assets/images/aiphotopicker/Lock.png')}
              style={{ width: dimensions[4], height: dimensions[4] }}
            />
            <View style={{ width: dimensions[2] }} />
            <StyledText
              style={{ color: colors.typography.onyx, flex: 1, flexShrink: 1 }}
              variant="b2-m"
            >
              We only store photos you choose to post. We never collect photos
              from your device.
            </StyledText>
          </View>
        </View>
      ) : (
        !!Object.keys(processedPhotos || {})?.length && <GridComponent addPhotos={addPhotos} maxLimit={maxLimit} processedPhotos={processedPhotos} removePhotos={removePhotos} selectedPhotos={selectedPhotos} showLoadingFooter={showLoadingFooter} onSelectPhotos={onSelectPhotos} />
      )}
      <BottomModal ref={backToPreviousModalRef}>
        <BackToPreviousModal2
          primaryCtaLabel='Reselect sample photo'
          secondaryCtaLabel='Pick photos manually'
          tertiaryCtaLabel='Exit AI picker'
          title='Are you sure you want to leave this page?'
          primaryCtaIcon={
            <View style={{ width: 36, height: 36, borderRadius: borderRadii.sm, backgroundColor: colors.monoVariants.chillGrey_1, marginRight: dimensions[2], alignItems: "center", justifyContent: "center" }}>
              <Image source={{ uri: referenceImage }} style={{ width: dimensions[5], height: dimensions[5], borderRadius: borderRadii.md }} />
              <View style={{ position: "absolute", bottom: 2, padding: dimensions[0.5], backgroundColor: colors.background.white, borderRadius: borderRadii.md }}>
                <RefreshIcon color={colors.primary.yaleBlue} size={dimensions[2]} />
              </View>
            </View>
          }
          secondaryCtaIcon={
            <View style={{ width: 36, height: 36, borderRadius: borderRadii.sm, backgroundColor: colors.monoVariants.chillGrey_1, marginRight: dimensions[2], alignItems: "center", justifyContent: "center" }}>
              <Image source={require("@images/common/gallery.webp")} style={{ width: dimensions[5], height: dimensions[5] }} />
            </View>
          }
          onClose={() => { backToPreviousModalRef.current?.dismiss() }}
          onPrimaryCtaPress={expireCacheAndGoToRoot}
          onSecondaryCtaPress={() => { exitAiPicker(); setTimeout(() => { openMediaPicker({ isUpdate: false }) }, 500) }}
          onTertiaryCtaPress={exitAiPicker}
        />
      </BottomModal>
      <BottomModal ref={changeReferencePhotoModalRef}>
        <BackToPreviousModal2
          primaryCtaLabel='Reselect sample photo'
          tertiaryCtaIcon={<View style={{ marginRight: dimensions[2] }}><BackWithShaftIcon size={dimensions[3]} /></View>}
          tertiaryCtaLabel='No, go back'
          tertiaryCtaLabelColor={colors.primary.yaleBlue}
          title='Are you sure you want to reselect sample photo?'
          primaryCtaIcon={
            <View style={{ width: 36, height: 36, borderRadius: borderRadii.sm, backgroundColor: colors.monoVariants.chillGrey_1, marginRight: dimensions[2], alignItems: "center", justifyContent: "center" }}>
              <Image source={{ uri: referenceImage }} style={{ width: dimensions[5], height: dimensions[5], borderRadius: borderRadii.md }} />
              <View style={{ position: "absolute", bottom: 2, padding: dimensions[0.5], backgroundColor: colors.background.white, borderRadius: borderRadii.md }}>
                <RefreshIcon color={colors.primary.yaleBlue} size={dimensions[2]} />
              </View>
            </View>
          }
          onClose={() => { changeReferencePhotoModalRef.current?.dismiss() }}
          onPrimaryCtaPress={expireCacheAndGoToRoot}
          onTertiaryCtaPress={() => {
            navigation.goBack()
          }}
        />
      </BottomModal>
      {!!nudgeUserToChangePhoto && !isOnboarding && <TouchableOpacity style={{ position: "absolute", left: 0, right: 0, top: 100, backgroundColor: colors.background.lightBlack, top: 0, bottom: 0 }} onPress={() => {
        AsyncStorage.setItem(StorageKeys.UserViewedAiPhotoPickerSelectPhotoScreen, 'true')
        setNudgeUserToChangePhoto(false)
      }}>
        <View style={{ padding: dimensions[4], backgroundColor: colors.greenShades.gShadesGreen_10, position: "absolute", left: dimensions[4], right: dimensions[4], top: dimensions[30], borderRadius: borderRadii.md }}>
          <View style={{ position: "absolute", top: dimensions[3] * -1, right: dimensions[3] }}>

            <Tip color={colors.greenShades.gShadesGreen_10} />
          </View>
          <StyledText>
            You can change the reference image from this button
          </StyledText>
        </View>
      </TouchableOpacity>}
    </View>
  );
};

export default React.memo(ScanPhotos);
//TODO amir you need to check what is happening with the filters
const GridComponent = React.memo(({ processedPhotos, showLoadingFooter, selectedPhotos, addPhotos, removePhotos, onSelectPhotos, maxLimit }: { processedPhotos: unknown, showLoadingFooter: boolean, selectedPhotos: string[], addPhotos?: (path: string) => void, removePhotos?: (path: string) => void, onSelectPhotos?: () => void, maxLimit: number }) => {
  const [selectedYear, setSelectedYear] = useState<string | null>(Object?.keys(processedPhotos || {})?.[0] || null);
  const photoOverlayRef = useRef(null);
  const [selectedPhotoForOverlay, setSelectedPhotoForOverlay] = useState<PhotoData | null>(null);
  const navigation = useNavigation();
  const years = Object.keys(processedPhotos || {});
  const [selectedQuarter, setSelectedQuarter] = useState<string | null>(processedPhotos ? Object?.keys(processedPhotos[selectedYear || ""] || {})?.[0] || null : null);
  const scrollViewRef = useRef<ScrollView>(null);
  const yearRefs = useRef<{ [key: string]: View | null }>({});
  const quarterRefs = useRef<{ [key: string]: View | null }>({});
  const currentScrollY = useRef<number>(0);

  useEffect(() => {
    if (!selectedYear || !processedPhotos || !processedPhotos[selectedYear]) {
      return;
    }
    const quartersOfThisYear = processedPhotos[selectedYear || ""]
    if (quartersOfThisYear) {
      const allQuarters = Object.keys(quartersOfThisYear)
      if (allQuarters.length > 0 && !allQuarters.includes(selectedQuarter || "")) {
        setSelectedQuarter(allQuarters[0])
      }
    }
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedYear])



  // Group photos by year and quarter for rendering
  const groupedPhotos = useMemo(() => {
    if (!processedPhotos) return [];

    const groups: { year: string; quarters: { quarter: string; photos: PhotoData[] }[] }[] = [];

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

  // Function to scroll to a specific year section
  const scrollToYear = useCallback((year: string) => {

    const yearRef = yearRefs.current[year];
    if (yearRef && scrollViewRef.current) {
      yearRef.measureInWindow((x: number, y: number) => {

        const targetY = Math.max(0, currentScrollY.current + y - 100);

        scrollViewRef.current?.scrollTo({
          y: targetY,
          animated: true
        });
      });
    } else {
      console.log('Year ref not found or ScrollView ref not available');
    }
  }, []);

  const scrollToQuarter = useCallback((year: string, quarter: string) => {

    const quarterRef = quarterRefs.current[`${year}-${quarter}`];
    if (quarterRef && scrollViewRef.current) {
      quarterRef.measureInWindow((x: number, y: number) => {

        const targetY = Math.max(0, currentScrollY.current + y - 80);

        scrollViewRef.current?.scrollTo({
          y: targetY,
          animated: true
        });
      });
    } else {
      console.log('Quarter ref not found or ScrollView ref not available');
    }
  }, []);

  const renderFilters = useCallback((photos: unknown) => {
    if (!photos) {
      return null;
    }
    const quarters = selectedYear && photos[selectedYear] ? Object.keys(photos[selectedYear]) : [];
    return (
      <View style={{ width: "100%", flexDirection: "row", alignItems: "center", backgroundColor: colors.background.white }}>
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
              marginTop: dimensions[13] * -1

            }}
            renderButton={(selectedItem, isOpened) => {
              return (
                <View style={{ padding: dimensions[4], flexDirection: "row", alignItems: "center", backgroundColor: colors.background.arcticBlue, position: 'relative' }}>
                  <Image resizeMode='contain' source={require("@assets/images/user-profile/Calendar.webp")} style={{ width: dimensions[4], height: dimensions[4], marginRight: dimensions[2] }} />
                  <StyledText style={{ color: colors.primary.yaleBlue }} variant='b2-m'>
                    {selectedItem}
                  </StyledText>
                  {years.length > 1 && (
                    <View style={{ transform: [{ rotate: isOpened ? "-90deg" : '90deg' }], marginLeft: dimensions[2] }}>
                      <ArrowIcon color={colors.primary.yaleBlue} size={12} />
                    </View>
                  )}
                </View>

              );
            }}
            renderItem={(item, index, isSelected) => {
              return (
                <>
                  <View style={{
                    paddingHorizontal: dimensions[3],
                    paddingVertical: dimensions[2],
                    backgroundColor: isSelected ? colors.background.tidalGreen : colors.background.white,
                  }}>
                    <StyledText
                      variant='b2-m'
                      style={{
                        color: isSelected ? colors.primary.yaleBlue : colors.typography.onyx,
                        fontWeight: isSelected ? '500' : '400',
                      }}
                    >
                      {item}
                    </StyledText>
                  </View>
                  <View style={{ width: '100%', height: 1, backgroundColor: colors.divider.dividerBlueDiv }} />
                </>
              );
            }}
            onSelect={(selectedItem) => {
              setSelectedYear(selectedItem);
              setTimeout(() => {
                scrollToYear(selectedItem);
              }, 1000)
            }}
          />
        ) : (
          <View style={{ padding: dimensions[4], flexDirection: "row", alignItems: "center", backgroundColor: colors.background.arcticBlue, position: 'relative' }}>
            <Image resizeMode='contain' source={require("@assets/images/user-profile/Calendar.webp")} style={{ width: dimensions[4], height: dimensions[4], marginRight: dimensions[2] }} />
            <StyledText style={{ color: colors.primary.yaleBlue }} variant='b2-m'>
              {selectedYear}
            </StyledText>
          </View>
        )}
        {quarters.length > 0 && (
          <ScrollView horizontal contentContainerStyle={{ paddingLeft: dimensions[4] }} showsHorizontalScrollIndicator={false}>
            {quarters.map((quarter, index) => {
              return (
                <TouchableOpacity
                  key={quarter + index}
                  style={{ paddingHorizontal: dimensions[4], paddingVertical: dimensions[1], marginRight: dimensions[4], backgroundColor: selectedQuarter === quarter ? colors.background.tidalGreen : colors.background.white, borderWidth: 1, borderColor: selectedQuarter === quarter ? colors.greenShades.greenDull1 : colors.divider.dividerBlueDiv, borderRadius: borderRadii.lg }}
                  onPress={() => {
                    setSelectedQuarter(quarter);
                    setTimeout(() => {
                      scrollToQuarter(selectedYear || '', quarter);
                    }, 1000)
                  }}
                >
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: selectedQuarter === quarter ? colors.common.black : colors.typography.onyx,
                    }}
                  >
                    {quarter}
                  </StyledText>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>
    );
  }, [selectedYear, selectedQuarter, years, scrollToYear, scrollToQuarter]);





  const navigateToMediaPicker = useCallback(async () => {
    try {
      const assets = await Promise.all(
        selectedPhotos.map(async photo => {
          const dimensions = await Image.getSize(photo);
          const filePath = await AiPhotoPickerModule.getFilePath(photo);
          console.log('>>filePath', filePath);
          return {
            height: dimensions.height,
            width: dimensions.width,
            uri: filePath?.includes('file://') ? filePath : `file://${filePath}`,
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
        return
      }
      //eslint-disable-next-line react-hooks/exhaustive-deps
      navigation.navigate('MediaPicker', {
        photos: selectedPhotos,
        isOnboarding: false,
        selectedPhotos: assets,
        onSelectPhotos: onSelectPhotos,
        maxLimit: maxLimit,
        flow: 'aiphotopicker'
      });
    } catch (error) {
      console.log('>>error', error);
    }
  }, [selectedPhotos, navigation, onSelectPhotos, maxLimit]);

  const handleLongPress = useCallback((photo: PhotoData) => {
    setSelectedPhotoForOverlay(photo)
    photoOverlayRef.current?.present();
  }, [])
  return (
    <View style={{ flex: 1 }}>
      {renderFilters(processedPhotos)}
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={{ padding: dimensions[4], paddingBottom: dimensions[20] }}
        scrollEventThrottle={16}
        onScroll={(event) => {
          currentScrollY.current = event.nativeEvent.contentOffset.y;
        }}
      >
        {groupedPhotos.map((yearGroup) => (
          <View key={yearGroup.year}>
            {/* Year Header */}
            <View
              ref={(ref) => {
                if (ref) yearRefs.current[yearGroup.year] = ref;
              }}
              style={{
                paddingVertical: dimensions[3],
                paddingHorizontal: dimensions[2],
                backgroundColor: colors.background.arcticBlue,
                marginBottom: dimensions[2],
                borderRadius: borderRadii.sm
              }}

            >
              <StyledText style={{ color: colors.primary.yaleBlue, fontWeight: '600' }} variant="h3">
                {yearGroup.year}
              </StyledText>
            </View>

            {yearGroup.quarters.map((quarterGroup) => (
              <View key={`${yearGroup.year}-${quarterGroup.quarter}`}>
                {/* Quarter Header */}
                <View
                  ref={(ref) => {
                    if (ref) quarterRefs.current[`${yearGroup.year}-${quarterGroup.quarter}`] = ref;
                  }}
                  style={{
                    paddingVertical: dimensions[2],
                    paddingHorizontal: dimensions[2],
                    backgroundColor: colors.background.white,
                    marginBottom: dimensions[2],
                    borderLeftWidth: 3,
                    borderLeftColor: colors.primary.yaleBlue
                  }}

                >
                  <StyledText style={{ color: colors.typography.onyx }} variant="b1-m">
                    {quarterGroup.quarter}
                  </StyledText>
                </View>

                {/* Photos Grid */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start', marginBottom: dimensions[4] }}>
                  {quarterGroup.photos.map((photo: PhotoData, idx) => (
                    <TouchableOpacity
                      key={photo.matchedImagePath || idx}
                      style={{
                        width: `32%`,
                        aspectRatio: 0.8,
                        marginRight: (idx + 1) % 3 === 0 ? 0 : '2%',
                        marginBottom: dimensions[4],
                        borderRadius: borderRadii.sm,
                        overflow: 'hidden',
                        borderWidth: 1,
                        borderColor: colors.divider.dividerBlueDiv,
                        backgroundColor: colors.background.white,
                      }}
                      onLongPress={handleLongPress.bind(null, photo)}
                      onPress={() => {
                        if (!photo) return;
                        if (selectedPhotos.includes(photo.matchedImagePath)) {
                          removePhotos && removePhotos(photo.matchedImagePath);
                        } else {
                          addPhotos && addPhotos(photo.matchedImagePath);
                        }
                      }}
                    >
                      {!!selectedPhotos.includes(photo.matchedImagePath) && <View style={{ position: 'absolute', top: dimensions[2], right: dimensions[2], backgroundColor: colors.background.tidalGreen, alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: borderRadii.lg, zIndex: 1 }}>
                        <StyledText style={{ color: colors.primary.yaleBlue }}>
                          {selectedPhotos.indexOf(photo.matchedImagePath) + 1}
                        </StyledText>
                      </View>}
                      <FastImage
                        resizeMode="cover"
                        source={{ uri: photo.matchedImagePath }}
                        style={{ width: '100%', height: '100%' }}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
          </View>
        ))}

        {/* TOOD may be we need to add more conditions here */}
        {!!showLoadingFooter && <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start', width: '100%' }}>
          <View
            style={{
              width: `32%`,
              aspectRatio: 0.8,
              marginRight: '2%',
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
          <View
            style={{
              width: `32%`,
              aspectRatio: 0.8,
              marginRight: '2%',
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
          <View
            style={{
              width: `32%`,
              aspectRatio: 0.8,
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
        </View>}
      </ScrollView >
      <View style={{ position: 'absolute', bottom: dimensions[0], backgroundColor: colors.background.white, padding: dimensions[4], shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 4, overflow: "visible", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <ScrollView horizontal contentContainerStyle={{ overflow: "visible" }} showsHorizontalScrollIndicator={false}>

          {Array(6).fill(null).map((_, index) => {
            const photoPath = selectedPhotos[index];
            return (
              <React.Fragment key={photoPath || `empty-${index}`}>
                {photoPath ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginRight: dimensions[2],
                      overflow: "visible"
                    }}
                  >
                    <TouchableOpacity style={{ position: "absolute", top: 0, right: 0, zIndex: 1, backgroundColor: colors.primary.yaleBlue, borderRadius: borderRadii.lg, padding: dimensions[0.5], }} onPress={() => removePhotos && removePhotos(photoPath)}>
                      <CrossIcon color={colors.background.white} size={dimensions[2]} />
                    </TouchableOpacity>
                    <FastImage
                      source={{ uri: photoPath }}
                      style={{ width: 52, height: 52, borderRadius: borderRadii.sm }}
                    />
                  </View>
                ) : (
                  <View
                    style={{ width: 52, height: 52, borderRadius: borderRadii.sm, marginRight: dimensions[2], backgroundColor: colors.primary.blueShadesBlue_10, borderWidth: 1, borderColor: colors.divider.dividerBlueDiv, borderStyle: 'dashed' }}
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
          style={{ position: "absolute", top: 0, bottom: 0, right: 100, width: dimensions[10] }}
        />
        <View style={{ alignItems: "flex-end", justifyContent: "flex-end" }}>

          <BaseButton icon={<ArrowIcon color={colors.background.white} size={dimensions[3]} />} iconPosition={"right"} label={`${selectedPhotos.length}/${maxLimit}`} size="md" onPress={navigateToMediaPicker} />
        </View>
      </View>
      <BottomModal ref={photoOverlayRef} innerWrapperStyle={{ backgroundColor: "transparent" }} wrapperStyle={{ justifyContent: "center" }}>
        {selectedPhotoForOverlay ? <PhotoOverlay photo={selectedPhotoForOverlay} /> : null}
      </BottomModal>
    </View >
  );
});



export const PhotoOverlay = ({ photo }: { photo: PhotoData }) => {
  return (<FastImage resizeMode='cover' source={{ uri: photo.matchedImagePath }} style={{ width: "100%", height: 437, borderRadius: borderRadii.sm }} />)
}
