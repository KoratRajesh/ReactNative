import * as Haptics from 'expo-haptics';
import { Platform, Pressable, View } from 'react-native';
import InAppReview from 'react-native-in-app-review';
import {
  Chip,
  PrimaryButton,
  RatingStar1Icon,
  RatingStar2Icon,
  RatingStar3Icon,
  RatingStar4Icon,
  RatingStar5Icon,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { useEffect, useState } from 'react';
import {
  useFetchInitData,
  useInitDataMutation,
  useRatingReviewMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';
import styles from './styles';
import { StarIconComponent } from './types';
import Animated, {
  useSharedValue,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';
import { Linking } from 'react-native';
import Toast from 'react-native-toast-message';

// Stable animation configs to avoid reduceMotion warning
const OPACITY_ANIMATION_CONFIG = { duration: 250 };
const TRANSLATE_Y_ANIMATION_CONFIG = { duration: 300 };

const RatingReviewModal = ({
  onDismiss,
  onSelectedOther,
}: {
  onDismiss: () => void;
  onSelectedOther: (reason: string) => void;
}) => {
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [showRateSchmooze, setShowRateSchmooze] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>('');

  const { mutate } = useRatingReviewMutation({});
  const { mutateAsync } = useInitDataMutation();

  const { data: config } = useFetchInitData();

  const client = useQueryClient();

  const reasons = config?.ratingReviewOptions.options;

  const textReasons = config?.ratingReviewOptions.textOptions;

  const renderedOptions = reasons?.map((reason) => {
    const isSelected = selectedReason === reason;
    const toggleReason = (isSelected) => {
      if (isSelected) {
        setSelectedReason(reason);
      } else {
        setSelectedReason('');
      }
    };
    return (
      <Chip
        key={reason}
        isSelected={isSelected}
        label={reason}
        selectedTextColor={colors.greenShades.gShadesGreen_3}
        onChange={toggleReason}
      />
    );
  });

  const onRateSchmooze = () => {
    Linking.openURL(
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/app/id1551217274?action=write-review'
        : 'https://play.google.com/store/apps/details?id=com.schmoozeapps.schmooze&hl=en_IN'
    );
    onDismiss();
  };

  const onSubmit = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AppReview,
      eventName: 'Dislike button',
      properties: {
        reason: selectedReason,
      },
    });
    if (
      textReasons?.filter((reason) => reason === selectedReason).length ??
      0 > 0
    ) {
      onSelectedOther(selectedReason);
    } else {
      mutate({
        reason: selectedReason,
        status: 'NO',
      });
      Toast.show({
        type: 'successToast',
        text1: 'Feedback received! we’re on it.',
      });
      onDismiss();
    }
  };

  const onPressYes = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AppReview,
      eventName: 'Like button pressed',
    });
    setShowMoreOptions(false);
    mutate({
      status: 'YES',
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.AppReviewFeedback,
      eventName: 'Appeared',
    });
    const yayPressed = primitiveStorage.getBoolean(
      MetaInfoStorageKeys.YayPressedRecently
    );
    mutateAsync({ appKilledAfterYay: true });
    client.setQueryData(QueryKeyGenerator.InitData(), (data: InitData) => {
      return {
        ...data,
        userAppConfig: {
          ...data.userAppConfig,
          appKilledAfterYay: true,
        },
      };
    });
    if (!yayPressed) {
      primitiveStorage.set(MetaInfoStorageKeys.YayPressedRecently, true);
      primitiveStorage.set(
        MetaInfoStorageKeys.YayPressTime,
        new Date().toString()
      );
    }
    // Check if in-app review is available
    const isAvailable = InAppReview.isAvailable();
    if (isAvailable) {
      try {
        // Attempt to show in-app review
        const isOpen = await InAppReview.RequestInAppReview();
        // If successful, dismiss after a short delay
        if (isOpen) {
          setTimeout(() => {
            onDismiss();
          }, 1000);
        } else {
          setShowRateSchmooze(true);
        }
      } catch (error) {
        // If in-app review fails, show fallback
        console.log('InAppReview error:', error);
        setShowRateSchmooze(true);
      }
    } else {
      // If in-app review is not available (debug build, unsupported device, etc.)
      console.log('InAppReview not available, showing fallback');
      setShowRateSchmooze(true);
    }
  };

  const [rating, setRating] = useState(0);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(10);

  useEffect(() => {
    opacity.value = withTiming(
      showMoreOptions ? 1 : 0,
      OPACITY_ANIMATION_CONFIG
    );
    translateY.value = withTiming(
      showMoreOptions ? 0 : 10,
      TRANSLATE_Y_ANIMATION_CONFIG
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showMoreOptions]);

  const renderStar = (index: number, IconComponent: StarIconComponent) => {
    const isSelected = rating >= index;
    return (
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setRating(index);
          setTimeout(() => {
            if (index < 4) {
              setShowMoreOptions(true);
            } else {
              onPressYes();
            }
          }, 100);
        }}
      >
        <IconComponent isSelected={isSelected} />
      </Pressable>
    );
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [
        {
          translateY: translateY.value,
        },
      ],
    };
  });

  return (
    <View>
      {showRateSchmooze ? (
        <View style={styles.wrapper}>
          <View style={styles.rateSchmoozeWrap}>
            <FastImage
              source={require('@images/delete-screen/rating-illustration.webp')}
              style={styles.ratingIll}
            />
            <View style={styles.rateSchmooze}>
              <StyledText style={styles.thanks} variant="h3">
                Thanks for your feedback!
              </StyledText>
              <StyledText style={styles.onyxText}>
                {`Glad to know you love us back. Show some love on ${
                  Platform.OS === 'ios' ? 'AppStore' : 'Playstore'
                }  and let others find us too!`}
              </StyledText>
            </View>
            <PrimaryButton label="Rate schmooze" onPress={onRateSchmooze} />
          </View>
        </View>
      ) : showMoreOptions ? (
        <View style={styles.wrapper}>
          <View style={styles.moreOptions}>
            <StyledText variant="h4">What didn’t work for you?</StyledText>
            <View style={styles.optionsWrap}>{renderedOptions}</View>
            <Animated.View style={animatedStyle}>
              <PrimaryButton
                isDisabled={selectedReason === ''}
                label="Submit"
                onPress={onSubmit}
              />
            </Animated.View>
          </View>
        </View>
      ) : (
        <View style={styles.wrapper}>
          <StyledText variant="h3">Having fun Schmoozing?</StyledText>
          <StyledText variant="b2-m">
            Tap a star and tell us how you feel
          </StyledText>
          <View style={styles.starsWrap}>
            {renderStar(1, RatingStar1Icon)}
            {renderStar(2, RatingStar2Icon)}
            {renderStar(3, RatingStar3Icon)}
            {renderStar(4, RatingStar4Icon)}
            {renderStar(5, RatingStar5Icon)}
          </View>
        </View>
      )}
    </View>
  );
};

export default RatingReviewModal;
