// Builds a correct URL for files in the /public folder,
// e.g. assetUrl('images/iskcon-logo.svg')
export function assetUrl(path) {
  const cleanPath = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}