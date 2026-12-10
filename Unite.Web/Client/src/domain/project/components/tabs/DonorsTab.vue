<template>
  <div class="col q-gutter-sm">
    <div class="row">
      <span class="text-h5 u-text-title">Donors Statistics</span>
    </div>

    <!-- Donors -->
    <div class="row">
      <div class="col">
        <div class="row">
          <span class="text-h6 u-text-title">General</span>
        </div>
        <div class="row">
          <div class="col-2" v-if="perAge">
            <div id="don-per-age" style="height: 300px;"></div>
          </div>
          <div class="col-2" v-if="perSex">
            <div id="don-per-sex" style="height: 300px;"></div>
          </div>
          <div class="col-4" v-if="perDiagnosis">
            <div id="don-per-diagnosis" style="height: 300px;"></div>
          </div>
          <div class="col-2" v-if="perVitalStatus">
            <div id="don-per-vital" style="height: 300px;"></div>
          </div>
          <div class="col-2" v-if="perProgressionStatus">
            <div id="don-per-prog" style="height: 300px;"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Plotly from "@/visualization/_shared/plotly-lib.js";

export default {
  components: {
  },

  props: {
    project: {
      type: Object,
      required: true
    }
  },

  computed: {
    perAge() {
      return !!this.project.stats.donors?.perAge;
    },
    perSex() {
      return !!this.project.stats.donors?.perSex;
    },
    perDiagnosis() {
      return !!this.project.stats.donors?.perDiagnosis;
    },
    perVitalStatus() {
      return !!this.project.stats.donors?.perVitalStatus;
    },
    perProgressionStatus() {
      return !!this.project.stats.donors?.perProgressionStatus;
    }
  },

  mounted() {
    const config = {
      displayModeBar: false,
      displaylogo: false,
      responsive: true,
    };

    if (this.perAge) {
      const donPerAge = this.getSeries(this.project.stats.donors.perAge, this.getRangeKey);
      const donPerAgeMode = Math.max(...donPerAge[0].y) <= 5 ? "linear" : "auto";
      Plotly.newPlot("don-per-age", donPerAge, this.getLayout("Age", null, null, donPerAgeMode), config);
    }
    
    if (this.perSex) {
      const donPerSex = this.getSeries(this.project.stats.donors.perSex);
      const donPerSexMode = Math.max(...donPerSex[0].y) <= 5 ? "linear" : "auto";
      Plotly.newPlot("don-per-sex", donPerSex, this.getLayout("Sex", null, null, donPerSexMode), config);
    }

    if (this.perDiagnosis) {
      const donPerDiagnosis = this.getSeries(this.project.stats.donors.perDiagnosis);
      const donPerDiagnosisMode = Math.max(...donPerDiagnosis[0].y) <= 5 ? 'linear' : 'auto';
      Plotly.newPlot('don-per-diagnosis', donPerDiagnosis, this.getLayout('Diagnosis', null, null, donPerDiagnosisMode), config);
    }
    
    if (this.perVitalStatus) {
      const donPerVital = this.getSeries(this.project.stats.donors.perVitalStatus, this.getVitalStatusKey);
      const donPerVitalMode = Math.max(...donPerVital[0].y) <= 5 ? "linear" : "auto";
      Plotly.newPlot("don-per-vital", donPerVital, this.getLayout("Vital Status", null, null, donPerVitalMode), config);
    }

    if (this.perProgressionStatus) {
      const donPerProg = this.getSeries(this.project.stats.donors.perProgressionStatus, this.getProgressionStatusKey);
      const donPerProgMode = Math.max(...donPerProg[0].y) <= 5 ? "linear" : "auto";
      Plotly.newPlot("don-per-prog", donPerProg, this.getLayout("Progression Status", null, null, donPerProgMode), config);
    }
  },

  methods: {
    getSeries(data, mapx = (row, index, array) => row.key, mapy = (row, index, array) => row.value) {
      return [{
        x: data.map(mapx),
        y: data.map(mapy),
        type: "bar",
        orientation: "v"
      }];
    },

    getLayout(title, xtitle = null, ytitle = null, tickmode = "auto", margin = { t:50, r:50, b:55, l:50 }) {
      return {
        margin: margin,
        title: { text: title },
        dragmode: false,
        xaxis: {
          title: { text: xtitle },
          showline: false,
          tickfont: {
            size: 11
          }
        },
        yaxis: {
          title: { text: ytitle },
          showline: true,
          tickmode: tickmode,
          tickfont: {
            size: 11
          }
        }
      };
    },

    getRangeKey(row, index, array) {
      if (array[0].key == null) {
        if (index == 0)
          return "Unknown";
        if (index == 1)
          return `<${row.key}`;
        // else if (index == array.length - 1)
        //   return `>${row.key}`;
        else
          return `${array[index - 1].key} - ${row.key}`;
      }
      else {
        if (index == 0)
          return `<${row.key - 1}`;
        else if (index == array.length - 1)
          return `>${row.key - 1}`;
        else
          return `${array[index - 1].key} - ${row.key}`;
      }
    },

    getVitalStatusKey(row, index, array) {
      if (index == 0)
        return "Alive";
      else if (index == array.length - 1)
        return "Deceased";
      else
        return row.key;
    },

    getProgressionStatusKey(row, index, array) {
      if (index == 0)
        return "No Progression";
      else if (index == array.length - 1)
        return "Progression";
      else
        return row.key;
    }
  }
}
</script>
