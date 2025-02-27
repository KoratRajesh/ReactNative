import { useCallback, useRef } from 'react';
import {
  useFetchInitData,
  useInitDataMutation,
  useSendFacebookEventMutation,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager } from '@managers';

const useSendAdEvents = () => {
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const { mutate: initMutate } = useInitDataMutation();

  const { mutate: facebookMutate } = useSendFacebookEventMutation({});

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({ pauseStatus: data.pauseStatus, gender: data.gender }),
  });

  const sentEventRef = useRef(false);
  const sendEvents = useCallback(() => {
    if (
      userAppConfig &&
      !sentEventRef.current &&
      !userAppConfig.adEvents['payment_event_sent']
    ) {
      sentEventRef.current = true;
      initMutate({
        adEvents: {
          ...userAppConfig.adEvents,
          payment_event_sent: true,
        },
      });
      if (
        userAppConfig.activityDateSet.length <= 2 &&
        !userAppConfig.adEvents['d01_payment_event_sent']
      ) {
        facebookMutate({
          eventName: 'd01_paid_user',
        });
        facebookMutate({
          eventName: 'purchased_in_app',
        });
        AnalyticsManager.registerAdsEvent('d01_paid_user');
        AnalyticsManager.registerAdsEvent('purchased_in_app');

        if (userData?.gender != 'Non-Binary') {
          facebookMutate({
            eventName: `d01_${userData?.gender}_paid_user`,
          });
          AnalyticsManager.registerAdsEvent(
            `d01_${userData?.gender}_paid_user`.toLowerCase()
          );
          facebookMutate({
            eventName: `${userData?.gender}_purchased_in_app`,
          });
          AnalyticsManager.registerAdsEvent(
            `${userData?.gender}_purchased_in_app`.toLowerCase()
          );
        }
      } else {
        facebookMutate({
          eventName: 'purchased_in_app',
        });
        AnalyticsManager.registerAdsEvent('purchased_in_app');
        facebookMutate({
          eventName: `${userData?.gender}_purchased_in_app`,
        });
        AnalyticsManager.registerAdsEvent(
          `${userData?.gender}_purchased_in_app`.toLowerCase()
        );
      }
    }
  }, [facebookMutate, initMutate, userAppConfig, userData?.gender]);

  return { sendEvents };
};

export default useSendAdEvents;
