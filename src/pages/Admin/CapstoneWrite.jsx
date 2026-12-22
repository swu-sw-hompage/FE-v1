import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import {
  createGraduationProject,
  updateGraduationProject,
  getGraduationProjectById,
  getGraduationProjectYears,
} from '../../api/graduation'
import { uploadAttachment } from '../../api/notice'
import { resizeImage } from '../../utils/resizeImage'
import { ADMIN_ACTIVITY_YEARS } from '../../constants/activities'
import './Admin.css'

const CUSTOM_YEAR = 'custom'
const THUMBNAIL_EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const THUMBNAIL_TYPES = Object.keys(THUMBNAIL_EXTENSIONS)

// 서버는 원래 파일명을 URL에 그대로 넣는데, 한글 이름은 인코딩되면 thumbnail_url 칸(500자)을 넘길 수 있어
// 짧은 영문 이름으로 바꿔서 올린다.
const toThumbnailFile = async (file) => {
  const resized = await resizeImage(file)
  return new File([resized], `thumbnail.${THUMBNAIL_EXTENSIONS[resized.type]}`, { type: resized.type })
}

const isValidYear = (value) => /^\d{4}$/.test(value) && Number(value) >= 2000 && Number(value) <= 2099

export default function CapstoneWrite() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [year, setYear] = useState(String(ADMIN_ACTIVITY_YEARS[0] ?? ''))
  const [savedYears, setSavedYears] = useState([])
  const [customYear, setCustomYear] = useState(false)
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [teamName, setTeamName] = useState('')
  const [section, setSection] = useState('')
  const [members, setMembers] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [thumbnailError, setThumbnailError] = useState('')
  const fileInputRef = useRef(null)
  const [desc, setDesc] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // 기본 연도 목록에 없던 연도도 한 번 직접 입력해 등록하면 다음부터 목록에 나온다.
  useEffect(() => {
    getGraduationProjectYears()
      .then((result) => setSavedYears(result ?? []))
      .catch(() => {})
  }, [])

  const yearOptions = [
    ...new Set([...ADMIN_ACTIVITY_YEARS, ...savedYears, ...(customYear || !year ? [] : [Number(year)])]),
  ].sort((a, b) => b - a)

  useEffect(() => {
    if (!isEdit) return undefined
    let cancelled = false
    getGraduationProjectById(id)
      .then((project) => {
        if (cancelled || !project) return
        setYear(String(project.year ?? ''))
        setTitle(project.title ?? '')
        setSummary(project.summary ?? '')
        setTeamName(project.teamName ?? '')
        setSection(project.section ?? '')
        setMembers(project.members ?? '')
        setVideoUrl(project.videoUrl ?? '')
        setThumbnailUrl(project.thumbnailUrl ?? '')
        setDesc(project.content ?? '')
      })
      .catch(() => {
        // 공개 조회는 게시된 작품만 내려준다 — 임시저장 작품은 다시 불러올 방법이 없다.
        if (!cancelled) setError('졸업프로젝트를 불러오지 못했습니다. 게시되지 않은 작품은 다시 불러올 수 없습니다.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id, isEdit])

  // 이미지를 고르는 즉시 서버에 올리고, 돌려받은 URL을 썸네일로 쓴다.
  const uploadThumbnail = async (file) => {
    if (!file || uploading) return
    if (!THUMBNAIL_TYPES.includes(file.type)) {
      setThumbnailError('JPG, PNG, WEBP 이미지만 올릴 수 있습니다.')
      return
    }
    setThumbnailError('')
    setUploading(true)
    try {
      const uploaded = await uploadAttachment(await toThumbnailFile(file))
      setThumbnailUrl(uploaded.url)
    } catch (err) {
      setThumbnailError(`이미지를 올리지 못했습니다: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (targetStatus) => {
    if (!year || !title.trim() || !teamName.trim() || !members.trim()) {
      setError('졸업연도, 작품명, 팀명, 팀원을 입력해주세요.')
      return
    }
    if (!isValidYear(year)) {
      setError('졸업연도는 2026처럼 4자리 숫자로 입력해주세요.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      const payload = {
        year: Number(year),
        title,
        summary,
        teamName,
        section: section || null,
        members,
        videoUrl: videoUrl || null,
        thumbnailUrl: thumbnailUrl || null,
        content: desc,
        status: targetStatus === 'published' ? 'PUBLISHED' : 'DRAFT',
      }
      if (isEdit) {
        await updateGraduationProject(id, payload)
      } else {
        await createGraduationProject(payload)
      }
      navigate('/admin/capstone')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <AdminLayout breadcrumb="졸업프로젝트 등록" eyebrow="PROJECT ARCHIVE" title={isEdit ? '졸업프로젝트 수정' : '졸업프로젝트 등록'}>
        <p className="admin-page__desc">불러오는 중...</p>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout
      breadcrumb={isEdit ? '졸업프로젝트 수정' : '졸업프로젝트 등록'}
      eyebrow="PROJECT ARCHIVE"
      title={isEdit ? '졸업프로젝트 수정' : '졸업프로젝트 등록'}
      description="연도별 졸업작품 정보를 등록하고 학생 활동 페이지에 공개할 수 있습니다."
    >
      <div className="admin-columns">
        <form
          className="admin-form-card"
          onSubmit={(e) => {
            e.preventDefault()
          }}
        >
          <h2 className="admin-form-card__title">프로젝트 기본 정보</h2>

          <div className="admin-form-row">
            <label className="admin-field admin-field--sm">
              <span>
                졸업연도<em>*</em>
              </span>
              <select
                value={customYear ? CUSTOM_YEAR : year}
                onChange={(e) => {
                  const custom = e.target.value === CUSTOM_YEAR
                  setCustomYear(custom)
                  setYear(custom ? '' : e.target.value)
                }}
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
                <option value={CUSTOM_YEAR}>직접 입력</option>
              </select>
              {customYear && (
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="예: 2026"
                  className="admin-field__extra"
                  value={year}
                  onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                />
              )}
            </label>
            <label className="admin-field admin-field--grow">
              <span>
                작품명<em>*</em>
              </span>
              <input
                type="text"
                placeholder="작품명을 입력해주세요"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
          </div>

          <label className="admin-field">
            <span>한 줄 소개</span>
            <input
              type="text"
              placeholder="프로젝트를 한 문장으로 소개해주세요"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </label>

          <div className="admin-form-row">
            <label className="admin-field admin-field--grow">
              <span>
                팀명<em>*</em>
              </span>
              <input
                type="text"
                placeholder="예) 코딩하는 사파리"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
              />
            </label>
            <label className="admin-field admin-field--xs">
              <span>분반</span>
              <input
                type="text"
                placeholder="분반 선택"
                value={section}
                onChange={(e) => setSection(e.target.value)}
              />
            </label>
            <label className="admin-field admin-field--grow">
              <span>
                팀원<em>*</em>
              </span>
              <input
                type="text"
                placeholder="예) 김*지, 최*연"
                value={members}
                onChange={(e) => setMembers(e.target.value)}
              />
            </label>
          </div>

          <label className="admin-field">
            <span>시연 영상 (YouTube)</span>
            <input
              type="text"
              placeholder="https://youtube.com/…"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
          </label>

          <div className="admin-field">
            <span>썸네일 이미지</span>
            {thumbnailUrl && (
              <div className="admin-hero__item">
                <img className="admin-hero__thumb" src={thumbnailUrl} alt="썸네일 미리보기" />
                <div className="admin-hero__actions">
                  <button
                    type="button"
                    className="admin-table__btn admin-table__btn--danger"
                    disabled={uploading}
                    onClick={() => setThumbnailUrl('')}
                  >
                    빼기
                  </button>
                </div>
              </div>
            )}
            <button
              type="button"
              className={`admin-upload${dragOver ? ' admin-upload--active' : ''}`}
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragOver(false)
                uploadThumbnail(e.dataTransfer.files[0])
              }}
            >
              <span className="admin-upload__icon">+</span>
              <span className="admin-upload__text">
                {uploading
                  ? '올리는 중...'
                  : `이미지를 끌어다 놓거나 클릭해서 ${thumbnailUrl ? '바꿀 파일을 ' : ''}선택하세요`}
              </span>
              <span className="admin-upload__hint">JPG, PNG, WEBP · 1장</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept={THUMBNAIL_TYPES.join(',')}
              hidden
              onChange={(e) => {
                uploadThumbnail(e.target.files[0])
                e.target.value = ''
              }}
            />
            {thumbnailError && (
              <p className="admin-writer__error" role="alert">
                {thumbnailError}
              </p>
            )}
            <input
              type="text"
              aria-label="썸네일 이미지 URL"
              placeholder="이미지 URL이 있으면 직접 입력해도 됩니다"
              value={thumbnailUrl}
              disabled={uploading}
              onChange={(e) => setThumbnailUrl(e.target.value)}
            />
          </div>

          <label className="admin-field">
            <span>상세 설명</span>
            <textarea
              placeholder="프로젝트의 배경, 문제 정의, 해결 과정과 결과를 입력해주세요"
              rows={7}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </label>

          <div className="admin-divider" />

          <div className="admin-form-actions">
            <Link to="/admin/capstone" className="admin-btn admin-btn--ghost">
              취소
            </Link>
            <div className="admin-form-actions__right">
              <button
                type="button"
                className="admin-btn admin-btn--outline"
                disabled={submitting || uploading}
                onClick={() => handleSubmit('draft')}
              >
                임시저장
              </button>
              <button
                type="button"
                className="admin-btn admin-btn--primary"
                disabled={submitting || uploading}
                onClick={() => handleSubmit('published')}
              >
                게시하기
              </button>
            </div>
          </div>

          {error && (
            <p className="admin-writer__error" role="alert">
              {error}
            </p>
          )}
        </form>

        <aside className="admin-info-card">
          <h2 className="admin-info-card__title">작품 등록 안내</h2>
          <div className="admin-info-row admin-info-row--bordered">
            <p className="admin-info-row__label">현재 등록 연도</p>
            <p className="admin-info-row__value">{year} 졸업프로젝트</p>
          </div>
          <div className="admin-callout">
            <span className="admin-callout__icon">i</span>
            <p>공개된 작품은 학생 활동 페이지의 졸업프로젝트 아카이브에 표시됩니다. 필수 항목(*)을 모두 입력한 뒤 게시해주세요.</p>
          </div>
          <Link to={`/activities/${year}`} className="admin-preview-link">
            학생 활동에서 미리보기
          </Link>
        </aside>
      </div>
    </AdminLayout>
  )
}
