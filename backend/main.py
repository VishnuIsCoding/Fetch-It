from fastapi import FastAPI, HTTPException, Response, BackgroundTasks
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from backend.downloader import Downloader
import uvicorn
import requests
import os
import tempfile
import uuid
import asyncio
import json
import re

def clean_error(err_str: str) -> str:
    # Strip ANSI escape codes and terminal artifacts
    err_str = re.sub(r'(?:\x1b\[|\[)[0-9;]*m', '', err_str)
    if "ERROR:" in err_str:
        err_str = err_str.split("ERROR:", 1)[-1].strip()
    if "registered users" in err_str.lower() or "login" in err_str.lower():
        return "This media is private or requires login. Please provide a public link."
    if "drm" in err_str.lower():
        return "This media is protected by DRM and cannot be downloaded."
    return err_str

app = FastAPI(title="Omni Fetch API")

# Store download task statuses: { "task_id": {"status": "downloading", "percent": 0.0, "file_path": None, "error": None} }
task_progress = {}

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

downloader = Downloader()

class URLRequest(BaseModel):
    url: str

@app.get("/")
async def root():
    return {"message": "Omni Fetch API is running"}

@app.post("/fetch")
async def fetch_media(request: URLRequest):
    if not request.url:
        raise HTTPException(status_code=400, detail="URL is required")
    
    try:
        info = downloader.get_info(request.url)
        return info
    except Exception as e:
        raise HTTPException(status_code=500, detail=clean_error(str(e)))

@app.get("/proxy-image")
async def proxy_image(url: str):
    if not url:
        raise HTTPException(status_code=400, detail="URL is required")
    
    try:
        # Mimic a browser to avoid blocks
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
            'Referer': 'https://www.instagram.com/'
        }
        response = requests.get(url, headers=headers, stream=True, timeout=10)
        response.raise_for_status()
        
        return Response(
            content=response.content,
            media_type=response.headers.get("Content-Type", "image/jpeg"),
            headers={"Cache-Control": "max-age=3600"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to proxy image: {str(e)}")

class DownloadRequest(BaseModel):
    url: str
    res: str
    media_type: str = "video"

@app.post("/start-download")
async def start_download(request: DownloadRequest, background_tasks: BackgroundTasks):
    if not request.url:
        raise HTTPException(status_code=400, detail="URL is required")
        
    task_id = str(uuid.uuid4())
    task_progress[task_id] = {
        "status": "starting",
        "percent": 0.0,
        "file_path": None,
        "error": None
    }
    
    def process_download(tid: str, url: str, res: str, media_type: str):
        try:
            tmp_dir = tempfile.mkdtemp()
            
            def progress_hook(d):
                if task_progress[tid].get("status") == "cancelling":
                    raise Exception("DL_CANCELLED")
                    
                if d['status'] == 'downloading':
                    try:
                        # Extract percentage from string like " 25.4%"
                        percent_str = d.get('_percent_str', '0.0%').strip()
                        # Clean up ANSI escape codes if present
                        import re
                        percent_str = re.sub(r'\x1b[^m]*m', '', percent_str)
                        percent = float(percent_str.replace('%', ''))
                        
                        task_progress[tid]["status"] = "downloading"
                        task_progress[tid]["percent"] = percent
                    except Exception:
                        pass
                elif d['status'] == 'finished':
                    task_progress[tid]["status"] = "processing"
                    task_progress[tid]["percent"] = 100.0

            file_path = downloader.download_custom_quality(url, tmp_dir, res, media_type, progress_hook=progress_hook)
            
            if not file_path or not os.path.exists(file_path):
                raise Exception("File was not downloaded successfully")
                
            task_progress[tid]["file_path"] = file_path
            task_progress[tid]["status"] = "finished"
        except Exception as e:
            if str(e) == "DL_CANCELLED":
                task_progress[tid]["status"] = "error"
                task_progress[tid]["error"] = "Cancelled by user"
            else:
                task_progress[tid]["status"] = "error"
                task_progress[tid]["error"] = clean_error(str(e))

    background_tasks.add_task(process_download, task_id, request.url, request.res, request.media_type)
    return {"task_id": task_id}

@app.post("/cancel-download/{task_id}")
async def cancel_download(task_id: str):
    if task_id in task_progress:
        task_progress[task_id]["status"] = "cancelling"
    return {"status": "cancelled"}

@app.get("/progress/{task_id}")
async def get_progress(task_id: str):
    if task_id not in task_progress:
        raise HTTPException(status_code=404, detail="Task not found")
        
    async def event_generator():
        while True:
            if task_id not in task_progress:
                break
                
            state = task_progress[task_id]
            yield f"data: {json.dumps(state)}\n\n"
            
            if state["status"] in ["finished", "error"]:
                break
                
            await asyncio.sleep(0.5)
            
    return StreamingResponse(event_generator(), media_type="text/event-stream")

@app.get("/serve-file/{task_id}")
async def serve_file(task_id: str, background_tasks: BackgroundTasks):
    if task_id not in task_progress:
        raise HTTPException(status_code=404, detail="Task not found")
        
    state = task_progress[task_id]
    if state["status"] != "finished" or not state["file_path"]:
        raise HTTPException(status_code=400, detail="File not ready")
        
    file_path = state["file_path"]
    
    def cleanup(fp: str):
        if os.path.exists(fp):
            try:
                os.remove(fp)
            except Exception:
                pass
        # Optional: remove task from dictionary after some time to prevent memory leak
        if task_id in task_progress:
            del task_progress[task_id]
            
    background_tasks.add_task(cleanup, file_path)
    
    return FileResponse(
        path=file_path, 
        filename=os.path.basename(file_path),
        media_type='application/octet-stream'
    )

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
