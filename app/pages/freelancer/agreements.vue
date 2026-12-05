<script setup lang="ts">
import AgreementsView from '~/features/campaigns/components/AgreementsView.vue'
import { useFreelancerIdentity } from '~/features/freelancer-registration/composables/use-freelancer-identity'
import HomeShell from '~/features/home/components/HomeShell.vue'

const { name, photo } = useFreelancerIdentity()
</script>

<template>
  <HomeShell role="freelancer" tab="agreements" :name="name" :photo="photo" :title="$t('homeNavAgreements')">
    <AgreementsView :live="false" />
  </HomeShell>
</template>
