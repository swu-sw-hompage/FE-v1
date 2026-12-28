import { useEffect, useState } from 'react'
import { getLatestGraduationYear } from '../api/graduation'
import { getActivityYears } from '../constants/activities'

// 졸업프로젝트 연도 목록(최신순). 새 연도의 작품이 서버에 게시되면 자동으로 목록에 들어온다.
// ready는 서버 확인이 끝났는지 여부. 확인에 실패하면 기본 연도까지만 보여준다.
export default function useActivityYears() {
  const [state, setState] = useState({ years: getActivityYears(), ready: false })

  useEffect(() => {
    let cancelled = false
    getLatestGraduationYear()
      .catch(() => undefined)
      .then((latest) => {
        if (!cancelled) setState({ years: getActivityYears(latest), ready: true })
      })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
