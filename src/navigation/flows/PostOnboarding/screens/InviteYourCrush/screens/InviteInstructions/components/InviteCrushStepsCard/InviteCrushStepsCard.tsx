import { DashedLine, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { Fragment } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

const assetMapping = [
  {
    image: require('@images/invite-crush/send-message-crush.webp'),
    title: 'Send an anonymous invite through Schmooze',
  },

  {
    image: require('@images/invite-crush/crush-joins.webp'),
    title: 'Crush accepts and joins schmooze',
  },
  {
    image: require('@images/invite-crush/meme-compatible.webp'),
    title: 'You are compatible based on meme swipes',
  },
  {
    image: require('@images/invite-crush/schmooze-crush.webp'),
    title: 'You can schmooze your crush',
  },
];

const InviteCrushStepsCard = () => {
  return (
    <PaddedWrapper>
      <View
        style={{
          borderRadius: 20,
          backgroundColor: colors._newColors.others.blueL5,
          padding: 16,
          marginTop: 12,
          marginBottom: 24,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <FastImage
            source={require('@images/invite-crush/how-it-works.webp')}
            style={{
              height: 20,
              width: 20,
            }}
          />
          <StyledText variant="h4">How it works</StyledText>
        </View>
        {assetMapping.map((asset, index) => {
          return (
            <Fragment key={asset.title}>
              <InstructionTile image={asset.image} title={asset.title} />
              {index !== assetMapping.length - 1 && <DottedLine />}
            </Fragment>
          );
        })}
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
          color: colors._newColors.typography.onyx,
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
        dashColor={colors._newColors.divider.dividerBlueDiv}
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
  return (
    <LinearGradient
      colors={['#C5E5F9', '#B9DFF8']}
      style={{ paddingHorizontal: dimensions[5] }}
    >
      {children}
    </LinearGradient>
  );
};
