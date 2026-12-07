import { useCallback } from 'react'
import { useMutation } from '@apollo/client/react'
import { CREATE_PRESIGNED_UPLOAD_URL } from '@/graphql/mutations/merch'

interface PresignedUploadData {
  createPresignedUploadUrl: { uploadUrl: string; fileUrl: string }
}

/** Uploads a file straight to storage through a presigned URL; resolves to its public URL, throws on failure. */
export function usePresignedUpload(): (file: File) => Promise<string> {
  const [createPresignedUrl] = useMutation<PresignedUploadData>(CREATE_PRESIGNED_UPLOAD_URL)

  return useCallback(
    async (file: File) => {
      const { data } = await createPresignedUrl({ variables: { fileType: file.type } })
      if (!data) throw new Error('Failed to get presigned URL')
      const { uploadUrl, fileUrl } = data.createPresignedUploadUrl
      const response = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
      if (!response.ok) throw new Error(`Upload failed with status: ${response.status}`)
      return fileUrl
    },
    [createPresignedUrl]
  )
}
