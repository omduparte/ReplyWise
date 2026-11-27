from starlette.middleware.base import BaseHTTPMiddleware
from fastapi import Request
from fastapi.responses import JSONResponse
import traceback


class CustomExceptionHandler(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        try:
            return await call_next(request)

        except Exception as e:
            traceback.print_exc()

            return JSONResponse(
                status_code=500,
                content={
                    "message": "Internal Server Error",
                    "detail": str(e)
                }
            )
