<template>
  <q-dialog
    v-model="dialog"
    @keyup.esc="dialog = false">

    <q-card style="min-width: 500px">
      <q-card-section>
        <div class="text-h6">Describe filters</div>
        <div class="text-caption text-grey-7">
          Experimental: describe what you are looking for, AI will set the filters.
          Current filters are refined when the description builds on them.
        </div>
      </q-card-section>

      <q-card-section>
        <q-input
          v-model="text"
          type="textarea"
          placeholder="e.g. Female donors older than 50 with glioblastoma and a high impact mutation in EGFR"
          :maxlength="2000"
          :disable="loading"
          @keydown.enter.ctrl.prevent="onApply"
          @keydown.enter.meta.prevent="onApply"
          autogrow autofocus square outlined dense
        />
      </q-card-section>

      <q-card-section v-if="warning" class="q-pt-none">
        <q-banner class="bg-orange-1 text-orange-10" dense>
          <template #avatar>
            <q-icon name="las la-exclamation-triangle" color="orange-10" />
          </template>
          <div>{{ warning.message }}</div>
          <ul v-if="warning.items?.length" class="q-my-xs q-pl-md">
            <li v-for="(item, index) in warning.items" :key="index">{{ item }}</li>
          </ul>
        </q-banner>
      </q-card-section>

      <q-card-actions align="right" class="text-primary">
        <q-btn
          label="Cancel"
          :disable="loading"
          dense flat no-caps
          v-close-popup
        />

        <q-btn
          label="Apply"
          :disable="!canApply"
          :loading="loading"
          @click="onApply"
          dense flat no-caps
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <q-btn
    label="Describe"
    title="Describe filters in your own words (experimental)"
    icon="las la-magic"
    color="primary"
    @click="onOpen"
    dense flat no-caps
  />
</template>

<script>
import FiltersCriteria from "@/_shared/components/filters/filters-criteria";
import CriteriaApi from "@/_shared/api/api-criteria";

const api = new CriteriaApi();

export default {
  inject: ["domain"],

  data() {
    return {
      dialog: false,
      loading: false,
      text: null,
      warning: null
    };
  },

  computed: {
    criteria: {
      get() { return this.$store.state[this.domain].filtersCriteria; },
      set(value) { this.$store.state[this.domain].filtersCriteria = value }
    },

    canApply() {
      return !this.loading && this.text?.trim()?.length > 0;
    }
  },

  methods: {
    onOpen() {
      this.warning = null;
      this.dialog = true;
    },

    async onApply() {
      if (!this.canApply)
        return;

      try {
        this.loading = true;
        this.warning = null;

        const result = await api.generate(this.domain, this.text.trim(), this.criteria.toSearchCriteria());
        const criteria = new FiltersCriteria(result.criteria);
        const unsupported = result.unsupported || [];

        // Nothing could be applied: keep the current filters and let the user rephrase.
        if (unsupported.length && !criteria.numberOfFilters) {
          this.warning = { message: "The request could not be applied, filters were not changed.", items: unsupported };
          return;
        }

        this.criteria = criteria;
        this.dialog = false;

        if (unsupported.length)
          this.notifyWarning("Filters applied partially", result.explanation, unsupported);
        else
          this.notifySuccess("Filters applied", result.explanation);
      } catch (error) {
        this.notifyError("Couldn't generate filters", this.getErrorMessage(error));
      } finally {
        this.loading = false;
      }
    },

    getErrorMessage(error) {
      if (typeof error?.data === "string")
        return error.data;
      if (error?.status >= 500)
        return "The service is not available, please try again later";
      return undefined;
    },

    notifyError(message, caption = undefined) {
      this.$q.notify({
        type: "negative",
        position: "bottom-right",
        timeout: 4000,
        message: message,
        caption: caption
      });
    },

    notifyWarning(message, explanation, items) {
      this.$q.notify({
        type: "warning",
        position: "bottom-right",
        timeout: 0,
        multiLine: true,
        message: message,
        caption: [explanation, `Not applied: ${items.join("; ")}`].filter(Boolean).join(" "),
        actions: [{ icon: "las la-times", color: "black", round: true, dense: true }]
      });
    },

    notifySuccess(message, caption = undefined) {
      this.$q.notify({
        type: "positive",
        position: "bottom-right",
        timeout: 8000,
        message: message,
        caption: caption
      });
    }
  }
}
</script>
