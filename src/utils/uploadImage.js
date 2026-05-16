import { supabase } from '../utils/supabaseClient';

export async function uploadImage (file) {
    
    const fileName = `${Date.now()}_${file.name}`;

    const { data, error } = await supabase.storage
        .from('donation-images')
        .upload(fileName, file);

    if (error) {
        console.error('Error uploading image:', error);
        throw error;
    }

    const { data: urlData } = supabase.storage
        .from('donation-images')
        .getPublicUrl(fileName);

    return urlData.publicUrl;
}