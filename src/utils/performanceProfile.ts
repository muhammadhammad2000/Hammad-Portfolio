export type PerformanceTier = 'high' | 'balanced' | 'low';

export interface DevicePerformanceProfile {
  tier: PerformanceTier;
  isSoftwareGl: boolean;
  isIntegratedLowPowerGpu: boolean;
  prefersReducedMotion: boolean;
  maxDpr: number;
  enableShadows: boolean;
  enableAntialias: boolean;
  usePhysicalMaterials: boolean;
  particleCount: number;
  targetFps: number;
  useSmoothWheelLenis: boolean;
}

interface NavigatorWithDeviceHints extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
  };
}

let cachedProfile: DevicePerformanceProfile | null = null;

function probeGpuRenderer(): { hasWebGl: boolean; isSoftwareGl: boolean; isIntegratedLowPowerGpu: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      return { hasWebGl: false, isSoftwareGl: true, isIntegratedLowPowerGpu: true };
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererString = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererString);

    // Detect integrated / entry-level GPUs (e.g. Intel UHD/HD Graphics on N100/Celeron/Pentium,
    // low-end mobile GPUs) while excluding dedicated Intel Arc / NVIDIA / AMD Radeon RX / Apple Silicon.
    const isIntelIntegrated =
      /Intel/i.test(rendererString) &&
      !/Arc\b/i.test(rendererString) &&
      /(UHD|HD Graphics|Intel\(R\) Graphics|Celeron|Pentium|Iris)/i.test(rendererString);

    const isLowPowerMobileOrEmbedded =
      /(Mali-G[35]\d|Mali-T|Adreno.*(5\d\d|61\d)|PowerVR|VideoCore)/i.test(rendererString);

    return {
      hasWebGl: true,
      isSoftwareGl,
      isIntegratedLowPowerGpu: isSoftwareGl || isIntelIntegrated || isLowPowerMobileOrEmbedded,
    };
  } catch {
    return { hasWebGl: false, isSoftwareGl: true, isIntegratedLowPowerGpu: true };
  }
}

/**
 * Computes an adaptive rendering profile from real hardware capabilities
 * (WebGL renderer, CPU concurrency, memory hints, reduced-motion preference)
 * without relying on fragile user-agent or mobile-only assumptions.
 */
export function getDevicePerformanceProfile(): DevicePerformanceProfile {
  if (cachedProfile) return cachedProfile;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const nav = (typeof navigator !== 'undefined' ? navigator : {}) as NavigatorWithDeviceHints;
  const cpuCores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 8;
  const deviceMemory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;
  const saveData = Boolean(nav.connection?.saveData);

  const { isSoftwareGl, isIntegratedLowPowerGpu } =
    typeof document !== 'undefined'
      ? probeGpuRenderer()
      : { isSoftwareGl: false, isIntegratedLowPowerGpu: false };

  let tier: PerformanceTier = 'high';

  if (
    isSoftwareGl ||
    saveData ||
    cpuCores <= 2 ||
    deviceMemory <= 2 ||
    (isIntegratedLowPowerGpu && cpuCores <= 4)
  ) {
    // Matches software WebGL and entry-level integrated PCs such as Intel N100 + Intel UHD (128 MB)
    tier = 'low';
  } else if (isIntegratedLowPowerGpu || cpuCores <= 4 || deviceMemory <= 4) {
    tier = 'balanced';
  }

  if (tier === 'low') {
    cachedProfile = {
      tier,
      isSoftwareGl,
      isIntegratedLowPowerGpu,
      prefersReducedMotion,
      maxDpr: 1,
      enableShadows: false,
      enableAntialias: false,
      usePhysicalMaterials: false,
      particleCount: 75,
      targetFps: 30,
      useSmoothWheelLenis: false,
    };
  } else if (tier === 'balanced') {
    cachedProfile = {
      tier,
      isSoftwareGl,
      isIntegratedLowPowerGpu,
      prefersReducedMotion,
      maxDpr: 1.5,
      enableShadows: false,
      enableAntialias: true,
      usePhysicalMaterials: false,
      particleCount: 110,
      targetFps: 60,
      useSmoothWheelLenis: true,
    };
  } else {
    cachedProfile = {
      tier,
      isSoftwareGl,
      isIntegratedLowPowerGpu,
      prefersReducedMotion,
      maxDpr: 2,
      enableShadows: true,
      enableAntialias: true,
      usePhysicalMaterials: true,
      particleCount: 150,
      targetFps: 60,
      useSmoothWheelLenis: true,
    };
  }

  return cachedProfile;
}
