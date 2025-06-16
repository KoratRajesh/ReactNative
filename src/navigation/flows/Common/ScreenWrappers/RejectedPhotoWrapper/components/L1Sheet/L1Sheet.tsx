import { View } from 'react-native';

import { Divider, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Fragment } from 'react';

const reasons = [
  'Your face is not visible clearly',
  'Quality of the image is too poor to detect your face',
  'The uploaded photo is not human',
];

const L1Sheet = () => {
  const renderedReasons = reasons.map((reason, index) => {
    const isLast = index === reasons.length - 1;
    return (
      <Fragment key={reason}>
        <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
          {reason}
        </StyledText>
        <Show when={!isLast}>
          <Divider color={colors.divider.dividerWhiteDiv} />
        </Show>
      </Fragment>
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
        Your photo might be rejected because...
      </StyledText>
      <View style={{ gap: dimensions[3] }}>{renderedReasons}</View>
    </View>
  );
};

export default L1Sheet;
