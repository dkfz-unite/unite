<template>
  <div class="row justify-center q-pa-md">
    <div class="col-12 col-sm-8 col-md-6">
      <h1 class="text-h5">Connect to UNITE Search</h1>
      <p v-if="error" role="alert">{{ error }}</p>
      <q-spinner v-else-if="!consent" aria-label="Loading connection details" />
      <form v-else method="post" :action="authorizeUrl">
        <p>
          Allow <strong>{{ consent.client }}</strong> to search data you can read in UNITE
          for up to {{ consent.lifetimeDays }} days.
        </p>

        <input v-for="([name, value], index) in parameters" :key="index" type="hidden" :name="name" :value="value">
        <input type="hidden" :name="consent.formField" :value="consent.formToken">

        <div class="row justify-end q-gutter-sm">
          <q-btn type="submit" name="decision" value="deny" label="Decline" flat />
          <q-btn type="submit" name="decision" value="approve" label="Approve" color="primary" />
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import settings from "@/settings";
import identityApi from "./api";

const authorizeUrl = `${settings.urls.identity}/oauth/authorize`;

export default {
  data() {
    return {
      authorizeUrl,
      error: null,
      consent: null,
      parameters: []
    };
  },

  async mounted() {
    const query = window.location.search;
    try {
      const consent = await identityApi.getConsent(query);
      this.parameters = [...new URLSearchParams(query)]
        .filter(([name]) => name !== consent.formField && name !== 'decision');
      this.consent = consent;
    } catch (error) {
      if (error?.status === 401) {
        window.location.replace(authorizeUrl + query);
        return;
      }

      this.error = "This connection request could not be opened. Start again from your MCP client.";
    }
  }
};
</script>
