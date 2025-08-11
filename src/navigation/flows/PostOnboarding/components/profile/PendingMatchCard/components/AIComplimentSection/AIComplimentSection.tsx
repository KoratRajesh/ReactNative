import { Dimensions, StyleSheet, View } from 'react-native';
import { PrimaryButton, Show, StyledText } from '@components';

import { AIResponseLoadingContainer } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/AIDatingCoach/DatingCoachResponseBottomSheet/Components';
import { BlurView } from 'expo-blur';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

const AIComplimentSection = ({
  matchAge,
  matchName,
  matchProfilePhoto,
  isVerified,
}) => {
  const CONTAINER_BG_COLOR = '#1818183D';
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
      <AIResponseLoadingContainer />
      <View
        style={{
          borderRadius: 16,
        }}
      >
        <BlurView
          intensity={100}
          tint="default"
          style={{
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            borderBottomLeftRadius: 16,
            borderBottomRightRadius: 16,
            overflow: 'hidden',
            width: Dimensions.get('window').width - 40,
          }}
        >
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
          </View>
        </BlurView>
      </View>
      <View
        style={{
          backgroundColor: CONTAINER_BG_COLOR,
          padding: 12,
          borderRadius: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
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

export default AIComplimentSection;
