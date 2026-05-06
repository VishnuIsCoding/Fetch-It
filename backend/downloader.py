import yt_dlp
import logging
import os
import tempfile
import imageio_ffmpeg

logger = logging.getLogger(__name__)

class Downloader:
    def __init__(self):
        self.ydl_opts = {
            'quiet': True,
            'no_warnings': True,
            'format': 'best',
            'ffmpeg_location': imageio_ffmpeg.get_ffmpeg_exe(),
            # Add headers to mimic a browser
            'http_headers': {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-us,en;q=0.5',
                'Sec-Fetch-Mode': 'navigate',
            }
        }

    def get_info(self, url: str):
        try:
            with yt_dlp.YoutubeDL(self.ydl_opts) as ydl:
                info = ydl.extract_info(url, download=False)
                
                # Filter useful information
                result = {
                    "title": info.get("title"),
                    "thumbnail": info.get("thumbnail"),
                    "duration": info.get("duration"),
                    "uploader": info.get("uploader"),
                    "platform": info.get("extractor_key"),
                    "video_formats": [],
                    "audio_formats": []
                }

                # Extract formats
                for f in info.get("formats", []):
                    if not f.get("url"):
                        continue
                        
                    # Video + Audio (Combined)
                    vcodec = f.get("vcodec")
                    acodec = f.get("acodec")
                    
                    is_video = vcodec != "none" and vcodec is not None
                    is_audio = acodec != "none" and acodec is not None
                    
                    if is_video and is_audio:
                        result["video_formats"].append({
                            "id": f.get("format_id"),
                            "url": f.get("url"),
                            "ext": f.get("ext"),
                            "resolution": f.get("resolution") or f.get("format_note") or "HD",
                            "filesize": f.get("filesize") or f.get("filesize_approx")
                        })
                    
                    # Audio Only
                    elif not is_video and is_audio:
                        result["audio_formats"].append({
                            "id": f.get("format_id"),
                            "url": f.get("url"),
                            "ext": f.get("ext"),
                            "quality": f.get("abr") or f.get("format_note") or "128",
                            "filesize": f.get("filesize") or f.get("filesize_approx")
                        })
                    
                    # Fallback for platforms like Instagram
                    elif len(info.get("formats", [])) == 1 or (f.get("format_id") == "best"):
                        if not any(vf['id'] == f.get("format_id") for vf in result["video_formats"]):
                             result["video_formats"].append({
                                "id": f.get("format_id"),
                                "url": f.get("url"),
                                "ext": f.get("ext"),
                                "resolution": f.get("resolution") or "Best Quality",
                                "filesize": f.get("filesize") or f.get("filesize_approx")
                            })
                
                # Sort video by resolution (descending)
                result["video_formats"].sort(key=lambda x: int(str(x["resolution"]).split('x')[1]) if x["resolution"] and 'x' in str(x["resolution"]) else 0, reverse=True)
                
                # Sort audio by bitrate (descending)
                result["audio_formats"].sort(key=lambda x: x.get("quality") or 0, reverse=True)
                
                # Limit to top results for UI simplicity
                result["video_formats"] = result["video_formats"][:5]
                result["audio_formats"] = result["audio_formats"][:5]
                
                return result
        except Exception as e:
            logger.error(f"Error extracting info: {e}")
            raise Exception(str(e))

    def download_custom_quality(self, url: str, output_dir: str, resolution: str, media_type: str = "video", progress_hook=None):
        opts = self.ydl_opts.copy()
        
        if progress_hook:
            opts['progress_hooks'] = [progress_hook]

        if media_type == "audio":
            opts['format'] = 'bestaudio/best'
            opts['postprocessors'] = [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '192',
            }]
            opts['outtmpl'] = os.path.join(output_dir, '%(title)s.%(ext)s')
        else:
            if resolution == "4k":
                height = 2160
            elif resolution == "1080p":
                height = 1080
            elif resolution == "720p":
                height = 720
            elif resolution == "480p":
                height = 480
            else:
                height = 2160
                
            opts['format'] = f'bestvideo[height<={height}]+bestaudio/best[height<={height}]/bestvideo+bestaudio/best'
            opts['merge_output_format'] = 'mp4'
            opts['outtmpl'] = os.path.join(output_dir, '%(title)s.%(ext)s')
        
        try:
            with yt_dlp.YoutubeDL(opts) as ydl:
                info = ydl.extract_info(url, download=True)
                expected_filename = ydl.prepare_filename(info)
                base, _ = os.path.splitext(expected_filename)
                
                if os.path.exists(f"{base}.mp4"):
                    return f"{base}.mp4"
                if os.path.exists(f"{base}.mp3"):
                    return f"{base}.mp3"
                if os.path.exists(expected_filename):
                    return expected_filename
                    
                for f in os.listdir(output_dir):
                    if f.startswith(os.path.basename(base)):
                        return os.path.join(output_dir, f)
                        
                raise Exception("Failed to find downloaded file")
        except Exception as e:
            logger.error(f"Error downloading custom quality: {e}")
            raise Exception(str(e))
