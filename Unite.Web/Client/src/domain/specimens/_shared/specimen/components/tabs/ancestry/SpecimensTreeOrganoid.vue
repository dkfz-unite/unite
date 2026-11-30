<template>
  <div>
    <div>
      <span>Creation Day: </span>
      <span v-if="specimen.creationDay" class="u-text-strong">{{ specimen.creationDay }}</span>
      <span v-else class="u-text-strong">Unknown</span>
    </div>
    <div>
      <span>Medium: </span>
      <span v-if="specimen.medium" class="u-text-strong">{{ specimen.medium }}</span>
      <span v-else class="u-text-strong">Unknown</span>
    </div>
    <div>
      <span>Tumorigenicity: </span>
      <span v-if="specimen.tumorigenicity" class="u-text-strong">{{ $helpers.content.toBooleanString(specimen.tumorigenicity) }}</span>
      <span v-else class="u-text-strong">Unknown</span>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    specimen: {
      type: Object,
      required: true
    }
  }
}
</script>
