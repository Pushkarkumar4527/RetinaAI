import { ValidatedImageInfo } from '../types/screening'
import { ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, MAX_UPLOAD_BYTES } from './constants'

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export async function validateImageFile(file: File): Promise<ValidatedImageInfo> {
  const lowerName = file.name.toLowerCase()
  const hasAllowedExtension = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
  if (!hasAllowedExtension) {
    throw new Error('Unsupported file extension. Please upload a JPG, JPEG, or PNG image.')
  }

  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type.toLowerCase() as (typeof ALLOWED_MIME_TYPES)[number])) {
    throw new Error(`Unsupported MIME type (${file.type}). Only JPG, JPEG, and PNG are allowed.`)
  }

  if (file.size <= 0) {
    throw new Error('The selected file is empty.')
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      `File size (${formatBytes(file.size)}) exceeds the maximum limit of 20 MB.`,
    )
  }

  const previewUrl = URL.createObjectURL(file)
  try {
    const dimensions = await decodeImageDimensions(previewUrl)
    return {
      file,
      previewUrl,
      width: dimensions.width,
      height: dimensions.height,
      sizeBytes: file.size,
    }
  } catch (err) {
    URL.revokeObjectURL(previewUrl)
    throw err
  }
}

function decodeImageDimensions(objectUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
        reject(new Error('Image decoded with zero dimensions.'))
        return
      }
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
    }
    img.onerror = () => {
      reject(new Error('The browser could not decode this file as a valid JPG or PNG image.'))
    }
    img.src = objectUrl
  })
}
