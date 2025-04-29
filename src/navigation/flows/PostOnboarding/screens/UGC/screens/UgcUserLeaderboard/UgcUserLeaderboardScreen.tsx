import {
  BackWithShaftIcon,
  BookmarkIcon,
  BottomSheet,
  BottomSheetRef,
  ForwardIcon,
  LeafIcon,
  MenuHorizontalIcon,
  OutlinedText,
  ScreenFrame,
  ShareIcon,
  Show,
  StyledText,
  TopNavIconButton,
  UploadIcon,
} from '@components';
import { FlatList, Pressable, ScrollView, View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions, gradients } from '@foundation';
import { useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';

// const UgcUserLeaderboardScreen = ({ navigation }: Props) => {
const UgcUserLeaderboardScreen = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const menuSheetRef = useRef<BottomSheetRef>(null);

  // const { data: config } = useFetchInitData({
  //   select: (data) => data.userAppConfig,
  // });
  // const { mutate: initData } = useInitDataMutation();
  // const navigateToPrevScreen = () => {
  //   if (navigation.canGoBack()) {
  //     navigation.goBack();
  //   }
  // };
  const onPressMoreOptions = () => {
    menuSheetRef.current?.present();
  };

  const closeMenuAndShowTopCreators = () => {
    menuSheetRef.current?.dismiss();
  };

  const closeMenuAndShowCalculatingScore = () => {
    menuSheetRef.current?.dismiss();
    // bottomSheetRef.current?.present();
  };
  const list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const title = 'April 2025';

  const renderItem = ({ item, index }) => {
    const isSelected = index === 10;
    const isTop3 = index === 0 || index === 1 || index === 2;
    return (
      <View style={[styles.usersInfoWrap, isSelected && styles.myRankTile]}>
        <View style={styles.rankInfoView}>
          <Show when={isTop3}>
            <FastImage
              source={require('@images/match-recommendation-screen/schmoozeBadge.webp')}
              style={styles.rankBadge}
            />
          </Show>
          <StyledText style={styles.rankNumberText} variant="b2-m">
            {index}
          </StyledText>
        </View>
        <FastImage
          source={require('@images/interventions/bg-rim.webp')}
          style={styles.profilePic}
        />
        <StyledText
          style={styles.usersNameText}
          variant="b2-m"
        >{`Hello ${item}`}</StyledText>
        <StyledText style={styles.viewCountText} variant="b2-m">
          16K
        </StyledText>
      </View>
    );
  };

  return (
    <ScreenFrame colors={gradients.arcticBlue}>
      <View style={styles.wrapper}>
        <View style={[styles.headerWrapper, wrapperStyles]}>
          <TopNavIconButton
            icon={<BackWithShaftIcon color={colors.common.white} />}
            onPress={navigateToPrevScreen}
          />
          <OutlinedText>Top creators</OutlinedText>
          <Pressable style={styles.menuIcon} onPress={onPressMoreOptions}>
            <MenuHorizontalIcon
              color={colors.common.white}
              size={dimensions[5]}
            />
          </Pressable>
        </View>
        <ScrollView
          bounces={false}
          bouncesZoom={false}
          showsVerticalScrollIndicator={false}
        >
          <View>
            <LinearGradient
              colors={gradients.extraDarkBlue}
              style={styles.leaderboardBgGradient}
            />
            <View style={styles.usersListInsideWrap}>
              <View style={styles.titleView}>
                <LeafIcon color={colors.typography.blueDisabled_2} size={14} />
                <StyledText style={styles.monthTitle} variant="h3">
                  {title}
                </StyledText>
                <View style={{ transform: [{ scaleX: -1 }] }}>
                  <LeafIcon
                    color={colors.typography.blueDisabled_2}
                    size={14}
                  />
                </View>
              </View>
              <FlatList
                contentContainerStyle={styles.listWrapper}
                data={list}
                keyExtractor={(item) => item}
                renderItem={renderItem}
                scrollEnabled={false}
              />
            </View>
            <Pressable style={styles.lastMonthInfoWrap}>
              <StyledText style={styles.lastMonthInfoText}>
                Last month’s top creators
              </StyledText>
              <ForwardIcon color={colors.background.tidalGreen} size={16} />
            </Pressable>
          </View>
          <View style={styles.statsWrap}>
            <StyledText style={styles.engagementTitle} variant="h3">
              Your engagement this month
            </StyledText>
            <View style={styles.statsInsideWrap}>
              <View style={styles.statsValuesView}>
                <View style={styles.statsDetailsWrap}>
                  <View style={styles.iconStateWrap}>
                    <UploadIcon
                      color={colors.typography.blueDisabled_2}
                      size={16}
                    />
                    <StyledText style={styles.statsValueText} variant="b-ultra">
                      32
                    </StyledText>
                  </View>
                  <StyledText style={styles.lableText} variant="b2-m">
                    Memes
                  </StyledText>
                </View>
                <View style={styles.sepratorView} />
                <View style={styles.statsDetailsWrap}>
                  <View style={styles.iconStateWrap}>
                    <ShareIcon
                      color={colors.typography.blueDisabled_2}
                      size={16}
                    />
                    <StyledText style={styles.statsValueText} variant="b-ultra">
                      32
                    </StyledText>
                  </View>
                  <StyledText style={styles.lableText} variant="b2-m">
                    Shares
                  </StyledText>
                </View>
                <View style={styles.sepratorView} />
                <View style={styles.statsDetailsWrap}>
                  <View style={styles.iconStateWrap}>
                    <BookmarkIcon
                      color={colors.typography.blueDisabled_2}
                      size={16}
                    />
                    <StyledText style={styles.statsValueText} variant="b-ultra">
                      32
                    </StyledText>
                  </View>
                  <StyledText style={styles.lableText} variant="b2-m">
                    Bookmarks
                  </StyledText>
                </View>
              </View>
              <View style={styles.divider} />
              <View style={styles.usersReached}>
                <FastImage
                  source={require('@images/common/uptrend.webp')}
                  style={{ height: 16, aspectRatio: 1 }}
                />
                <StyledText style={styles.statsValueText} variant="b-ultra">
                  675
                </StyledText>
                <StyledText style={styles.lableText} variant="b2-m">
                  Users reached
                </StyledText>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
      <BottomSheet ref={menuSheetRef}>
        <View style={styles.menuSheetWrap}>
          <Pressable
            style={styles.menuOption}
            onPress={closeMenuAndShowTopCreators}
          >
            <StyledText style={styles.optionText} variant="b1-m">
              Last month’s top creators
            </StyledText>
          </Pressable>
          <View style={styles.divider} />
          <Pressable
            style={styles.menuOption}
            onPress={closeMenuAndShowCalculatingScore}
          >
            <StyledText style={styles.optionText} variant="b1-m">
              How are we calculating the score?
            </StyledText>
          </Pressable>
        </View>
      </BottomSheet>
    </ScreenFrame>
  );
};

export default UgcUserLeaderboardScreen;
