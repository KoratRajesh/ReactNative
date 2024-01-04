import { useEffect } from 'react';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  CrossIcon,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

import { Props } from './types';
import { FueWrapper } from '../../../../components';
import { assetMapping } from './assets';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const gradientColors = ['#C8E6FA', '#E7F4FD'];

const MatchScreenFUE = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();

  const queryClient = useQueryClient();
  const { mutateAsync, isLoading } = useInitDataMutation({});
  const { data: userConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const onSubmit = async () => {
    navigation.navigate('SuggestionScreen');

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

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchFtue,
      eventName: 'Appeared',
    });
  }, []);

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
