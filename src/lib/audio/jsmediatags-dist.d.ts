declare module 'jsmediatags/dist/jsmediatags.min.js' {
  export type TagPicture = {
    data?: number[] | Uint8Array | ArrayBuffer
    format?: string
  }

  export type TagData = {
    title?: unknown
    artist?: unknown
    album?: unknown
    year?: unknown
    genre?: unknown
    picture?: TagPicture
  }

  export type TagResult = {
    tags: TagData
    type?: string
  }

  export type TagError = {
    type?: string
    info?: string
  }

  export function read(
    location: Blob | File | string,
    callbacks: {
      onSuccess?: (result: TagResult) => void
      onError?: (error: TagError) => void
    },
  ): void

  const api: { read: typeof read }
  export default api
}
