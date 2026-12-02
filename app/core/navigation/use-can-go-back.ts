export const useCanGoBack = () => {
  const router = useRouter()
  return () => typeof router.options.history.state.back === 'string'
}
