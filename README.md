![header](https://capsule-render.vercel.app/api?type=slice&color=auto&height=300&section=header&text=On%20Air&fontSize=90)

# 🖥️ 프로젝트 개요
2025.10.10 ~ 2025.11.28 기간 동안 진행된 SSAFY 2학기 자율 프로젝트로,
[오니온에이아이](https://www.aunionai.com/)와 기업연계하여 진행된 프로젝트입니다.

### 🔧제작 동기
현재 시중의 AI 더빙 기술은 대본을 그대로 읽는 수준에 머물러 있고, 여러 번 더빙을 생성하더라도 품질의 일관성을 유지하지 못하는 한계가 있습니다. 결국 인간의 개입이 여전히 필요하며, 품질의 일관성이 부족하고 자율성 또한 제한적입니다. 
이러한 문제를 해결하려면 음성 합성을 넘어 대본에 감정과 뉘앙스를 담아내는 ‘성우’ 역할이 필요합니다. 저희는 이 프로젝트를 통해 단순한 AI 음성이 아니라, 스스로 판단하고 연기할 수 있는 AI 성우를 구현하고자 하였습니다.

### ✨ 서비스명 On-Air
'방송 중'을 의미하는 "On-Air"는 AI 기술을 기반으로 다양한 형태의 미디어에서 보다 자연스러운 목소리를 생성하고 전달하겠다는 프로젝트의 정체성을 담고 있습니다.

### 🎨 팀 소개
- 팀장: 박성우: BE, FE, AI(Separate Agent)

- 팀원
    - 박종원: FE, BE, AI(Prosody Agent, Dubbing Agent)
    - 신채린: Infra, AI(Quality Agent, Review Agent)
    - 양다인: Infra, AI(Similarity Agent)
    - 유란: BE, AI(STT Agent, Translation Agent)
    - 최훈석: FE


# 🚀서비스 소개

> "다중 에이전트 시스템 기반 인공지능 더빙 및  평가 시스템 "

특정 역할을 맡아 스스로 판단하고 작업을 수행하는 AI 에이전트들을 음성 분리-텍스트 변환(STT)-번역–음절 추출–더빙–평가 단계별로 구성해, 단순히 음성을 생성하는 데서 그치지 않고 생성된 음성의 품질까지 자동으로 점검해 더욱 자연스럽고 몰입감 있는 AI 더빙을 완성하는 서비스입니다.

[On-Air](https://k13s308.p.ssafy.io/) 서비스에 접속하면 회원가입을 통해 자유롭게 서비스를 사용할 수 있으며, 서비스는 스탠다드 기능과 커스텀 기능으로 나누어져 있습니다. 

스탠다드 기능에서는 더빙을 원하는 음성파일과 원본 음성파일의 언어, 더빙을 원하는 언어를 넣으면 음성 분리부터 더빙, 평가까지 자동으로 진행하여 결과물이 나오게 됩니다. 만약 평가 후에 나온 더빙이 Review Agent의 내부 평가를 통과하지 못하면 최대 3번의 재생성 과정을 다시 거쳐 최대한 좋은 품질의 더빙을 제공할 수 있게 합니다.

커스텀 기능에서는 각 에이전트들을 노드로 제공하여 노드 연결을 통해 에이전트의 기능들을 자유롭게 조합하여 활용할 수 있습니다.

**에이전트**
- **Separate Agent** : 원본 음성을 받아 음성과 배경소리를 분리하는 에이전트
- **STT Agent**: 정제된 음성을 받아 음성을 텍스트로 변환하는 에이전트
- **Translation Agent**: 텍스트를 받아 원하는 언어로 총 3가지 번역 후보 제공(직역, 구어체, 간결) 
- **Prosody Extract Agent**: 정제된 음성과 변환된 텍스트를 음절로 분리해 정렬하고 조합하여 분리된 음절의 세기나, 높낮이, 빠르기 등의 음성 특징을 추출
- **Dubbing Agent**:  추출된 음성 특징과 생성된 번역 후보를 바탕으로 자연스러운 더빙 음성을 합성
- **Similarity Agent**: 기존 음성과의 유사도 평가
- **Quality Agent**: 더빙 품질 평가
- **Review Agent**: 유사도와 품질 평가를 바탕으로 최종 평가를 진행

## 📝 개발
![image__6_](/uploads/4ee0cf822f94fea89ba1c93a9676cde1/image__6_.png)
### ai/
: 도커를 통해 EC2에 배포하는 에이전트들 + Gateway (GPU server 배포된 separate Agent, STT Agent 제외)
- translation-agent
- prosody-extract-agent
- dubbing-agent
- similarity-agent
- quality-agent
- review-agent
- gateway
### backend/
: Spring

: 스탠다드 Orchestrator, 커스텀 Orchestrator
### frontend/
: React