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
import { useAppAssets } from '@hooks';
import { useMemo } from 'react';

const UgcFTUE = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const { data: lotties } = useAppAssets({
    select: (data) => ({
      publishMemeverse: data.lotties['publish-on-memeverse'],
      publishProfile: data.lotties['publish-to-my-profile'],
    }),
  });

  const assetMapping = useMemo(() => {
    return [
      {
        metaText: (
          <StyledText style={styles.text}>
            Memes uploaded in
            <StyledText style={{ color: colors.primary.yaleBlue }}>
              {` ‘my profile’ `}
            </StyledText>
            are visible to your matches
          </StyledText>
        ),
        lottie: {
          uri: lotties?.publishProfile ?? '',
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
          uri: lotties?.publishMemeverse ?? '',
        },
        title: (
          <StyledText style={styles.text} variant="h3">
            Post anonymously to Schmooze memeverse
          </StyledText>
        ),
      },
    ];
  }, [lotties?.publishMemeverse, lotties?.publishProfile]);

  return (
    <ScreenFrame>
      <View style={{ flex: 1, paddingTop: Math.max(top, 48) }}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon size={dimensions[4.5]} />}
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText>{`Upload Guide`}</OutlinedText>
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
