import DefaultTheme from 'vitepress/theme'
import RepoPicker from './components/RepoPicker.vue'
import LoongArchPicker from './components/LoongArchPicker.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('RepoPicker', RepoPicker)
    app.component('LoongArchPicker', LoongArchPicker)
  }
}
