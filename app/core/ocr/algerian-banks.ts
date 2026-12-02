export const POST_CODE = '007'

export const BANK_NAMES: Readonly<Record<string, string>> = {
  '001': 'Banque Nationale d\'Algérie (BNA)',
  '002': 'Banque Extérieure d\'Algérie (BEA)',
  '003': 'Banque de l\'Agriculture et du Développement Rural (BADR)',
  '004': 'Crédit Populaire d\'Algérie (CPA)',
  '005': 'Banque de Développement Local (BDL)',
  '006': 'Banque Al Baraka d\'Algérie',
  '007': 'Algérie Poste (CCP)',
  '010': 'Caisse Nationale de Mutualité Agricole (CNMA)',
  '011': 'CNEP-Banque',
  '012': 'Citibank Algeria',
  '014': 'Arab Banking Corporation Algeria (ABC)',
  '020': 'Natixis Algérie',
  '021': 'Société Générale Algérie',
  '026': 'Arab Bank Algeria',
  '027': 'BNP Paribas El Djazair',
  '029': 'Trust Bank Algeria',
  '031': 'The Housing Bank Algeria',
  '032': 'Gulf Bank Algérie (AGB)',
  '035': 'Fransabank El Djazair',
  '036': 'Crédit Agricole CIB Algérie',
  '037': 'HSBC Algeria',
  '038': 'Al Salam Bank Algeria',
}

const ribKey = (body: string) => Number(97n - ((BigInt(body) * 100n) % 97n))

export const isValidRib = (rib: string) => /^\d{20}$/.test(rib) && ribKey(rib.slice(0, 18)) === Number(rib.slice(18))

export const postRib = (accountNumber: string) => {
  const body = `${POST_CODE}99999${accountNumber.padStart(10, '0')}`
  return `${body}${String(ribKey(body)).padStart(2, '0')}`
}
