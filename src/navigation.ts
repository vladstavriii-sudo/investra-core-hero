const fullSite = 'https://vladstavriii-sudo.github.io/investra-core-site/';

export function navigationHref(target: string) {
  const local = target === 'reviews' || target === 'platform';
  return local ? `#${target}` : `${fullSite}#${target}`;
}
