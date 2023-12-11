import { useEffect } from 'react';

import { AnalyticsManager, EventEnum } from '@managers';
import { ScreenFrame } from '@components';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

import { Props } from './types';
import { FueWrapper } from '../../../../components';
import { assetMapping } from './assets';

const gradientColors = ['#C8E6FA', '#E7F4FD'];

const MatchScreenFUE = ({ navigation }: Props) => {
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
      <FueWrapper
        assets={assetMapping}
        isLoading={isLoading}
        screen="match"
        onSubmit={onSubmit}
      />
    </ScreenFrame>
  );
};

export default MatchScreenFUE;
