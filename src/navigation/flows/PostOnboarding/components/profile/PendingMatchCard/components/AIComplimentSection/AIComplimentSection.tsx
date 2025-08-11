import { BaseButton, RefreshIcon, Show, StyledText } from '@components';
import { Dimensions, StyleSheet, View } from 'react-native';

import { BlurView } from 'expo-blur';
import Bullets from '@components/oasis/Carousel/Bullets';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { useSharedValue } from 'react-native-reanimated';

const CONTAINER_BG_COLOR = '#1818183D';
const DIVIDER_COLOR = '#2F583D';
const AIComplimentSection = ({
  matchAge,
  matchName,
  matchProfilePhoto,
  isVerified,
}) => {
  const sharedActiveIndex = useSharedValue(0);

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
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 12,
            }}
          >
            <FastImage />
            <StyledText
              style={{
                color: colors.common.white,
              }}
            >
              Schmooze AI
            </StyledText>
          </View>
          <View
            style={{
              gap: 12,
              alignItems: 'center',
              backgroundColor: colors.common.white + convertBase100ToHex(80),
              padding: 4,
            }}
          >
            <StyledText
              style={{
                textAlign: 'center',
              }}
            >{`Oh you like diljit as well! Wanna be my fsfjkkaslfj to my sjdkasj kdjkas `}</StyledText>
            <Bullets
              activeIndex={sharedActiveIndex}
              color={colors.primary.yaleBlue}
              count={3}
            />
            <View style={styles.divider} />
            <View style={styles.retryContainer}>
              <RefreshIcon color={colors.primary.yaleBlue} size={20} />
              <StyledText
                style={{
                  color: colors.primary.yaleBlue,
                }}
              >
                Retry
              </StyledText>
              <BaseButton label="Use this" size="sm" onPress={() => {}} />
            </View>
          </View>
          {/* <View
            style={{
              backgroundColor: colors.common.white + convertBase100ToHex(80),
              padding: 12,
            }}
          >
            <StyledText>
              saldfj lasfjlsdafjlsd sdlkfjsdlf jsldkjf lsdkjlsdkf sdlkfj sdlkfj
              sdlkfj sldkfjlk sdfklj sdklfj lsdjflsdj lksdj fl sajkdh aksjdh
              askjdh askjdh kash daskjh dk
            </StyledText>
            <View
              style={{
                width: '80%',
              }}
            >
              <PrimaryButton
                label="Generate compliment"
                size="md"
                onPress={() => {}}
              />
            </View>
          </View> */}
        </BlurView>
        {/* <LoadingContainer /> */}
      </View>
      <View style={styles.infoContainer}>
        <FastImage
          source={require('@images/meme-swipe-screen/bulb.webp')}
          style={{
            width: 16,
            height: 16,
          }}
        />
        <StyledText>Compliments are 3x more likely to get a match!</StyledText>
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
    marginBottom: 12,
    padding: 8,
    width: '100%',
  },
});

export default AIComplimentSection;
