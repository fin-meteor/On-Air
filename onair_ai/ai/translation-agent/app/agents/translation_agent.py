import asyncio
import httpx
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
import os
from dotenv import load_dotenv
import json

# .env 파일 로드
load_dotenv()

# 프롬프트 설정 모델
class PromptItem(BaseModel):
    id: int
    style: str
    description: str

class PromptConfig(BaseModel):
    models: List[str]
    prompts: List[PromptItem]

# 번역 에이전트
class TranslationAgent:
    def __init__(self, prompt_config: PromptConfig):
        self.prompt_config = prompt_config
        self.api_base = os.getenv("GMS_URL")
        self.api_key = os.getenv("GMS_KEY")

    async def call_llm(self, model: str, prompt: str) -> str:
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": "You are a professional translation engine."},
                {"role": "user", "content": prompt}
            ]
        }

        async with httpx.AsyncClient(timeout=httpx.Timeout(120.0)) as client:
            response = await client.post(self.api_base, headers=headers, json=payload)
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    def generate_prompt(self, source_script: str, target_language: str, prompt_item: PromptItem, feedback_instruction: Optional[str] = None) -> str:
        prompt = f"Translate the following text to {target_language} in {prompt_item.style} style:\n{source_script}"
        if feedback_instruction:
            prompt += f"\nInstruction: {feedback_instruction}"
        return prompt

    async def translate(
    self,
    source_script: str,
    target_language: str,
    feedback_data: Optional[Dict[str, Any]] = None  
    ) -> Dict[str, Any]:
        
        tasks = []
        
        feedback_dict = feedback_data

        # 번역할 후보 결정
        if feedback_dict and "candidate_id" in feedback_dict:
            prompt_items_to_translate = [
                p for p in self.prompt_config.prompts if p.id == feedback_dict["candidate_id"]
            ]

            instruction = feedback_dict["instruction"]
        else:
            prompt_items_to_translate = self.prompt_config.prompts
            instruction = None

        # run_translation은 for문 밖에서 정의
        async def run_translation(candidate_id, model, final_prompt, prompt_item, target_language):
            try:
                translated_text = await self.call_llm(model, final_prompt)
                return {
                    "candidate_id": candidate_id,
                    "model": model,
                    "prompt_info": instruction if instruction != None else prompt_item.description,
                    "translated_text": translated_text,
                    "translation_language": target_language,
                    "status": "success"
                }
            except Exception:
                # fallback 모델 재시도
                fallback_model = "gpt-4.1-mini"
                try:
                    translated_text = await self.call_llm(fallback_model, final_prompt)
                    return {
                        "candidate_id": candidate_id,
                        "model": fallback_model,
                        "prompt_info": instruction if instruction != None else prompt_item.description,
                        "translated_text": translated_text,
                        "translation_language": target_language,
                        "status": "recovered"
                    }
                except Exception:
                    return {
                        "candidate_id": candidate_id,
                        "model": fallback_model,
                        "prompt_info": instruction if instruction != None else prompt_item.description,
                        "translated_text": "",
                        "translation_language": target_language,
                        "status": "failed"
                    }

        # 후보별 태스크 생성
        for i, prompt_item in enumerate(prompt_items_to_translate):
            model = self.prompt_config.models[i % len(self.prompt_config.models)]
            instruction = feedback_dict.get("instruction") if feedback_dict else None
            final_prompt = self.generate_prompt(source_script, target_language, prompt_item, instruction)
            tasks.append(run_translation(prompt_item.id, model, final_prompt, prompt_item, target_language))

        # 병렬 실행
        results = await asyncio.gather(*tasks)

        return {
            "source_script": source_script,
            "results": results
        }


'''
# 테스트 코드
if __name__ == "__main__":
    async def main():
        # 번역 프롬프트 설정
        prompts = [
            PromptItem(id=1, style="Literal", description="원문의 구조와 단어를 최대한 유지하여 직역합니다."),
            PromptItem(id=2, style="Natural", description="의미를 유지하되, 대상 언어의 자연스러운 구어체로 의역합니다."),
            PromptItem(id=3, style="Concise", description="핵심 의미만 전달하도록 간결하게 번역합니다.")
        ]
        config = PromptConfig(models=["gpt-4o-mini"], prompts=prompts)
        agent = TranslationAgent(config)

        print("=== 모든 후보 번역 ===")
        results = await agent.translate("안녕하세요. AI 더빙 테스트입니다.", "en-US")
        for r in results:
            print(r)

        print("\n=== 피드백 후보 번역 (candidate_id=2) ===")
        feedback = {"candidate_id": 2, "instruction": "사극에서 쓸 것 같은 고풍스러운 말투로 바꿔주세요."}
        results_feedback = await agent.translate("안녕하세요. AI 더빙 테스트입니다.", "en-US", feedback_data=feedback)
        for r in results_feedback:
            print(r)

    asyncio.run(main())
'''

'''
# 테스트 코드
if __name__ == "__main__":
    async def main():
        # 번역 프롬프트 설정
        prompts = [
            PromptItem(id=1, style="Literal", description="원문의 구조와 단어를 최대한 유지하여 직역합니다."),
            PromptItem(id=2, style="Natural", description="의미를 유지하되, 대상 언어의 자연스러운 구어체로 의역합니다."),
            PromptItem(id=3, style="Concise", description="핵심 의미만 전달하도록 간결하게 번역합니다.")
        ]
        config = PromptConfig(models=["gpt-4o-mini"], prompts=prompts)
        agent = TranslationAgent(config)

        print("=== 모든 후보 번역 ===")
        results = await agent.translate("안녕하세요. AI 더빙 테스트입니다.", "en-US")
        for r in results["results"]:
            print(r)

        print("\n=== 피드백 후보 번역 (candidate_id=2) ===")
        feedback = "{\"candidate_id\": 2, \"instruction\": \"사극에서 쓸 것 같은 고풍스러운 말투로 바꿔주세요.\"}"
        results_feedback = await agent.translate("안녕하세요. AI 더빙 테스트입니다.", "en-US", feedback_data=feedback)
        for r in results_feedback["results"]:
            print(r)

    asyncio.run(main())
'''