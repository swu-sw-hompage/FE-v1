import { apiClient } from './client'

// 공개 조회 (게시된 졸업작품만)
export const getGraduationProjects = ({ year, page = 0, size = 20 } = {}) =>
  apiClient.get('/graduation-projects', { params: { year, page, size } })

// 게시된 작품 중 가장 최근 연도. 목록이 최신 연도순이라 첫 작품의 연도를 보면 된다(작품이 없으면 undefined).
// 화면을 옮길 때마다 다시 묻지 않도록 결과를 기억해 두고, 작품을 등록·수정·삭제하면 지운다.
let latestYearRequest = null

export const getLatestGraduationYear = () => {
  latestYearRequest ??= getGraduationProjects({ page: 0, size: 1 })
    .then((result) => result?.content?.[0]?.year)
    .catch((err) => {
      latestYearRequest = null
      throw err
    })
  return latestYearRequest
}

const forgetLatestYear = (result) => {
  latestYearRequest = null
  return result
}

export const getGraduationProjectById = (id) => apiClient.get(`/graduation-projects/${id}`)

// 관리자 전용 (JWT 필요)
export const createGraduationProject = (payload) =>
  apiClient.post('/admin/graduation-projects', payload).then(forgetLatestYear)

export const updateGraduationProject = (id, payload) =>
  apiClient.put(`/admin/graduation-projects/${id}`, payload).then(forgetLatestYear)

// 졸업작품이 등록된 연도 목록 (임시저장 포함, 최신순). 직접 입력한 새 연도도 등록 후 여기에 포함된다.
export const getGraduationProjectYears = () => apiClient.get('/admin/graduation-projects/years')

export const deleteGraduationProject = (id) =>
  apiClient.delete(`/admin/graduation-projects/${id}`).then(forgetLatestYear)

// 졸업작품은 생성/수정 시 status(DRAFT|PUBLISHED)를 함께 보내는 방식이라 별도 게시 API가 없다.
// 목록/상세 조회도 게시된 작품만 내려주는 공개 엔드포인트만 존재하며, 관리자 전용 목록 조회는 없다
// (임시저장은 생성 직후 응답으로만 확인 가능하고 이후 다시 불러올 방법이 없음).
