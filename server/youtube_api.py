from flask import Flask, request, jsonify
from flask_cors import CORS
from youtube_transcript_api import YouTubeTranscriptApi
from pytube import YouTube

app = Flask(__name__)
CORS(app)

def extract_video_id(url):
    if "youtu.be/" in url:
        return url.split("youtu.be/")[1].split("?")[0]
    if "watch?v=" in url:
        return url.split("watch?v=")[1].split("&")[0]
    return None

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json
    url = data.get("url")

    video_id = extract_video_id(url)
    if not video_id:
        return jsonify({"error": "Invalid YouTube URL"}), 400

    try:
        yt = YouTube(url)
        title = yt.title

        transcript = YouTubeTranscriptApi.get_transcript(video_id)
        text = " ".join([i["text"] for i in transcript])

        return jsonify({
            "success": True,
            "title": title,
            "transcript": text[:3000]  # limit
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "Flask server is running"})

if __name__ == "__main__":
    app.run(port=5001, debug=True)  # Changed to 5001 to avoid conflict with Node.js server
