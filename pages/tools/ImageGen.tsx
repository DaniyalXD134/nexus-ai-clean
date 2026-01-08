import { useState } from "react";

export default function ImageGenerator() {
    const [prompt, setPrompt] = useState("");
    const [image, setImage] = useState("");
    const [loading, setLoading] = useState(false);

    const generateImage = async () => {
        if (!prompt) return;
        setLoading(true);

        try {
            const res = await fetch(
                "https://backend.buildpicoapps.com/aero/run/image-generation-api?pk=v1-Z0FBQUFBQnBYczZMV1ZKQnFTSll0a1hfelo1VVA0RjFaRGh4NHl0cnp6WDFXVUFMRUVlbGFESXE1Mk11XzNDdVd0d1ZibE1RZTBRWXZuUnNubmNmNXlabG9ELVVjYng0VTR5MUlGWW84amhRbFd3d3l6VVhXd1U9",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ prompt })
                }
            );

            const data = await res.json();
            setImage(data.imageUrl);
        } catch (error) {
            console.error("Image generation failed:", error);
            alert("Failed to generate image.");
        } finally {
            setLoading(false);
        }
    };

    const downloadImage = async () => {
        if (!image) return;
        try {
            const response = await fetch(image);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "nexusai-image.png";
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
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
