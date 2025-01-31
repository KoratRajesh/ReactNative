import { InitWatchlist, InitWatchlistRaw } from '@types';

const transformBingelist = (rawData: InitWatchlistRaw): InitWatchlist => {
  return {
    externalId: rawData.external_id,
    externalSource: rawData.external_source,
    thumbnailUrl: rawData.thumbnail_url,
    name: rawData.name,
    regions: rawData.regions,
    subtype: rawData.subtype,
    title: rawData.title,
    type: rawData.type,
  };
};

export default transformBingelist;
