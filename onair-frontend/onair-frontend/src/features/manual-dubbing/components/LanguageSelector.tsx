import { useMemo, useCallback } from 'react';
import Select, {
  type SingleValue,
  type StylesConfig,
  components,
  type OptionProps,
  type SingleValueProps,
  type GroupBase,
  type CSSObjectWithLabel,
  type FilterOptionOption,
} from 'react-select';
import { Globe, ArrowRightLeft } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../types/manualDubbing.types';
import type { SupportedLanguage, LanguageCode } from '../types/manualDubbing.types';

/**
 * LanguageSelector Props
 */
interface LanguageSelectorProps {
  /** 원본 언어 코드 */
  sourceLanguage: LanguageCode | '';
  /** 대상 언어 코드 */
  targetLanguage: LanguageCode | '';
  /** 원본 언어 선택 콜백 */
  onSourceLanguageSelect: (languageCode: LanguageCode) => void;
  /** 대상 언어 선택 콜백 */
  onTargetLanguageSelect: (languageCode: LanguageCode) => void;
  /** 비활성화 여부 */
  disabled?: boolean;
  /** 에러 상태 */
  error?: string | null;
  /** 플레이스홀더 */
  sourcePlaceholder?: string;
  /** 대상 플레이스홀더 */
  targetPlaceholder?: string;
  /** 다크 모드 여부 */
  isDark?: boolean;
}

/**
 * react-select 옵션 타입
 */
interface LanguageOption {
  value: LanguageCode;
  label: string;
  language: SupportedLanguage;
}

/**
 * 언어 선택 드롭다운 컴포넌트
 */
export function LanguageSelector({
  sourceLanguage,
  targetLanguage,
  onSourceLanguageSelect,
  onTargetLanguageSelect,
  disabled = false,
  error = null,
  sourcePlaceholder = '원본 언어를 선택하세요',
  targetPlaceholder = '더빙할 언어를 선택하세요',
  isDark = false,
}: LanguageSelectorProps) {
  // 언어 옵션 생성 (메모이제이션)
  const languageOptions: LanguageOption[] = useMemo(() => {
    return SUPPORTED_LANGUAGES.map((lang) => ({
      value: lang.code,
      label: `${lang.flag} ${lang.name} (${lang.nameEn})`,
      language: lang,
    }));
  }, []);

  // 현재 선택된 옵션 (메모이제이션)
  const selectedSourceOption = useMemo(() => {
    return languageOptions.find(option => option.value === sourceLanguage) || null;
  }, [languageOptions, sourceLanguage]);

  const selectedTargetOption = useMemo(() => {
    return languageOptions.find(option => option.value === targetLanguage) || null;
  }, [languageOptions, targetLanguage]);

  // react-select 스타일 커스터마이징 (메모이제이션)
  const customStyles: StylesConfig<LanguageOption, false, GroupBase<LanguageOption>> = useMemo(() => ({
    control: (provided: CSSObjectWithLabel, state: { isFocused: boolean }): CSSObjectWithLabel => ({
      ...provided,
      backgroundColor: isDark ? '#242424' : '#ffffff',
      borderColor: error 
        ? (isDark ? '#DC2626' : '#ef4444')
        : state.isFocused 
          ? '#00AEEF'
          : (isDark ? '#333333' : '#e5e7eb'),
      borderWidth: '1px',
      borderRadius: '8px',
      minHeight: '56px',
      boxShadow: state.isFocused 
        ? '0 0 0 2px rgba(0, 174, 239, 0.2)' 
        : 'none',
      '&:hover': {
        borderColor: error 
          ? (isDark ? '#DC2626' : '#ef4444')
          : '#00AEEF',
      },
    }),
    menu: (provided: CSSObjectWithLabel): CSSObjectWithLabel => ({
      ...provided,
      backgroundColor: isDark ? '#1A1A1A' : '#ffffff',
      border: `1px solid ${isDark ? '#333333' : '#e5e7eb'}`,
      borderRadius: '8px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      zIndex: 1000,
    }),
    option: (provided: CSSObjectWithLabel, state: { isSelected: boolean; isFocused: boolean }): CSSObjectWithLabel => ({
      ...provided,
      backgroundColor: state.isSelected 
        ? '#00AEEF'
        : state.isFocused 
          ? (isDark ? '#242424' : '#f3f4f6')
          : 'transparent',
      color: state.isSelected 
        ? '#FFFFFF'
        : (isDark ? '#E0E0E0' : '#1f2937'),
      cursor: 'pointer',
      padding: '12px 16px',
      '&:hover': {
        backgroundColor: state.isSelected 
          ? '#00AEEF'
          : (isDark ? '#242424' : '#f3f4f6'),
      },
    }),
    singleValue: (provided: CSSObjectWithLabel): CSSObjectWithLabel => ({
      ...provided,
      color: isDark ? '#E0E0E0' : '#1f2937',
    }),
    placeholder: (provided: CSSObjectWithLabel): CSSObjectWithLabel => ({
      ...provided,
      color: isDark ? '#A0A0A0' : '#9ca3af',
    }),
    dropdownIndicator: (provided: CSSObjectWithLabel): CSSObjectWithLabel => ({
      ...provided,
      color: isDark ? '#A0A0A0' : '#9ca3af',
      '&:hover': {
        color: isDark ? '#E0E0E0' : '#1f2937',
      },
    }),
    indicatorSeparator: (): CSSObjectWithLabel => ({
      display: 'none',
    }),
  }), [error, isDark]);

  // 커스텀 옵션 컴포넌트 (메모이제이션)
  const CustomOption = useMemo(() => (props: OptionProps<LanguageOption>) => (
    <components.Option {...props}>
      <div className="flex items-center gap-4 w-full">
        <span className="text-xl flex-shrink-0">{props.data.language.flag}</span>
        <div className="flex flex-col flex-1 min-w-0">
          <div className="font-semibold text-sm leading-tight">{props.data.language.name}</div>
          <div className="text-xs opacity-70 leading-tight">{props.data.language.nameEn}</div>
        </div>
      </div>
    </components.Option>
  ), []);

  // 커스텀 선택된 값 컴포넌트 (메모이제이션)
  const CustomSingleValue = useMemo(() => (props: SingleValueProps<LanguageOption>) => (
    <components.SingleValue {...props}>
      <div className="flex items-center gap-2">
        <span className="text-xl flex-shrink-0">{props.data.language.flag}</span>
        <span className="font-semibold">{props.data.language.name}</span>
      </div>
    </components.SingleValue>
  ), []);

  // 언어 변경 핸들러 (메모이제이션)
  const handleSourceLanguageChange = useCallback((option: SingleValue<LanguageOption>) => {
    if (option) {
      onSourceLanguageSelect(option.value);
    }
  }, [onSourceLanguageSelect]);

  const handleTargetLanguageChange = useCallback((option: SingleValue<LanguageOption>) => {
    if (option) {
      onTargetLanguageSelect(option.value);
    }
  }, [onTargetLanguageSelect]);

  // 검색 필터 함수 (메모이제이션)
  const filterOption = useCallback((option: FilterOptionOption<LanguageOption>, inputValue: string) => {
    if (!inputValue) return true;
    const searchText = inputValue.toLowerCase();
    return (
      option.data.language.name.toLowerCase().includes(searchText) ||
      option.data.language.nameEn.toLowerCase().includes(searchText) ||
      option.data.language.code.toLowerCase().includes(searchText)
    );
  }, []);

  const sameLanguageSelected = Boolean(
    sourceLanguage &&
    targetLanguage &&
    sourceLanguage === targetLanguage
  );

  return (
    <div className="w-full flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <div className={`flex items-center gap-2 font-semibold text-base ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
          <div className={`flex items-center ${isDark ? 'text-[#00AEEF]' : 'text-primary'}`}>
            <Globe size={18} />
          </div>
          <span className="flex-1">어떤 언어에서 어떤 언어로 번역하시겠어요?</span>
        </div>
        <p className={`text-sm leading-relaxed m-0 ${isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground'}`}>
          원본 언어와 AI 더빙 언어를 순서대로 선택하면 자동으로 처리가 시작됩니다.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <span className={`text-sm font-medium ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
            원본 언어
          </span>
          <Select<LanguageOption>
            value={selectedSourceOption}
            onChange={handleSourceLanguageChange}
            options={languageOptions}
            styles={customStyles}
            components={{
              Option: CustomOption,
              SingleValue: CustomSingleValue,
            }}
            placeholder={sourcePlaceholder}
            isDisabled={disabled}
            isSearchable
            isClearable={false}
            menuPosition="fixed"
            menuPlacement="auto"
            filterOption={filterOption}
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className={`text-sm font-medium ${isDark ? 'text-[#E0E0E0]' : 'text-foreground'}`}>
            대상 언어
          </span>
          <Select<LanguageOption>
            value={selectedTargetOption}
            onChange={handleTargetLanguageChange}
            options={languageOptions}
            styles={customStyles}
            components={{
              Option: CustomOption,
              SingleValue: CustomSingleValue,
            }}
            placeholder={targetPlaceholder}
            isDisabled={disabled}
            isSearchable
            isClearable={false}
            menuPosition="fixed"
            menuPlacement="auto"
            filterOption={filterOption}
            isOptionDisabled={(option) => option.value === sourceLanguage}
          />
        </div>
      </div>

      {error && (
        <div className={`text-sm font-medium -mt-1 ${isDark ? 'text-[#F87171]' : 'text-red-600'}`}>
          {error}
        </div>
      )}

      {sameLanguageSelected && (
        <div className={`text-sm font-medium ${isDark ? 'text-[#F97316]' : 'text-amber-600'}`}>
          원본 언어와 대상 언어가 동일합니다. 다른 언어를 선택해주세요.
        </div>
      )}

      {selectedSourceOption && selectedTargetOption && (
        <div className={`rounded-lg p-4 flex flex-col gap-3 ${isDark ? 'bg-[#242424]' : 'bg-gray-100'}`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl flex-shrink-0">{selectedSourceOption.language.flag}</span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">{selectedSourceOption.language.name}</span>
                <span className="text-xs opacity-70 leading-tight">{selectedSourceOption.language.nameEn}</span>
              </div>
            </div>
            <ArrowRightLeft
              size={18}
              className={`${isDark ? 'text-[#00AEEF]' : 'text-[#0099D6]'}`}
            />
            <div className="flex items-center gap-3">
              <span className="text-2xl flex-shrink-0">{selectedTargetOption.language.flag}</span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">{selectedTargetOption.language.name}</span>
                <span className="text-xs opacity-70 leading-tight">{selectedTargetOption.language.nameEn}</span>
              </div>
            </div>
          </div>
          <div className={`flex flex-wrap justify-between gap-2 text-xs font-semibold ${isDark ? 'text-[#A0A0A0]' : 'text-gray-600'}`}>
            <span>언어 코드: {selectedSourceOption.language.code.toUpperCase()} → {selectedTargetOption.language.code.toUpperCase()}</span>
            <span>지원 기능: STT, 번역, TTS, 품질검증</span>
          </div>
        </div>
      )}
    </div>
  );
}
