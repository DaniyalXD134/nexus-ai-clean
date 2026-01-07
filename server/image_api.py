from flask import Flask, request, jsonify
from flask_cors import CORS
import openai

# OpenAI API key
openai.api_key = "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"

app = Flask(__name__)
CORS(app)

@app.route("/generate-image", methods=["POST"])
def generate_image():
    data = request.json
    prompt = data.get("prompt")
    
    if not prompt:
        return jsonify({"success": False, "error": "No prompt provided"}), 400
    
    try:
        result = openai.Image.create(
            prompt=prompt,
            n=1,
            size="512x512"
        )
        return jsonify({
            "success": True, 
            "imageUrl": result["data"][0]["url"]
        })
    except Exception as e:
        return jsonify({
            "success": False, 
            "error": str(e)
        }), 500

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "Image generation server is running"})

if __name__ == "__main__":
    # Running on port 5002 to avoid conflicts
    # Port 5000: Node.js auth server
    # Port 5001: YouTube analysis server
    app.run(port=5002, debug=True)
