import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function uploadMedia(
  file: Buffer,
  options: {
    folder?: string
    resource_type?: 'image' | 'video' | 'auto'
    public_id?: string
    forInstagram?: boolean
  } = {}
) {
  return new Promise<{ url: string; publicId: string; resourceType: string }>(
    (resolve, reject) => {
      const isVideo = options.resource_type === 'video'

      // Transformasi untuk Instagram (auto crop ke 1:1 square)
      const instagramTransformation = options.forInstagram ? [
        {
          width: 1080,
          height: 1080,
          crop: 'fill' as const,
          gravity: 'auto' as const,
          quality: 'auto',
          fetch_format: 'auto',
        }
      ] : [
        { quality: 'auto', fetch_format: 'auto' as const },
      ]

      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: options.folder ?? 'sosmedku',
          resource_type: options.resource_type ?? 'auto',
          public_id: options.public_id,
          transformation: isVideo ? [] : instagramTransformation,
        },
        (error, result) => {
          if (error) return reject(error)
          if (!result) return reject(new Error('Upload failed'))
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            resourceType: result.resource_type,
          })
        }
      )
      uploadStream.end(file)
    }
  )
}

// Upload khusus untuk Instagram dengan auto-crop ke aspect ratio yang valid
export async function uploadForInstagram(file: Buffer, folder: string) {
  return new Promise<{ url: string; publicId: string }>(
    (resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            {
              width: 1080,
              height: 1080,
              crop: 'fill',
              gravity: 'auto',
              quality: 'auto',
              fetch_format: 'auto',
            }
          ],
        },
        (error, result) => {
          if (error) return reject(error)
          if (!result) return reject(new Error('Upload failed'))
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          })
        }
      )
      uploadStream.end(file)
    }
  )
}

export async function deleteMedia(publicId: string) {
  return cloudinary.uploader.destroy(publicId)
}