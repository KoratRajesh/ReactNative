import { PrimaryButton, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { View } from 'react-native';
import { CallTimeEndedProps } from './types';

const CallTimeEnded = ({
  title,
  infoIcon,
  infoText,
  onExtendCall,
  buttonLabel,
  icon,
}: CallTimeEndedProps) => {
  return (
    <View
      style={{
        backgroundColor: colors.primary.blueShadesBlue_0,
        paddingVertical: dimensions[5],
        paddingHorizontal: dimensions[4],
        marginHorizontal: dimensions[5],
        borderRadius: borderRadii.md,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {icon}
      <StyledText
        variant="h4"
        style={{
          color: colors.common.white,
          marginTop: dimensions[5],
          textAlign: 'center',
        }}
      >
        {title}
      </StyledText>
      <View style={{ height: dimensions[5] }} />
      <PrimaryButton label={buttonLabel} onPress={onExtendCall} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: dimensions[3],
        }}
      >
        {infoIcon}
        <StyledText
          style={{ color: colors.typography.blueDisabled_2 }}
          variant="c1-m"
        >
          {infoText}
        </StyledText>
      </View>
    </View>
  );
};

export default CallTimeEnded;
