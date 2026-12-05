<script setup lang="ts">
import { useCompanyIdentity } from '~/features/company/composables/use-company-identity'
import HomeHeadline from '~/features/home/components/HomeHeadline.vue'
import HomeSearch from '~/features/home/components/HomeSearch.vue'
import HomeShell from '~/features/home/components/HomeShell.vue'
import HomeTileList from '~/features/home/components/HomeTileList.vue'
import { HomeRoutes } from '~/features/home/home.routes'
import { clientTiles } from '~/features/home/home.tiles'
import PlatformAccountNotice from '~/features/verification/components/PlatformAccountNotice.vue'
import VerificationMeetingCard from '~/features/verification/components/VerificationMeetingCard.vue'

const { name, companyName, photo } = useCompanyIdentity()
const tiles = clientTiles()
</script>

<template>
  <HomeShell role="client" tab="home" :name="name" :photo="photo">
    <HomeSearch :to="HomeRoutes.client.agreements" />
    <HomeHeadline :lead="$t('homeClientHeadline')" :accent="$t('homeClientHeadlineAccent')" :subtitle="companyName" />
    <VerificationMeetingCard />
    <PlatformAccountNotice />
    <HomeTileList :tiles="tiles" />
  </HomeShell>
</template>
