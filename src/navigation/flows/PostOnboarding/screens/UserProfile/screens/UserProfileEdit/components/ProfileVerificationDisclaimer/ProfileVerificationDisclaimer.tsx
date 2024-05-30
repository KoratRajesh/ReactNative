import { BaseButton, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useAppAssets } from '@hooks';
import { convertBase100ToHex } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import { Linking, Pressable, View, Text } from 'react-native';

const ProfileVerificationDisclaimer = ({ onPressClose, onPressNavigate }) => {
  const { data: metaLinks } = useAppAssets({ select: (data) => data.meta });
  return (
    <Pressable
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.common.black + convertBase100ToHex(40),
        padding: 20,
      }}
      onPress={onPressClose}
    >
      <View
        style={{
          backgroundColor: colors.common.white,
          padding: 20,
          width: '100%',
          borderRadius: borderRadii['sm'],
          alignItems: 'center',
          gap: 20,
        }}
      >
        <AnimatedLottieView
          autoPlay
          cacheComposition={false}
          source={require('@lottie/profile-verification/get-verified.json')}
          style={{
            width: 120,
            height: 120,
          }}
        />
        <StyledText variant="h3">Get Verified</StyledText>

        <View
          style={{
            padding: 12,
            backgroundColor: colors.others.coolMint3,
            flexDirection: 'row',
            borderRadius: borderRadii['sm'],
            justifyContent: 'center',
            alignItems: 'center',
            gap: dimensions[2],
          }}
        >
          <View
            style={{
              padding: 6,
              backgroundColor: colors.common.white,
              justifyContent: 'center',
              alignItems: 'center',
              alignContent: 'center',
              borderRadius: borderRadii['sm'],
            }}
          >
            <Text
              style={{
                alignSelf: 'center',
                fontSize: 20,
                lineHeight: 27,
              }}
            >
              🧲
            </Text>
          </View>
          <StyledText
            variant="b2-m"
            style={{
              flex: 1,
              flexWrap: 'wrap',
            }}
          >
            Schmoozers with verified profiles get more matches
          </StyledText>
        </View>
        <View
          style={{
            padding: 12,
            width: '100%',
            backgroundColor: colors.others.coolMint3,
            flexDirection: 'row',
            alignContent: 'center',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: borderRadii['sm'],
            gap: dimensions[2],
          }}
        >
          <View
            style={{
              height: 40,
              padding: 6,
              backgroundColor: colors.common.white,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: borderRadii['sm'],
            }}
          >
            <Text
              style={{
                alignSelf: 'center',
                fontSize: 22,
                lineHeight: 27,
                flex: 1,
                flexWrap: 'wrap',
              }}
            >
              🔒
            </Text>
          </View>
          <StyledText
            variant="b2-m"
            style={{
              flex: 1,
              flexWrap: 'wrap',
            }}
          >
            Verification selfie will be private and never shown in your profile
          </StyledText>
        </View>

        <Pressable
          onPress={async () => {
            await Linking.openURL(metaLinks?.privacyPolicy ?? '');
          }}
        >
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
            View Privacy Policy {'>'}
          </StyledText>
        </Pressable>
        <View style={{ width: '100%' }}>
          <BaseButton
            label="Continue"
            size="lg"
            onPress={() => {
              onPressNavigate();
            }}
          />
        </View>
        {/* <Button title="Close" onPress={() => setModalVisible(false)} /> */}
      </View>
    </Pressable>
  );
};

export default ProfileVerificationDisclaimer;
