import { useConfirm } from '~/core/feedback/use-confirm'

export const useManualReview = () => {
  const { ask } = useConfirm()
  const { $i18n } = useNuxtApp()
  return () =>
    ask({
      title: $i18n.t('docAcceptUnreadableTitle'),
      body: $i18n.t('docAcceptUnreadableBody'),
      cancel: $i18n.t('cancel'),
      confirm: $i18n.t('docSendForReview'),
    })
}
