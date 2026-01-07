export interface SavedImage {
    id: string;
    userId: string;
    prompt: string;
    image_url: string;
    created_at: string;
}

const API_URL = '/api/images';

export const imageService = {
    // Get all images for user
    getImages: async (userId: string, token: string): Promise<SavedImage[]> => {
        try {
            const response = await fetch(`${API_URL}?userId=${userId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) return data.images;
            return [];
        } catch (err) {
            console.error('Failed to fetch images', err);
            return [];
        }
    },

    // Save new image
    saveImage: async (userId: string, token: string, prompt: string, imageUrl: string): Promise<SavedImage | null> => {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ userId, prompt, imageUrl })
            });
            const data = await response.json();
            if (data.success) return data.image;
            return null;
        } catch (err) {
            console.error('Failed to save image', err);
            return null;
        }
    }
};
