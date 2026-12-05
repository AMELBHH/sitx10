<script setup lang="ts">
import { useCampaignsStore } from '~/features/campaigns/stores/campaigns.store'
import HomeGreeting from '~/features/home/components/HomeGreeting.vue'
import HomeSearch from '~/features/home/components/HomeSearch.vue'
import HomeShell from '~/features/home/components/HomeShell.vue'
import HomeTileList from '~/features/home/components/HomeTileList.vue'
import { HomeRoutes } from '~/features/home/home.routes'
import { influencerTiles } from '~/features/home/home.tiles'
import { useInfluencerIdentity } from '~/features/influencer-registration/composables/use-influencer-identity'
import VerificationMeetingCard from '~/features/verification/components/VerificationMeetingCard.vue'
import { useVerificationStore } from '~/features/verification/stores/verification.store'

const { name, photo } = useInfluencerIdentity()
const verification = useVerificationStore()
const campaigns = useCampaignsStore()

const tiles = computed(() => influencerTiles(campaigns.adCounts))

onMounted(() => {
  campaigns.loadAds()
})
</script>

<template>
  <HomeShell role="influencer" tab="home" :name="name" :photo="photo">
    <HomeSearch :to="HomeRoutes.influencer.ads" />
    <HomeGreeting :name="name" :verified="verification.verified" />
    <VerificationMeetingCard />
    <HomeTileList :tiles="tiles" />
  </HomeShell>
</template>
