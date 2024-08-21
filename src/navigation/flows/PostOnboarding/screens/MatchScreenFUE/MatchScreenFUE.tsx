import {
  CrossIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import {
  PendingMatchQueryData,
  useAppAssets,
  useFetchInitData,
  useInitDataMutation,
} from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

import { Props } from './types';
import { View } from 'react-native';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FueWrapper } from '../../components';
import { useMemo } from 'react';

const gradientColors = ['#C8E6FA', '#E7F4FD'];

const MatchScreenFUE = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data: lottie } = useAppAssets({
    select: (data) => data.lotties['schmooze_snooze'],
  });
  const assetMapping = useMemo(() => {
    return [
      {
        metaText: null,
        lottie: {
          uri: lottie ?? '',
        },
        title: (
          <StyledText style={styles.text} variant="h3">
            Click{' '}
            <StyledText
              style={{ color: colors.semantics.aquaGreen }}
              variant="h3"
            >
              Schmooze
            </StyledText>{' '}
            if you like the profile, or{' '}
            <StyledText
              style={{ color: colors.semantics.cinnamonRed }}
              variant="h3"
            >
              Snooze
            </StyledText>{' '}
            if you don’t!
          </StyledText>
        ),
      },
    ];
  }, [lottie]);

  const queryClient = useQueryClient();
  const { mutateAsync, isLoading } = useInitDataMutation({});
  const { data: userConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const onSubmit = async () => {
    const pendingMatches = queryClient.getQueryData<PendingMatchQueryData>(
      QueryKeyGenerator.PendingMatches()
    );
    if (pendingMatches && pendingMatches.pendingMatchList.length > 0) {
      navigation.navigate('MatchSuggestion', { type: 'pending' });
    } else if (pendingMatches && pendingMatches.schmoozedYouList.length > 0) {
      navigation.navigate('MatchSuggestion', { type: 'schmooze' });
    }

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
      <View style={{ flex: 1, paddingTop: Math.max(top, 48) }}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon size={dimensions[4.5]} />}
            onPress={onSubmit}
          />
          <OutlinedText>{`Match Guide`}</OutlinedText>
        </View>
        <FueWrapper
          assets={assetMapping}
          isLoading={isLoading}
          screen="match"
          onSubmit={onSubmit}
        />
      </View>
    </ScreenFrame>
  );
};

export default MatchScreenFUE;
