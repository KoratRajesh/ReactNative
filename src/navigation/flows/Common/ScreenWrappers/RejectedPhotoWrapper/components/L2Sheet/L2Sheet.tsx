import { View } from 'react-native';

import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import FastImage from '@d11/react-native-fast-image';

const reasons = [
  {
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/report-1.png',
    title: 'To ensure an authentic & safe dating experience on Schmooze',
    subTitle: 'It’s important to show the true you',
  },
  {
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/report-2.png',
    title: 'Users don’t feel safe matching with profiles without real photo',
    subTitle: 'They will think that it is a fake or scam profile',
  },
  {
    image:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/report-3.png',
    title: 'Profiles without clear photo are reported by other users',
    subTitle: 'As they don’t feel safe matching with such profiles',
  },
];

const L2Sheet = () => {
  const renderedReasons = reasons.map((reason) => {
    return (
      <View
        key={reason.title}
        style={{
          alignItems: 'center',
          padding: 12,
          gap: 8,
          flexDirection: 'row',
          backgroundColor: colors.primary.blueShadesBlue_10,
          borderRadius: 12,
        }}
      >
        <FastImage
          source={{ uri: reason.image }}
          style={{ aspectRatio: 1, height: 80, borderRadius: 8 }}
        />
        <View style={{ gap: 8, flex: 1 }}>
          <StyledText variant="b2-b">{reason.title}</StyledText>
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            {reason.subTitle}
          </StyledText>
        </View>
      </View>
    );
  });
  return (
    <View
      style={{
        paddingHorizontal: dimensions[5],
        paddingTop: dimensions[5],
        paddingBottom: dimensions[7],
        gap: dimensions[5],
      }}
    >
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        Why should I upload my photo?
      </StyledText>
      {renderedReasons}
    </View>
  );
};

export default L2Sheet;
