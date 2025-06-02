import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';
import { useFetchInitData } from '@hooks';
import { useMemo } from 'react';

const lightBlack = '#1B1B1B';

const UnlockedInsightsUsersRow = ({ variant }: Props) => {
  const { data: insightsConfig } = useFetchInitData({
    select: (data) => data.insightsConfig,
  });
  const unlockedText = insightsConfig?.emptyStateText;
  const images = useMemo(() => {
    return insightsConfig?.emptyStateImages ?? [];
  }, [insightsConfig?.emptyStateImages]);

  const userPhotos = useMemo(() => {
    return images.map((photo, index) => {
      return (
        <FastImage
          key={index}
          source={{ uri: photo }}
          style={[
            styles.avatar,
            {
              borderColor:
                variant === 'black'
                  ? lightBlack
                  : colors.primary.blueShadesBlue_10,
              zIndex: -index,
              transform: [{ translateX: -index * dimensions[1] }],
            },
          ]}
        />
      );
    });
  }, [images, variant]);

  return (
    <Show when={!!insightsConfig}>
      <View
        style={[
          styles.unlockedInfo,
          {
            backgroundColor:
              variant === 'black'
                ? lightBlack
                : colors.primary.blueShadesBlue_10,
          },
        ]}
      >
        <Show when={images.length > 0}>
          <View
            style={[
              styles.avatarRow,
              {
                marginRight: -((userPhotos.length - 1) * 4),
              },
            ]}
          >
            {userPhotos}
          </View>
        </Show>
        <StyledText
          variant="c1-m"
          style={{
            color:
              variant === 'black'
                ? colors.common.white
                : colors.typography.onyx,
          }}
        >
          {unlockedText}
        </StyledText>
      </View>
    </Show>
  );
};

export default UnlockedInsightsUsersRow;
