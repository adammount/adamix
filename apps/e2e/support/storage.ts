import {
	CreateBucketCommand,
	PutBucketPolicyCommand,
	PutObjectCommand,
	S3Client
} from '@aws-sdk/client-s3'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { DEMO_VIDEOS_DIR, S3_URL } from './config'

const BUCKET = 'e2e'
const PREFIX = 'adamix'
const PUBLIC_FOLDERS = ['avatars', 'banners', 'thumbnails']
const QUALITIES = ['360p', '480p', '720p']

const client = new S3Client({
	region: 'us-east-1',
	endpoint: S3_URL,
	forcePathStyle: true,
	credentials: { accessKeyId: 'e2e-access', secretAccessKey: 'e2e-secret' }
})

export async function prepareBucket() {
	await client.send(new CreateBucketCommand({ Bucket: BUCKET }))
	await client.send(
		new PutBucketPolicyCommand({
			Bucket: BUCKET,
			Policy: JSON.stringify({
				Version: '2012-10-17',
				Statement: [
					{
						Effect: 'Allow',
						Principal: { AWS: ['*'] },
						Action: ['s3:GetObject'],
						Resource: PUBLIC_FOLDERS.map(folder => `arn:aws:s3:::${BUCKET}/${PREFIX}/${folder}/*`)
					}
				]
			})
		})
	)

	await Promise.all(
		QUALITIES.map(async quality =>
			client.send(
				new PutObjectCommand({
					Bucket: BUCKET,
					Key: `${PREFIX}/videos/${quality}/placeholder.mp4`,
					Body: await readFile(path.join(DEMO_VIDEOS_DIR, quality, 'placeholder.mp4')),
					ContentType: 'video/mp4'
				})
			)
		)
	)
}
