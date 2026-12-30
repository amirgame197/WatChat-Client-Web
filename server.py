import gevent
from gevent.pool import Pool
from geventwebsocket.handler import *

from flask import Flask, render_template, request, jsonify, send_from_directory, Response
from werkzeug.utils import secure_filename
from .config import *
import subprocess
import threading
import tempfile
import os

app = Flask(__name__, root_path=str(ROOT))
app.config['SECRET_KEY'] = SECRET_KEY
app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH

minified_js = {} # # {file_name: content}

# ? Pool to manage greenlets
green_pool = Pool(1000)

ip_rpms = {} # # {ip: rpm}
ip_rpms_lock = threading.Lock()

ip_global_rpms = {} # # {ip: rpm}
ip_global_rpms_lock = threading.Lock()

def get_real_ip():
    """Returns the most real (not local) IP based on request headers (with fallback)
    """
    xff = request.headers.get("X-Forwarded-For", "")
    if xff:
        # ? If multiple IPs: client, proxy1, proxy2
        return xff.split(",")[0].strip()
    return request.remote_addr


def watch_file(file_path, callback, interval=5):
    """Watch a file and call callback when modified
    """
    last_mtime = os.path.getmtime(file_path)
    last_size = os.path.getsize(file_path)

    while True:
        current_mtime = os.path.getmtime(file_path)
        current_size = os.path.getsize(file_path)

        if current_mtime != last_mtime:
            if current_size != last_size:
                print(f"File modified: {file_path} | {last_size/1024:.3f} KB -> {current_size/1024:.3f} KB")
            else:
                print(f"File modified: {file_path} | Equal Size")
            last_mtime = current_mtime
            last_size = current_size
            callback(file_path)

        gevent.sleep(interval)


def minify_js(file_path):
    """Minify a JS code provided by file_path (absolute or the same as current script working dir)
    """
    with tempfile.NamedTemporaryFile(mode='w', suffix='.js', delete=False) as tmp:
        tmp_path = tmp.name
    
    try:
        file_name = os.path.basename(file_path)
        
        subprocess.run(
            [GET_ESBUILD_PATH(), file_path, '--bundle', '--minify', f'--outfile={tmp_path}'],
            capture_output=True,
            text=True,
            check=True
        )

        with open(tmp_path, 'r') as f:
            minified_js[file_name] = f.read()
        print(f"Minifying {file_name} Done", flush=True)
    
    except Exception as e:
        print(f"Minifying {file_name} Failed: {e}", flush=True)
    
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
        #print(minified_js, flush=True)


def minifier_process():
    """Detect original files (provided by static/js directory) change, minify & store them in minified_js
    """
    base_js_dir = ROOT / "static" / "js"

    for file_name in os.listdir(base_js_dir):
        file_path = os.path.join(base_js_dir, file_name)
        if not os.path.isfile(file_path):
            continue
        
        minify_js(file_path)
        green_pool.spawn(watch_file, file_path, minify_js)


# ! =======================================================================
# ! External functions
# ! =======================================================================

def check_rpm(ip, multiplier=1, globally=False):
    """Check if an IP's passed max requests per minute (with multiplier)
    """
    if globally:
        SELECTED_RPM = ip_global_rpms
        RPM_LOCK = ip_global_rpms_lock
        RPM_NUMBER = MAX_GLOBAL_RPM
    
    else:
        SELECTED_RPM = ip_rpms
        RPM_LOCK = ip_rpms_lock
        RPM_NUMBER = MAX_RPM

    with RPM_LOCK:
        current = SELECTED_RPM.get(ip, 0)

        if current + multiplier > RPM_NUMBER:
            return False
        
        SELECTED_RPM[ip] = current + multiplier
        return True


def reset_rpm():
    """Reset the ip_rpms dict every minute
    """
    while True:
        with ip_rpms_lock:
            ip_rpms.clear()
        
        with ip_global_rpms_lock:
            ip_global_rpms.clear()
        
        gevent.sleep(60)


def global_rate_limit():
    """This function is globally rate limited
    """
    def decorator(func):
        def wrapper(*args, **kwargs):
            if not check_rpm(get_real_ip(), globally=True):
                return jsonify({"error": "you are globally rate limited"}), 429
            return func(*args, **kwargs)

        wrapper.__name__ = func.__name__
        return wrapper

    return decorator

# ! =======================================================================
# ! App routes
# ! =======================================================================

@app.route('/')
@global_rate_limit()
def index():
    """Redirect to a default room or show room selection
    """
    return render_template('index.html')


@app.route('/theme')
@global_rate_limit()
def app_theme():
    """Render the local theme editor
    """
    return render_template('theme.html')


@app.route('/room/<room_alias>')
@global_rate_limit()
def room(room_alias):
    """Render the container
    """
    return render_template('container.html', room_alias=room_alias)


@app.route('/room/<room_alias>/chat')
@app.route('/room/<room_alias>/chat/<jump_message_id>')
@global_rate_limit()
def chat(room_alias, jump_message_id=None):
    """Render the chat room
    """
    if jump_message_id is None:
        og_description = f"Watch movies & chat together! • Click to join {room_alias} room and start chatting instantly."
    else:
        og_description = f"Open the link to see this message in {room_alias}."

    return render_template(
        'chat.html',
        room_alias=room_alias,
        og_description=og_description,
        jump_message_id=jump_message_id,
        vapid_public_key=VAPID_PUBLIC_KEY,
        voice_audio_bitrate=WEBRTC_VOICE_AUDIO_BITRATE
    )


@app.route('/room/<room_alias>/video')
@global_rate_limit()
def video(room_alias):
    """Render the video player
    """
    return render_template('video.html', room_alias=room_alias, livestream_quality={
        'width': WEBRTC_LIVESTREAM_WIDTH,
        'height': WEBRTC_LIVESTREAM_HEIGHT,
        'frameRate': WEBRTC_LIVESTREAM_FRAME_RATE,
        'videoBitrate': WEBRTC_LIVESTREAM_VIDEO_BITRATE,
        'audioBitrate': WEBRTC_LIVESTREAM_AUDIO_BITRATE
    })


@app.route("/static/js/<file_name>")
@global_rate_limit()
def serve_minified_js(file_name):
    """Serve minified JS files
    """
    minified_file = minified_js.get(file_name)
    if minified_file:
        return Response(
            minified_file,
            mimetype="text/javascript"
        )
    return send_from_directory(ROOT / "static" / "js", secure_filename(file_name))


@app.route("/sw.js")
@global_rate_limit()
def service_worker():
    """Serve PWA service worker
    """
    return serve_minified_js("sw.js")


@app.route("/sitemap.xml")
@global_rate_limit()
def site_map():
    """Serve sitemap.xml directly
    """
    return send_from_directory(ROOT / "static" / "manifest", "sitemap.xml")


@app.route("/robots.txt")
@global_rate_limit()
def robots():
    """Serve robots.txt directly
    """
    return send_from_directory(ROOT / "static" / "manifest", "robots.txt")


@app.after_request
def add_external_headers(response):
    """Add extension-based external headers to the request if needed
    """
    if request.path.endswith(".wasm"):
        response.headers["Content-Encoding"] = "br"
        response.headers["Content-Type"] = "application/wasm"
    # ? Wasm decompression support (brotli)

    return response

# ! =======================================================================
# ! Startup functions
# ! =======================================================================

def start_background():
    """Start background tasks for the client (used by dispatcher)
    """
    green_pool.spawn(reset_rpm)
    green_pool.spawn(minifier_process)
    print(f"CLIENT: wsgi ready to run on http://{LISTEN_IP}:{LISTEN_PORT}", flush=True)


def stop_background():
    """Stop background tasks for the client (used by dispatcher)
    """
    pass


if __name__ == '__main__':
    from gevent import monkey; monkey.patch_all(thread=False, select=False, queue=False)
    import logging; logging.basicConfig(level=logging.INFO)
    
    start_background()
    from gevent.pywsgi import WSGIServer
    WSGIServer((LISTEN_IP, LISTEN_PORT), app, handler_class=WebSocketHandler).serve_forever()
    # * The client will normally run through a dispatcher, but it can also run directly by executing the code