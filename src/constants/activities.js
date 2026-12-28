const ACTIVITY_START_YEAR = 2020

// 기본으로 항상 보이는 마지막 연도. 이후 연도는 서버에 작품이 게시되면 자동으로 추가되므로 매년 올릴 필요 없다.
// (hooks/useActivityYears.js 참고)
const ACTIVITY_BASE_YEAR = 2025

const yearsDescending = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => to - i)

// 화면에 보이는 연도 목록(최신순). latestPublished는 서버에 게시된 작품 중 가장 최근 연도.
export const getActivityYears = (latestPublished = ACTIVITY_BASE_YEAR) =>
  yearsDescending(ACTIVITY_START_YEAR, Math.max(ACTIVITY_BASE_YEAR, latestPublished))

// 관리자 작성 화면용: 아직 공개 전인 올해 작품도 미리 등록할 수 있도록 올해까지 포함한다.
export const ADMIN_ACTIVITY_YEARS = yearsDescending(
  ACTIVITY_START_YEAR,
  Math.max(ACTIVITY_BASE_YEAR, new Date().getFullYear()),
)

export const ACTIVITY_SOURCE_URLS = {
  2020: 'http://sw.swu.ac.kr/학생활동/졸업프로젝트/',
  2021: 'http://sw.swu.ac.kr/학생활동/2021년도-졸업프로젝트/',
  2022: 'http://sw.swu.ac.kr/학생활동/2022년도-졸업프로젝트/',
  2023: 'http://sw.swu.ac.kr/학생활동/2023년도-졸업프로젝트-2/',
  2024: 'http://sw.swu.ac.kr/학생활동/2024년도-졸업작품전시회-2/',
  2025: 'http://sw.swu.ac.kr/학생활동/2025년도-졸업프로젝트/',
}
