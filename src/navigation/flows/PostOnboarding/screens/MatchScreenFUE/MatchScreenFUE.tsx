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
import { useEffect, useMemo, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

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

  const appearedEventRef = useRef(false);
  useEffect(() => {
    if (appearedEventRef.current) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchGuide,
      eventName: 'Appeared',
    });
    appearedEventRef.current = true;
  }, []);

  const onSubmit = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchGuide,
      eventName: 'Clicked',
    });
    const pendingMatches = queryClient.getQueryData<PendingMatchQueryData>(
      QueryKeyGenerator.PendingMatches()
    );
    const parent = 'match-fue';
    if (pendingMatches && pendingMatches.pendingMatchList.length > 0) {
      navigation.navigate('MatchSuggestion', { type: 'pending', parent });
    } else {
      navigation.navigate('MatchSuggestion', { type: 'schmooze', parent });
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
