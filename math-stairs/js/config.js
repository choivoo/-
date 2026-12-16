// 모든 튜닝 수치는 이 파일 한 곳에만 둔다. (README "튜닝 기록" 참고)
export const VERSION = '1.2.0';

export const GAUGE = {
  DRAIN_BASE: 14,       // 시작 시 초당 14% 감소
  DRAIN_FLOOR_DIV: 12,  // 12층마다 +1%/s (정수 나눗셈)
  DRAIN_MAX: 42,
  GAIN_BASE: 9,         // 시작 시 계단 하나당 +9%
  GAIN_FLOOR_DIV: 60,   // 60층마다 -1%
  GAIN_MIN: 5,
  WARN: 25,
};

export const CONFIG = {
  // 화면
  INTERNAL_W: 160,
  MIN_INTERNAL_H: 240,
  MAX_INTERNAL_H: 400,
  BUTTON_AREA_RATIO: 0.22,

  // 계단·이동
  TILE_W: 12,
  TILE_H: 10,
  STAIR_X_LIMIT: 7,
  STAIR_POOL: 64,
  STEP_TWEEN: 0.07,
  STEP_HOP: 3,
  RUN_WEIGHTS: [ // [시작 층, [1칸..6칸 가중치]]
    [0, [10, 20, 25, 20, 15, 10]],
    [30, [15, 25, 25, 15, 12, 8]],
    [80, [25, 25, 22, 13, 10, 5]],
    [150, [35, 28, 18, 10, 6, 3]],
  ],

  GAUGE,

  // 콤보
  COMBO_WINDOW: 0.32,
  COMBO_MILESTONES: [10, 25, 50, 100],

  // 시작·떨어짐·부활
  READY_TIME: 1.0,
  FALL_TIME: 0.9,
  FALL_GRAVITY: 600,
  SWEAT_TIME: 0.3,
  REVIVE_TIME: 0.8,
  INVINCIBLE_TIME: 1.5,
  REVIVES_MAX: 5,
  STAR_BONUS: 30,

  // 문제
  QUIZ_INPUT_LOCK: 0.4,
  QUIZ_EASE_FLOOR: 150,
  QUIZ_MAX_DIGITS: 7,
  PI_EASY_WEIGHTS: { 3: 30, 3.1: 20, 3.14: 50 },
  QUIZ_RARE_CHANCE: 0.1, // H6, H7 출제 확률(4~5번째 문제)

  // 화면 전환
  FADE_TIME: 0.15,
  GAMEOVER_INPUT_LOCK: 0.6,

  // 테마 시작 층
  THEMES: [0, 50, 100, 150, 200, 300],
  THEME_BLEND: 1.5,

  // 사운드·진동
  MASTER_VOLUME: 0.25,
  BGM: false,
  VIBRATE: true,
  VIBRATE_MS: 40,

  // 파티클
  PARTICLE_POOL: 128,

  // 저장
  STORAGE_PREFIX: 'mathstairs.',
  SAVE_VERSION: '1',

  // 교사 설정 열기(로고 길게 누르기)
  TEACHER_HOLD: 2.0,
};
