<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  lang: { type: String, default: 'zh' }
})

const en = computed(() => props.lang === 'en')

// 数据来自镜像站实际目录，见 https://mirrors.lierfang.com/pxcloud/
const VERSIONS = [
  {
    id: 'pxvirt8',
    label: 'pxvirt8',
    systems: [
      {
        id: 'debian12',
        label: 'Debian 12',
        kind: 'deb',
        codename: 'bookworm',
        arches: ['amd64', 'arm64', 'loong64'],
        ceph: [
          { id: 'squid', name: 'Ceph 19 Squid', arches: ['amd64', 'arm64', 'loong64'] },
          { id: 'reef', name: 'Ceph 18 Reef', arches: ['amd64', 'arm64'] },
          { id: 'quincy', name: 'Ceph 17 Quincy', arches: ['amd64'] }
        ]
      },
      {
        id: 'openeuler',
        label: 'openEuler 24.03',
        kind: 'rpm',
        arches: ['x86_64', 'aarch64', 'loongarch64', 'riscv64'],
        ceph: []
      }
    ]
  },
  {
    id: 'pxvirt9',
    label: 'pxvirt9',
    systems: [
      {
        id: 'debian13',
        label: 'Debian 13',
        kind: 'deb',
        codename: 'trixie',
        arches: ['amd64', 'arm64', 'loong64', 'riscv64'],
        ceph: [
          { id: 'squid', name: 'Ceph 19 Squid', arches: ['amd64', 'arm64', 'loong64', 'riscv64'] }
        ]
      }
    ]
  },
  {
    id: 'pbs3',
    label: 'pbs3',
    systems: [
      {
        id: 'debian13',
        label: 'Debian 13',
        kind: 'pbs',
        codename: 'trixie',
        arches: ['amd64', 'arm64', 'loong64', 'riscv64'],
        ceph: []
      }
    ]
  }
]

const MIRRORS = [
  { id: 'auto', host: 'mirrors.lierfang.com', label: en.value ? 'Auto' : '自动分流' },
  { id: 'us', host: 'us.mirrors.lierfang.com', label: 'US' },
  { id: 'eu', host: 'eu.mirrors.lierfang.com', label: 'EU' },
  { id: 'jp', host: 'jp.mirrors.lierfang.com', label: 'JP' },
  { id: 'cn', host: 'cn.mirrors.lierfang.com', label: 'CN' }
]

const ARCH_ALIAS = {
  amd64: 'x86_64',
  x86_64: 'amd64',
  arm64: 'aarch64',
  aarch64: 'arm64',
  loong64: 'loongarch64',
  loongarch64: 'loong64'
}

const versionId = ref('pxvirt8')
const systemId = ref('debian12')
const arch = ref('amd64')
const cephId = ref('none')
const mirrorId = ref('auto')
const copied = ref(false)

const version = computed(() => VERSIONS.find(v => v.id === versionId.value))
const system = computed(() => version.value.systems.find(s => s.id === systemId.value))
const mirror = computed(() => MIRRORS.find(m => m.id === mirrorId.value))
const cephOptions = computed(() =>
  system.value.ceph.filter(c => c.arches.includes(arch.value))
)

watch(versionId, () => {
  systemId.value = version.value.systems[0].id
})

watch([versionId, systemId], () => {
  const arches = system.value.arches
  if (!arches.includes(arch.value)) {
    const alias = ARCH_ALIAS[arch.value]
    arch.value = arches.includes(alias) ? alias : arches[0]
  }
  if (cephId.value !== 'none' && !cephOptions.value.some(c => c.id === cephId.value)) {
    cephId.value = 'none'
  }
})

watch(arch, () => {
  if (cephId.value !== 'none' && !cephOptions.value.some(c => c.id === cephId.value)) {
    cephId.value = 'none'
  }
})

const generated = computed(() => {
  const s = system.value
  const pxcloud = `https://${mirror.value.host}/pxcloud`

  if (s.kind === 'rpm') {
    return `[pxvirt]
name=Lierfang PxVirt Repo
baseurl=${pxcloud}/pxvirt/repo/openeuler/24.03/$basearch
enabled=1
gpgcheck=1
gpgkey=${pxcloud}/lierfang.gpg`
  }

  if (s.kind === 'pbs') {
    return `deb ${pxcloud}/pbs ${s.codename} main`
  }

  const lines = [`deb ${pxcloud}/pxvirt ${s.codename} main`]
  if (cephId.value !== 'none') {
    lines.push(`deb ${pxcloud}/pxvirt ${s.codename} ceph-${cephId.value}`)
  }

  return lines.join('\n')
})

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="repo-picker">
    <div class="repo-picker__row">
      <select v-model="versionId" :aria-label="en ? 'Version' : '版本'">
        <option v-for="v in VERSIONS" :key="v.id" :value="v.id">{{ v.label }}</option>
      </select>

      <select v-model="systemId" :aria-label="en ? 'System' : '系统'">
        <option v-for="s in version.systems" :key="s.id" :value="s.id">{{ s.label }}</option>
      </select>

      <select v-if="system.kind !== 'rpm'" v-model="arch" :aria-label="en ? 'Architecture' : '架构'">
        <option v-for="a in system.arches" :key="a" :value="a">{{ a }}</option>
      </select>

      <select v-if="system.ceph.length" v-model="cephId" :aria-label="en ? 'Ceph version' : 'Ceph 版本'">
        <option value="none">{{ en ? 'No Ceph' : '不装 Ceph' }}</option>
        <option v-for="c in cephOptions" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>

      <select v-model="mirrorId" :aria-label="en ? 'Mirror' : '镜像源'">
        <option v-for="m in MIRRORS" :key="m.id" :value="m.id">{{ m.label }}</option>
      </select>

      <button type="button" class="repo-picker__copy" @click="copy(generated)">
        {{ copied ? (en ? 'Copied' : '已复制') : (en ? 'Copy' : '复制') }}
      </button>
    </div>

    <pre><code>{{ generated }}</code></pre>
  </div>
</template>

<style scoped>
.repo-picker {
  margin: 24px 0;
}

.repo-picker__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-bottom: 8px;
}

.repo-picker select,
.repo-picker__copy {
  height: 32px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
}

.repo-picker select {
  padding: 0 22px 0 10px;
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M3 4.5 6 7.5 9 4.5' fill='none' stroke='%23909090' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 7px center;
  cursor: pointer;
}

.repo-picker select:hover,
.repo-picker__copy:hover {
  border-color: var(--vp-c-brand-1);
}

.repo-picker select:focus-visible,
.repo-picker__copy:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

.repo-picker__copy {
  padding: 0 12px;
  cursor: pointer;
}

.repo-picker pre {
  margin: 0;
  padding: 16px;
  overflow-x: auto;
  border-radius: 8px;
  background-color: var(--vp-code-block-bg);
}

.repo-picker code {
  display: block;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--vp-c-text-1);
  white-space: pre;
}
</style>
