import * as Haptics from 'expo-haptics';
import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import type { Props } from './types';
import { FlatList, Pressable, View } from 'react-native';
import { colors, dimensions, gradients, INTERESTS_ICON_MAP } from '@foundation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import Svg, { Polygon } from 'react-native-svg';
import { AddYourOwnInterest, InterestCategorySection } from './components';
import Toast from 'react-native-toast-message';
import {
  useFetchInitData,
  useSaveInterestsMutation,
  useUserDetailsQuery,
} from '@hooks';
import { UserInterest, UserInterestCategory } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

const MAX_SELECTIONS = 6;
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
            mode: route.params.mode,
            no_of_interests: userInterests.length,
          },
        });
      }
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [route.params.mode, userInterests.length]);

  const addYourOwnInterestSheetRef = useRef<BottomSheetRef>(null);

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
        if (prev.length >= MAX_SELECTIONS) {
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
      eventType: EventEnum.CustomInterestsBottomSheet,
      eventName: 'Appeared',
      properties: {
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

  const { mutate } = useSaveInterestsMutation({
    onSuccess: () => {
      navigateToPrevScreen();
    },
    onError: (error) => {
      console.error('Failed to save interests:', error);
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
    const interestsPayload = selectedInterests.map((interest) => ({
      id: interest.id ?? 0,
      category_id: interest.categoryId,
      display_name: interest.displayName,
      is_user_generated: interest.isUserGenerated ?? false,
    }));
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyInterestsScreen,
      eventName: 'Interests Saved',
      properties: {
        section: categoryNames,
        interest: selectedInterests.map((interest) => interest.displayName),
        custom_interests_added: customInterests.length > 0,
        no_of_custom_interests: customInterests.length,
        no_of_suggested_interests: suggestedInterests.length,
        mode: route.params.mode,
        no_of_interests_saved: selectedInterests.length,
      },
    });
    mutate({ interests: interestsPayload });
  };

  const onPressSaveInterest = (interestName: string) => {
    setTimeout(() => {
      addYourOwnInterestSheetRef.current?.dismiss();
      addYourOwnInterestSheetRef.current?.snapToIndex(-1);
    }, 100);
    if (!customInterestCategoryId) return;
    const isDuplicate = selectedInterests.some(
      (interest) =>
        interest.displayName.toLowerCase() === interestName.toLowerCase()
    );
    if (isDuplicate) return;
    if (selectedInterests.length >= MAX_SELECTIONS) {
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
    const newCustomInterest: UserInterest = {
      id: 0,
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
                  Let’s get to know your interests!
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
                  showAddCustom={selectedInterests.length < MAX_SELECTIONS}
                  title={item.categoryDisplayName}
                  onAddCustom={handleAddCustom}
                  onToggleItem={handleToggleInterest}
                />
              )}
            />
            <View style={styles.buttonWrapper}>
              <StyledText style={{ textAlign: 'center' }} variant="b2-m">
                Selected {selectedInterests.length}/{MAX_SELECTIONS}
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
