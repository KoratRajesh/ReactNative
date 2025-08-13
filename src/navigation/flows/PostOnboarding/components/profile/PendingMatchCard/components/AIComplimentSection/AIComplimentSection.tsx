import {
  BaseButton,
  PrimaryButton,
  RefreshIcon,
  Show,
  StyledText,
} from '@components';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { QueryKeyGenerator, convertBase100ToHex } from '@utils';
import { useMemo, useRef, useState } from 'react';

import { BlurView } from 'expo-blur';
import Bullets from '@components/oasis/Carousel/Bullets';
import FastImage from '@d11/react-native-fast-image';
import LoadingContainer from './components/LoadingContainer';
import { colors } from '@foundation';
import { useGetAIComplimentQuery } from '@hooks';
import { useQueryClient } from '@providers';
import { useSharedValue } from 'react-native-reanimated';

const CONTAINER_BG_COLOR = '#1818183D';
const DIVIDER_COLOR = '#2F583D';
const AIComplimentSection = ({
  matchAge,
  matchName,
  matchProfilePhoto,
  isVerified,
  matchUserId,
  navigateToComplimentScreen,
}) => {
  const [enabled, setEnabled] = useState(false);
  const sharedActiveIndex = useSharedValue(0);
  const queryClient = useQueryClient();
  const { data, refetch, isRefetching } = useGetAIComplimentQuery({
    otherUserId: matchUserId,
    enabled: true,
  });

  const flatListRef = useRef<FlatList>(null);

  const [retryCount, setRetryCount] = useState(0);

  const onPressGenerateCompliment = () => {
    setEnabled(true);
    refetch();
  };
  console.log(data);
  const complimentList = useMemo(() => {
    return data?.compliments.slice(0, retryCount + 1) ?? [];
  }, [data, retryCount]);

  const onPressRetryCompliment = () => {
    const count = retryCount + 1;
    setRetryCount((prev) => prev + 1);
    setTimeout(() => {
      const indexCount = count;
      flatListRef.current?.scrollToIndex({
        index: indexCount,
        animated: true,
      });
    }, 500);

    // refetch();
  };

  return (
    <View
      style={{
        gap: 12,
        alignItems: 'center',
        padding: 20,
      }}
    >
      <FastImage
        source={require('@images/match-recommendation-screen/ai-compliment-bg.webp')}
        style={{
          ...StyleSheet.absoluteFillObject,
        }}
      />
      <StyledText
        variant="h4"
        style={{
          color: colors.common.white,
        }}
      >
        Get AI&apos;s help to compliment
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
        }}
      >
        <FastImage
          source={{ uri: matchProfilePhoto }}
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
          }}
        />

        <StyledText
          variant="b2-m"
          style={{
            color: colors.common.white,
          }}
        >
          {matchName}, {matchAge}
        </StyledText>
        <Show when={isVerified}>
          <FastImage
            source={require('@images/profile-verification-screen/verified-icon.webp')}
            style={{
              width: 16,
              height: 16,
            }}
          />
        </Show>
      </View>

      <View
        style={{
          borderRadius: 16,
        }}
      >
        <BlurView intensity={100} style={styles.blurContainer} tint="default">
          {!isRefetching && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 12,
                gap: 4,
              }}
            >
              <View
                style={{
                  backgroundColor: colors.common.white,
                  height: 16,
                  width: 16,
                  borderRadius: 8,
                  padding: 2,
                }}
              >
                <FastImage
                  source={require('@images/ai-bot-screen/ai-bot.webp')}
                  style={{
                    height: 12,
                    width: 12,
                  }}
                />
              </View>
              <StyledText
                style={{
                  color: colors.common.white,
                }}
              >
                Schmooze AI
              </StyledText>
            </View>
          )}
          {enabled && complimentList.length > 0 && !isRefetching ? (
            <View
              style={{
                gap: 12,
                alignItems: 'center',
                backgroundColor: colors.common.white + convertBase100ToHex(80),
                padding: 4,
                flex: 1,
              }}
            >
              <FlatList
                ref={flatListRef}
                horizontal
                pagingEnabled
                data={complimentList}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View
                    style={{
                      width: Dimensions.get('screen').width - 48,
                      paddingHorizontal: 10,
                    }}
                  >
                    <StyledText>{item}</StyledText>
                  </View>
                )}
                onMomentumScrollEnd={({ nativeEvent }) => {
                  const index = Math.round(
                    nativeEvent.contentOffset.x /
                      (Dimensions.get('screen').width - 48)
                  );
                  sharedActiveIndex.value = index;
                }}
              />

              <Bullets
                activeIndex={sharedActiveIndex}
                color={colors.primary.yaleBlue}
                count={complimentList.length}
                disabledColor={
                  colors.typography.vampireBlack + convertBase100ToHex(16)
                }
              />
              <View style={styles.divider} />
              <Pressable
                style={styles.retryContainer}
                onPress={onPressRetryCompliment}
              >
                <RefreshIcon color={colors.primary.yaleBlue} size={20} />
                <StyledText
                  style={{
                    color: colors.primary.yaleBlue,
                  }}
                >
                  Retry
                </StyledText>
                <BaseButton
                  label="Use this"
                  size="sm"
                  onPress={() => {
                    queryClient.setQueryData(
                      QueryKeyGenerator.PopulateChatInput(),
                      () => {
                        return {
                          text: complimentList[sharedActiveIndex.value]?.trim(),
                        };
                      }
                    );
                    navigateToComplimentScreen();
                  }}
                />
              </Pressable>
            </View>
          ) : null}
          {!enabled && !isRefetching && (
            <View
              style={{
                backgroundColor: colors.common.white + convertBase100ToHex(80),
                padding: 12,
              }}
            >
              <StyledText>
                saldfj lasfjlsdafjlsd sdlkfjsdlf jsldkjf lsdkjlsdkf sdlkfj
                sdlkfj sdlkfj sldkfjlk sdfklj sdklfj lsdjflsdj lksdj fl sajkdh
                aksjdh askjdh askjdh kash daskjh dk
              </StyledText>
              <BlurView
                intensity={20}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
              />
              <View
                style={{
                  width: '80%',
                  position: 'absolute',
                  top: '50%',
                  alignSelf: 'center',
                }}
              >
                <PrimaryButton
                  label="Generate compliment"
                  size="md"
                  onPress={onPressGenerateCompliment}
                />
              </View>
            </View>
          )}
        </BlurView>
        {isRefetching ? <LoadingContainer /> : null}
      </View>
      <View style={styles.infoContainer}>
        <FastImage
          source={require('@images/meme-swipe-screen/bulb.webp')}
          style={{
            width: 16,
            height: 16,
          }}
        />
        <StyledText
          variant="c1-m"
          style={{
            color: colors.common.white,
          }}
        >
          Compliments are{' '}
          <StyledText
            variant="c1-m"
            style={{
              color: colors.greenShades.matchRecCard,
            }}
          >
            3x more{' '}
          </StyledText>{' '}
          likely to get a match!
        </StyledText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  blurContainer: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
    width: Dimensions.get('window').width - 40,
  },
  divider: {
    backgroundColor: DIVIDER_COLOR,
    height: 1,
    width: '100%',
  },
  infoContainer: {
    alignItems: 'center',
    backgroundColor: CONTAINER_BG_COLOR,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  retryContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end',
    marginBottom: 8,
    padding: 8,
    width: '100%',
  },
});

export default AIComplimentSection;
