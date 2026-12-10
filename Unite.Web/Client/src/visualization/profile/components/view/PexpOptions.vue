<template>
  <div class="col q-gutter-y-sm q-mb-xs">
    <div class="row text-weight-medium">Protein expressions</div>

    <div class="row">
      <div class="col q-gutter-y-xs">
        <div class="row">Value:</div>

        <div class="row justify-between">
          <u-view-figure type="square" color="grey-9" :active="raw">Raw</u-view-figure>
          <q-toggle dense v-model="raw" @update:model-value="update" />
        </div>
        <div class="row justify-between">
          <u-view-figure type="square" color="indigo-4" :active="log2">Log2</u-view-figure>
          <q-toggle dense v-model="log2" @update:model-value="update" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import UViewFigure from "./ViewFigure.vue";

export default {
  components: {
    UViewFigure
  },

  props: {
    modelValue: {
      type: Object,
      default: () => ({})
    }
  },

  emits: ["update:modelValue"],

  data() {
    return {
      raw: this.modelValue.raw ?? false,
      log2: this.modelValue.log2 ?? true
    }
  },

  methods: {
    update() {
      this.$emit("update:modelValue", {
        raw: this.raw,
        log2: this.log2
      });
    }
  }
}
</script>
