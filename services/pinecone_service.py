import os
from reply_wise.config import constants
from reply_wise.utils.background_exception import handleExceptions
from reply_wise.utils.processor import parse_pdf, parse_text
from dotenv import load_dotenv
from pinecone import Pinecone

from langchain_pinecone import PineconeVectorStore
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_mistralai import ChatMistralAI, MistralAIEmbeddings

load_dotenv()


# ---------- SAFE INITIALIZERS ----------

def get_embed_model():
    return MistralAIEmbeddings(
        model=os.getenv("MISTRAL_EMBED_MODEL"),
        api_key=os.getenv("MISTRAL_API_KEY"),
    )


def get_llm():
    return ChatMistralAI(
        mistral_api_key=os.getenv("MISTRAL_API_KEY"),
        model=os.getenv("MISTRAL_MODEL"),
        temperature=0,
    )


def get_pinecone_client():
    return Pinecone(
        api_key=os.getenv("PINECONE_API_KEY"),
        environment=os.getenv("PINECONE_ENV"),
    )


# ---------- SERVICE CLASS ----------

class PineconeService:

    @handleExceptions
    async def vectorize_documents_main(self, namespace_id: str):

        embed_model = get_embed_model()

        in_process_dir = os.path.join(
            constants.UPLOAD_DIR,
            namespace_id,
            constants.PRIMARY_FOLDER
        )

        documents = {namespace_id: []}

        for file in os.listdir(in_process_dir):
            file_path = os.path.join(in_process_dir, file)

            if os.path.isdir(file_path):
                continue

            file_ext = file.split('.')[-1]

            if file_ext == "txt":
                documents[namespace_id].extend(parse_text(file_path))
            elif file_ext == "pdf":
                documents[namespace_id].extend(parse_pdf(file_path))

            os.remove(file_path)

        for key, val in documents.items():
            PineconeVectorStore.from_documents(
                val,
                index_name=os.getenv("PINECONE_INDEX"),
                embedding=embed_model,
                namespace=namespace_id
            )

        return {"message": "File uploaded successfully"}


    @handleExceptions
    async def delete_vectorized_docs(self, namespace_id: str, key: str, values: list[str]):

        pc = get_pinecone_client()
        index = pc.Index(os.getenv("PINECONE_INDEX"))

        filter_condition = {key: {"$in": values}}
        return index.delete(
            delete_all=False,
            namespace=namespace_id,
            filter=filter_condition
        )


    async def chain_resp(self, namespace_id: str, question: str, chatHistory: str):

        embed_model = get_embed_model()
        llm = get_llm()
        pc = get_pinecone_client()

        template = """Answer the user's question based on the provided document content.

File Content: {fileContent}
Chat History: {chatHistory}
Question: {question}
"""

        index = pc.Index(os.getenv("PINECONE_INDEX"))

        vectorstore = PineconeVectorStore(
            index=index,
            embedding=embed_model,
            text_key=os.getenv("PINECONE_TEXT_FIELD"),
            namespace=namespace_id
        )

        retrieved_data = vectorstore.similarity_search(question, k=20)

        fileContent = ""
        for doc in retrieved_data:
            if doc.metadata.get("type") == "pdf":
                fileContent += f"{doc.page_content}\nPage: {doc.metadata['page']}\nFile: {doc.metadata['name']}\n"
            else:
                fileContent += f"{doc.page_content}\nFile: {doc.metadata['name']}\n"

        if not fileContent:
            yield "There is no answer to your question in the document."
            return

        prompt = ChatPromptTemplate.from_template(template).format(
            question=question,
            chatHistory=chatHistory,
            fileContent=fileContent
        )

        chain = llm | StrOutputParser()

        for chunk in chain.stream(prompt):
            yield chunk
