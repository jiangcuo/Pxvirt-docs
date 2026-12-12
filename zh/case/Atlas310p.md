# PXVIRT + 华为 Atlas 300I Duo (Ascend 310P3) 部署 Qwen3.8-27B 实战指南

> 本文档记录在 **海光双路服务器 + PXVIRT (openEuler)** 环境下，通过 **特权 LXC + Podman + vLLM-Ascend** 部署 **Qwen3.8-27B-w8a8-310p** 

---

## 一、软硬件环境

| 项目 | 配置详情 |
| :--- | :--- |
| **服务器 CPU** | 2 × 海光 **Hygon C86-4G (OPN: 7460)** @ 2.1GHz（共 192 线程，8 个 NUMA 节点，`x86_64`） |
| **系统内存** | **768 GB**（可用 755.62 GiB） |
| **加速卡（NPU）** | 2 × **华为 Atlas 300I Duo（96GB 版）**，共 **4 颗 Ascend 310P3**（净可用显存 ~192 GiB） |
| **宿主机系统** | **PXVIRT**（`pve-manager/8.4.19`，内核 `Linux 6.6.0-17-openeuler`，默认 **cgroup v1**） |
| **NPU 驱动版本** | 华为昇腾 HDK **`26.0.rc1`**（`npu-smi 26.0.rc1`） |
| **LXC 容器** | 特权容器（VMID `104`，openEuler 24.03 SP4 `amd64`，18 核 / 256 GB RAM / 80G 系统盘 + 256G `/models` 数据盘） |
| **容器运行时** | **Podman** |
| **推理框架与镜像** | `quay.io/ascend/vllm-ascend:v0.34.0rc1-310p`（vLLM 0.34.0） |
| **模型权重** | `Eco-Tech/Qwen3.8-27B-w8a8-310p`（本地路径 `/models/Qwen3.8`） |

### 架构选型说明（为什么选 LXC 而非 VM 直通）

直通之后，内存和pcie均会有一些损耗。使用lxc容器技术性能损失小。

---

## 二、宿主机（PXVIRT）侧 LXC 透传配置

### 1. 创建特权 LXC 容器
在 PXVIRT Web 界面创建 LXC（以 `VMID=104` 为例）：
- **必须取消勾选「无特权容器」**（使用特权 LXC，避免 UID 映射导致 `/dev/davinci*` 权限拒绝）。
- 挂载一块速度块的虚拟盘到 `/models`（如 256 GB）用于存放模型权重和编译缓存。

### 2. 查询宿主机 NPU 主设备号与 cgroup 版本
在宿主机 执行：
```bash
# 确认 cgroup 版本（openEuler版本 默认输出 tmpfs，即为 cgroup v1）
stat -fc %T /sys/fs/cgroup/

# 查看设备主设备号
ls -la /dev/davinci0 /dev/davinci_manager /dev/devmm_svm /dev/hisi_hdc

# 确认 npu-smi 路径（本机为 /usr/local/sbin/npu-smi）
which npu-smi
```


### 3. 配置 `/etc/pve/lxc/104.conf`

假设lxc的id为104

在容器关机状态下编辑 `/etc/pve/lxc/104.conf`

```ini
arch: amd64
cores: 18
features: nesting=1,keyctl=1
hostname: Qwen38
memory: 256000
mp0: nvme_pool:vm-104-disk-1,mp=/models,backup=1,size=256G
net0: name=eth0,bridge=vmbr0,firewall=1,gw=10.31.10.253,ip=10.31.10.104/24,tag=10,type=veth
onboot: 1
ostype: openeuler
rootfs: nvme_pool:vm-104-disk-0,size=80G
swap: 0

# 允许 LXC 嵌套容器运行
lxc.apparmor.profile: unconfined

# 放行 Ascend 字符设备主设备号（注意：openEuler版本 为 cgroup v1，如果是debian版本请写 lxc.cgroup2.devices.allow）
lxc.cgroup.devices.allow: c 234:* rwm
lxc.cgroup.devices.allow: c 509:* rwm
lxc.cgroup.devices.allow: c 510:* rwm
lxc.cgroup.devices.allow: c 511:* rwm

# 透传 6 颗 310P3 及核心管理设备（目标路径不可带开头 /）
lxc.mount.entry: /dev/davinci0 dev/davinci0 none bind,optional,create=file 0 0
lxc.mount.entry: /dev/davinci1 dev/davinci1 none bind,optional,create=file 0 0
lxc.mount.entry: /dev/davinci2 dev/davinci2 none bind,optional,create=file 0 0
lxc.mount.entry: /dev/davinci3 dev/davinci3 none bind,optional,create=file 0 0
lxc.mount.entry: /dev/davinci_manager dev/davinci_manager none bind,optional,create=file 0 0
lxc.mount.entry: /dev/devmm_svm dev/devmm_svm none bind,optional,create=file 0 0
lxc.mount.entry: /dev/hisi_hdc dev/hisi_hdc none bind,optional,create=file 0 0

# 只读挂载宿主机驱动与工具（不要挂载整个 /usr/local/Ascend，避免与容器内 CANN 冲突）
lxc.mount.entry: /usr/local/Ascend/driver usr/local/Ascend/driver none bind,ro,optional,create=dir 0 0
lxc.mount.entry: /usr/local/Ascend/version.info usr/local/Ascend/version.info none bind,ro,optional,create=file 0 0
lxc.mount.entry: /usr/local/dcmi usr/local/dcmi none bind,ro,optional,create=dir 0 0
lxc.mount.entry: /usr/local/sbin/npu-smi usr/local/sbin/npu-smi none bind,ro,optional,create=file 0 0
lxc.mount.entry: /etc/ascend_install.info etc/ascend_install.info none bind,ro,optional,create=file 0 0
```

> [!WARNING]
> 启动 LXC 后，**不要在 LXC 外层手动执行 `npu-smi info`**！华为内核驱动 `uda_occupy_dev_by_ns` 会把 NPU 独占绑定给首个打开它的容器 Mount Namespace，导致内层 Podman 报 `-8020` 冲突。如需查看卡状态，请在**宿主机**或 **Podman 容器内**执行 `npu-smi info`。

---

## 三、LXC 容器内安装 Podman 与拉取镜像

### 1. 安装 Podman 并开启开机自启托管
```bash
dnf install -y podman
systemctl enable --now podman-restart.service
```

### 2. 拉取 `vllm-ascend` 310P 专用镜像
```bash
podman pull quay.io/ascend/vllm-ascend:v0.34.0rc1-310p
```

---

## 四、模型启动

假设将模型权重 `Eco-Tech/Qwen3.8-27B-w8a8-310p` ，模型所在目录为`/models/Qwen3.8`

创建缓存目录：

```bash
mkdir -p /models/.cache
```

### 1. 创建模型服务启动脚本 `/models/start-Qwen.sh`
```bash
#!/bin/bash
export TASK_QUEUE_ENABLE=1
export PYTORCH_NPU_ALLOC_CONF=expandable_segments:True

vllm serve /models/Qwen3.8 \
  --host 0.0.0.0 \
  --port 8000 \
  --tensor-parallel-size 4 \
  --served-model-name qwen3.8 \
  --quantization ascend \
  --dtype float16 \
  --mamba-ssm-cache-dtype float16 \
  --max-model-len 16384 \
  --max-num-seqs 64 \
  --gpu-memory-utilization 0.90 \
  --enable-auto-tool-choice \
  --tool-call-parser qwen3_coder \
  --reasoning-parser qwen3 \
  --trust-remote-code \
  --compilation-config '{"cudagraph_mode": "FULL_DECODE_ONLY", "cudagraph_capture_sizes": [1, 8]}' \
  --additional-config '{"ascend_compilation_config": {"enable_npugraph_ex": false}}'
```

### 2. Podman 容器启动脚本 `/models/start-vllm-docker.sh`
```bash
#!/bin/bash
export IMAGE=quay.io/ascend/vllm-ascend:v0.34.0rc1-310p

podman rm -f vllm-qwen38 2>/dev/null

podman run -d \
  --name vllm-qwen38 \
  --restart always \
  --privileged \
  --cgroups=disabled \
  --security-opt label=disable \
  --net=host \
  --ipc=host \
  --device /dev/davinci0 \
  --device /dev/davinci1 \
  --device /dev/davinci2 \
  --device /dev/davinci3 \
  --device /dev/davinci_manager \
  --device /dev/devmm_svm \
  --device /dev/hisi_hdc \
  -v /usr/local/dcmi:/usr/local/dcmi:ro \
  -v /usr/local/sbin/npu-smi:/usr/local/bin/npu-smi:ro \
  -v /usr/local/Ascend/driver/lib64/:/usr/local/Ascend/driver/lib64/:ro \
  -v /usr/local/Ascend/driver/version.info:/usr/local/Ascend/driver/version.info:ro \
  -v /etc/ascend_install.info:/etc/ascend_install.info:ro \
  -v /models/.cache:/root/.cache \
  -v /models:/models:ro \
  $IMAGE bash /models/start-Qwen.sh
```

赋权并启动：
```bash
chmod +x /models/start-Qwen.sh /models/start-vllm-docker
# 启动docker
/models/start-vllm-docker
# 可以查看模型日志
podman logs -f vllm-qwen38
```

---


## 六、实测运行数据（`TP=4`）

- **显存与负载**：4 颗 310P3 每颗占用约 **37.8 GB / 43.2 GB**，推理时 AICore 利用率 **72%～74%**，核心温度 **41～47°C**。
- **推理速度**：
  - **Prefill（首字预填充）**：`~799.3 tokens/s`
  - **Decode（生成速度）**：2 并发总吞吐 **`20.9 tokens/s`**（单路约 11～15 tok/s），前缀缓存命中率约 **45%**。
