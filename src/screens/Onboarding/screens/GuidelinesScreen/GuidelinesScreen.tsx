import { Image, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ShadowOutlinedText, Stack, StyledText } from '@components';
import { Card, SmallCardContent } from './components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { Props } from './types';

const ANOTHER_PICTURE_ICON =
  'https://res.cloudinary.com/schmooze/image/upload/v1668789423/react-native-app/Onboarding%20Screen/Guidelines%20Screen/another-picture.webp';
const CHALLENGE_ICON_URL =
  'https://res.cloudinary.com/schmooze/image/upload/v1668787945/react-native-app/Onboarding%20Screen/Guidelines%20Screen/challenge.webp';
const NO_DATING_ICON_URL =
  'https://res.cloudinary.com/schmooze/image/upload/v1668787945/react-native-app/Onboarding%20Screen/Guidelines%20Screen/no-dating.webp';

Image.prefetch(ANOTHER_PICTURE_ICON);
Image.prefetch(CHALLENGE_ICON_URL);
Image.prefetch(NO_DATING_ICON_URL);

const GuidelinesScreen = ({ route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const hasInvalidProfilePic = route.params.hasInvalidProfilePic;
  const title = hasInvalidProfilePic
    ? 'Your entry is on hold'
    : 'Community Guidelines';
  const renderedTitleIcon = hasInvalidProfilePic ? (
    <Image
      resizeMode="contain"
      source={{ uri: ANOTHER_PICTURE_ICON }}
      style={styles.anotherPictureIcon}
    />
  ) : null;

  const titleCardStyle = {
    paddingTop: hasInvalidProfilePic ? dimensions[10] : dimensions[7.5],
  };

  return (
    <Stack gap={dimensions[4]} style={{ ...styles.wrapper, ...wrapperStyle }}>
      {/* TODO: Replace with back icon button */}
      <View style={{ height: dimensions[10] }} />

      {/* TODO: Fix leaking shadows outside of card component. */}
      <ScrollView style={styles.list}>
        <Stack gap={dimensions[5]}>
          {/* Try Another Picture Card */}
          <Card
            buttonColor={colors.coolMint3}
            buttonLabel="Try another picture"
            hasButton={hasInvalidProfilePic}
          >
            <View style={styles.mainCardContentWrapper}>
              {renderedTitleIcon}
              <Stack
                gap={dimensions[3]}
                style={{ ...styles.mainCardContent, ...titleCardStyle }}
              >
                <View>
                  <ShadowOutlinedText variant="h2-pro">
                    {title}
                  </ShadowOutlinedText>
                </View>
                <StyledText style={styles.mainCardDescription} variant="b2-m">
                  According to our guidelines it is mandatory to have a profile
                  picture that shows your face clearly
                </StyledText>
              </Stack>
            </View>
          </Card>

          {/* Challenge Card */}
          <Card
            buttonColor={colors.comicYellow}
            buttonLabel="Challenge"
            hasButton={hasInvalidProfilePic}
          >
            <SmallCardContent
              description="If you think your face is clearly visible, try challenging our AI"
              title="Challenge"
              icon={
                <Image
                  resizeMode="contain"
                  source={{ uri: CHALLENGE_ICON_URL }}
                  style={styles.challengeIcon}
                />
              }
            />
          </Card>

          {/* No Dating Card */}
          <Card
            buttonColor={colors.greenAccent}
            buttonLabel="Not here to date"
            hasButton={hasInvalidProfilePic}
          >
            <SmallCardContent
              description="If you are here only to swipe memes and don’t want to see matches"
              title="No Dating"
              icon={
                <Image
                  resizeMode="contain"
                  source={{ uri: NO_DATING_ICON_URL }}
                  style={styles.noDatingIcon}
                />
              }
            />
          </Card>
        </Stack>
      </ScrollView>
    </Stack>
  );
};

export { GuidelinesScreen };
