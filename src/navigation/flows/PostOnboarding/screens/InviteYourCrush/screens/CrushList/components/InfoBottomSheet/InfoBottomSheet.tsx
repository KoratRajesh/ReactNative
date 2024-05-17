import { View } from 'react-native';

import { ClockIcon, ContactIcon, StyledText } from '@components';
import { CrushData } from '@hooks';
import { colors } from '@foundation';

type Props = {
  data?: CrushData;
};

const InfoBottomSheet = ({ data }: Props) => {
  return (
    <View
      style={{
        paddingHorizontal: 20,
        gap: 20,
      }}
    >
      <StyledText
        variant="h3"
        style={{
          alignSelf: 'center',
        }}
      >
        Your crush
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          gap: 12,
        }}
      >
        <ContactIcon size={20} />
        <View
          style={{
            gap: 8,
          }}
        >
          <StyledText variant="b1-m">{data ? data.name : ''}</StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors._newColors.typography.tDisabled,
            }}
          >
            {data ? data.crushDetails.providerMeta : ''}
          </StyledText>
        </View>
      </View>
      <View
        style={{
          backgroundColor: colors._newColors.divider.dividerWhiteDiv,
          width: '100%',
          height: 1.2,
        }}
      />
      <View
        style={{
          flexDirection: 'row',
          gap: 12,
        }}
      >
        <ClockIcon />
        <View
          style={{
            gap: 8,
          }}
        >
          <StyledText>{data ? data.crushDetails.description : ''}</StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors._newColors.typography.tDisabled,
            }}
          >
            {data ? data.crushDetails.invitedDateMsg : ''}
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default InfoBottomSheet;
