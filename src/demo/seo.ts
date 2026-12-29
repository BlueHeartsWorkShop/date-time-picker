const siteUrl = "https://blueheartsworkshop.github.io/date-time-picker/";

const home = {
  en: {
    title:
      "date-time-picker — Accessible Date & Time Picker for React, Vue, Svelte & Web Components",
    description:
      "Accessible date, time, range and multi-date pickers for React, with Vue, Svelte and Web Components adapters, 15 calendar systems, RTL and time zones."
  },
  ko: {
    title: "date-time-picker — React, Vue, Svelte, Web Components용 접근성 날짜·시간 선택기",
    description:
      "React 날짜·시간, 범위 및 여러 날짜 선택기와 Vue, Svelte, Web Components 어댑터를 만나보세요. 15종 달력, RTL, 시간대를 지원합니다."
  }
};

export const docsSeo = {
  api: {
    en: {
      title: "Date & Time Picker API Reference | date-time-picker",
      description:
        "Look up React picker props, TypeScript types and examples for DateTimePicker, DateTimeRangePicker, DateTimeMultiplePicker, TimePicker and DateTimeField."
    },
    ko: {
      title: "날짜·시간 선택기 API 레퍼런스 | date-time-picker",
      description:
        "DateTimePicker, DateTimeRangePicker, DateTimeMultiplePicker, TimePicker, DateTimeField의 React props, TypeScript 타입과 사용 예제를 확인하세요."
    }
  },
  "yaml-spec": {
    en: {
      title: "Declarative YAML & JSON Spec | date-time-picker",
      description:
        "Define overlay mode, design tokens, labels, and relative presets with validated YAML/JSON specs and JSON Schema autocomplete."
    },
    ko: {
      title: "선언형 YAML 및 JSON 스펙 | date-time-picker",
      description:
        "오버레이 모드, 디자인 토큰, 라벨, 상대 프리셋을 검증된 YAML/JSON 스펙과 JSON Schema 자동완성으로 정의하세요."
    }
  },
  theming: {
    en: {
      title: "Themes, CSS Variables & Dark Mode | date-time-picker",
      description:
        "Style date and time pickers with 10 theme presets, OKLCH CSS variables, dark mode and shadcn/ui tokens in Tailwind CSS v4."
    },
    ko: {
      title: "테마, CSS 변수와 다크 모드 | date-time-picker",
      description:
        "10가지 테마 프리셋, OKLCH CSS 변수, 다크 모드와 Tailwind CSS v4의 shadcn/ui 토큰으로 날짜·시간 선택기를 꾸며 보세요."
    }
  },
  customizing: {
    en: {
      title: "Customizing Picker Layout, Slots & Motion | date-time-picker",
      description:
        "Customize date and time picker layouts, slots, controls and animations using classNames, CSS variables and shadcn registry components."
    },
    ko: {
      title: "선택기 레이아웃, 슬롯과 모션 커스터마이징 | date-time-picker",
      description:
        "classNames, CSS 변수, shadcn 레지스트리 컴포넌트로 날짜·시간 선택기의 레이아웃, 슬롯, 컨트롤과 애니메이션을 바꿔 보세요."
    }
  },
  testing: {
    en: {
      title: "Testing Date & Time Pickers | date-time-picker",
      description:
        "Test date and time pickers with Vitest, Playwright and axe-core, including keyboard navigation, time zones and accessibility."
    },
    ko: {
      title: "날짜·시간 선택기 테스트 | date-time-picker",
      description:
        "Vitest, Playwright, axe-core로 날짜·시간 선택기의 키보드 탐색, 시간대 동작과 접근성을 테스트하는 방법을 알아보세요."
    }
  }
};

export function getPageSeo(lang: "en" | "ko", slug?: keyof typeof docsSeo) {
  const page = slug ? docsSeo[slug][lang] : home[lang];
  const path = slug ? `docs/${slug}/` : "";
  const en = `${siteUrl}${path}`;
  const ko = `${siteUrl}ko/${path}`;

  return {
    ...page,
    canonical: lang === "ko" ? ko : en,
    en,
    ko,
    locale: lang === "ko" ? "ko_KR" : "en_US",
    alternateLocale: lang === "ko" ? "en_US" : "ko_KR"
  };
}
