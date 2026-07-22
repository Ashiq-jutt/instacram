import {decode} from 'base64-arraybuffer';
import {supabase} from '../lib/supabase';

/**
 * Upload a local file (from react-native-image-picker) to a Supabase Storage
 * bucket under the user's own folder, and return the public URL.
 *
 * The picker is configured with `includeBase64: true` so we can upload without
 * extra filesystem libraries.
 */
export async function uploadMedia(params: {
  bucket: 'avatars' | 'posts' | 'stories';
  userId: string;
  base64: string;
  fileName: string;
  contentType: string;
}): Promise<string> {
  const {bucket, userId, base64, fileName, contentType} = params;
  const ext = fileName.includes('.') ? fileName.split('.').pop() : 'jpg';
  const path = `${userId}/${Date.now()}-${Math.floor(Number(String(base64.length).slice(-6)) || 0)}.${ext}`;

  const {error} = await supabase.storage
    .from(bucket)
    .upload(path, decode(base64), {contentType, upsert: false});
  if (error) throw error;

  const {data} = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
