import * as Haptics from 'expo-haptics';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import type { Props, SaveInterestsError } from './types';
import { FlatList, Modal, Pressable, View } from 'react-native';
import {
  colors,
  constants,
  dimensions,
  gradients,
  INTERESTS_ICON_MAP,
} from '@foundation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import Svg, { Polygon } from 'react-native-svg';
import {
  AddYourOwnInterest,
  InterestCategorySection,
  InterestNotAllowedSheet,
} from './components';
import Toast from 'react-native-toast-message';
import {
  useFetchInitData,
  useSaveInterestsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { UserInterest, UserInterestCategory } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedLottieView from 'lottie-react-native';

const InterestsListScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const [selectedInterests, setSelectedInterests] = useState<UserInterest[]>(
    []
  );
  const [categories, setCategories] = useState<UserInterestCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const { data: initData } = useFetchInitData();
  const { data: userInterests = [] } = useUserDetailsQuery({
    select: (data) => data?.interests,
  });

  const wrapperStyle = {
    paddingTop: Math.max(dimensions[12], top),
  };

  useEffect(() => {
    const fetchInterests = async () => {
      try {
        setLoading(true);
        const staticCategories = initData?.interestCategories || [];
        const staticInterestIds = new Set<number>();
        staticCategories.forEach((category) => {
          category.interests.forEach((interest) => {
            staticInterestIds.add(interest.id);
          });
        });
        const mergedCategories = staticCategories.map((category) => {
          const customInterests = userInterests.filter(
            (interest) =>
              interest.categoryId === category.categoryId &&
              !staticInterestIds.has(interest.id)
          );
          if (customInterests.length === 0) {
            return category;
          }
          return {
            ...category,
            interests: [...category.interests, ...customInterests],
          };
        });
        setCategories(mergedCategories);
        setSelectedInterests(userInterests);
      } catch (error) {
        console.error('Failed to fetch interests:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchInterests();
  }, [initData?.interestCategories, userInterests]);

  const openEventRef = useRef(false);
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!openEventRef.current) {
        openEventRef.current = true;
        AnalyticsManager.logEvent({
          eventType: EventEnum.MyInterestsScreen,
          eventName: 'Appeared',
          properties: {
            source: route.params.source,
            mode: route.params.mode,
            no_of_interests: userInterests.length,
          },
        });
      }
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [route.params.mode, route.params.source, userInterests.length]);

  const addYourOwnInterestSheetRef = useRef<BottomSheetRef>(null);
  const interestNotAllowedSheetRef = useRef<BottomSheetRef>(null);

  const [customInterestCategoryId, setCustomInterestCategoryId] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const showToast = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Toast.show({
      visibilityTime: 2000,
      type: 'infoTextToast',
      bottomOffset: 120,
      props: {
        text: `Only 6 can be selected`,
      },
      position: 'bottom',
    });
  }, []);

  const handleToggleInterest = useCallback(
    (item: UserInterest) => {
      setSelectedInterests((prev) => {
        if (prev.some((prevItem) => prevItem.id === item.id)) {
          return prev.filter((prevItem) => prevItem.id !== item.id);
        }
        if (prev.length >= constants.MAX_INTEREST_SELECTIONS) {
          showToast();
          return prev;
        }
        return [...prev, item];
      });
    },
    [showToast]
  );

  const handleAddCustom = (id: number, name) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyInterestsScreen,
      eventName: 'Appeared',
      properties: {
        source: route.params.source,
        section: name,
        interest: selectedInterests.map((interest) => interest.displayName),
        mode: route.params.mode,
        no_of_interests_saved: selectedInterests.length,
      },
    });
    setCustomInterestCategoryId({ id, name });
    addYourOwnInterestSheetRef.current?.present();
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const [isLoading, setIsLoading] = useState(false);
  const loaderLottieRef = useRef<AnimatedLottieView>(null);
  const showNsfwErrorRef = useRef<boolean>(false);

  const [nsfwErrorList, setNsfwErrorList] = useState<string[] | null>(null);
  const { mutate } = useSaveInterestsMutation({
    onMutate: () => {
      setIsLoading(true);
    },
    onSettled: () => {
      setIsLoading(false);
    },
    onSuccess: () => {
      navigateToPrevScreen();
    },
    onError: (error: SaveInterestsError) => {
      console.log('==>error', JSON.stringify(error));
      const status = error.response?.status;

      try {
        const errorData = error?.response?.data || error?.data;
        const rawInterests = errorData?.data?.interests;

        if (
          (status === 400 || error.code === 'ERR_BAD_REQUEST') &&
          rawInterests
        ) {
          const nsfwInterests: string[] = [];
          const nsfwNamesSet = new Set<string>();

          // Single pass to collect names and populate the exclusion set
          rawInterests.forEach((item) => {
            if (item.is_nsfw) {
              const name = item.display_name;
              nsfwInterests.push(name);
              nsfwNamesSet.add(name.toLowerCase());
            }
          });

          if (nsfwInterests.length > 0) {
            setNsfwErrorList(nsfwInterests);

            // Remove NSFW interests from selection
            setSelectedInterests((prev) =>
              prev.filter(
                (interest) =>
                  !nsfwNamesSet.has(interest.displayName.toLowerCase())
              )
            );

            // Remove NSFW interests from categories list (custom tags)
            setCategories((prevCategories) =>
              prevCategories.map((category) => {
                const filtered = category.interests.filter(
                  (interest) =>
                    !nsfwNamesSet.has(interest.displayName.toLowerCase())
                );
                return filtered.length === category.interests.length
                  ? category
                  : { ...category, interests: filtered };
              })
            );
            AnalyticsManager.logEvent({
              eventType: EventEnum.MyInterestsScreen,
              eventName: 'Error Appeared',
              properties: {
                source: route.params.source,
                mode: route.params.mode,
                error_state: 'nsfw',
                // interest: '',
                // section: <section name>
                // interest: <selected options>
                // no_of_interests: <count>
                no_of_interests_saved: selectedInterests.length,
                prev_error_state: showNsfwErrorRef.current,
              },
            });

            showNsfwErrorRef.current = true;
            interestNotAllowedSheetRef.current?.present();
          }
        }
      } catch (parseError) {
        console.error('Error parsing NSFW response:', parseError);
      }
    },
  });

  const onPressSave = () => {
    const categoryNames = Array.from(
      new Set(selectedInterests.map((interest) => interest.categoryId))
    )
      .map(
        (categoryId) =>
          categories.find((cat) => cat.categoryId === categoryId)
            ?.categoryDisplayName ?? ''
      )
      .filter(Boolean);
    const customInterests = selectedInterests.filter(
      (interest) => interest.isUserGenerated
    );
    const suggestedInterests = selectedInterests.filter(
      (interest) => !interest.isUserGenerated
    );
    const interestsPayload = selectedInterests
      .map((interest) => ({
        id: interest.isUserGenerated ? 0 : interest.id ?? 0,
        category_id: interest.categoryId,
        display_name: interest.displayName,
        is_user_generated: interest.isUserGenerated ?? false,
      }))
      .sort((a, b) => {
        if (a.category_id !== b.category_id) {
          return a.category_id - b.category_id;
        }
        return a.id - b.id;
      });

    const hasChanges = (() => {
      if (selectedInterests.length !== userInterests.length) {
        return true;
      }
      const sortedSelected = [...selectedInterests].sort((a, b) => {
        if (a.categoryId !== b.categoryId) {
          return a.categoryId - b.categoryId;
        }
        return (a.id ?? 0) - (b.id ?? 0);
      });
      const sortedOriginal = [...userInterests].sort((a, b) => {
        if (a.categoryId !== b.categoryId) {
          return a.categoryId - b.categoryId;
        }
        return (a.id ?? 0) - (b.id ?? 0);
      });

      for (let i = 0; i < sortedSelected.length; i++) {
        const selected = sortedSelected[i];
        const original = sortedOriginal[i];
        if (
          selected.id !== original.id ||
          selected.categoryId !== original.categoryId ||
          selected.displayName !== original.displayName ||
          selected.isUserGenerated !== original.isUserGenerated
        ) {
          return true;
        }
      }
      return false;
    })();

    AnalyticsManager.logEvent({
      eventType: EventEnum.MyInterestsScreen,
      eventName: 'Save Button',
      properties: {
        //"source: My Profile / Profile Preview
        // mode: add / edit
        // no_of_interests_saved: <count>
        // section: <section name>
        // interest: <selected options>
        // custom_interests_added: yes / no
        // no_of_custom_interests: <count>
        // no_of_suggested_interests: <count>"
        has_changes: hasChanges,
        section: categoryNames,
        interest: selectedInterests.map((interest) => interest.displayName),
        custom_interests_added: customInterests.length > 0,
        no_of_custom_interests: customInterests.length,
        no_of_suggested_interests: suggestedInterests.length,
        mode: route.params.mode,
        no_of_interests_saved: selectedInterests.length,
      },
    });
    if (!hasChanges) {
      console.log('==> No changes detected, skipping API call');
      navigateToPrevScreen();
      return;
    }
    console.log('==> Interests payload:', interestsPayload);
    mutate({ interests: interestsPayload });
  };

  const onPressGotIt = () => {
    interestNotAllowedSheetRef.current?.dismiss();
    setNsfwErrorList(null);
  };

  const onPressSaveInterest = (interestName: string) => {
    setTimeout(() => {
      addYourOwnInterestSheetRef.current?.dismiss();
      addYourOwnInterestSheetRef.current?.snapToIndex(-1);
    }, 10);
    if (!customInterestCategoryId) return;
    const isDuplicate = selectedInterests.some(
      (interest) =>
        interest.displayName.toLowerCase() === interestName.toLowerCase()
    );
    if (isDuplicate) return;
    if (selectedInterests.length >= constants.MAX_INTEREST_SELECTIONS) {
      showToast();
      return;
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomInterestsBottomSheet,
      eventName: 'Interest Saved',
      properties: {
        section: customInterestCategoryId.name,
        interest: interestName,
        mode: route.params.mode,
        no_of_interests_saved: selectedInterests.length,
      },
    });
    const randomId = Math.floor(Math.random() * 100);
    const newCustomInterest: UserInterest = {
      id: randomId,
      name: interestName,
      displayName: interestName,
      isUserGenerated: true,
      categoryId: customInterestCategoryId.id,
    };
    setCategories((prevCategories) =>
      prevCategories.map((category) => {
        if (category.categoryId === customInterestCategoryId.id) {
          return {
            ...category,
            interests: [...category.interests, newCustomInterest],
          };
        }
        return category;
      })
    );
    setSelectedInterests((prev) => [...prev, newCustomInterest]);
  };

  return (
    <>
      <ScreenFrame
        colors={gradients.extraDarkBlue}
        screenName="Interests list screen"
      >
        <View style={[styles.wrapper, wrapperStyle]}>
          <Pressable style={styles.backButton} onPress={navigateToPrevScreen}>
            <CrossIcon color={colors.common.white} />
          </Pressable>
          <View style={[styles.insideWrapper, wrapperStyle]}>
            <FastImage
              source={{ uri: INTERESTS_ICON_MAP.excitedDoge }}
              style={styles.exicitedDoge}
            />
            <View style={styles.letsGetWrap}>
              <View style={styles.letsGetTextWrap}>
                <Triangle size={8} />
                <StyledText style={styles.letsGetText} variant="b2-m">
                  Let’s get to know you better!
                </StyledText>
              </View>
            </View>
          </View>
          <View style={styles.insideWrap}>
            <FlatList
              contentContainerStyle={styles.interestsListContent}
              data={categories}
              keyExtractor={(item) => item.categoryId.toString()}
              showsVerticalScrollIndicator={false}
              style={styles.interestsList}
              ListEmptyComponent={
                loading ? (
                  <View style={{ padding: 20, alignItems: 'center' }}>
                    <StyledText variant="b2-m">Loading interests...</StyledText>
                  </View>
                ) : (
                  <View style={{ padding: 20, alignItems: 'center' }}>
                    <StyledText variant="b2-m">
                      No interests available
                    </StyledText>
                  </View>
                )
              }
              renderItem={({ item }) => (
                <InterestCategorySection
                  categoryId={item.categoryId}
                  categoryName={item.categoryDisplayName}
                  items={item.interests}
                  selectedItems={selectedInterests}
                  title={item.categoryDisplayName}
                  showAddCustom={
                    selectedInterests.length < constants.MAX_INTEREST_SELECTIONS
                  }
                  onAddCustom={handleAddCustom}
                  onToggleItem={handleToggleInterest}
                />
              )}
            />
            <View style={styles.buttonWrapper}>
              <StyledText style={styles.selectedCount} variant="b2-m">
                Selected {selectedInterests.length}/
                {constants.MAX_INTEREST_SELECTIONS}
              </StyledText>
              <PrimaryButton
                isDisabled={selectedInterests.length === 0}
                label={'Save'}
                onPress={onPressSave}
              />
            </View>
          </View>
        </View>
      </ScreenFrame>
      <BottomSheet ref={addYourOwnInterestSheetRef}>
        <AddYourOwnInterest onPressSave={onPressSaveInterest} />
      </BottomSheet>
      <BottomSheet ref={interestNotAllowedSheetRef}>
        <InterestNotAllowedSheet
          nsfwInterests={nsfwErrorList ?? []}
          onPressGotIt={onPressGotIt}
        />
      </BottomSheet>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
        onShow={() => loaderLottieRef.current?.play()}
      >
        <View style={styles.loaderWrapper}>
          <View style={styles.backgroundWrapper} />
          <AnimatedLottieView
            ref={loaderLottieRef}
            cacheComposition
            loop
            source={require('@lottie/common/loader.json')}
            style={styles.lottie}
          />
        </View>
      </Modal>
    </>
  );
};

const Triangle = ({ size }: { size: number }) => {
  const color = '#FAFFEB1A';
  return (
    <Svg height={size} viewBox="0 0 100 100" width={size}>
      <Polygon fill={color} points="100,100 100,0 0,100" />
    </Svg>
  );
};

export default InterestsListScreen;
