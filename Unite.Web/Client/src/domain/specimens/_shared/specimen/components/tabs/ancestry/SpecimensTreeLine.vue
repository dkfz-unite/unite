<template>
  <div>
    <div>
      <span>Creation Day: </span>
      <span v-if="specimen.creationDay" class="u-text-strong">{{ specimen.creationDay }}</span>
      <span v-else class="u-text-strong">Unknown</span>
    </div>
    <div>
      <span>Cells Type: </span>
      <span v-if="specimen.cellsType" class="u-text-strong">{{ specimen.cellsType }}</span>
      <span v-else class="u-text-strong">Unknown</span>
    </div>
    <div>
      <span>Cells Culture Type: </span>
      <span v-if="specimen.cellsCultureType" class="u-text-strong">{{ specimen.cellsCultureType }}</span>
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
