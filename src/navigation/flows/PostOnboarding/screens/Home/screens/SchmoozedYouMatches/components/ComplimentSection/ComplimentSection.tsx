import { ArrowIcon, FlashIcon, Show, StyledText } from '@components';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import { MatchProfile, SyMiniViewProfile } from '@api/v3/matches/types';
import { colors, dimensions } from '@foundation';
import { gradientColors, gradientProps, styles } from './styles';

import { BlurTargetView, BlurView } from 'expo-blur';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef } from 'react';
import { getAge } from '@utils';

const ComplimentSection = ({
  title,
  data,
  seeAllComplimentYou,
  navigateToMatchScreen,
}: {
  title: string;
  data: SyMiniViewProfile[];
  seeAllComplimentYou: () => void;
  navigateToMatchScreen: (index: number, item?: MatchProfile) => void;
}) => {
  if (!data?.length) return null;
  return (
    <View style={styles.complimentYouWrap}>
      <LinearGradient
        colors={gradientColors.complimentYou}
        {...gradientProps.complimentYou}
        style={styles.bgGradient}
      />
      <View style={styles.complimentYouHeader}>
        <View style={styles.complimentYouTitleRow}>
          <FlashIcon />
          <StyledText style={styles.titleText} variant="h4">
            {title}
          </StyledText>
        </View>
        <Show when={data.length > 4}>
          <Pressable style={styles.viewAllWrap} onPress={seeAllComplimentYou}>
            <StyledText style={styles.viewAllText} variant="b2-m">
              View all
            </StyledText>
            <ArrowIcon
              color={colors.primary.yaleBlue}
              size={12}
              strokeWidth={2}
            />
          </Pressable>
        </Show>
      </View>
      <ScrollView
        horizontal
        contentContainerStyle={styles.complimentYouScrollContent}
        showsHorizontalScrollIndicator={false}
      >
        {data.slice(0, 5).map((item, index) => (
          <ComplimentCard
            key={item.otherUserProfile.userId + index.toString()}
            data={data}
            index={index}
            item={item}
            navigateToMatchScreen={navigateToMatchScreen}
            seeAllComplimentYou={seeAllComplimentYou}
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default React.memo(ComplimentSection);

const ComplimentCard = ({
  item,
  index,
  data,
  seeAllComplimentYou,
  navigateToMatchScreen,
}: {
  item: SyMiniViewProfile;
  index: number;
  data: SyMiniViewProfile[];
  seeAllComplimentYou: () => void;
  navigateToMatchScreen: (index: number, item?: MatchProfile) => void;
}) => {
  const blurTargetRef = useRef<View>(null);
  const shouldRenderBlurView = index >= 4;
  const formatted = parseFloat(
    item.matchDetails.humorMatchPercentage.toString()
  ).toFixed(1);
  return (
    <>
      {index > 0 && index < data.length && (
        <View style={{ width: dimensions[4] }} />
      )}
      <Pressable
        onPress={() => {
          if (shouldRenderBlurView) {
            return;
          }
          navigateToMatchScreen(index, item);
        }}
      >
        <BlurTargetView
          ref={blurTargetRef}
          style={styles.complimentYouImageBackground}
        >
          <ImageBackground
            imageStyle={styles.complimentYouImageStyle}
            style={styles.complimentYouImageBackground}
            source={{ uri: item.otherUserProfile.profilePhotoUrl }}
          >
            <LinearGradient
              colors={gradientColors.complimentYouImage}
              style={styles.complimentYouImageGradient}
              {...gradientProps.complimentYouImage}
            >
              <View style={styles.imageSpacer} />
              <View>
                <View style={styles.complimentYouNameContainer}>
                  <StyledText style={styles.nameText} variant="h3">
                    {item.otherUserProfile.firstName},{' '}
                    {getAge(new Date(item.otherUserProfile.dob))}
                  </StyledText>
                  <Show when={item.otherUserProfile.isProfileVerified}>
                    <FastImage
                      source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
                      style={styles.verifiedIcon}
                    />
                  </Show>
                </View>
                <StyledText style={styles.scoreText} variant="b2">
                  {`${formatted}% match`}
                </StyledText>
              </View>
              <View style={styles.complimentYouMessageContainer}>
                <StyledText
                  numberOfLines={3}
                  style={{ color: colors.primary.blueShadesBlue_1 }}
                  variant="b2-m"
                >
                  {item.matchUserActions.compliments[0].message}
                </StyledText>
              </View>
            </LinearGradient>
          </ImageBackground>
        </BlurTargetView>
        <Show fallback={null} when={shouldRenderBlurView}>
          <ItemBlurView
            blurTarget={blurTargetRef}
            seeAllComplimentYou={seeAllComplimentYou}
            totalProfiles={data.length}
          />
        </Show>
      </Pressable>
    </>
  );
};

const ItemBlurView = ({
  seeAllComplimentYou,
  totalProfiles,
  blurTarget,
}: {
  seeAllComplimentYou: () => void;
  totalProfiles: number;
  blurTarget?: React.RefObject<View | null>;
}) => {
  return (
    <BlurView
      blurMethod="dimezisBlurView"
      blurTarget={blurTarget}
      style={styles.blurView}
      tint="dark"
    >
      <View style={styles.blurViewContainer}>
        <StyledText style={styles.blurViewText} variant="b2-m">
          View all who complimented you!
        </StyledText>
        <TouchableOpacity
          style={styles.blurViewButton}
          onPress={seeAllComplimentYou}
        >
          <StyledText style={styles.blurViewButtonText} variant="b2-m">
            See all ({totalProfiles})
          </StyledText>
          <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
        </TouchableOpacity>
      </View>
    </BlurView>
  );
};
