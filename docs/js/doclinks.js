// Notes link to each other by their repo file names; on the Method page they
// live under different names. Map a rendered link to the doc's hash route, or
// null to leave it alone. Pure: the manifest's methodDocs carry `src`.

export function resolveDocLink(href, docs) {
  if (!href || href.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(href)) return null;
  const name = href.split("#")[0].split("/").pop();
  const doc = docs.find(d => d.src === name);
  return doc ? `#${doc.file}` : null;
}
