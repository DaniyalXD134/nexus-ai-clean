import { useState } from "react";
import { geminiService } from "../../services/geminiService";


export default function ImageGenerator() {
    const [prompt, setPrompt] = useState("");
    const [image, setImage] = useState("");
    const [loading, setLoading] = useState(false);

    const generateImage = async () => {
        if (!prompt) return;
        setLoading(true);
        setImage("");

        try {
            // Using Gemini directly since Pico API limit was exceeded
            const imageUrl = await geminiService.generateImage(prompt);

            if (imageUrl) {
                setImage(imageUrl);
            } else {
                alert("No image generated. Please try a different prompt.");
            }
        } catch (error) {
            console.error("Image generation failed:", error);
            // More helpful error message
            alert("Failed to generate image. Please check that your GEMINI_API_KEY is valid and has access to Imagen.");
        } finally {
            setLoading(false);
        }
    };

    const downloadImage = async () => {
        if (!image) return;
        try {
            const link = document.createElement("a");
            link.href = image;
            link.download = `nexusai-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (e) {
            console.error("Download failed:", e);
        }
    };

    return (
        <div className="image-wrapper">
            <input
                className="image-input"
                placeholder="Describe the image..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
            />

            <button
                className="image-btn"
                onClick={generateImage}
                disabled={loading}
            >
                {loading ? "Generating..." : "Generate Image"}
            </button>

            <div className="image-preview">
                {image && <img src={image} alt="Generated" />}
            </div>

            {image && (
                <button
                    onClick={downloadImage}
                    className="mt-4 text-sm text-slate-400 hover:text-white underline"
                >
                    Download Image
                </button>
            )}
        </div>
    );
}
