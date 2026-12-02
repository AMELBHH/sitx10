export const SupportRoutes = {
  inquiries: '/support',
  newInquiry: '/support/new',
  inquiry: (id: number) => `/support/${id}`,
} as const
