import RNFetchBlob from 'rn-fetch-blob';

const getLocalMediaData = async (args: {
  url: string;
  type: 'image' | 'video';
  includeBase64?: boolean;
}) => {
  const resp = await RNFetchBlob.config({ fileCache: true }).fetch(
    'GET',
    args.url
  );

  let base64: string | undefined;
  if (args.includeBase64) {
    const base64Data = await resp.readFile('base64');
    await RNFetchBlob.fs.unlink(resp.path());
    base64 =
      args.type === 'image'
        ? 'data:image/png;base64,' + base64Data
        : 'data:video/mp4;base64,' + base64Data;
  }

  const filePath = `file://${resp.path()}`;

  return { base64, filePath };
};

export default getLocalMediaData;
