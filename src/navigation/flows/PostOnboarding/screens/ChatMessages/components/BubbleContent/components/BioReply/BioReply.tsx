import { StyledText } from '@components';
import { colors, gridSystem } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';

import styles from '../../styles';
import React from 'react';

const BioReply = ({
  prompt,
  bio,
  isSelfMessage,
}: {
  prompt?: string;
  bio?: string;
  isSelfMessage: boolean;
}) => {
  const DOT_HEIGHT = 11;
  const DOT_MARGIN_TOP = 12;
  const DOT_STRIDE = DOT_HEIGHT + DOT_MARGIN_TOP;
  const MIN_DOTS = 3;
  const [dotCount, setDotCount] = useState(MIN_DOTS);

  const onTextContentLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const height = e.nativeEvent.layout.height;
      const computed = Math.ceil(height / DOT_STRIDE);
      setDotCount(Math.max(MIN_DOTS, computed));
    },
    [DOT_STRIDE]
  );

  return (
    <View
      style={[
        styles.promptsView,
        {
          backgroundColor: isSelfMessage
            ? colors.monoVariants.chillGrey_1
            : colors.greenShades.matchRecCard,
          flexDirection: 'row',
          width: gridSystem.nestedGrid.getWidthByColumns(5),
        },
      ]}
    >
      <View
        style={{
          justifyContent: 'flex-start',
          marginRight: 8,
          alignItems: 'center',
        }}
      >
        {[...Array(dotCount)].map((_, i) => (
          <LinearGradient
            key={`dot-${i}`}
            end={{ x: 0, y: 0 }}
            start={{ x: 1, y: 0 }}
            colors={
              isSelfMessage ? ['#b2cada', '#b2cada'] : ['#CADE8A', '#CADE8A']
            }
            style={{
              width: 11.06,
              height: DOT_HEIGHT,
              borderRadius: 2.21,
              marginTop: i === 0 ? 0 : DOT_MARGIN_TOP,
            }}
          />
        ))}
      </View>
      <View style={{ flex: 1, gap: 4 }} onLayout={onTextContentLayout}>
        <StyledText
          style={[styles.text, { color: colors.typography.onyx }]}
          variant="b2-mi"
        >
          {prompt}
        </StyledText>
        <StyledText style={styles.text} variant="b2-m">
          {bio}
        </StyledText>
      </View>
    </View>
  );
};

export default React.memo(BioReply);
