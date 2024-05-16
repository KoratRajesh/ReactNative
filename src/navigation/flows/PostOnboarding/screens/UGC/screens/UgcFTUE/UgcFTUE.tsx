import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CrossIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { FueWrapper } from '@navigation/flows/PostOnboarding/components';

import { Props } from './types';
import styles from './styles';

const assetMapping = [
  {
    metaText: (
      <StyledText style={styles.text}>
        Memes uploaded in
        <StyledText style={{ color: colors._newColors.primary.yaleBlue }}>
          {` ‘my profile’ `}
        </StyledText>
        are visible to your matches
      </StyledText>
    ),
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/publish-to-my-profile.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        Show on my profile
      </StyledText>
    ),
  },
  {
    metaText: (
      <StyledText style={styles.text}>
        and help others match based on your memes
      </StyledText>
    ),
    lottie: {
      uri: 'https://vormir.schmooze.tech/app-assets/lotties/publish-on-memeverse.json',
    },
    title: (
      <StyledText style={styles.text} variant="h3">
        Post anonymously to Schmooze memeverse
      </StyledText>
    ),
  },
];

const UgcFTUE = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <ScreenFrame>
      <View style={{ flex: 1, paddingTop: Math.max(top, 48) }}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon size={dimensions[4.5]} />}
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText>{`UGC Guide`}</OutlinedText>
        </View>

        <FueWrapper
          assets={assetMapping}
          isLoading={false}
          screen="meme"
          onSubmit={navigateToPreviousScreen}
        />
      </View>
    </ScreenFrame>
  );
};

export default UgcFTUE;
