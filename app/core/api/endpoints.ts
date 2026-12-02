const registrations = '/influencers/registrations/'
const registration = (id: number) => `${registrations}${id}/`
const socialAccount = (id: number) => `/influencers/social-accounts/${id}/`
const financialAccounts = (registrationId: number) => `${registration(registrationId)}financial-accounts/`
const companyFinancialAccounts = '/companies/profile/financial-accounts/'

export const ApiEndpoints = {
  register: '/auth/register/',
  verifyPhone: '/auth/verify-phone/',
  resendOtp: '/auth/resend-otp/',
  selectRole: '/auth/select-role/',
  login: '/auth/token/',
  refresh: '/auth/refresh/',
  passwordResetRequest: '/auth/password-reset/request/',
  passwordResetConfirm: '/auth/password-reset/confirm/',

  me: '/accounts/me/',
  meStatus: '/accounts/me/status/',

  registrations,
  registration,
  submitRegistration: (id: number) => `${registration(id)}submit/`,
  profileImage: (id: number) => `${registration(id)}profile-image/`,
  socialAccounts: (registrationId: number) => `${registration(registrationId)}social-accounts/`,
  socialAccount,
  refreshSocialAccount: (id: number) => `${socialAccount(id)}refresh/`,
  socialScreenshot: (id: number) => `${socialAccount(id)}screenshot/`,
  audienceScreenshots: (registrationId: number) => `${registration(registrationId)}audience-screenshots/`,
  financialAccounts,
  financialAccount: (id: number) => `/influencers/financial-accounts/${id}/`,
  financialRead: (registrationId: number) => `${financialAccounts(registrationId)}read/`,
  financialReplace: (registrationId: number) => `${financialAccounts(registrationId)}replace/`,
  portfolio: (registrationId: number) => `${registration(registrationId)}portfolio/`,
  portfolioItem: (id: number) => `/influencers/portfolio/${id}/`,
  documents: (registrationId: number) => `${registration(registrationId)}documents/`,
  document: (id: number) => `/influencers/documents/${id}/`,

  meetings: '/verification/meetings/',
  notices: '/verification/notices/',
  payments: '/verification/payments/',
  paymentSettings: '/verification/payment-settings/',
  unlocks: '/verification/unlocks/',
  joinCall: (meetingId: number) => `/verification/meetings/${meetingId}/call/join/`,

  companyProfile: '/companies/profile/',
  companySubmit: '/companies/profile/submit/',
  companyDocuments: '/companies/profile/documents/',
  companyImage: '/companies/profile/image/',
  companyFinancialAccounts,
  companyFinancialRead: `${companyFinancialAccounts}read/`,
  companyFinancialReplace: `${companyFinancialAccounts}replace/`,
  companyMarketingRead: '/companies/profile/marketing-pages/read/',
  companyDocument: (id: number) => `/companies/documents/${id}/`,
  companyFinancialAccount: (id: number) => `/companies/financial-accounts/${id}/`,

  announcements: '/support/announcements/',
  inquiries: '/support/inquiries/',
  inquiry: (id: number) => `/support/inquiries/${id}/`,
  inquiryMessages: (id: number) => `/support/inquiries/${id}/messages/`,
  legalDocuments: '/support/legal/',
  legalPending: '/support/legal/pending/',
  legalAccept: '/support/legal/accept/',
  categories: '/catalog/categories/',
  editRequests: '/verification/edit-requests/',
} as const
