import { ArrowIcon, MatchMakerIcon, Show, StyledText } from '@components';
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
import { ActiveTag } from '../MatchMetaData/MatchMetaData';

const PokedYou = ({
  title,
  data,
  seeAllPokedYou,
  navigateToMatchScreen,
}: {
  title: string;
  data: SyMiniViewProfile[];
  seeAllPokedYou: () => void;
  navigateToMatchScreen: (index: number, item?: MatchProfile) => void;
}) => {
  if (!data?.length) return null;
  return (
    <View style={styles.pokedYouWrap}>
      <LinearGradient
        colors={gradientColors.pokedYou}
        {...gradientProps.pokedYou}
        style={styles.bgGradient}
      />
      <View style={styles.pokedYouHeader}>
        <View style={styles.pokedYouTitleRow}>
          <FastImage
            source={require('@images/poke/poke_blue.webp')}
            style={styles.pokedYouIcon}
          />
          <StyledText style={styles.headerTitleText} variant="h4">
            {title}
          </StyledText>
        </View>
        <Show when={data.length > 6}>
          <Pressable style={styles.viewAllWrap} onPress={seeAllPokedYou}>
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
        contentContainerStyle={styles.pokedYouScrollContent}
        showsHorizontalScrollIndicator={false}
      >
        {data.slice(0, 6).map((item, index) => {
          const shouldRenderBlurView = index >= 5;
          const isVerified = item.otherUserProfile.isProfileVerified;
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
                  imageStyle={styles.pokedYouImageStyle}
                  style={styles.pokedYouImageBackground}
                  source={{
                    uri: item.otherUserProfile.profilePhotoUrl,
                  }}
                >
                  <Show fallback={null} when={shouldRenderBlurView}>
                    <ItemBlurView
                      seeAllPokedYou={seeAllPokedYou}
                      totalProfiles={data.length}
                    />
                  </Show>

                  <LinearGradient
                    colors={gradientColors.pokedYouImage}
                    style={styles.pokedYouImageGradient}
                    {...gradientProps.pokedYouImage}
                  >
                    <View style={styles.imageSpacer} />
                    <View>
                      <View style={styles.pokedYouNameContainer}>
                        <StyledText style={styles.nameText} variant="h3">
                          {item.otherUserProfile.firstName},{' '}
                          {getAge(new Date(item.otherUserProfile.dob))}
                        </StyledText>
                        <Show when={isVerified}>
                          <FastImage
                            source={require('@images/profile-verification-screen/verified-icon.webp')}
                            style={styles.verifiedIcon}
                          />
                        </Show>
                      </View>

                      <ScrollView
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
                                  styles.pokedYouTagItemBlack,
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
                      </ScrollView>
                    </View>

                    <View style={styles.pokedYouMessageContainer}>
                      <StyledText
                        numberOfLines={3}
                        style={{ color: colors.primary.blueShadesBlue_1 }}
                        variant="b2-m"
                      >
                        {item.matchUserActions.pokeNote}
                      </StyledText>
                    </View>
                    {item.isOracleMatch ? (
                      <View style={styles.matchMakerTag}>
                        <MatchMakerIcon size={12} />
                      </View>
                    ) : null}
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

export default React.memo(PokedYou);

const ItemBlurView = ({
  seeAllPokedYou,
  totalProfiles,
}: {
  seeAllPokedYou: () => void;
  totalProfiles: number;
}) => {
  return (
    <BlurView
      experimentalBlurMethod="dimezisBlurView"
      style={styles.blurView}
      tint="dark"
    >
      <View>
        <StyledText style={styles.blurViewText} variant="b2-m">
          View all who poked you!
        </StyledText>
        <TouchableOpacity
          style={styles.blurViewButton}
          onPress={seeAllPokedYou}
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
