import { ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

import styles from './styles';
import { Props } from './types';
import { FueWrapper } from '../../../../components';

const gradientColors = ['#C8E6FA', '#E8F4FD'];

const assetMapping = [
  {
    metaText:
      'Schmooze or Snooze this profile to swipe memes again and see more profiles',
    lottie: require('@lottie/meme-fue/meme-fue-one.json'),
    title: (
      <StyledText style={styles.text} variant="h3">
        First profile based on meme-taste
      </StyledText>
    ),
  },
  {
    metaText: 'This will send them your ‘like’',
    lottie: require('@lottie/meme-fue/meme-fue-two.json'),
    title: (
      <StyledText style={styles.text} variant="h3">
        Like the profile? Click
        <StyledText style={{ color: colors.emeraldGreen }} variant="h3">
          {` Schmooze `}
        </StyledText>
      </StyledText>
    ),
  },
  {
    metaText: '',
    lottie: require('@lottie/meme-fue/meme-fue-three.json'),
    title: (
      <StyledText style={styles.text} variant="h3">
        .. or
        <StyledText style={{ color: colors.cinnabarRed }} variant="h3">
          {` Snooze `}
        </StyledText>
        You will not see their profile again
      </StyledText>
    ),
  },
];

const MatchScreenFUE = ({ navigation }: Props) => {
  const queryClient = useQueryClient();
  const { mutateAsync, isLoading } = useInitDataMutation({
    onSuccess: () => navigation.navigate('SuggestionScreen'),
  });
  const { data: userConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const onSubmit = async () => {
    mutateAsync({ matchFUEShown: true });
    if (!userConfig) return;
    queryClient.setQueryData(
      QueryKeyGenerator.InitData(),
      (prev: InitData) => ({
        ...prev,
        userAppConfig: { ...prev.userAppConfig, matchFUEShown: true },
      })
    );
  };
  return (
    <ScreenFrame colors={gradientColors}>
      <FueWrapper
        assets={assetMapping}
        isLoading={isLoading}
        title="Welcome"
        onSubmit={onSubmit}
      />
    </ScreenFrame>
  );
};

export default MatchScreenFUE;
