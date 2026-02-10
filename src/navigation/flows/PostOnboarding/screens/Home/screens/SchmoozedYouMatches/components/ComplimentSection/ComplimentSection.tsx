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

import { BlurView } from 'expo-blur';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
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
        {data.slice(0, 5).map((item, index) => {
          const formatted = parseFloat(
            item.matchDetails.humorMatchPercentage.toString()
          ).toFixed(1);
          const shouldRenderBlurView = index >= 4;
          return (
            <React.Fragment
              key={item.otherUserProfile.userId + index.toString()}
            >
              {index > 0 && index < data.length && (
                <View key={index.toString()} style={{ width: dimensions[4] }} />
              )}
              <Pressable
                onPress={() => {
                  if (shouldRenderBlurView) {
                    return;
                  }
                  navigateToMatchScreen(index, item);
                }}
              >
                <ImageBackground
                  key={item.otherUserProfile.userId + index.toString()}
                  imageStyle={styles.complimentYouImageStyle}
                  style={styles.complimentYouImageBackground}
                  source={{
                    uri: item.otherUserProfile.profilePhotoUrl,
                  }}
                >
                  <Show fallback={null} when={shouldRenderBlurView}>
                    <ItemBlurView
                      seeAllComplimentYou={seeAllComplimentYou}
                      totalProfiles={data.length}
                    />
                  </Show>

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
                          {/* <Pressable onPress={onPressVerify}> */}
                          <FastImage
                            source={require('@assets/images/profile-verification-screen/verified-icon.webp')}
                            style={styles.verifiedIcon}
                          />
                          {/* </Pressable> */}
                        </Show>
                      </View>
                      <StyledText style={styles.scoreText} variant="b2">
                        {`${formatted}% match`}
                      </StyledText>
                      {/* <ScrollView
                        horizontal
                        nestedScrollEnabled
                        contentContainerStyle={styles.tagsScrollContent}
                        scrollEventThrottle={16}
                        showsHorizontalScrollIndicator={false}
                      >
                        {!!item.otherUserProfile?.activityStatus && (
                          <ActiveTag
                            title={item.otherUserProfile.activityStatus || ''}
                          />
                        )}
                        {(item.matchProfileHighlights || []).map(
                          (_item, index) => {
                            return (
                              <Pressable
                                key={_item.text}
                                style={[
                                  styles.tagItem,
                                  !item.otherUserProfile?.activityStatus &&
                                  !index
                                    ? styles.tagItemFirst
                                    : styles.tagItemNotFirst,
                                  styles.complimentYouTagItemBlack,
                                ]}
                              >
                                {!!_item.iconUrl && (
                                  <FastImage
                                    source={{ uri: _item.iconUrl }}
                                    style={{
                                      height: dimensions[3],
                                      width: dimensions[3],
                                    }}
                                  />
                                )}
                                <StyledText
                                  style={styles.tagText}
                                  variant="c1-m"
                                >
                                  {_item.text}
                                </StyledText>
                              </Pressable>
                            );
                          }
                        )}
                      </ScrollView> */}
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
              </Pressable>
            </React.Fragment>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default React.memo(ComplimentSection);

const ItemBlurView = ({
  seeAllComplimentYou,
  totalProfiles,
}: {
  seeAllComplimentYou: () => void;
  totalProfiles: number;
}) => {
  return (
    <BlurView
      experimentalBlurMethod="dimezisBlurView"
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

// const ActiveTag = ({ title }: { title: string }) => {
//   return (
//     <Pressable
//       style={[
//         styles.tagItemFirst,
//         styles.tagItem,
//         styles.complimentYouTagItemBlack,
//       ]}
//     >
//       <View style={styles.activeIndicatorDot} />
//       <StyledText style={styles.tagText} variant="c1-m">
//         {title}
//       </StyledText>
//     </Pressable>
//   );
// };
