<template>
  <q-btn
    :icon="current.icon"
    :title="`Theme: ${current.label}`"
    rounded flat dense>
    <q-menu auto-close>
      <q-list dense style="min-width: 150px">
        <q-item
          v-for="option in options"
          :key="option.mode"
          :active="option.mode === mode"
          clickable
          @click="setMode(option.mode)">
          <q-item-section avatar>
            <q-icon :name="option.icon" />
          </q-item-section>
          <q-item-section>
            {{ option.label }}
          </q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
</template>

<script>
import themeHelpers from "@/_shared/helpers/theme-helpers";

export default {
  data() {
    return {
      mode: themeHelpers.get(),
      options: [
        { mode: "auto", label: "System", icon: "las la-adjust" },
        { mode: "light", label: "Light", icon: "las la-sun" },
        { mode: "dark", label: "Dark", icon: "las la-moon" }
      ]
    };
  },

  computed: {
    current() {
      return this.options.find(option => option.mode === this.mode);
    }
  },

  methods: {
    setMode(mode) {
      this.mode = mode;
      themeHelpers.set(mode);
    }
  }
}
</script>
