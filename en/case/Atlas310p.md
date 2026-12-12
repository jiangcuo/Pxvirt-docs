# PXVIRT + Huawei Atlas 300I Duo (Ascend 310P3) Deployment Guide for Qwen3.8-27B

> This document records the deployment of **Qwen3.8-27B-w8a8-310p** using **Privileged LXC + Podman + vLLM-Ascend** on a **Dual-Socket Hygon Server + PXVIRT (openEuler)** environment.

---

## 1. Hardware and Software Environment

| Item | Configuration Details |
| :--- | :--- |
| **Server CPU** | 2 × **Hygon C86-4G (OPN: 7460)** @ 2.1GHz (192 threads total, 8 NUMA nodes, `x86_64`) |
| **System Memory** | **768 GB** (755.62 GiB usable) |
| **Accelerator (NPU)** | 2 × **Huawei Atlas 300I Duo (96GB Edition)**, **4 × Ascend 310P3** in total (~192 GiB usable VRAM) |
| **Host OS** | **PXVIRT** (`pve-manager/8.4.19`, kernel `Linux 6.6.0-17-openeuler`, **cgroup v1** by default) |
| **NPU Driver Version** | Huawei Ascend HDK **`26.0.rc1`** (`npu-smi 26.0.rc1`) |
| **LXC Container** | Privileged container (VMID `104`, openEuler 24.03 SP4 `amd64`, 18 cores / 256 GB RAM / 80G root disk + 256G `/models` data disk) |
| **Container Runtime** | **Podman** |
| **Inference Framework & Image** | `quay.io/ascend/vllm-ascend:v0.34.0rc1-310p` (vLLM 0.34.0) |
| **Model Weights** | `Eco-Tech/Qwen3.8-27B-w8a8-310p` (local path `/models/Qwen3.8`) |

### Architecture Selection (Why LXC Instead of VM PCIe Passthrough)

With VM passthrough, there is some performance overhead in both memory and PCIe. Using LXC container technology results in minimal performance loss.

---

## 2. Host (PXVIRT) LXC Passthrough Configuration

### 1. Create a Privileged LXC Container
Create an LXC container in the PXVIRT Web UI (using `VMID=104` as an example):
- **You must uncheck "Unprivileged container"** (use a privileged LXC to avoid UID mapping causing permission denied errors on `/dev/davinci*`).
- Mount a high-speed virtual disk to `/models` (e.g., 256 GB) to store model weights and compilation cache.

### 2. Query Host NPU Major Device Numbers and cgroup Version
Run the following on the host:
```bash
# Check cgroup version (openEuler edition outputs tmpfs by default, meaning cgroup v1)
stat -fc %T /sys/fs/cgroup/

# View device major numbers
ls -la /dev/davinci0 /dev/davinci_manager /dev/devmm_svm /dev/hisi_hdc

# Verify npu-smi path (on this host it is /usr/local/sbin/npu-smi)
which npu-smi
```


### 3. Configure `/etc/pve/lxc/104.conf`

Assuming the LXC ID is 104.

While the container is powered off, edit `/etc/pve/lxc/104.conf`:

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

# Allow nested containers inside LXC
lxc.apparmor.profile: unconfined

# Allow Ascend character device major numbers (Note: openEuler edition uses cgroup v1; for Debian edition, use lxc.cgroup2.devices.allow)
lxc.cgroup.devices.allow: c 234:* rwm
lxc.cgroup.devices.allow: c 509:* rwm
lxc.cgroup.devices.allow: c 510:* rwm
lxc.cgroup.devices.allow: c 511:* rwm

# Pass through the 4 Ascend 310P3 devices and core management devices (target paths must not have a leading /)
lxc.mount.entry: /dev/davinci0 dev/davinci0 none bind,optional,create=file 0 0
lxc.mount.entry: /dev/davinci1 dev/davinci1 none bind,optional,create=file 0 0
lxc.mount.entry: /dev/davinci2 dev/davinci2 none bind,optional,create=file 0 0
lxc.mount.entry: /dev/davinci3 dev/davinci3 none bind,optional,create=file 0 0
lxc.mount.entry: /dev/davinci_manager dev/davinci_manager none bind,optional,create=file 0 0
lxc.mount.entry: /dev/devmm_svm dev/devmm_svm none bind,optional,create=file 0 0
lxc.mount.entry: /dev/hisi_hdc dev/hisi_hdc none bind,optional,create=file 0 0

# Read-only mount host drivers and tools (do NOT mount the entire /usr/local/Ascend to avoid conflicts with CANN inside the container)
lxc.mount.entry: /usr/local/Ascend/driver usr/local/Ascend/driver none bind,ro,optional,create=dir 0 0
lxc.mount.entry: /usr/local/Ascend/version.info usr/local/Ascend/version.info none bind,ro,optional,create=file 0 0
lxc.mount.entry: /usr/local/dcmi usr/local/dcmi none bind,ro,optional,create=dir 0 0
lxc.mount.entry: /usr/local/sbin/npu-smi usr/local/sbin/npu-smi none bind,ro,optional,create=file 0 0
lxc.mount.entry: /etc/ascend_install.info etc/ascend_install.info none bind,ro,optional,create=file 0 0
```

> [!WARNING]
> After starting the LXC container, **do NOT manually run `npu-smi info` in the outer LXC layer**! The Huawei kernel driver `uda_occupy_dev_by_ns` exclusively binds the NPU to the first container Mount Namespace that opens it, causing `-8020` conflict errors in the inner Podman container. To check card status, run `npu-smi info` on the **host** or **inside the Podman container**.

---

## 3. Install Podman and Pull Image Inside the LXC Container

### 1. Install Podman and Enable Auto-Restart Service
```bash
dnf install -y podman
systemctl enable --now podman-restart.service
```

### 2. Pull the `vllm-ascend` Image for 310P
```bash
podman pull quay.io/ascend/vllm-ascend:v0.34.0rc1-310p
```

---

## 4. Starting the Model

Assuming the model weights `Eco-Tech/Qwen3.8-27B-w8a8-310p` are located in `/models/Qwen3.8`.

Create the cache directory:

```bash
mkdir -p /models/.cache
```

### 1. Create the Model Service Startup Script `/models/start-Qwen.sh`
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

### 2. Create the Podman Container Startup Script `/models/start-vllm-docker.sh`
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

Grant execute permissions and start:
```bash
chmod +x /models/start-Qwen.sh /models/start-vllm-docker.sh
# Start the container
/models/start-vllm-docker.sh
# View model logs
podman logs -f vllm-qwen38
```

---


## 5. Benchmark Results (`TP=4`)

- **VRAM & Load**: Each of the 4 Ascend 310P3 chips uses approximately **37.8 GB / 43.2 GB** of memory; during inference, AICore utilization is **72%–74%** and core temperature is **41–47°C**.
- **Inference Speed**:
  - **Prefill**: `~799.3 tokens/s`
  - **Decode**: Total throughput with 2 concurrent requests is **`20.9 tokens/s`** (~11–15 tok/s per request), with a prefix cache hit rate of approximately **45%**.
