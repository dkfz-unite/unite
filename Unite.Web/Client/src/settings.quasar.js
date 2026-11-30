import { Notify, LoadingBar, Dark } from 'quasar'
import themeHelpers from './_shared/helpers/theme-helpers'

import '@quasar/extras/line-awesome/line-awesome.css'
import 'quasar/src/css/index.sass'

// To be used on app.use(Quasar, { ... })
export default {
  plugins: {
    Notify,
    LoadingBar,
    Dark
  },
  config: {
    dark: themeHelpers.toDark()
    // notify: { }
    // loadingBar: { }
  },
}
