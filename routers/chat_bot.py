from fastapi import (
    APIRouter,
    UploadFile,
    File,
    BackgroundTasks,
    Form,
    Request,
    Depends
)

from typing import List

# ✅ FIXED IMPORTS
from reply_wise.models.dto import (
    DeleteFileDTO,
    ChatRequest,
    CreateBot,
    DeleteFilesDTO
)

from reply_wise.services.chat_bot_service import ChatBot
from reply_wise.services.pinecone_service import PineconeService

from reply_wise.utils.helper import get_current_token


router = APIRouter()

pineconeService = PineconeService()
chatBotService = ChatBot(pineconeService)


@router.post("", dependencies=[Depends(get_current_token)])
async def create(
    data: CreateBot,
    request: Request,
    backgroundTasks: BackgroundTasks = None
):
    return await chatBotService.create(data, request, backgroundTasks)


@router.get("/all", dependencies=[Depends(get_current_token)])
async def getBotByUserId(request: Request):
    return await chatBotService.getBotByUserId(request)


@router.post("/chat", dependencies=[Depends(get_current_token)])
async def chatConversation(data: ChatRequest):
    return await chatBotService.chat_conversation(data)


@router.get("/{id}", dependencies=[Depends(get_current_token)])
async def getBotById(id: str):
    return await chatBotService.getBotById(id)


# File APIs (Optional – enable later)

# @router.post("/fileUpload")
# async def upload(
#     namespace_id: str = Form(...),
#     files: List[UploadFile] = File(...),
#     backgroundTasks: BackgroundTasks = None
# ):
#     return await chatBotService.upload_files(
#         namespace_id, files, backgroundTasks
#     )

# @router.get("/files")
# async def getFiles(namespace_id: str):
#     return await chatBotService.get_files(namespace_id)

# @router.delete("/files")
# async def deleteFiles(
#     data: DeleteFilesDTO,
#     backgroundTasks: BackgroundTasks
# ):
#     return await chatBotService.delete_files(
#         data, backgroundTasks
#     )

# @router.delete("/file")
# async def deleteFile(
#     data: DeleteFileDTO,
#     backgroundTasks: BackgroundTasks
# ):
#     return await chatBotService.delete_file(
#         data, backgroundTasks
#     )
