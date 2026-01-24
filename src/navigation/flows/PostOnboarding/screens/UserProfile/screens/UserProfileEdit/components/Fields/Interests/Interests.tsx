import {
  ArrowIcon,
  CrossIcon,
  Divider,
  PlusIcon,
  PrimaryButton,
  StyledText,
} from '@components';
import { Modal, Pressable, View } from 'react-native';
import {
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { FieldRef } from '../types';
import { InterestsIconsProps, Props } from './types';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { colors, constants, dimensions, INTERESTS_ICON_MAP } from '@foundation';
import { useSaveInterestsMutation, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedLottieView from 'lottie-react-native';

const ICON_CONFIGS: readonly InterestsIconsProps[] = [
  {
    iconName: 'food',
    position: { left: 50, top: -15 },
    viewAngle: -9,
    iconAngle: -10,
    iconSize: 32,
  },
  {
    iconName: 'book',
    position: { right: 55, top: -18 },
    viewAngle: 5,
    iconAngle: 0,
    iconSize: 26,
  },
  {
    iconName: 'yoga',
    position: { left: -13, top: 68 },
    viewAngle: -18,
    height: 40,
  },
  {
    iconName: 'art',
    position: { right: -12, top: 68 },
    viewAngle: 12,
    iconSize: 33,
    height: 40,
  },
  {
    iconName: 'music',
    position: { left: 55, top: 98 },
    viewAngle: 10,
    iconSize: 34,
  },
  { iconName: 'hiking', position: { right: 56, top: 102 }, viewAngle: -12 },
] as const;

const DEFAULT_ICON_SIZE = 36;

const InterestsIcons = memo<InterestsIconsProps>(
  ({
    viewAngle,
    iconAngle = 0,
    position,
    height,
    iconName,
    iconSize = DEFAULT_ICON_SIZE,
  }) => {
    return (
      <View
        style={[
          styles.iconWrapper,
          {
            left: position.left,
            top: position.top,
            right: position.right,
            bottom: position.bottom,
            transform: [{ rotate: `${viewAngle}deg` }],
            height: height ?? 44,
          },
        ]}
      >
        <FastImage
          resizeMode="contain"
          source={{ uri: INTERESTS_ICON_MAP[iconName] }}
          style={[
            styles.interestsIcon,
            {
              height: iconSize,
              transform: [{ rotate: `${iconAngle}deg` }],
            },
          ]}
        />
      </View>
    );
  }
);

const InterestsField = forwardRef<FieldRef, Props>(
  ({ onAddYourInterests }, ref) => {
    const loaderLottieRef = useRef<AnimatedLottieView>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { data: userInterests = [] } = useUserDetailsQuery({
      select: (data) => data?.interests,
    });

    const onPressYourInterests = useCallback(() => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'My Interests Card - Add Interest',
        properties: {
          source: 'Profile Preview',
          cta: userInterests.length ? 'Edit' : 'Add',
          no_of_interests: userInterests.length,
        },
      });
      onAddYourInterests('Profile Preview');
    }, [onAddYourInterests, userInterests.length]);

    useImperativeHandle(
      ref,
      () => ({
        onAddField: onPressYourInterests,
      }),
      [onPressYourInterests]
    );

    const { mutate } = useSaveInterestsMutation({
      onMutate: () => setIsLoading(true),
      onSettled: () => setIsLoading(false),
    });

    const onPressAddYourInterests = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'My Interests Card - Add Interest',
        properties: {
          source: 'My Profile',
          state: userInterests.length > 0 ? 'Edit' : 'Add',
          no_of_interests: userInterests.length,
        },
      });
      onAddYourInterests('My Profile');
    };

    const onPressAddEdit = () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'My Interests Card - Edit Interest',
        properties: {
          no_of_interests: userInterests.length,
        },
      });
      onAddYourInterests('My Profile');
    };

    const onPressCross = (interest: string, id: number) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.EditProfile,
        eventName: 'My Interests Card - Remove',
        properties: {
          interest,
          source: 'My Profile', // Profile Preview
          no_of_interests: userInterests.length - 1,
          cta: userInterests.length ? 'Edit' : 'Add',
        },
      });
      const interestsPayload = userInterests
        .filter((i) => i.id !== id)
        .map((interest) => ({
          id: interest.id ?? 0,
          category_id: interest.categoryId,
          display_name: interest.displayName,
          is_user_generated: interest.isUserGenerated ?? false,
        }));
      mutate({ interests: interestsPayload });
    };

    return (
      <>
        <View style={styles.wrapper}>
          <StyledText style={styles.heading} variant="h3">
            My interests
          </StyledText>
          {userInterests.length > 0 ? (
            <View style={styles.addedInterestsWrapper}>
              <View style={styles.headerRow}>
                <StyledText style={styles.headerTitle} variant="b2-m">
                  Your selected interests
                </StyledText>
                <Pressable style={styles.editWrapper} onPress={onPressAddEdit}>
                  <StyledText style={styles.yaleBlue}>Edit</StyledText>
                  <ArrowIcon color={colors.primary.yaleBlue} />
                </Pressable>
              </View>
              <Divider color={colors.divider.dividerWhiteDiv} />
              <View style={styles.chipsContainer}>
                {userInterests.map((item) => (
                  <View key={item.id} style={styles.chip}>
                    <StyledText style={styles.chipText} variant="b2-m">
                      {item.displayName}
                    </StyledText>
                    <Pressable
                      style={styles.crossIcon}
                      onPress={() => onPressCross(item.displayName, item.id)}
                    >
                      <CrossIcon
                        color={colors.greenShades.gShadesGreen_4}
                        size={dimensions[4]}
                      />
                    </Pressable>
                  </View>
                ))}
                {userInterests.length < constants.MAX_INTEREST_SELECTIONS && (
                  <PrimaryButton
                    borderWidth={0}
                    icon={<PlusIcon color={colors.common.white} />}
                    iconPosition="right"
                    label="Add interests"
                    size="md"
                    onPress={onPressAddYourInterests}
                  />
                )}
              </View>
            </View>
          ) : (
            <View style={styles.infoWrapper}>
              {ICON_CONFIGS.map((config) => (
                <InterestsIcons
                  key={config.iconName}
                  height={config.height}
                  iconAngle={config.iconAngle}
                  iconName={config.iconName}
                  iconSize={config.iconSize}
                  position={config.position}
                  viewAngle={config.viewAngle}
                />
              ))}
              <View style={styles.infoTextWrapper}>
                <StyledText style={styles.title} variant="h2">
                  Add hobbies & flaunt your vibe
                </StyledText>
                <StyledText style={styles.infoText} variant="b2">
                  Select up to 6
                </StyledText>
              </View>
              <PrimaryButton
                icon={<PlusIcon color={colors.common.white} />}
                label="Add your interests"
                onPress={onPressAddYourInterests}
              />
            </View>
          )}
        </View>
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
  }
);

export default InterestsField;
