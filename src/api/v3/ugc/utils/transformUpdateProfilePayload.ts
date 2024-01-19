import { UpdateUgcProfilePayload, UpdateUgcProfilePayloadRaw } from '../types';

const transformUpdateProfilePayload = (
  payload: UpdateUgcProfilePayload
): UpdateUgcProfilePayloadRaw => {
  return {
    publish_sources_pref: payload.publishSourcesPref.map((source) => ({
      id: source.id,
      is_selected: source.isSelected,
    })),
  };
};

export default transformUpdateProfilePayload;
