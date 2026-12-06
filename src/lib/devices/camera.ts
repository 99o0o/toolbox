export type CameraResolution = {
  id: string
  label: string
  width: number
  height: number
}

export const CAMERA_RESOLUTIONS: CameraResolution[] = [
  { id: '640x480', label: '640 × 480', width: 640, height: 480 },
  { id: '1280x720', label: '1280 × 720', width: 1280, height: 720 },
  { id: '1920x1080', label: '1920 × 1080', width: 1920, height: 1080 },
  { id: '2560x1440', label: '2560 × 1440', width: 2560, height: 1440 },
  { id: '3840x2160', label: '3840 × 2160', width: 3840, height: 2160 },
]

export const DEFAULT_CAMERA_RESOLUTION_ID = '1280x720'

export function findCameraResolution(id: string): CameraResolution {
  return (
    CAMERA_RESOLUTIONS.find((resolution) => resolution.id === id) ??
    CAMERA_RESOLUTIONS.find((resolution) => resolution.id === DEFAULT_CAMERA_RESOLUTION_ID) ??
    CAMERA_RESOLUTIONS[0]
  )
}

export function cameraVideoConstraints(id: string): MediaTrackConstraints {
  const resolution = findCameraResolution(id)
  return {
    width: { ideal: resolution.width },
    height: { ideal: resolution.height },
  }
}
