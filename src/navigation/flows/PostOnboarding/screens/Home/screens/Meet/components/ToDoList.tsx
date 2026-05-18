import { DashedLine, StyledText, TickIcon } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import React from 'react';
import { StyleSheet, View } from 'react-native';

const ToDoList = ({
  list,
}: {
  list: { title: string; isCompleted: boolean }[];
}) => {
  return (
    <View>
      <DashedLine
        axis="vertical"
        dashColor={borderColor}
        dashGap={3}
        dashLength={4}
        dashThickness={1}
        style={styles.dashedView}
      />
      <View style={styles.resumeInfo}>
        {list.map((item) => (
          <View key={item.title} style={styles.resumeInfoRow}>
            <View
              style={[
                styles.tickView,
                {
                  backgroundColor: item.isCompleted
                    ? greenBg
                    : colors.typography.vampireBlack,
                },
              ]}
            >
              {item.isCompleted ? (
                <TickIcon color={colors.common.white} size={8} />
              ) : null}
            </View>
            <StyledText
              variant="b2-m"
              style={[
                styles.blueDisabledText,
                item.isCompleted && { textDecorationLine: 'line-through' },
              ]}
            >
              {item.title}
            </StyledText>
          </View>
        ))}
      </View>
    </View>
  );
};

export default React.memo(ToDoList);

const infoViewBg = '#EDF6FD14';
const greenBg = '#82A90C';
const borderColor = '#D6E5EF80';

const styles = StyleSheet.create({
  blueDisabledText: {
    color: colors.typography.blueDisabled,
  },
  dashedView: {
    bottom: 22,
    left: 17.5,
    position: 'absolute',
    top: 15,
  },
  resumeInfo: {
    backgroundColor: infoViewBg,
    borderRadius: borderRadii.sm,
    gap: dimensions[4],
    padding: dimensions[3],
  },
  resumeInfoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  tickView: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    height: 12,
    justifyContent: 'center',
    width: 12,
  },
});
