from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    data_dir: Path = Path(__file__).parent.parent / "data"
    workflows_dir: Path = data_dir / "workflows"
    runs_dir: Path = data_dir / "runs"
    excel_visible: bool = False  # True for debugging (Windows only)
    host: str = "127.0.0.1"
    port: int = 8000

    class Config:
        env_file = ".env"

settings = Settings()
settings.workflows_dir.mkdir(parents=True, exist_ok=True)
settings.runs_dir.mkdir(parents=True, exist_ok=True)
