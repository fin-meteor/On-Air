# import re

# def is_korean(text: str) -> bool:
#     korean_pattern = re.compile(r'[\uac00-\ud7af]')
#     return bool(korean_pattern.search(text))

# def calculate_block_ranges_from_korean_indices(text: str, korean_prosody: dict) -> list:
#     words = text.split()
#     segments = korean_prosody.get("segments", [])
#     pauses = korean_prosody.get("pauses", [])
    
#     korean_pause_indices = []
    
#     for pause in pauses:
#         pause_start = pause.get("start_time", 0)
#         last_word_before_pause = None
#         for seg in segments:
#             if seg.get("end_time", 0) <= pause_start:
#                 last_word_before_pause = seg
        
#         if last_word_before_pause:
#             word_idx = last_word_before_pause.get("word_index", 0)
#             korean_pause_indices.append(word_idx)
    
#     block_ranges = []
#     prev_idx = 0
    
#     for pause_idx in korean_pause_indices:
#         block_ranges.append((prev_idx, pause_idx))
#         prev_idx = pause_idx + 1
    
#     block_ranges.append((prev_idx, len(words) - 1))
    
#     return block_ranges

# def split_text_with_korean_mapping(text: str, block_ranges: list) -> list:
#     words = text.split()
#     blocks = []
    
#     for start_idx, end_idx in block_ranges:
#         block_text = " ".join(words[start_idx:end_idx+1])
#         blocks.append(block_text)
    
#     return blocks

# def count_syllables(text: str) -> int:
#     vowels = "aeiouAEIOU"
#     return sum(1 for char in text if char in vowels) or 1

import re

def is_korean(text: str) -> bool:
    korean_pattern = re.compile(r'[\uac00-\ud7af]')
    return bool(korean_pattern.search(text))


def calculate_block_ranges_from_korean_indices(text: str, korean_prosody: dict) -> list:
    """
    개선된 버전: 원본 한국어의 pause 위치를 분석하여
    영어에서 의미 단위 기반의 최적 pause 위치 계산
    """
    words = text.split()
    segments = korean_prosody.get("segments", [])
    pauses = korean_prosody.get("pauses", [])
    
    if not pauses:
        # Pause가 없으면 전체를 하나의 블록으로
        return [(0, len(words) - 1)]
    
    # ★ 원본의 pause 위치 기반, 영어의 최적 pause 위치 계산
    english_pause_positions = calculate_optimal_english_pause_positions(
        words,
        segments,
        pauses
    )
    
    print(f"📍 계산된 영어 Pause 위치: {english_pause_positions}")
    
    # 계산된 위치로 블록 범위 생성
    block_ranges = []
    prev_idx = 0
    
    for pause_word_idx in english_pause_positions:
        block_ranges.append((prev_idx, pause_word_idx))
        prev_idx = pause_word_idx + 1
    
    # 마지막 블록
    if prev_idx <= len(words) - 1:
        block_ranges.append((prev_idx, len(words) - 1))
    
    return block_ranges


def calculate_optimal_english_pause_positions(english_words: list, korean_segments: list, pauses: list) -> list:
    """
    ★ NEW: 원본 한국어 pause 위치를 분석하여, 
            영어에서 의미 단위 기반의 최적 pause 위치 계산
    
    핵심 아이디어:
    - 원본의 pause가 word_index 3 뒤 (4/8 = 50%)
    - 영어도 비슷한 비율로 배치 (3/7 ≈ 43% → word_index 2)
    - 결과: "Man it's the" [PAUSE] "perfect weather to die"
    
    Args:
        english_words: ['man', 'it's', 'the', 'perfect', 'weather', 'to', 'die']
        korean_segments: 원본 한국어 segment 배열 (8개)
        pauses: 원본 한국어 pause 배열
    
    Returns:
        [2] (word_index 2 뒤에 pause 배치)
    """
    
    english_pause_positions = []
    
    for pause_idx, pause in enumerate(pauses):
        pause_start = pause.get("start_time", 0)
        
        # Step 1: 원본에서 pause 직전의 마지막 word_index 찾기
        korean_pause_word_idx = None
        for seg in korean_segments:
            if seg.get("end_time", 0) <= pause_start:
                korean_pause_word_idx = seg.get("word_index", 0)
        
        if korean_pause_word_idx is None:
            korean_pause_word_idx = 0
        
        print(f"\n🔍 Pause {pause_idx}:")
        print(f"   원본에서 pause 직전 word_index: {korean_pause_word_idx}")
        
        # Step 2: 원본의 pause 위치 비율 계산
        # 예: 원본 8개 word 중 word_index 3 뒤 → (3+1)/8 = 50%
        total_korean_words = len(korean_segments)
        korean_ratio = (korean_pause_word_idx + 1) / total_korean_words if total_korean_words > 0 else 0.5
        
        print(f"   원본 비율: ({korean_pause_word_idx + 1}/{total_korean_words}) = {korean_ratio:.1%}")
        
        # Step 3: 영어에서 해당 비율 위치 계산
        # 예: 영어 7개 word × 50% = 3.5 → floor하면 2 (word_index 2)
        english_optimal_idx = korean_ratio * len(english_words)
        english_pause_word_idx = int(english_optimal_idx) - 1
        
        # 범위 제한 (0 ~ len(words)-2)
        english_pause_word_idx = max(0, min(english_pause_word_idx, len(english_words) - 2))
        
        print(f"   영어 계산: {english_optimal_idx:.1f} → word_index {english_pause_word_idx}")
        print(f"   영어 단어: '{english_words[english_pause_word_idx]}' 뒤에 pause 배치")
        
        english_pause_positions.append(english_pause_word_idx)
    
    return english_pause_positions


def split_text_with_korean_mapping(text: str, block_ranges: list) -> list:
    """
    블록 범위에 따라 텍스트를 블록으로 분할
    """
    words = text.split()
    blocks = []
    
    for start_idx, end_idx in block_ranges:
        block_text = " ".join(words[start_idx:end_idx+1])
        blocks.append(block_text)
        print(f"   📦 Block: '{block_text}' (word_index {start_idx}~{end_idx})")
    
    return blocks


def count_syllables(text: str) -> int:
    """영어 음절 수 추정"""
    vowels = "aeiouAEIOU"
    return sum(1 for char in text if char in vowels) or 1
