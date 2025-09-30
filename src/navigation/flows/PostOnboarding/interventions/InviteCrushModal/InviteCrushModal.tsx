import { View, Pressable, Image } from 'react-native';

import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { BaseButton, Show, StyledText } from '@components';

import { Props } from './types';
import styles from './styles';
import React, { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const InviteCrushModal = ({ onClose, data }: Props) => {
  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const uri = userMedia[0]?.photoUrl ?? '';
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.InviteCrushPopup,
      eventName: 'Intervention appeared',
    });
  }, []);
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <Image blurRadius={50} source={{ uri }} style={styles.image} />
        <StyledText style={styles.text} variant="h3">
          {data.title}
        </StyledText>
        <StyledText style={styles.text} variant="b2-m">
          {data.body1}
        </StyledText>
        <Show when={data.body2.length > 0}>
          <View style={styles.infoWrapper}>
            <StyledText
              variant="b2-m"
              style={{
                color: colors.greenShades.gShadesGreen_3,
                textAlign: 'center',
              }}
            >
              {data.body2}
            </StyledText>
          </View>
        </Show>
        <BaseButton label="Ok, got it" onPress={onClose} />
      </View>
    </View>
  );
};

export default React.memo(InviteCrushModal);
