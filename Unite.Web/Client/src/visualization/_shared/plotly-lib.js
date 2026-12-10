import Plotly from "plotly.js-dist-min";

// Since plotly.js 4 the modebar shows a "Send chart to cloud" button by default,
// which uploads the chart data to plotly's servers. Portal data must not leave UNITE.
Plotly.setPlotConfig({ showSendToCloud: false });

export default Plotly;
