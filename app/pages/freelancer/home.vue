<script setup lang="ts">
import { useFreelancerIdentity } from '~/features/freelancer-registration/composables/use-freelancer-identity'
import HomeHeadline from '~/features/home/components/HomeHeadline.vue'
import HomeSearch from '~/features/home/components/HomeSearch.vue'
import HomeShell from '~/features/home/components/HomeShell.vue'
import HomeTileList from '~/features/home/components/HomeTileList.vue'
import { HomeRoutes } from '~/features/home/home.routes'
import { freelancerTiles } from '~/features/home/home.tiles'
import PlatformAccountNotice from '~/features/verification/components/PlatformAccountNotice.vue'
import VerificationMeetingCard from '~/features/verification/components/VerificationMeetingCard.vue'

const { name, photo } = useFreelancerIdentity()
const tiles = freelancerTiles()
</script>

<template>
  <HomeShell role="freelancer" tab="home" :name="name" :photo="photo">
    <HomeSearch :to="HomeRoutes.freelancer.agreements" />
    <HomeHeadline :lead="$t('homeFreelancerHeadline')" :accent="$t('homeFreelancerHeadlineAccent')" :subtitle="name" />
    <VerificationMeetingCard />
    <PlatformAccountNotice :show-rip="false" />
    <HomeTileList :tiles="tiles" />
  </HomeShell>
</template>
