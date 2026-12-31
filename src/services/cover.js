const ICON_NAME = /(favicon|apple-touch-icon|android-chrome|mstile)[^/]*$|\/(app-|site-)?icon[-_x\d]*\.\w+$|\.ico$/i;
const MAX_LOGO_SIZE = 400;
const MAX_LOGO_RATIO = 1.25;

/**
 * @param {{ image: string|null, favicon: string|null }} bookmark
 * @returns {boolean}
 */
export const isIconUrl = ({ image, favicon }) => {
  if (!image) return false;
  return image === favicon || ICON_NAME.test(image.split(/[?#]/)[0]);
};

/**
 * @param {number} width
 * @param {number} height
 * @returns {boolean}
 */
export const isLogoSize = (width, height) => Math.max(width, height) <= MAX_LOGO_SIZE
  && Math.max(width / height, height / width) <= MAX_LOGO_RATIO;
