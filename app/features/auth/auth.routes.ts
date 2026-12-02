import type { Role } from '~/core/enums/role'

export const AuthRoutes = {
  splash: '/',
  chooseLanguage: '/choose-language',
  login: '/login',
  signup: '/signup',
  verifyOtp: '/verify-otp',
  accountType: '/account-type',
  forgotPassword: '/forgot-password',
  influencerRegistration: '/influencer-registration',
  companyRegistration: '/company-registration',
} as const

export const homeFor = (role: Role): string => {
  switch (role) {
    case 'contentCreator':
      return AuthRoutes.influencerRegistration
    case 'brand':
      return AuthRoutes.companyRegistration
    default:
      return AuthRoutes.login
  }
}

export const onboardingFor = (role: Role): string =>
  role === 'brand' ? AuthRoutes.companyRegistration : AuthRoutes.influencerRegistration
