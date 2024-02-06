import { DashedLine, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

const InviteCrushStepsCard = () => {
  return (
    <PaddedWrapper>
      <View
        style={{
          borderRadius: 20,
          backgroundColor: colors.blueL5,
          padding: 16,
          marginTop: 20,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            marginVertical: 12,
            alignItems: 'center',
            gap: 8,
          }}
        >
          <FastImage
            source={require('@images/invite-crush/how-it-works.webp')}
            style={{
              height: 20,
              width: 20,
            }}
          />
          <StyledText>How it works</StyledText>
        </View>
        <InstructionTile
          image={require('@images/invite-crush/send-message-crush.webp')}
          title={`Send an anonymous invite through Schmooze`}
        />
        <DottedLine />
        <InstructionTile
          image={require('@images/invite-crush/crush-joins.webp')}
          title={`Crush accepts and joins schmooze`}
        />
        <DottedLine />
        <InstructionTile
          image={require('@images/invite-crush/meme-compatible.webp')}
          title={`You are compatible based on meme swipes`}
        />
        <DottedLine />
        <InstructionTile
          image={require('@images/invite-crush/schmooze-crush.webp')}
          title={`You can schmooze your crush`}
        />
      </View>
    </PaddedWrapper>
  );
};

export default InviteCrushStepsCard;

const InstructionTile = ({ title, image }) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 12,
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <FastImage
        resizeMode="contain"
        source={image}
        style={{
          width: 32,
          height: 32,
        }}
      />
      <StyledText
        variant="b2-m"
        style={{
          flex: 1,
          color: colors.onyxBlue,
        }}
      >
        {title}
      </StyledText>
    </View>
  );
};

const DottedLine = () => {
  return (
    <View
      style={{
        height: 20,

        width: 32,
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <DashedLine
        axis="vertical"
        dashColor={colors.dividerColor}
        dashGap={2}
        dashLength={5}
        dashStyle={{
          borderRadius: 1.2,
        }}
        style={{
          flex: 1,
        }}
      />
    </View>
  );
};

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: dimensions[5] }}>{children}</View>;
};
