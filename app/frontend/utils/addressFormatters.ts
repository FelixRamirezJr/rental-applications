import { Address } from '../types/RentalApplication'

export const formatAddress = (address: Address | null | undefined): string => {
  if (!address) return 'N/A'
  
  const parts = [address.street_address]
  if (address.unit_number) parts.push(address.unit_number)
  parts.push(`${address.city}, ${address.state} ${address.zip_code}`)
  
  return parts.join(', ')
}

export const formatFullAddress = (address: Address | null | undefined): string => {
  if (!address) return 'N/A'
  
  const parts = [address.street_address]
  if (address.unit_number) parts.push(address.unit_number)
  parts.push(`${address.city}, ${address.state} ${address.zip_code}`)
  if (address.country && address.country !== 'USA') {
    parts.push(address.country)
  }
  
  return parts.join(', ')
}

