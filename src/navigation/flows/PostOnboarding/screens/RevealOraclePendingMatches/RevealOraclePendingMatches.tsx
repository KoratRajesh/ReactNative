import type { MatchProfile } from '@api/v3/matches/types';
import {
  BackWithShaftIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useOracleRevealPendingMatchesPaginated } from '@hooks';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { EventEnum } from '@managers';
import useGlobalAiSearchEvents from '@hooks/useGlobalAiSearchEvents';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
import { getAge } from '@utils';

const NUM_COLS = 2;

const RevealOraclePendingMatches = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();

  const {
    data: revealPendingMatchesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetched,
    isFetching,
  } = useOracleRevealPendingMatchesPaginated({});
  const profiles = useMemo(
    () =>
      revealPendingMatchesData?.pages.flatMap((page) => page.pendingMatches) ||
      [],
    [revealPendingMatchesData?.pages]
  );

  const listData = useMemo(
    () =>
      profiles.length % 2 !== 0
        ? ([...profiles, null] as (MatchProfile | null)[])
        : (profiles as (MatchProfile | null)[]),
    [profiles]
  );
  console.log('>>profiles', profiles);

  useEffect(() => {
    if (isFetched && !isFetching && profiles.length === 0) {
      navigation.goBack();
    }
  }, [isFetched, isFetching, navigation, profiles.length]);
  const { logEvent } = useGlobalAiSearchEvents();

  const viewabilityConfig = useRef({
    minimumViewTime: 100,
    itemVisiblePercentThreshold: 50,
  }).current;

  const screenAppearedEventsSent = useRef(false);
  useEffect(() => {
    if (!screenAppearedEventsSent.current) {
      setTimeout(() => {
        logEvent(EventEnum.MatchMakerUnreactedRevealedProfiles, 'Appeared', {
          flow: 'match_maker',
        });
      }, 300);
      screenAppearedEventsSent.current = true;
    }
  }, [logEvent]);

  const renderItem = useCallback(
    ({ item, index }: { item: MatchProfile | null; index: number }) => {
      if (!item) return <View style={{ flex: 1 }} />;
      const photoUrl = item.otherUserProfile?.userMedia?.[0]?.photoUrl;
      item.queryText = 'something somethign'; //todo amir remove this add proper bit support
      return (
        <Pressable
          style={
            index % 2 === 0
              ? {
                  flex: 1,
                  paddingLeft: dimensions[4],
                  paddingRight: dimensions[2],
                  marginTop: dimensions[8],
                }
              : {
                  flex: 1,
                  paddingRight: dimensions[4],
                  paddingLeft: dimensions[2],
                  marginTop: dimensions[8],
                }
          }
          onPress={() => {
            navigation.navigate('MatchSuggestion', {
              type: 'pending',
              parent: 'meme-swipe',
              animation: 'slide_from_bottom',
              globalSearchSelectedProfile: item,
              screenType: 'U1_ORACLE_CURATED_PENDING',
              searchQuery: item.queryText,
            });
            logEvent(EventEnum.MatchMakerUnreactedRevealedProfiles, 'Clicked', {
              flow: 'match_maker',
            });
          }}
        >
          {item.queryText ? (
            <LinearGradient
              colors={['#03253A', '#093B5D']}
              end={{ x: 0, y: 0 }}
              start={{ x: 0, y: 1 }}
              style={{
                borderRadius: borderRadii.lg,
                padding: 0.8,
                position: 'absolute',
                top: -dimensions[4],
                zIndex: 1,
                left: index % 2 == 0 ? dimensions[4] : dimensions[2],
                right: index % 2 == 1 ? dimensions[4] : dimensions[2],
              }}
            >
              <View
                style={{
                  backgroundColor: colors.typography.vampireBlack,
                  borderRadius: borderRadii.lg,
                  flexDirection: 'row',
                  paddingHorizontal: dimensions[1.5],
                  paddingVertical: dimensions[1],
                  alignItems: 'center',
                }}
              >
                <StyledText
                  numberOfLines={1}
                  variant="b2-m"
                  style={{
                    color: colors.typography.typoWhite,
                    borderRadius: borderRadii.lg,
                    marginLeft: dimensions[1],
                    flexShrink: 1,
                  }}
                >
                  {item.queryText}
                </StyledText>
              </View>
            </LinearGradient>
          ) : null}
          <FastImage
            source={{ uri: photoUrl }}
            style={{
              backgroundColor: colors.background.arcticBlue,

              flex: 1,
              height: 180,
              ...(item.queryText
                ? {
                    borderBottomLeftRadius: borderRadii.lg,
                    borderBottomRightRadius: borderRadii.lg,
                  }
                : { borderRadius: borderRadii.lg, marginTop: dimensions[4] }),
            }}
          />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: dimensions[2],
            }}
          >
            <StyledText
              numberOfLines={1}
              style={{ color: colors.typography.typoSecondary }}
              variant="c1-m"
            >
              {item.otherUserProfile?.firstName},{' '}
              {getAge(new Date(item.otherUserProfile?.dob))}
            </StyledText>
            {!!item.otherUserProfile?.isProfileVerified && (
              <FastImage
                source={require('@images/profile-verification-screen/verified-icon.webp')}
                style={{
                  width: dimensions[4],
                  height: dimensions[4],
                  marginLeft: dimensions[1],
                }}
              />
            )}
          </View>
        </Pressable>
      );
    },
    [navigation, logEvent]
  );

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#050505', '#04111B', '#06292D']}
          end={{ x: 0, y: 0 }}
          start={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <FastImage
          source={require('@images/common/voice-input-bg.webp')}
          style={styles.bgImage}
        />
        <View
          style={[
            styles.container,
            { paddingTop: Math.max(top, dimensions[12]) },
          ]}
        >
          <View style={styles.header}>
            <TopNavIconButton
              size="md"
              icon={
                <View
                  style={{
                    padding: dimensions[1.5],
                    borderRadius: borderRadii.full,
                    borderColor: colors.divider.dividerDark,

                    borderWidth: 1,
                  }}
                >
                  <BackWithShaftIcon
                    color={colors.common.white}
                    size={dimensions[4]}
                  />
                </View>
              }
              onPress={navigation.goBack}
            />
            <StyledText
              style={{ color: colors.typography.typoWhite }}
              variant="b1-m"
            >
              Revealed profiles (
              {revealPendingMatchesData?.pages?.[0]?.pendingMatchesCountTotal ||
                profiles.length}
              )
            </StyledText>
          </View>
          <FlatList
            contentContainerStyle={styles.flatListContent}
            data={listData}
            numColumns={NUM_COLS}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            viewabilityConfig={viewabilityConfig}
            keyExtractor={(item, index) =>
              item
                ? item.otherUserProfile.userId.toString()
                : `placeholder-${index}`
            }
            onEndReachedThreshold={0.5}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) {
                fetchNextPage();
              }
            }}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  bgImage: {
    aspectRatio: 1.36,
    left: 0,
    opacity: 0.7,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  container: {
    flex: 1,
  },
  flatListContent: {
    paddingBottom: dimensions[10],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
    width: '100%',
  },
  wrapper: {
    flex: 1,
  },
});

export default RevealOraclePendingMatches;
