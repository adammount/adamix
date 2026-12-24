import path from 'node:path'

export const SITE_URL = 'http://localhost:13000'
export const API_URL = 'http://localhost:14200/api'
export const MAIL_URL = 'http://localhost:18025/api/v1'
export const S3_URL = 'http://localhost:19000'

export const E2E_DIR = path.resolve(import.meta.dirname, '..')
export const REPO_DIR = path.resolve(E2E_DIR, '../..')
export const DEMO_VIDEOS_DIR = path.join(REPO_DIR, 'apps/backend/uploads/videos')
export const SAMPLE_VIDEO = path.join(DEMO_VIDEOS_DIR, '360p/placeholder.mp4')
export const SAMPLE_IMAGE = path.join(REPO_DIR, 'apps/frontend/public/images/icon-512.png')

export const DEMO_PASSWORD = '123456'

const ROLES = {
	owner: 'maddixmusic@test.com',
	admin: 'johnsummit@test.com',
	viewer: 'tomorrowlandchannel@test.com'
}

export type Role = keyof typeof ROLES

export const ACCOUNTS = Object.entries(ROLES) as [Role, string][]

export const getStatePath = (role: Role) => path.join(E2E_DIR, '.auth', `${role}.json`)
