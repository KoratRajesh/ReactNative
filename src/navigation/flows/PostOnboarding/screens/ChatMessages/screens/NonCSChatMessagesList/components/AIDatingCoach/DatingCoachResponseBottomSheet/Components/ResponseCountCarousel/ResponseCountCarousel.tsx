import { BackIcon, ForwardIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { borderRadii, colors } from '@foundation';

const ResponseCountCarousel = ({ totalCount, currentIndex, onPress }) => {
  const onPressForward = () => {
    onPress('forward');
  };

  const onPressBack = () => {
    onPress('backward');
  };

  return (
    <View
      style={{
        width: '100%',
        backgroundColor: colors.primary.blueShadesBlue_10,
        borderRadius: borderRadii.full,
        padding: 20,
        flexDirection: 'row',
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
      }}
    >
      <Pressable onPress={onPressBack}>
        <BackIcon
          color={
            currentIndex === 0
              ? colors.divider.dividerBlueDiv
              : colors.primary.yaleBlue
          }
        />
      </Pressable>
      <StyledText>{currentIndex + 1}</StyledText>
      <Pressable onPress={onPressForward}>
        <ForwardIcon
          color={
            currentIndex === totalCount
              ? colors.divider.dividerBlueDiv
              : colors.primary.yaleBlue
          }
        />
      </Pressable>
    </View>
  );
};

export default ResponseCountCarousel;
