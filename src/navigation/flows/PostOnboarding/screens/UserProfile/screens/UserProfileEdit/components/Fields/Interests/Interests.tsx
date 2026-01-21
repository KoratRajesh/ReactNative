import {
  ArrowIcon,
  CrossIcon,
  PlusIcon,
  PrimaryButton,
  StyledText,
} from '@components';
import { Pressable, View } from 'react-native';
import { forwardRef, memo, useImperativeHandle } from 'react';
import { FieldRef } from '../types';
import { InterestsIconsProps, Props } from './types';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions, INTERESTS_ICON_MAP } from '@foundation';
import { useUserDetailsQuery } from '@hooks';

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
    position: { left: 57, top: 98 },
    viewAngle: 36,
    iconSize: 34,
  },
  { iconName: 'hiking', position: { right: 60, top: 104 }, viewAngle: -12 },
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
            height,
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
    useImperativeHandle(
      ref,
      () => ({
        onAddField: onAddYourInterests,
      }),
      [onAddYourInterests]
    );

    const { data: userInterests = [] } = useUserDetailsQuery({
      select: (data) => data?.interests,
    });

    const onPressCross = () => {
      // onDismiss();
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.DATING_COACH_V2,
      //   eventName: 'Close Button',
      //   properties: {
      //     chatRoomId: chatRoomId,
      //   },
      // });
    };

    return (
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
              <Pressable
                style={styles.editWrapper}
                onPress={onAddYourInterests}
              >
                <StyledText style={styles.yaleBlue}>Edit</StyledText>
                <ArrowIcon color={colors.primary.yaleBlue} />
              </Pressable>
            </View>
            <View style={styles.chipsContainer}>
              {userInterests.map((item) => (
                <View key={item.id} style={styles.chip}>
                  <StyledText style={styles.chipText} variant="b2-m">
                    {item.displayName}
                  </StyledText>
                  {/* <View style={styles.crossIconWrapper}>
                    <TopNavIconButton
                      withBackground
                      colorScheme="white"
                      icon={<CrossIcon color={colors.primary.yaleBlue} />}
                      size="sm"
                      onPress={onPressCross}
                    />
                  </View> */}
                  <Pressable
                    style={styles.cardCrossButton}
                    onPress={onPressCross}
                  >
                    <CrossIcon
                      color={colors.common.white}
                      size={dimensions[3]}
                    />
                  </Pressable>
                </View>
              ))}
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
              onPress={onAddYourInterests}
            />
          </View>
        )}
      </View>
    );
  }
);

export default InterestsField;
