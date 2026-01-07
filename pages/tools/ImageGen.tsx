import { useState } from "react";

export function ImageGen() {
    const [prompt, setPrompt] = useState("");
    const [image, setImage] = useState("");
    const [loading, setLoading] = useState(false);

    const generateImage = async () => {
        if (!prompt) return;

        setLoading(true);
        const res = await fetch(
            "https://backend.buildpicoapps.com/aero/run/image-generation-api?pk=v1-Z0FBQUFBQnBYczZMV1ZKQnFTSll0a1hfelo1VVA0RjFaRGh4NHl0cnp6WDFXVUFMRUVlbGFESXE1Mk11XzNDdVd0d1ZibE1RZTBRWXZuUnNubmNmNXlabG9ELVVjYng0VTR5MUlGWW84amhRbFd3d3l6VVhXd1U9",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt }),
            }
        );

        const data = await res.json();
        setImage(data.imageUrl);
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex justify-center items-start pt-12 bg-[#0b0f1a]">
            <div className="w-full max-w-xl bg-[#12182a] rounded-xl p-6 shadow-lg">
                <h2 className="text-white text-xl font-semibold mb-4">
                    Image Generator
                </h2>

                <input
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe your image..."
                    className="w-full p-3 rounded-md bg-[#1c233a] text-white outline-none mb-4"
                />

                <button
                    onClick={generateImage}
                    disabled={loading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 transition text-white py-2 rounded-md"
                >
                    {loading ? "Generating..." : "Generate Image"}
                </button>

                {image && (
                    <div className="mt-6 flex justify-center">
                        <img
                            src={image}
                            alt="Generated"
                            className="rounded-lg max-w-full max-h-[400px] object-contain border border-[#2a3358]"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
