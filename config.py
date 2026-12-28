from pathlib import Path
import platform

ROOT = Path(__file__).resolve().parent

# ! =======================================================================
# ! Server configuration
# ! =======================================================================

LISTEN_IP = '127.0.0.1'
LISTEN_PORT = 6699

SECRET_KEY = 'SECRET_KEY' # # Used to encrypt Flask client data
VAPID_PUBLIC_KEY = "BA1FMbpqLPckiSvlIXbTqXIUFBARomnazY7ZcOjS_8NUnR2hoF1-I1sDAVqe_IqB12x1woXLSAJIGUQCajFq_5w"

WEBRTC_LIVESTREAM_VIDEO_BITRATE = 4_000_000
WEBRTC_VOICE_AUDIO_BITRATE = 64_000
WEBRTC_LIVESTREAM_AUDIO_BITRATE = 128_000

WEBRTC_LIVESTREAM_WIDTH = 1280
WEBRTC_LIVESTREAM_HEIGHT = 720
WEBRTC_LIVESTREAM_FRAME_RATE = 30

MAX_CONTENT_LENGTH = 100 * 1024 * 1024 # # 100MB Max file size
MAX_RPM = 175 # # Max requests per minute per IP (XFF or remote_addr)
MAX_GLOBAL_RPM = 500 # # Global rate limit

# ! =======================================================================
# ! External helpers configuration
# ! =======================================================================

def GET_ESBUILD_PATH():
    """Get the external binary `esbuild` path based on current OS"""
    PATHS = {
        "Windows": ROOT / "binaries" / "esbuild" / "windows" / "esbuild.exe",
        "Linux": ROOT / "binaries" / "esbuild" / "linux" / "esbuild",
    }

    try:
        return PATHS[platform.system()]
    except KeyError:
        raise RuntimeError(f"Unsupported platform: {platform.system()}")
