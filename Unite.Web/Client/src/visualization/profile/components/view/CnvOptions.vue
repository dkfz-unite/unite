<template>
  <div class="col q-gutter-y-sm q-mb-xs">
    <div class="row text-weight-medium">Copy Number Variants (CNV)</div>

    <div class="row">
      <div class="col q-gutter-y-xs">
        <div class="row justify-between">
          <div>Type</div>
          <q-toggle dense v-model="type" @update:model-value="update" />
        </div>
      </div>
    </div>

    <div class="row">
      <div class="col">
        <div class="row">
          <u-view-figure class="col" type="square" color="red-4" :active="type">Loss</u-view-figure>
          <u-view-figure class="col" type="square" color="grey-4" :active="type">Neutral</u-view-figure>
          <u-view-figure class="col" type="square" color="green-4" :active="type">Gain</u-view-figure>
        </div>
      </div>
    </div>

    <div v-if="profiles" class="row">
      <q-input
        class="col"
        v-model.number="threshold"
        label="Event threshold"
        hint="Arm is a gain or loss above this fraction"
        type="number" :min="0" :max="1" :step="0.1"
        :disable="!type"
        dense outlined
        @update:model-value="update"
      />
    </div>
  </div>
</template>

<script>
import UViewFigure from "./ViewFigure.vue";
import cnvpsDataService from "../data-service-cnvps";

export default {
  components: {
    UViewFigure
  },

  props: {
    modelValue: {
      type: Object,
      default: () => ({})
    },
    // The CNV track shows CNV profiles, coloured by the event threshold.
    profiles: {
      type: Boolean,
      default: false
    }
  },

  emits: ["update:modelValue"],

  data() {
    return {
      type: this.setValue(this.modelValue.type, true),
      threshold: this.setValue(this.modelValue.threshold, cnvpsDataService.defaultThreshold)
    }
  },

  methods: {
    update() {
      this.$emit("update:modelValue", {
        type: this.type,
        threshold: this.getThreshold(),
        show: this.type == true
      });
    },

    getThreshold() {
      const threshold = Number(this.threshold);
      if (this.threshold === "" || Number.isNaN(threshold)) return cnvpsDataService.defaultThreshold;
      return Math.min(Math.max(threshold, 0), 1);
    },

    setValue(value, defaultValue) {
      return value != null ? value : defaultValue;
    }
  }
}
</script>