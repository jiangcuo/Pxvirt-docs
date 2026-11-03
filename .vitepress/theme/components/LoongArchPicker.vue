<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  lang: { type: String, default: 'zh' }
})

const en = computed(() => props.lang === 'en')

const VERSIONS = [
  { id: 'pxvirt8', label: 'pxvirt8', codename: 'bookworm' },
  { id: 'pxvirt9', label: 'pxvirt9', codename: 'trixie' }
]

const MIRRORS = [
  { id: 'auto', host: 'mirrors.lierfang.com', label: en.value ? 'Auto' : '自动分流' },
  { id: 'us', host: 'us.mirrors.lierfang.com', label: 'US' },
  { id: 'eu', host: 'eu.mirrors.lierfang.com', label: 'EU' },
  { id: 'jp', host: 'jp.mirrors.lierfang.com', label: 'JP' },
  { id: 'cn', host: 'cn.mirrors.lierfang.com', label: 'CN' }
]

const versionId = ref('pxvirt8')
const mirrorId = ref('auto')
const copied = ref(false)

const version = computed(() => VERSIONS.find(v => v.id === versionId.value))
const mirror = computed(() => MIRRORS.find(m => m.id === mirrorId.value))

const source = computed(
  () =>
    `deb [trusted=yes check-valid-until=no] https://${mirror.value.host}/debian-ports/${version.value.codename}/ sid main`
)

async function copy() {
  try {
    await navigator.clipboard.writeText(source.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="loong-picker">
    <div class="loong-picker__row">
      <select v-model="versionId" :aria-label="en ? 'Version' : '版本'">
        <option v-for="v in VERSIONS" :key="v.id" :value="v.id">{{ v.label }}</option>
      </select>

      <select v-model="mirrorId" :aria-label="en ? 'Mirror' : '镜像源'">
        <option v-for="m in MIRRORS" :key="m.id" :value="m.id">{{ m.label }}</option>
      </select>

      <button type="button" class="loong-picker__copy" @click="copy">
        {{ copied ? (en ? 'Copied' : '已复制') : (en ? 'Copy' : '复制') }}
      </button>
    </div>

    <pre><code>{{ source }}</code></pre>
  </div>
</template>

<style scoped>
.loong-picker {
  margin: 24px 0;
}

.loong-picker__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-bottom: 8px;
}

.loong-picker select,
.loong-picker__copy {
  height: 32px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
}

.loong-picker select {
  padding: 0 22px 0 10px;
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M3 4.5 6 7.5 9 4.5' fill='none' stroke='%23909090' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 7px center;
  cursor: pointer;
}

.loong-picker select:hover,
.loong-picker__copy:hover {
  border-color: var(--vp-c-brand-1);
}

.loong-picker select:focus-visible,
.loong-picker__copy:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

.loong-picker__copy {
  padding: 0 12px;
  cursor: pointer;
}

.loong-picker pre {
  margin: 0;
  padding: 16px;
  overflow-x: auto;
  border-radius: 8px;
  background-color: var(--vp-code-block-bg);
}

.loong-picker code {
  display: block;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--vp-c-text-1);
  white-space: pre;
}
</style>
