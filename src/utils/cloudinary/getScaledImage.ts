interface Args {
  imageUrl: string;
  width: number;
  height?: number;
}

const getScaledImage = ({ imageUrl, width, height }: Args) => {
  const params = `c_${height ? 'thumb' : 'scale'},q_auto:good,w_${width}${
    height ? ',h_' : ''
  }${height ? height : ''}`;
  const urlFragments = imageUrl.split('/');

  let updatedUrl = '';
  for (let index = 0; index < 5; index++) {
    updatedUrl += `${urlFragments[index]}/`;
  }

  console.log(params);

  updatedUrl += `upload/${params}/${urlFragments[urlFragments.length - 2]}/${
    urlFragments[urlFragments.length - 1]
  }`;

  return updatedUrl;
};

export default getScaledImage;
