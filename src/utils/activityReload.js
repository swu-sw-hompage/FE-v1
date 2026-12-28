// 학생 활동의 연도별 목록에서 새로고침하면 보던 연도 대신 최신 연도로 연다.
// 새로고침일 때만 바꾸므로 연도가 붙은 링크 공유나 뒤로 가기는 그대로 그 연도가 열린다.
// 라우터가 만들어지기 전에 주소를 바꿔 이전 연도가 깜빡이지 않도록 main.jsx에서 App보다 먼저 import한다.
const isReload = window.performance.getEntriesByType('navigation')[0]?.type === 'reload'

if (isReload && /^\/activities\/\d+\/?$/.test(window.location.pathname)) {
  window.history.replaceState(null, '', `/activities${window.location.search}${window.location.hash}`)
}
