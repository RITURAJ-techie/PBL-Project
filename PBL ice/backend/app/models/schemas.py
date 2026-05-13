from pydantic import BaseModel
from typing import List, Any, Optional, Dict

class StandardResponse(BaseModel):
    status: str = "success"
    data: Optional[Any] = None
    message: Optional[str] = None
