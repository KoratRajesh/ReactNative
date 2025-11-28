import React from 'react';
import { View } from 'react-native';
import { AiProductCopilotModalData } from './types';
import { StyledText } from '@components';
import { dimensions } from '@foundation';
import { MediaPlayer } from './FirstProfileModal';
const AiProductModal = React.memo(
  ({ data }: { data: AiProductCopilotModalData }) => {
    if (!data) {
      return null;
    }
    return (
      <View style={{ paddingHorizontal: dimensions[5] }}>
        <StyledText>{data.title}</StyledText>
        {!!data.media && (
          <View
            style={{
              width: 180,
              height: 302,
              marginTop: dimensions[6],
              alignSelf: 'center',
            }}
          >
            <MediaPlayer media={data.media} />
          </View>
        )}
      </View>
    );
  }
);

export default AiProductModal;
