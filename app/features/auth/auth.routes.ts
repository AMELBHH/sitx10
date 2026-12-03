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
  freelancerRegistration: '/freelancer-registration',
} as const

export const homeFor = (role: Role): string => {
  switch (role) {
    case 'contentCreator':
      return AuthRoutes.influencerRegistration
    case 'brand':
      return AuthRoutes.companyRegistration
    case 'freelancer':
      return AuthRoutes.freelancerRegistration
    default:
      return AuthRoutes.login
  }
}

export const onboardingFor = (role: Role): string => {
  if (role === 'brand') {
    return AuthRoutes.companyRegistration
  }
  return role === 'freelancer' ? AuthRoutes.freelancerRegistration : AuthRoutes.influencerRegistration
}
