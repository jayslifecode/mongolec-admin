import { describe, expect, test } from 'vitest'
import { ApolloClient, InMemoryCache, gql } from '@apollo/client'
import { MockLink } from '@apollo/client/testing'
import { MN_QUERY_OPTIONS } from './apollo-options'

const EN_DOC = gql`
  query Product($id: ID!, $language: String) {
    getProduct(id: $id, language: $language) { __typename id name }
  }
`
const MN_DOC = gql`
  query ProductMn($id: ID!) {
    getProduct(id: $id, language: "mn") { __typename id name }
  }
`
interface ProductData { getProduct: { __typename: string; id: string; name: string } }
const en: ProductData = { getProduct: { __typename: 'Product', id: '1', name: 'Rally T-shirt' } }
const mn: ProductData = { getProduct: { __typename: 'Product', id: '1', name: 'Ралли цамц' } }

function makeClient() {
  const link = new MockLink([
    { request: { query: EN_DOC, variables: { id: '1', language: 'en' } }, result: { data: en } },
    { request: { query: MN_DOC, variables: { id: '1' } }, result: { data: mn } },
  ])
  return new ApolloClient({ link, cache: new InMemoryCache() })
}

describe('Mongolian pre-fill queries', () => {
  test('without no-cache, the MN result overwrites the cached English entity (the bug)', async () => {
    const client = makeClient()
    await client.query<ProductData>({ query: EN_DOC, variables: { id: '1', language: 'en' } })
    await client.query<ProductData>({ query: MN_DOC, variables: { id: '1' } })

    const cached = client.readQuery<ProductData>({ query: EN_DOC, variables: { id: '1', language: 'en' } })
    expect(cached?.getProduct.name).toBe('Ралли цамц')
  })

  test('MN_QUERY_OPTIONS keeps the cached English entity untouched', async () => {
    const client = makeClient()
    await client.query<ProductData>({ query: EN_DOC, variables: { id: '1', language: 'en' } })
    const mnResult = await client.query<ProductData>({ query: MN_DOC, variables: { id: '1' }, ...MN_QUERY_OPTIONS })

    expect(mnResult.data?.getProduct.name).toBe('Ралли цамц')
    const cached = client.readQuery<ProductData>({ query: EN_DOC, variables: { id: '1', language: 'en' } })
    expect(cached?.getProduct.name).toBe('Rally T-shirt')
  })
})
