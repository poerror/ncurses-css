// A small, hand-written subset of the kernel's options, enough to click around in.
// type: menu | bool | tristate | string | choice | comment
// An option with `items` opens a submenu, which is only filled while the option is on.
const KCONFIG = [
  { type: 'menu', label: 'General setup', items: [
    { type: 'bool', name: 'COMPILE_TEST', label: 'Compile also drivers which will not load', help: 'Offer drivers for other platforms too, so that they can be compile-tested.' },
    { type: 'string', name: 'LOCALVERSION', label: 'Local version - append to kernel release', value: '-ncurses', help: 'Text added to the end of the kernel version that uname -r prints.' },
    { type: 'choice', name: 'KERNEL_COMPRESSION', label: 'Kernel compression mode', value: 'KERNEL_ZSTD', help: 'How the kernel image is compressed. It affects image size and boot time.', options: [
      ['KERNEL_GZIP', 'Gzip'], ['KERNEL_XZ', 'XZ'], ['KERNEL_LZ4', 'LZ4'], ['KERNEL_ZSTD', 'ZSTD']] },
    { type: 'string', name: 'DEFAULT_HOSTNAME', label: 'Default hostname', value: '(none)', help: 'The host name used until user space sets another one.' },
    { type: 'bool', name: 'SYSVIPC', label: 'System V IPC', value: 'y', help: 'Shared memory, semaphores and message queues for processes that need to talk to each other.' },
    { type: 'bool', name: 'POSIX_MQUEUE', label: 'POSIX Message Queues', value: 'y', help: 'Message queues with priorities, as described by POSIX.' },
    { type: 'bool', name: 'AUDIT', label: 'Auditing support', value: 'y', help: 'Lets the kernel record security relevant events.' },
    { type: 'choice', name: 'PREEMPT_MODEL', label: 'Preemption Model', value: 'PREEMPT_VOLUNTARY', help: 'Trade throughput for lower latency.', options: [
      ['PREEMPT_NONE', 'No Forced Preemption (Server)'], ['PREEMPT_VOLUNTARY', 'Voluntary Kernel Preemption (Desktop)'], ['PREEMPT', 'Preemptible Kernel (Low-Latency Desktop)']] },
    { type: 'tristate', name: 'IKCONFIG', label: 'Kernel .config support', value: 'm', help: 'Stores the .config file inside the kernel, so it can be read back later.', items: [
      { type: 'bool', name: 'IKCONFIG_PROC', label: 'Enable access to .config through /proc/config.gz', value: 'y', help: 'Makes the stored configuration readable at /proc/config.gz.' }] },
    { type: 'bool', name: 'CGROUPS', label: 'Control Group support', value: 'y', help: 'Groups processes to limit and account for their resources. Containers depend on it.', items: [
      { type: 'bool', name: 'MEMCG', label: 'Memory controller', value: 'y', help: 'Limits how much memory a group can use.' },
      { type: 'bool', name: 'BLK_CGROUP', label: 'IO controller', value: 'y', help: 'Shares disk bandwidth between groups.' },
      { type: 'bool', name: 'CGROUP_PIDS', label: 'PIDs controller', value: 'y', help: 'Limits the number of processes in a group.' }] },
    { type: 'bool', name: 'EXPERT', label: 'Configure standard kernel features (expert users)', help: 'Shows options that most people should leave alone.' },
  ] },
  { type: 'bool', name: '64BIT', label: '64-bit kernel', value: 'y', help: 'Say yes to build a 64-bit kernel, say no to build a 32-bit one.' },
  { type: 'menu', label: 'Processor type and features', items: [
    { type: 'bool', name: 'SMP', label: 'Symmetric multi-processing support', value: 'y', help: 'Support for systems with more than one CPU or core.' },
    { type: 'choice', name: 'PROCESSOR_FAMILY', label: 'Processor family', value: 'GENERIC_CPU', help: 'The processor that the kernel is optimized for.', options: [
      ['MK8', 'Opteron/Athlon64/Hammer/K8'], ['MCORE2', 'Core 2/newer Xeon'], ['MATOM', 'Intel Atom'], ['GENERIC_CPU', 'Generic-x86-64']] },
    { type: 'string', name: 'NR_CPUS', label: 'Maximum number of CPUs', value: '64', pattern: '[0-9]+', help: 'The highest number of CPUs this kernel will support.' },
    { type: 'bool', name: 'X86_MCE', label: 'Machine Check / overheating reporting', value: 'y', help: 'Reports hardware problems that the processor detects.' },
    { type: 'tristate', name: 'X86_MSR', label: '/dev/cpu/*/msr - Model-specific register support', value: 'm', help: 'Gives privileged programs access to model-specific registers.' },
    { type: 'bool', name: 'EFI', label: 'EFI runtime service support', value: 'y', help: 'Lets the kernel use services provided by UEFI firmware.', items: [
      { type: 'bool', name: 'EFI_STUB', label: 'EFI stub support', value: 'y', help: 'Lets firmware start the kernel directly, without a boot loader.' }] },
  ] },
  { type: 'menu', label: 'Power management and ACPI options', items: [
    { type: 'bool', name: 'SUSPEND', label: 'Suspend to RAM and standby', value: 'y', help: 'Sleep states that keep memory powered.' },
    { type: 'bool', name: 'HIBERNATION', label: "Hibernation (aka 'suspend to disk')", help: 'Writes memory to disk and turns the machine off.' },
    { type: 'bool', name: 'ACPI', label: 'ACPI (Advanced Configuration and Power Interface) Support', value: 'y', help: 'Device discovery and power management through firmware.', items: [
      { type: 'tristate', name: 'ACPI_BATTERY', label: 'Battery', value: 'y', help: 'Battery status for laptops.' },
      { type: 'tristate', name: 'ACPI_BUTTON', label: 'Button', value: 'y', help: 'Power, sleep and lid buttons.' },
      { type: 'tristate', name: 'ACPI_FAN', label: 'Fan', value: 'y', help: 'Lets the system switch fans on and off.' }] },
  ] },
  { type: 'bool', name: 'VIRTUALIZATION', label: 'Virtualization', value: 'y', help: 'Options for running other operating systems inside virtual machines.', items: [
    { type: 'tristate', name: 'KVM', label: 'Kernel-based Virtual Machine (KVM) support', value: 'm', help: 'Hosts virtual machines with hardware support.' },
    { type: 'tristate', name: 'KVM_INTEL', label: 'KVM for Intel (and compatible) processors support', value: 'm', help: 'KVM on processors with VT extensions.' },
    { type: 'tristate', name: 'KVM_AMD', label: 'KVM for AMD processors support', value: 'm', help: 'KVM on processors with SVM extensions.' }] },
  { type: 'bool', name: 'MODULES', label: 'Enable loadable module support', value: 'y', help: 'Modules are pieces of the kernel that can be loaded while it runs. Say no here and the <M> state disappears everywhere.', items: [
    { type: 'bool', name: 'MODULE_UNLOAD', label: 'Module unloading', value: 'y', help: 'Lets you remove modules that are not in use.' },
    { type: 'bool', name: 'MODULE_SIG', label: 'Module signature verification', help: 'Checks the signature of a module before it is loaded.' }] },
  { type: 'bool', name: 'BLOCK', label: 'Enable the block layer', value: 'y', forced: true, help: 'Support for disks and other block devices. Another option needs it, so it cannot be turned off.' },
  { type: 'bool', name: 'NET', label: 'Networking support', value: 'y', help: 'Unless you really know what you are doing, say yes here.', items: [
    { type: 'tristate', name: 'PACKET', label: 'Packet socket', value: 'y', help: 'Direct access to network devices for programs such as tcpdump.' },
    { type: 'tristate', name: 'UNIX', label: 'Unix domain sockets', value: 'y', help: 'Local sockets. Nearly every program needs them.' },
    { type: 'bool', name: 'INET', label: 'TCP/IP networking', value: 'y', help: 'The protocols of the Internet and of most local networks.' },
    { type: 'tristate', name: 'IPV6', label: 'The IPv6 protocol', value: 'y', help: 'Support for version 6 of the Internet Protocol.' },
    { type: 'bool', name: 'NETFILTER', label: 'Network packet filtering framework (Netfilter)', value: 'y', help: 'The base for firewalls and address translation.' },
    { type: 'tristate', name: 'BT', label: 'Bluetooth subsystem support', value: 'm', help: 'Short-range radio for keyboards, headphones and phones.' },
    { type: 'bool', name: 'WIRELESS', label: 'Wireless', value: 'y', help: 'Support for Wi-Fi.', items: [
      { type: 'tristate', name: 'CFG80211', label: 'cfg80211 - wireless configuration API', value: 'm', help: 'The interface between wireless drivers and user space.' },
      { type: 'tristate', name: 'MAC80211', label: 'Generic IEEE 802.11 Networking Stack (mac80211)', value: 'm', help: 'Common code for wireless drivers.' }] }] },
  { type: 'menu', label: 'Device Drivers', items: [
    { type: 'bool', name: 'PCI', label: 'PCI support', value: 'y', help: 'Support for PCI and PCI Express devices.' },
    { type: 'tristate', name: 'BLK_DEV_LOOP', label: 'Loopback device support', value: 'm', help: 'Lets you mount a file as if it were a disk.' },
    { type: 'tristate', name: 'BLK_DEV_NVME', label: 'NVM Express block devices', value: 'y', help: 'Solid state drives connected over PCI Express.' },
    { type: 'tristate', name: 'E1000E', label: 'Intel(R) PRO/1000 PCI-Express Gigabit Ethernet support', value: 'm', help: 'Driver for common Intel network cards.' },
    { type: 'tristate', name: 'DRM', label: 'Direct Rendering Manager', value: 'm', help: 'Support for modern graphics cards.' },
    { type: 'tristate', name: 'SOUND', label: 'Sound card support', value: 'm', help: 'Say yes if your computer should make noise.' },
    { type: 'tristate', name: 'USB', label: 'Support for Host-side USB', value: 'y', help: 'Support for USB devices plugged into this computer.' },
    { type: 'tristate', name: 'BLK_DEV_FD', label: 'Normal floppy disk support', help: 'For the 3.5 inch disks that used to hold this kernel.' },
    { type: 'tristate', name: 'INPUT_JOYDEV', label: 'Joystick interface', help: 'Joysticks and gamepads at /dev/input/jsX.' },
    { type: 'tristate', name: 'INPUT_PCSPKR', label: 'PC Speaker support', value: 'm', help: 'Beep.' },
  ] },
  { type: 'menu', label: 'File systems', items: [
    { type: 'tristate', name: 'EXT4_FS', label: 'The Extended 4 (ext4) filesystem', value: 'y', help: 'The usual choice for a Linux system.' },
    { type: 'tristate', name: 'XFS_FS', label: 'XFS filesystem support', value: 'm', help: 'A fast file system for large files and large disks.' },
    { type: 'tristate', name: 'BTRFS_FS', label: 'Btrfs filesystem support', value: 'm', help: 'A copy-on-write file system with snapshots and checksums.' },
    { type: 'tristate', name: 'FUSE_FS', label: 'FUSE (Filesystem in Userspace) support', value: 'm', help: 'File systems implemented by ordinary programs.' },
    { type: 'tristate', name: 'VFAT_FS', label: 'VFAT (Windows-95) fs support', value: 'y', help: 'Memory cards, USB sticks and EFI partitions.' },
    { type: 'tristate', name: 'NTFS3_FS', label: 'NTFS Read-Write file system support', value: 'm', help: 'Partitions made by Windows.' },
    { type: 'bool', name: 'PROC_FS', label: '/proc file system support', value: 'y', help: 'Information about processes and the kernel.' },
    { type: 'bool', name: 'TMPFS', label: 'Tmpfs virtual memory file system support', value: 'y', help: 'Files that live in memory.' },
  ] },
  { type: 'menu', label: 'Security options', items: [
    { type: 'bool', name: 'KEYS', label: 'Enable access key retention support', value: 'y', help: 'Keeps authentication tokens and keys in the kernel.' },
    { type: 'bool', name: 'SECURITY', label: 'Enable different security models', value: 'y', help: 'Lets you choose a security module.', items: [
      { type: 'bool', name: 'SECURITY_SELINUX', label: 'SELinux Support', help: 'Mandatory access control with policies.' },
      { type: 'bool', name: 'SECURITY_APPARMOR', label: 'AppArmor support', value: 'y', help: 'Mandatory access control with per-program profiles.' }] },
  ] },
  { type: 'menu', label: 'Library routines', items: [
    { type: 'tristate', name: 'CRC32', label: 'CRC32/CRC32c functions', value: 'y', forced: true, help: 'Checksums. Many drivers and file systems need them.' },
    { type: 'tristate', name: 'XZ_DEC', label: 'XZ decompression support', value: 'y', help: 'Reads data compressed with XZ.' },
  ] },
  { type: 'menu', label: 'Kernel hacking', items: [
    { type: 'bool', name: 'PRINTK_TIME', label: 'Show timing information on printks', value: 'y', help: 'Adds a time stamp to kernel messages.' },
    { type: 'bool', name: 'DEBUG_KERNEL', label: 'Kernel debugging', help: 'Say yes if you are developing drivers or looking for kernel problems.', items: [
      { type: 'bool', name: 'KASAN', label: 'KASAN: dynamic memory safety error detector', help: 'Finds out-of-bounds accesses and use after free. Slow.' }] },
    { type: 'bool', name: 'MAGIC_SYSRQ', label: 'Magic SysRq key', value: 'y', help: 'Talk to the kernel directly when nothing else responds.' },
  ] },
  { type: 'comment', label: 'This demo' },
  { type: 'choice', name: 'NCURSES_CSS_THEME', label: 'Color theme', value: 'THEME_CLASSIC', help: 'Sets data-nc-theme on the page. These are the themes that ship with ncurses-css.', options: [
    ['THEME_CLASSIC', 'classic'], ['THEME_BLACKBG', 'blackbg'], ['THEME_MONO', 'mono']] },
];
