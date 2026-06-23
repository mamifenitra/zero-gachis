import { supabase } from './supabaseClient'

const MAX_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export function validateImage(file) {
  if (!file.type.startsWith('image/') || !ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Format accepté : JPG, PNG, WebP ou GIF.')
  }
  if (file.size > MAX_SIZE) {
    throw new Error('L\'image ne doit pas dépasser 5 Mo.')
  }
}

export async function uploadImage(file) {
  validateImage(file)

  const ext = file.name.split('.').pop()
  const fileName = `${Date.now()}_${crypto.randomUUID()}.${ext}`

  const { error } = await supabase.storage
    .from('donation-images')
    .upload(fileName, file)

  if (error) throw error

  const { data: urlData } = supabase.storage
    .from('donation-images')
    .getPublicUrl(fileName)

  return urlData.publicUrl
}
