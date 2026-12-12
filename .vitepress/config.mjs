import { defineConfig } from 'vitepress'

// 中文导航栏
const zhNav = [
  { text: '首页', link: '/zh/' },
  { text: '梨儿方', link: 'https://www.lierfang.com' },
  { text: 'PXVDI文档', link: 'https://docs.pxvdi.lierfang.com' },
]

// 英文导航栏
const enNav = [
  { text: 'Home', link: '/en/' },
  { text: 'Lierfang', link: 'https://www.lierfang.com' },
  { text: 'PXVDI Docs', link: 'https://docs.pxvdi.lierfang.com' },
]

// 日文导航栏
const jaNav = [
  { text: 'ホーム', link: '/ja/' },
  { text: 'リアファン', link: 'https://www.lierfang.com' },
  { text: 'PXVDI ドキュメント', link: 'https://docs.pxvdi.lierfang.com' },
]

// 中文侧边栏
const zhSidebar = [
  {
    text: '介绍',
    link: '/zh/README'
  },
  {
    text: '更新日志',
    link: '/zh/roadmap'
  },
  {
    text: '一 基本使用',
    items: [
      { text: '介绍', link: '/zh/README'},
      { text: '硬件要求', link: '/zh/hardware'},
      { text: '安装帮助',
        items: [
          { text: '从ISO安装', link: '/zh/install' },
          { text: '从debian安装', link: '/zh/installfromdebian' },
          { text: '从openeuler安装', link: '/zh/installfromopeneuler' },
        ]
      },
      { text: '初次使用',
        items: [
          { text: '在x86上安装windows', link: '/zh/setup/Windows-on-x86' },
          { text: '在arm64/龙芯上安装Linux', link: '/zh/setup/Linux-on-port' },
          { text: '从 Proxmox VE 迁移', link: '/zh/setup/Migrating-from-pve' },
        ]
      },
      { text: '资源下载', link: '/zh/resources' },
      { text: '软件仓库', link: '/zh/repo' }
    ]
  },
  {
    text: '二 功能详情',
    items: [
      { text: 'UI', link: '/zh/ui'},
      { text: 'CLI', link: '/zh/cli',
        items: [
          { text: 'qm', link: '/zh/cli/qm' },
          { text: 'pvessh', link: '/zh/cli/pvessh' },
          { text: 'pvebcache', link: '/zh/cli/pvebcache' },
          { text: 'proxmox-boot-tool', link: '/zh/cli/proxmox-boot-tool' },
        ]
      },
      { text: 'API', link: '/zh/api' }
    ]
  },{
    text: '三 案例',
    items: [
      { text: 'Ceph',link: '/zh/case/ceph',
        items: [
          {text: '1. 部署', link: '/zh/case/ceph/deploy'},
          {text: '2. 运维', link: '/zh/case/ceph/maintenance'},
          {text: '3. RDMA', link: '/zh/case/ceph/rdma'},
        ]
      },
      { text: 'vGPU',
        items: [
          {text: '1. Nvidia vGPU', link: '/zh/case/vgpu/nvgpu'},
          {text: '2. 摩尔线程 vGPU', link: '/zh/case/vgpu/mthreads'},
        ]
      },
      { text: 'eNFS', link: '/zh/case/enfs'},
      { text: 'SPDK', link: '/zh/case/spdk'},
      { text: 'CVE', 
        items: [
          {text: 'CVE-2026-31431', link: '/zh/case/cve/CVE-2026-31431'},
          {text: 'DirtyFrag', link: '/zh/case/cve/dirtyfrag'},
        ]
      },
      {text: '华为Atlas310p部署千问', link: '/zh/case/Atlas310p'},
      { text: 'Issues',
        items: [
          {text: 'rockchip', link: '/zh/case/issue/rockchip'},
          {text: 'raspberrypi', link: '/zh/case/issue/raspberrypi'},
          {text: 'passthrough', link: '/zh/case/issue/passthrough'},
          {text: 'arm32', link: '/zh/case/issue/armhf'},
          {text: 'ipv6', link: '/zh/case/issue/ipv6'},
          {text: 'win7内部错误', link: '/zh/case/issue/win7-internal-error-hv_vapic'},
          {text: 'MSIx PBA outside of specified BAR', link: '/zh/case/issue/MSIx-PBA-outside-of-specified-BAR'},
          {text: 'ARM Windows关机黑屏很久', link: '/zh/case/issue/windows-arm-fast-startup-slow-shutdown'},
        ]
      },
      { text: 'proxmox-memory',link: '/zh/case/proxmox-memory'},
      { text: '源码',link: '/zh/source'},
    ]
  }
]

// 英文侧边栏
const enSidebar = [
  {
    text: 'Introduction',
    link: '/en/README'
  },
  {
    text: 'Roadmap',
    link: '/en/roadmap'
  },
  {
    text: '1. Basic Usage',
    items: [
      { text: 'Introduction', link: '/en/README'},
      { text: 'Hardware Requirements', link: '/en/hardware' },
      { text: 'Installation Guide',
        items: [
          { text: 'Install from ISO', link: '/en/install' },
          { text: 'Install from Debian', link: '/en/installfromdebian' },
          { text: 'Install from openeuler', link: '/en/installfromopeneuler' },

        ]
      },
      { text: 'First Time Setup',
        items: [
          { text: 'Installing Windows on x86', link: '/en/setup/Windows-on-x86' },
          { text: 'Installing Linux on ARM64/Loongson', link: '/en/setup/Linux-on-port' },
          { text: 'Migrate from Proxmox VE', link: '/en/setup/Migrating-from-pve' }
        ]
      },
      { text: 'Resources Download', link: '/en/resources' },
      { text: 'Software Repository', link: '/en/repo' }
    ]
  },
  {
    text: '2. Feature Details',
    items: [
      { text: 'UI', link: '/en/ui'},
      { text: 'CLI', link: '/en/cli',
        items: [
          { text: 'qm', link: '/en/cli/qm' },
          { text: 'pvessh', link: '/en/cli/pvessh' },
          { text: 'pvebcache', link: '/en/cli/pvebcache' },
          { text: 'proxmox-boot-tool', link: '/en/cli/proxmox-boot-tool' },
        ]
      },
      { text: 'API', link: '/en/api' }
    ]
  },{
    text: '3. Use Cases',
    items: [
      { text: 'Ceph',
        items: [
          {text: '1. Deployment', link: '/en/case/ceph/deploy'},
          {text: '2. Maintenance', link: '/en/case/ceph/maintenance'},
          {text: '3. RDMA', link: '/en/case/ceph/rdma'},
        ]
      },
      { text: 'vGPU',
        items: [
          {text: '1. Nvidia vGPU', link: '/en/case/vgpu/nvgpu'},
          {text: '2. Moore Threads vGPU', link: '/en/case/vgpu/mthreads'},
        ]
      },
      { text: 'eNFS', link: '/en/case/enfs'},
      { text: 'SPDK', link: '/en/case/spdk'},
      { text: 'CVE', 
        items: [
          {text: 'CVE-2026-31431', link: '/en/case/cve/CVE-2026-31431'},
          {text: 'DirtyFrag', link: '/en/case/cve/dirtyfrag'},
        ]
      },
      {text: 'Atlas310p', link: '/zh/case/Atlas310p'},
      { text: 'Issues',
        items: [
          {text: 'rockchip', link: '/en/case/issue/rockchip'},
          {text: 'raspberrypi', link: '/en/case/issue/raspberrypi'},
          {text: 'passthrough', link: '/en/case/issue/passthrough'},
          {text: 'arm 32', link: '/en/case/issue/armhf'},
          {text: 'ipv6', link: '/en/case/issue/ipv6'},
          {text: 'win7 internal error', link: '/en/case/issue/win7-internal-error-hv_vapic'},
          {text: 'MSIx PBA outside of specified BAR', link: '/en/case/issue/MSIx-PBA-outside-of-specified-BAR'},
          {text: 'ARM Windows slow shutdown', link: '/en/case/issue/windows-arm-fast-startup-slow-shutdown'},

        ]
      },
      { text: 'proxmox-memory',link: '/en/case/proxmox-memory'},

    ]
  }
]

// 日文侧边栏
const jaSidebar = [
  {
    text: '紹介',
    link: '/ja/README'
  },
  {
    text: 'ロードマップ',
    link: '/ja/roadmap'
  },
  {
    text: '1. 基本的な使用方法',
    items: [
      { text: '紹介', link: '/ja/README'},
      { text: 'ハードウェア要件', link: '/ja/hardware' },
      { text: 'インストールヘルプ',
        items: [
          { text: 'ISOからインストール', link: '/ja/install' },
          { text: 'Debianからインストール', link: '/ja/install_from_debian' },
        ]
      },
      { text: '初めての使用',
        items: [
          { text: 'x86でWindowsをインストール', link: '/ja/setup/Windows-on-x86' },
          { text: 'ARM64/Loongsonにlinuxをインストール', link: '/ja/setup/Linux-on-port' },
          { text: 'Proxmox VEから移行', link: '/ja/setup/Migrating-from-pve' }
        ]
      },
      { text: 'リソースダウンロード', link: '/ja/resources' },
      { text: 'ソフトウェアリポジトリ', link: '/ja/repo' }
    ]
  },
  {
    text: '2. 機能詳細',
    items: [
      { text: 'UI', link: '/ja/ui'},
      { text: 'CLI', link: '/ja/cli',
        items: [
          { text: 'qm', link: '/ja/cli/qm' },
          { text: 'pvessh', link: '/ja/cli/pvessh' },
          { text: 'pvebcache', link: '/ja/cli/pvebcache' },
          { text: 'proxmox-boot-tool', link: '/ja/cli/proxmox-boot-tool' },
        ]
      },
      { text: 'API', link: '/ja/api' }
    ]
  },{
    text: '3. ユースケース',
    items: [
      { text: 'Ceph',
        items: [
          {text: '1. デプロイメント', link: '/ja/case/ceph/deploy'},
          {text: '2. メンテナンス', link: '/ja/case/ceph/maintenance'},
        ]
      },
      { text: 'vGPU',
        items: [
          {text: '1. Nvidia vGPU', link: '/ja/case/vgpu/nvgpu'},
          {text: '2. Moore Threads vGPU', link: '/ja/case/vgpu/mthreads'},
        ]
      },
      { text: 'eNFS', link: '/ja/case/enfs'},
      { text: 'SPDK', link: '/ja/case/spdk'},
    ]
  }
]

export default defineConfig({
  ignoreDeadLinks: true,
  title: "PXVIRT",
  description: "梨儿方 文档中心",
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: zhNav,
    search: {
      provider: 'local'
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/vuejs/vitepress' }
    ],
    outline: {
      level: [2, 4],
      label: 'Menu'
    },
  },
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      themeConfig: {
        nav: zhNav,
        sidebar: zhSidebar
      }
    },
    en: {
      label: 'English',
      lang: 'en',
      link: '/en/',
      themeConfig: {
        nav: enNav,
        sidebar: enSidebar
      }
    }
  },
  markdown: {
    image: {
      // 默认禁用；设置为 true 可为所有图片启用懒加载。
      lazyLoading: true
    }
  },
  head: [
    [
      'link',
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' }
    ],
    [
      'link',
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }
    ],
    [
      'link',
      { href: 'https://fonts.googleapis.com/css2?family=Roboto&display=swap', rel: 'stylesheet' }
    ]
  ]
})
