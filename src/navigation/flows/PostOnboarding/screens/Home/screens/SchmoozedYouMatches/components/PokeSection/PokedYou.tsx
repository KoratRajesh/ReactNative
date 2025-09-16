import FastImage from '@d11/react-native-fast-image';
import {
  View,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
} from 'react-native';
import { styles, gradientColors, gradientProps } from './styles';
import { colors, dimensions } from '@foundation';
import { ArrowIcon, BotIcon, Show, StyledText } from '@components';
import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MatchProfile } from '@api/v3/matches/types';
import { getAge } from '@utils';

const PokedYou = ({
  data,
  seeAllPokedYou,
  navigateToMatchScreen,
}: {
  data: MatchProfile[];
  seeAllPokedYou: () => void;
  navigateToMatchScreen: (index: number, item?: MatchProfile) => void;
}) => {
  if (!data?.length) return null;
  return (
    <LinearGradient
      colors={gradientColors.pokedYou}
      {...gradientProps.pokedYou}
      style={styles.pokedYouContainer}
    >
      <View style={styles.pokedYouHeader}>
        <View style={styles.pokedYouTitleRow}>
          <FastImage
            source={require('@images/poke/poke.webp')}
            style={styles.pokedYouIcon}
          />
          <StyledText style={styles.pokedYouTitleText} variant="h2">
            Poked you
          </StyledText>
        </View>
        <StyledText variant="b2-i">A special nudge for you!</StyledText>
      </View>
      <View style={styles.pokedYouSpacer} />
      <ScrollView
        horizontal
        contentContainerStyle={styles.pokedYouScrollContent}
        showsHorizontalScrollIndicator={false}
      >
        {data.slice(0, 5).map((item, index) => {
          const shouldRenderBlurView = index >= 4;
          return (
            <React.Fragment
              key={item.otherUserProfile.userId + index.toString()}
            >
              {index > 0 && index < data.length && (
                <View key={index.toString()} style={{ width: dimensions[4] }} />
              )}
              <TouchableOpacity
                onPress={() => {
                  navigateToMatchScreen(index, item);
                }}
              >
                <ImageBackground
                  key={item.otherUserProfile.userId + index.toString()}
                  imageStyle={styles.pokedYouImageStyle}
                  style={styles.pokedYouImageBackground}
                  source={{
                    uri: item.otherUserProfile.userMedia?.[0]?.photoUrl,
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
                        <FastImage
                          source={require('@images/profile-verification-screen/verified-icon.webp')}
                        />
                      </View>

                      <ScrollView
                        horizontal
                        nestedScrollEnabled
                        contentContainerStyle={styles.tagsScrollContent}
                        scrollEventThrottle={16}
                        showsHorizontalScrollIndicator={false}
                      >
                        {[
                          {
                            text: 'active now',
                            icon: <BotIcon size={dimensions[3]} />,
                          },
                          {
                            text: 'ranchi',
                            icon: <BotIcon size={dimensions[3]} />,
                          },
                          {
                            text: 'lwskdskda sdjsj',
                            icon: <BotIcon size={dimensions[3]} />,
                          },
                          {
                            text: 'sdjksdjk',
                            icon: <BotIcon size={dimensions[3]} />,
                          },
                          {
                            text: 'sdjksjk',
                            icon: <BotIcon size={dimensions[3]} />,
                          },
                        ].map((item, index) => {
                          return (
                            <View
                              key={item.text}
                              style={[
                                styles.tagItem,
                                !index
                                  ? styles.tagItemFirst
                                  : styles.tagItemNotFirst,
                                styles.pokedYouTagItemBlack,
                              ]}
                            >
                              {item.icon}
                              <StyledText style={styles.tagText} variant="c1-m">
                                {item.text}
                              </StyledText>
                            </View>
                          );
                        })}
                      </ScrollView>
                    </View>

                    <View style={styles.pokedYouMessageContainer}>
                      <StyledText numberOfLines={3} variant="b2-m">
                        {item.matchUserActions.pokeNote}
                      </StyledText>
                    </View>
                  </LinearGradient>
                </ImageBackground>
              </TouchableOpacity>
            </React.Fragment>
          );
        })}
      </ScrollView>
    </LinearGradient>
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
      <View style={styles.blurViewContainer}>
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
