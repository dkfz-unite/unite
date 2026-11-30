<template>
  <div>
    <div>
      <span>Diagnosis: </span>
      <span v-if="donor.clinicalData?.diagnosis" class="u-text-strong">{{ donor.clinicalData?.diagnosis }}</span>
      <span v-else class="u-text-strong">Unknown</span>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    donor: {
      type: Object,
      required: true
    }
  }
}
</script>