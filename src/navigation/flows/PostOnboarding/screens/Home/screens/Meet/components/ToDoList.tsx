import { DashedLine, StyledText, TickIcon } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet, View } from 'react-native';
import { memo } from 'react';

const ToDoItem = memo(
  ({ title, isCompleted }: { title: string; isCompleted: boolean }) => (
    <View style={styles.resumeInfoRow}>
      <View
        style={[
          styles.tickView,
          isCompleted ? styles.tickCompleted : styles.tickPending,
        ]}
      >
        {isCompleted ? <TickIcon color={colors.common.white} size={8} /> : null}
      </View>
      <StyledText
        style={[styles.blueDisabledText, isCompleted && styles.textCompleted]}
        variant="b2-m"
      >
        {title}
      </StyledText>
    </View>
  )
);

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
          <ToDoItem
            key={item.title}
            isCompleted={item.isCompleted}
            title={item.title}
          />
        ))}
      </View>
    </View>
  );
};

export default memo(ToDoList);

const infoViewBg = '#EDF6FD1A';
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
  textCompleted: {
    textDecorationLine: 'line-through',
  },
  tickCompleted: {
    backgroundColor: greenBg,
  },
  tickPending: {
    backgroundColor: colors.typography.vampireBlack,
  },
  tickView: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    height: 12,
    justifyContent: 'center',
    width: 12,
  },
});
