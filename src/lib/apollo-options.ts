/**
 * Options for the Mongolian pre-fill queries on edit pages.
 *
 * The EN and MN queries return the same entity (same __typename + id), so Apollo normalizes both
 * into one cache object and the later result overwrites the other language's text. These queries
 * only pre-fill the MN form fields, so they bypass the cache entirely.
 */
export const MN_QUERY_OPTIONS = { fetchPolicy: 'no-cache' } as const
