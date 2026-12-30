import { describe, expect, it, vi } from 'vitest'
import { AutocompleteCommand, GeocodeCommand, GetPlaceCommand } from '@aws-sdk/client-geo-places'
import { pickAddress, suggestAddresses, toPickedAddress } from './places'

const sender = (output: unknown) => ({ send: vi.fn(async () => output) })

describe('suggestAddresses', () => {
  it('completes a partial street in the checkout country', async () => {
    const places = sender({
      ResultItems: [
        { PlaceId: 'p1', Address: { Label: 'Main St, Springfield, IL 62701, United States' } },
        { PlaceId: '', Address: { Label: 'No id, so it cannot be picked' } },
      ],
    })
    expect(await suggestAddresses(places, 'Main St Spr', 'us')).toEqual([
      { id: 'p1', label: 'Main St, Springfield, IL 62701' },
    ])
    const command = places.send.mock.calls[0]?.[0] as unknown as AutocompleteCommand
    expect(command).toBeInstanceOf(AutocompleteCommand)
    expect(command.input.Filter?.IncludeCountries).toEqual(['USA'])
    expect(command.input.IntendedUse).toBe('SingleUse')
  })

  it('geocodes once a house number is typed, so the number is kept', async () => {
    const places = sender({ ResultItems: [] })
    await suggestAddresses(places, '12 Rizal St', 'ph')
    const command = places.send.mock.calls[0]?.[0] as unknown as GeocodeCommand
    expect(command).toBeInstanceOf(GeocodeCommand)
    expect(command.input.Filter?.IncludeCountries).toEqual(['PHL'])
    // A ZIP code or town has no street, so picking one would leave the Address field empty.
    expect(command.input.Filter?.IncludePlaceTypes).toEqual([
      'PointAddress',
      'InterpolatedAddress',
      'Street',
    ])
  })

  it('looks up the area when only a ZIP code is typed', async () => {
    const places = sender({ ResultItems: [] })
    await suggestAddresses(places, '49321', 'us')
    const command = places.send.mock.calls[0]?.[0] as unknown as GeocodeCommand
    expect(command).toBeInstanceOf(GeocodeCommand)
    expect(command.input.Filter?.IncludePlaceTypes).toEqual(['PostalCode'])
  })

  it('searches both shop countries for a supplier address', async () => {
    const places = sender({ ResultItems: [] })
    await suggestAddresses(places, 'Ayala Ave', 'any')
    const command = places.send.mock.calls[0]?.[0] as unknown as AutocompleteCommand
    expect(command.input.Filter?.IncludeCountries).toEqual(['USA', 'PHL'])
  })

  it('asks nothing for a country the shop does not ship to', async () => {
    const places = sender({ ResultItems: [] })
    expect(await suggestAddresses(places, 'Main St', 'ca')).toEqual([])
    expect(places.send).not.toHaveBeenCalled()
  })
})

describe('picking an address', () => {
  it('splits a US address into the checkout fields', async () => {
    const places = sender({
      Address: {
        AddressNumber: '350',
        Street: 'Fifth Ave',
        Locality: 'New York',
        Region: { Code: 'NY', Name: 'New York' },
        PostalCode: '10118-0110',
      },
    })
    expect(await pickAddress(places, 'p1', 'us')).toEqual({
      address_1: '350 Fifth Ave',
      city: 'New York',
      province: 'NY',
      postal_code: '10118',
      country_code: 'us',
      has_number: true,
    })
    expect(places.send.mock.calls[0]?.[0]).toBeInstanceOf(GetPlaceCommand)
  })

  it('keeps the barangay and names the province for a Philippine address', () => {
    expect(
      toPickedAddress(
        {
          AddressNumber: '12',
          Street: 'Rizal St',
          District: 'Poblacion',
          Locality: 'Makati',
          SubRegion: { Name: 'Fourth District NCR' },
          Region: { Name: 'National Capital Region' },
          PostalCode: '1210',
        },
        'ph',
      ),
    ).toEqual({
      address_1: '12 Rizal St, Poblacion',
      city: 'Makati',
      province: 'Metro Manila',
      postal_code: '1210',
      country_code: 'ph',
      has_number: true,
    })
  })

  it('names the province outside Metro Manila as it is', () => {
    const picked = toPickedAddress(
      { Locality: 'Dasmariñas', SubRegion: { Name: 'Cavite' }, Region: { Name: 'Calabarzon' } },
      'ph',
    )
    expect(picked.province).toBe('Cavite')
  })

  it('knows a numbered street such as 5th Ave still lacks its street number', () => {
    const picked = toPickedAddress({ Street: '5th Ave', Locality: 'New York' }, 'us')
    expect(picked).toMatchObject({ address_1: '5th Ave', has_number: false })
  })

  it('leaves fields blank rather than guessing when the place has no detail', () => {
    expect(toPickedAddress(undefined, 'us')).toEqual({
      address_1: '',
      city: '',
      province: '',
      postal_code: '',
      country_code: 'us',
      has_number: false,
    })
  })
})
