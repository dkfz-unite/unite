<template>
  <div class="row justify-center q-pa-md">
    <div class="col-12 col-sm-8 col-md-6">
      <h1 class="text-h5">Connected apps</h1>
      <q-spinner v-if="loading" aria-label="Loading connected apps" />
      <p v-else-if="error" role="alert">
        {{ error }}
        <q-btn label="Retry" flat dense @click="load" />
      </p>
      <p v-else-if="!connections.length">No active UNITE Search connections.</p>
      <q-list v-else separator>
        <q-item v-for="connection in connections" :key="connection.id">
          <q-item-section>
            <q-item-label>{{ connection.client }}</q-item-label>
            <q-item-label caption>Expires {{ formatExpiry(connection.expires) }}</q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-btn label="Disconnect" flat :loading="disconnectingId === connection.id"
              :disable="!!disconnectingId" @click="disconnect(connection.id)" />
          </q-item-section>
        </q-item>
      </q-list>
      <q-btn :to="{ name: 'account' }" label="Back to account" flat class="q-mt-md" />
    </div>
  </div>
</template>

<script>
import identityApi from "./api";

export default {
  data() {
    return {
      loading: true,
      error: null,
      connections: [],
      disconnectingId: null
    };
  },

  mounted() {
    this.load();
  },

  methods: {
    async load() {
      this.loading = true;
      this.error = null;
      try {
        this.connections = await identityApi.getConnections();
      } catch {
        this.error = "Could not load your connected apps.";
      } finally {
        this.loading = false;
      }
    },

    async disconnect(id) {
      this.disconnectingId = id;
      try {
        await identityApi.disconnect(id);
        this.connections = this.connections.filter(connection => connection.id !== id);
      } catch {
        this.$q.notify({ type: 'negative', message: 'Could not disconnect this app.' });
      } finally {
        this.disconnectingId = null;
      }
    },

    formatExpiry(value) {
      return new Date(value).toLocaleString();
    }
  }
};
</script>
