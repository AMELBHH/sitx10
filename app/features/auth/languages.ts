import { DZ, FR, GB } from 'country-flag-icons/string/3x2'
import type { AppLocale } from '~/core/storage/app-preferences'

export const LANGUAGES: readonly { code: AppLocale; flag: string; name: string; subtitle: string }[] = [
  { code: 'ar', flag: DZ, name: 'العربية', subtitle: 'Arabic' },
  { code: 'fr', flag: FR, name: 'Français', subtitle: 'French' },
  { code: 'en', flag: GB, name: 'English', subtitle: 'English' },
]
